import { router } from 'expo-router';

import { dsaUnits, findProblem, nodeForLesson, nodeForProblem } from '@/data/dsa';
import { dsaStore } from '@/services/mock/dsaProgressStore';
import type { PathNode, PathNodeDef } from '@/types/dsa';
import { buildPath } from '@/utils/dsa-rules';

/** Opens the screen for a path node. */
export function openNode(node: PathNodeDef, replace = false) {
  const go = replace ? router.replace : router.push;
  if (node.kind === 'lesson' && node.lessonId) go({ pathname: '/dsa/lesson/[id]', params: { id: node.lessonId } });
  else if (node.kind === 'checkpoint') go({ pathname: '/dsa/checkpoint/[nodeId]', params: { nodeId: node.id } });
  else if (node.problemIds?.[0]) go({ pathname: '/dsa/problem/[id]', params: { id: node.problemIds[0] } });
}

/** The next unfinished step in the same unit, if there is one. */
export function nextNodeAfter(current: PathNodeDef | null): PathNode | null {
  if (!current) return null;
  const unit = buildPath(dsaUnits, dsaStore.get(), Date.now()).find((u) => u.nodes.some((node) => node.id === current.id));
  if (!unit) return null;
  const start = unit.nodes.findIndex((node) => node.id === current.id);
  return unit.nodes.slice(start + 1).find((node) => node.status === 'current' || node.status === 'available') ?? null;
}

export const nextAfterLesson = (lessonId: string) => nextNodeAfter(nodeForLesson(lessonId));

export type NextStep = { title: string; open: () => void };

/** The rest of a checkpoint comes first, then the next step in the unit. */
export function nextAfterProblem(problemId: string): NextStep | null {
  const node = nodeForProblem(problemId);
  if (node?.kind === 'checkpoint') {
    const { solved } = dsaStore.get();
    const remaining = node.problemIds?.find((id) => id !== problemId && !solved[id]);
    if (remaining) {
      return {
        title: findProblem(remaining)?.title ?? remaining,
        open: () => router.replace({ pathname: '/dsa/problem/[id]', params: { id: remaining } }),
      };
    }
  }
  const next = nextNodeAfter(node);
  return next ? { title: next.title, open: () => openNode(next, true) } : null;
}

export function formatWait(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
}
