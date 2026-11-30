export type EditorLanguage = 'html' | 'css' | 'javascript' | 'python' | 'c' | 'cpp' | 'java' | 'sql';
export type EditorTheme = 'light' | 'dark';

export interface EditorDiagnostic {
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface EditorConfig {
  documentKey: string;
  value: string;
  language: EditorLanguage;
  theme: EditorTheme;
  fontSize: number;
  label: string;
}

/** Messages sent from React Native to the editor. */
export type EditorCommand =
  | { type: 'insert'; text: string; cursorOffset?: number }
  | { type: 'tab' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'move'; direction: 'left' | 'right' }
  | { type: 'focus' }
  | { type: 'load'; documentKey: string; value: string; language: EditorLanguage }
  | { type: 'appearance'; theme: EditorTheme; fontSize: number }
  | { type: 'diagnostics'; items: EditorDiagnostic[] };

/** Messages sent from the editor to React Native. */
export type EditorEvent =
  | { type: 'boot' }
  | { type: 'ready' }
  | { type: 'change'; documentKey: string; value: string }
  | { type: 'focus'; focused: boolean };
