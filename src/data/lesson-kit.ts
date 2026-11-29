import type { LessonSection } from '@/types/lesson';

/** A quick check inside a lesson: [question, options, index of the right option, why]. */
export type Check = [prompt: string, options: string[], answer: number, why: string];

/**
 * Every lesson in every course is written in this one shape, so they all feel the same:
 * the idea, a quick check, then examples, a second check, and one thing to remember.
 * Content, then a question, then content, then a question: that rhythm is what makes it stick.
 */
export interface Lesson {
  /** The question the student asks to start. */
  ask: string;
  idea: string;
  /** A real-life comparison that makes the idea stick. */
  like?: [title: string, body: string];
  /** A first check straight after the idea. */
  x0?: Check;
  /** Show the examples as code notes instead of terminal commands (for HTML, CSS, JavaScript, SQL). */
  code?: boolean;
  /** Commands to look at, each with a one-line explanation. */
  cmds?: [command: string, explain: string][];
  /** Short points that sum the lesson up. */
  points?: string[];
  /** A second check after the examples. */
  x?: Check;
  tip: string;
  /** An optional extra challenge. */
  secret?: string;
}

const exercise = ([prompt, options, answer, explanation]: Check) => ({ type: 'exercise' as const, prompt, options, answer, explanation });

/** Real commands get a terminal line. Keys, paths and patterns are shown as a labelled note instead. */
const isCommand = (text: string) => /^[a-z][\w./*-]*(\s|=|$)/.test(text);

export function buildLesson(l: Lesson): LessonSection[] {
  const sections: LessonSection[] = [
    {
      heading: 'The idea',
      ask: l.ask,
      blocks: [
        { type: 'text', body: l.idea },
        ...(l.like ? [{ type: 'analogy' as const, title: l.like[0], body: l.like[1] }] : []),
        ...(l.x0 ? [exercise(l.x0)] : []),
      ],
    },
  ];
  if (l.cmds || l.points || l.x) {
    sections.push({
      heading: 'See it work',
      ask: 'Can you show me?',
      blocks: [
        ...(l.cmds ?? []).map(([command, explain]) =>
          !l.code && isCommand(command) ? ({ type: 'command' as const, command, explain }) : ({ type: 'analogy' as const, title: command, body: explain }),
        ),
        ...(l.points ? [{ type: 'steps' as const, title: 'Key points', items: l.points }] : []),
        ...(l.x ? [exercise(l.x)] : []),
      ],
    });
  }
  sections.push({
    heading: 'Remember',
    blocks: [
      { type: 'tip', body: l.tip },
      ...(l.secret ? [{ type: 'analogy' as const, title: 'Secret mission', body: l.secret }] : []),
    ],
  });
  return sections;
}

export const buildAll = (lessons: Record<string, Lesson>): Record<string, LessonSection[]> =>
  Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, buildLesson(l)]));
