import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CodeSnippet } from '@/types/code-runner';
import type { WebAsset, WebProject } from '@/types/web-lab';

/**
 * Local-first storage for code. Account sync plugs in here once the
 * DynamoDB-backed project API exists.
 */
const PROJECT_PREFIX = 'educloud.web.project.';
const ASSET_PREFIX = 'educloud.web.assets.';
const COMPLETED_KEY = 'educloud.web.completed';
const SNIPPETS_KEY = 'educloud.ide.snippets';
const SITE_TOKEN_KEY = 'educloud.sites.owner';
const MAX_ASSET_CHARS = 3 * 1024 * 1024;

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const loadProject = (id: string) => readJson<WebProject>(`${PROJECT_PREFIX}${id}`);
export const saveProject = (project: WebProject) => AsyncStorage.setItem(`${PROJECT_PREFIX}${project.id}`, JSON.stringify(project));

export const loadAssets = async (projectId: string) => (await readJson<WebAsset[]>(`${ASSET_PREFIX}${projectId}`)) ?? [];

/** Returns false when the project has no room for this image. */
export async function addAsset(projectId: string, asset: WebAsset) {
  const assets = await loadAssets(projectId);
  const next = [...assets, asset];
  if (next.reduce((sum, a) => sum + a.base64.length, 0) > MAX_ASSET_CHARS) return null;
  await AsyncStorage.setItem(`${ASSET_PREFIX}${projectId}`, JSON.stringify(next));
  return next;
}

export const loadCompletedSteps = async () => (await readJson<string[]>(COMPLETED_KEY)) ?? [];
export async function markStepCompleted(stepId: string) {
  const done = await loadCompletedSteps();
  if (!done.includes(stepId)) await AsyncStorage.setItem(COMPLETED_KEY, JSON.stringify([...done, stepId]));
}

export const loadSnippets = async () => (await readJson<CodeSnippet[]>(SNIPPETS_KEY)) ?? [];
export const saveSnippets = (snippets: CodeSnippet[]) => AsyncStorage.setItem(SNIPPETS_KEY, JSON.stringify(snippets));

export const loadSiteToken = () => AsyncStorage.getItem(SITE_TOKEN_KEY);
export const saveSiteToken = (token: string) => AsyncStorage.setItem(SITE_TOKEN_KEY, token);
