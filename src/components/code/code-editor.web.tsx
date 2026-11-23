import { useCallback, useEffect, useRef, useState } from 'react';

import { createEditor, type EditorInstance } from '@/editor/core';
import type { EditorCommand, EditorEvent } from '@/types/editor';

import { useEditorFontSize, useEditorSync, type CodeEditorProps } from './editor-sync';

/** Web version: CodeMirror renders directly in the page. */
export function CodeEditor(props: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorInstance | null>(null);
  const [ready, setReady] = useState(false);
  const fontSize = useEditorFontSize();
  const latest = useRef({ props, fontSize });

  useEffect(() => {
    latest.current = { props, fontSize };
  });

  const send = useCallback((command: EditorCommand) => editor.current?.apply(command), []);
  useEditorSync(props, send, ready);

  useEffect(() => {
    if (!host.current) return;
    const { props: current, fontSize: size } = latest.current;
    const emit = (event: EditorEvent) => {
      if (event.type === 'change') latest.current.props.onChange(event.value, event.documentKey);
      else if (event.type === 'focus') latest.current.props.onFocusChange?.(event.focused);
    };
    editor.current = createEditor(
      host.current,
      { documentKey: current.documentKey, value: current.value, language: current.language, theme: current.theme ?? 'dark', fontSize: size, label: current.label },
      emit,
    );
    setReady(true);
    return () => {
      editor.current?.destroy();
      editor.current = null;
    };
  }, []);

  return <div ref={host} style={{ flex: 1, minHeight: 0, minWidth: 0, height: '100%', overflow: 'hidden' }} />;
}
