/** Entry point of the editor bundle that phones load inside a WebView. */
import type { EditorCommand, EditorConfig, EditorEvent } from '../types/editor';

import { createEditor, type EditorInstance } from './core';

type Host = Window & {
  ReactNativeWebView?: { postMessage(message: string): void };
  __educloudEditor?: { init(config: EditorConfig): void; apply(command: EditorCommand): void };
};

const host = window as unknown as Host;
const post = (event: EditorEvent) => host.ReactNativeWebView?.postMessage(JSON.stringify(event));
let editor: EditorInstance | null = null;

host.__educloudEditor = {
  init(config) {
    if (editor) return;
    editor = createEditor(document.getElementById('editor') as HTMLElement, config, post);
  },
  apply(command) {
    editor?.apply(command);
  },
};

post({ type: 'boot' });
