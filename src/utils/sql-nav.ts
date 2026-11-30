import { router } from 'expo-router';

import { findSqlProblem, sqlNodeForLesson, sqlNodeForProblem, sqlUnits } from '@/data/sql';
import { sqlStore } from '@/services/mock/sqlProgressStore';
import type { PathNode, PathNodeDef } from '@/types/dsa';
import { buildPath } from '@/utils/dsa-rules';

import type { NextStep } from './dsa-nav';

/** Opens the screen for a SQL Quest node. */
export function openSqlNode(node: PathNodeDef, replace = false) {
  const go = replace ? router.replace : router.push;
  if (node.kind === 'lesson' && node.lessonId) go({ pathname: '/sql/lesson/[id]', params: { id: node.lessonId } });
  else if (node.kind === 'checkpoint') go({ pathname: '/sql/checkpoint/[nodeId]', params: { nodeId: node.id } });
  else if (node.problemIds?.[0]) go({ pathname: '/sql/problem/[id]', params: { id: node.problemIds[0] } });
}

function nextNodeAfter(current: PathNodeDef | null): PathNode | null {
  if (!current) return null;
  const unit = buildPath(sqlUnits, sqlStore.get(), Date.now()).find((u) => u.nodes.some((node) => node.id === current.id));
  if (!unit) return null;
  const start = unit.nodes.findIndex((node) => node.id === current.id);
  return unit.nodes.slice(start + 1).find((node) => node.status === 'current' || node.status === 'available') ?? null;
}

export function nextAfterSqlLesson(lessonId: string): NextStep | null {
  const next = nextNodeAfter(sqlNodeForLesson(lessonId));
  return next ? { title: next.title, open: () => openSqlNode(next, true) } : null;
}

/** The rest of a checkpoint comes first, then the next step in the unit. */
export function nextAfterSqlProblem(problemId: string): NextStep | null {
  const node = sqlNodeForProblem(problemId);
  if (node?.kind === 'checkpoint') {
    const { solved } = sqlStore.get();
    const remaining = node.problemIds?.find((id) => id !== problemId && !solved[id]);
    if (remaining) {
      return {
        title: findSqlProblem(remaining)?.title ?? remaining,
        open: () => router.replace({ pathname: '/sql/problem/[id]', params: { id: remaining } }),
      };
    }
  }
  const next = nextNodeAfter(node);
  return next ? { title: next.title, open: () => openSqlNode(next, true) } : null;
}
