import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

import { useAppStore } from '@/state/app-store';
import type { EditorCommand, EditorDiagnostic, EditorLanguage, EditorTheme } from '@/types/editor';

export type CodeEditorHandle = {
  insert(text: string, cursorOffset?: number): void;
  tab(): void;
  undo(): void;
  redo(): void;
  move(direction: 'left' | 'right'): void;
  focus(): void;
};

export type CodeEditorProps = {
  ref?: Ref<CodeEditorHandle>;
  /** Changing this loads `value` as a new document with fresh undo history. */
  documentKey: string;
  value: string;
  language: EditorLanguage;
  theme?: EditorTheme;
  diagnostics?: EditorDiagnostic[];
  label: string;
  /** The key says which document changed, even if another has since opened. */
  onChange: (value: string, documentKey: string) => void;
  onFocusChange?: (focused: boolean) => void;
};

export function useEditorFontSize() {
  const { state } = useAppStore();
  return state.settings.largeText ? 16 : 14;
}

/** Keeps a mounted editor in step with its props, on both phone and web. */
export function useEditorSync(props: CodeEditorProps, send: (command: EditorCommand) => void, ready: boolean) {
  const { ref, documentKey, value, language, theme = 'dark', diagnostics } = props;
  const fontSize = useEditorFontSize();
  const loaded = useRef(documentKey);

  useImperativeHandle(
    ref,
    () => ({
      insert: (text, cursorOffset) => send({ type: 'insert', text, cursorOffset }),
      tab: () => send({ type: 'tab' }),
      undo: () => send({ type: 'undo' }),
      redo: () => send({ type: 'redo' }),
      move: (direction) => send({ type: 'move', direction }),
      focus: () => send({ type: 'focus' }),
    }),
    [send],
  );

  useEffect(() => {
    if (!ready || loaded.current === documentKey) return;
    loaded.current = documentKey;
    send({ type: 'load', documentKey, value, language });
  }, [ready, documentKey, value, language, send]);

  useEffect(() => {
    if (ready) send({ type: 'appearance', theme, fontSize });
  }, [ready, theme, fontSize, send]);

  useEffect(() => {
    if (ready) send({ type: 'diagnostics', items: diagnostics ?? [] });
  }, [ready, diagnostics, documentKey, send]);

  return { theme, fontSize };
}
