import type { LanguageCode } from './user';

export type Localized = Record<LanguageCode, string>;
export type WebFileName = 'index.html' | 'style.css' | 'script.js';
export type WebFiles = Record<WebFileName, string>;

/** An image kept with a project, as raw base64 JPEG. */
export interface WebAsset {
  name: string;
  base64: string;
}

export interface WebProject {
  id: string;
  title: string;
  lessonId: string | null;
  files: WebFiles;
  updatedAt: number;
}

/** A small assertion that runs inside the preview. It returns true when met. */
export interface WebCheck {
  id: string;
  label: Localized;
  hint: Localized;
  code: string;
}

export interface WebLabStep {
  id: string;
  lessonId: string;
  number: number;
  title: Localized;
  concepts: string;
  goal: Localized;
  starter: WebFiles;
  checks: WebCheck[];
}

export interface CheckResult {
  id: string;
  passed: boolean;
}

export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error';

export interface ConsoleEntry {
  id: number;
  level: ConsoleLevel;
  text: string;
  /** A plain-language explanation of a common error. */
  friendly?: string;
  file?: string;
  line?: number;
}

export type PreviewMessage =
  | { type: 'console'; level: ConsoleLevel; text: string }
  | { type: 'error'; message: string; file?: string; line?: number }
  | { type: 'check-results'; results: CheckResult[] };

export type PreviewDevice = 'phone' | 'desktop';

export type PreviewFrameProps = {
  doc: string;
  nonce: string;
  device: PreviewDevice;
  onMessage: (message: PreviewMessage) => void;
};

export type DeployStatus = 'live' | 'held' | 'offline';

export interface DeployFile {
  path: string;
  contentType: string;
  /** Text content, or base64 when `encoding` is base64. */
  body: string;
  encoding: 'text' | 'base64';
}

export interface DeployResult {
  siteId: string;
  url: string;
  version: number;
  status: DeployStatus;
  reasons: string[];
}

export interface SiteVersion {
  version: number;
  fileCount: number;
  sizeBytes: number;
  deployedAt: number;
  status: 'published' | 'held';
}

export interface DeployedSite {
  siteId: string;
  url: string;
  status: DeployStatus;
  liveVersion: number | null;
  versions: SiteVersion[];
}
