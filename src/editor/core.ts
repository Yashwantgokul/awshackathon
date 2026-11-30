/**
 * The shared code editor. The web build mounts it directly, and phones run the
 * same code from a bundle inside a WebView (see scripts/build-editor.mjs).
 */
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  insertBracket,
} from '@codemirror/autocomplete';
import {
  cursorCharLeft,
  cursorCharRight,
  defaultKeymap,
  history,
  historyKeymap,
  indentLess,
  indentMore,
  redo,
  undo,
} from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { SQLite, sql } from '@codemirror/lang-sql';
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { lintGutter, setDiagnostics, type Diagnostic } from '@codemirror/lint';
import { Compartment, EditorSelection, EditorState, type Extension } from '@codemirror/state';
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view';
import { expandAbbreviation } from '@emmetio/codemirror6-plugin';
import { tags as t } from '@lezer/highlight';

import { colors } from '../theme/tokens';
import type { EditorCommand, EditorConfig, EditorDiagnostic, EditorEvent, EditorLanguage, EditorTheme } from '../types/editor';

const CHANGE_DELAY_MS = 120;
const MONO = "ui-monospace, Menlo, 'Roboto Mono', 'Droid Sans Mono', Consolas, monospace";

const palettes = {
  dark: {
    background: colors.ink,
    text: colors.surface,
    gutter: colors.subtle,
    active: 'rgba(255,255,255,0.055)',
    selection: 'rgba(140,134,227,0.42)',
    panel: colors.graphite,
    keyword: '#BDB9F7',
    string: colors.orangeSoft,
    comment: colors.subtle,
    number: colors.yellow,
    tag: '#8FD8AE',
    attribute: colors.orangeSoft,
    name: '#92CBF7',
  },
  light: {
    background: colors.white,
    text: colors.ink,
    gutter: colors.muted,
    active: 'rgba(108,103,207,0.08)',
    selection: colors.lilacLine,
    panel: colors.surface,
    keyword: '#5550B8',
    string: '#A44E25',
    comment: colors.muted,
    number: '#7A5D0F',
    tag: '#1D7248',
    attribute: '#A44E25',
    name: '#25649F',
  },
};

function appearance(theme: EditorTheme, fontSize: number): Extension {
  const p = palettes[theme];
  const view = EditorView.theme(
    {
      '&': { height: '100%', color: p.text, backgroundColor: p.background, fontSize: `${fontSize}px` },
      '&.cm-focused': { outline: 'none' },
      '.cm-scroller': { fontFamily: MONO, lineHeight: '1.6', overflow: 'auto', WebkitOverflowScrolling: 'touch' },
      '.cm-content': { caretColor: colors.orange, padding: '8px 0 28px' },
      '.cm-line': { padding: '0 10px 0 6px' },
      '.cm-gutters': { backgroundColor: p.background, color: p.gutter, border: 'none' },
      '.cm-lineNumbers .cm-gutterElement': { minWidth: '26px', padding: '0 4px 0 6px' },
      '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: p.active },
      '.cm-content ::selection, .cm-line::selection': { backgroundColor: p.selection },
      '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': { backgroundColor: p.selection, color: 'inherit' },
      '.cm-tooltip': { backgroundColor: p.panel, color: p.text, border: 'none', borderRadius: '10px', overflow: 'hidden' },
      '.cm-tooltip-autocomplete > ul': { fontFamily: MONO, maxHeight: '9em' },
      '.cm-tooltip-autocomplete > ul > li': { padding: '6px 10px', lineHeight: '1.5' },
      '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: colors.violetDeep, color: colors.white },
      '.cm-diagnostic': { padding: '6px 10px', fontFamily: 'system-ui, sans-serif' },
    },
    { dark: theme === 'dark' },
  );
  const highlight = HighlightStyle.define([
    { tag: [t.keyword, t.modifier, t.operatorKeyword, t.controlKeyword], color: p.keyword },
    { tag: [t.string, t.special(t.string), t.regexp], color: p.string },
    { tag: [t.comment, t.lineComment, t.blockComment], color: p.comment, fontStyle: 'italic' },
    { tag: [t.number, t.bool, t.null, t.atom], color: p.number },
    { tag: [t.tagName, t.angleBracket], color: p.tag },
    { tag: [t.attributeName, t.propertyName], color: p.attribute },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.className, t.typeName], color: p.name },
    { tag: t.invalid, color: colors.alert },
  ]);
  return [view, syntaxHighlighting(highlight)];
}

function languageSupport(language: EditorLanguage): Extension {
  switch (language) {
    case 'html':
      return html({ autoCloseTags: true, matchClosingTags: true });
    case 'css':
      return css();
    case 'javascript':
      return javascript();
    case 'python':
      return python();
    case 'java':
      return java();
    case 'sql':
      return sql({ dialect: SQLite, upperCaseKeywords: true });
    default:
      return cpp();
  }
}

const indentFor = (language: EditorLanguage) => (language === 'python' || language === 'java' ? '    ' : '  ');

/** Emmet runs only on clear abbreviations, so Tab never turns a plain word into a tag. */
function looksLikeAbbreviation(view: EditorView, language: EditorLanguage) {
  const { head, empty } = view.state.selection.main;
  if (!empty) return false;
  const line = view.state.doc.lineAt(head);
  const before = line.text.slice(0, head - line.from).match(/\S+$/)?.[0] ?? '';
  if (language === 'html') return /^[a-z][\w-]*(?:[.#>+*][\w-]*\d*)+$/i.test(before) && !before.includes('<');
  if (language === 'css') return /^[a-z]{1,3}\d+[a-z%]*$/i.test(before);
  return false;
}

function pressTab(view: EditorView, language: EditorLanguage) {
  if ((language === 'html' || language === 'css') && looksLikeAbbreviation(view, language) && expandAbbreviation(view)) return true;
  const { from, to } = view.state.selection.main;
  if (view.state.doc.lineAt(from).number !== view.state.doc.lineAt(to).number) return indentMore(view);
  view.dispatch(view.state.replaceSelection(indentFor(language)), { scrollIntoView: true, userEvent: 'input' });
  return true;
}

function toDiagnostics(state: EditorState, items: EditorDiagnostic[]): Diagnostic[] {
  return items
    .filter((item) => Number.isInteger(item.line) && item.line >= 1)
    .map((item) => {
      const line = state.doc.line(Math.min(item.line, state.doc.lines));
      return { from: line.from, to: Math.max(line.to, line.from), severity: item.severity, message: item.message };
    });
}

export interface EditorInstance {
  apply(command: EditorCommand): void;
  destroy(): void;
}

export function createEditor(parent: HTMLElement, config: EditorConfig, emit: (event: EditorEvent) => void): EditorInstance {
  const look = new Compartment();
  let theme = config.theme;
  let fontSize = config.fontSize;
  let language = config.language;
  let documentKey = config.documentKey;
  let changeTimer: ReturnType<typeof setTimeout> | null = null;

  const flushChange = () => {
    if (!changeTimer) return;
    clearTimeout(changeTimer);
    changeTimer = null;
    emit({ type: 'change', documentKey, value: view.state.doc.toString() });
  };

  const makeState = (value: string, next: EditorLanguage) =>
    EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        indentOnInput(),
        indentUnit.of(indentFor(next)),
        EditorState.tabSize.of(indentFor(next).length),
        bracketMatching(),
        closeBrackets(),
        // Enter keeps adding a new line until a suggestion is deliberately chosen.
        autocompletion({ icons: false, selectOnOpen: false, maxRenderedOptions: 20 }),
        lintGutter(),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          autocorrect: 'off',
          autocapitalize: 'off',
          autocomplete: 'off',
          spellcheck: 'false',
          'aria-label': config.label,
        }),
        keymap.of([
          { key: 'Tab', run: (target) => pressTab(target, next) },
          { key: 'Shift-Tab', run: indentLess },
          ...closeBracketsKeymap,
          ...completionKeymap,
          ...historyKeymap,
          ...defaultKeymap,
        ]),
        languageSupport(next),
        look.of(appearance(theme, fontSize)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            if (changeTimer) clearTimeout(changeTimer);
            changeTimer = setTimeout(flushChange, CHANGE_DELAY_MS);
          }
          if (update.focusChanged) {
            if (!update.view.hasFocus) flushChange();
            emit({ type: 'focus', focused: update.view.hasFocus });
          }
        }),
      ],
    });

  const view = new EditorView({ parent, state: makeState(config.value, language) });
  emit({ type: 'ready' });

  return {
    apply(command) {
      switch (command.type) {
        case 'insert': {
          if (command.text.length === 1 && command.cursorOffset === undefined) {
            const bracket = insertBracket(view.state, command.text);
            if (bracket) {
              view.dispatch(bracket, { scrollIntoView: true, userEvent: 'input.type' });
              break;
            }
          }
          const offset = command.cursorOffset ?? 0;
          view.dispatch(
            view.state.changeByRange((range) => ({
              changes: { from: range.from, to: range.to, insert: command.text },
              range: EditorSelection.cursor(range.from + command.text.length + offset),
            })),
            { scrollIntoView: true, userEvent: 'input.type' },
          );
          break;
        }
        case 'tab':
          pressTab(view, language);
          break;
        case 'undo':
          undo(view);
          break;
        case 'redo':
          redo(view);
          break;
        case 'move':
          if (command.direction === 'left') cursorCharLeft(view);
          else cursorCharRight(view);
          break;
        case 'focus':
          view.focus();
          return;
        case 'load':
          // Typing from the last moments still belongs to the document being left.
          flushChange();
          documentKey = command.documentKey;
          language = command.language;
          view.setState(makeState(command.value, language));
          return;
        case 'appearance':
          theme = command.theme;
          fontSize = command.fontSize;
          view.dispatch({ effects: look.reconfigure(appearance(theme, fontSize)) });
          return;
        case 'diagnostics':
          view.dispatch(setDiagnostics(view.state, toDiagnostics(view.state, command.items)));
          return;
      }
      view.focus();
    },
    destroy() {
      flushChange();
      view.destroy();
    },
  };
}
