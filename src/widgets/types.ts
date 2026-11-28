/** What the app pushes into the home screen widgets. Plain data only, so a widget can render it. */
export type StreakProps = { streak: number; xp: number; level: string; toNext: number };
export type ContinueProps = { lesson: string; course: string; done: number; total: number; streak: number };
/** `grid` is 12 weeks x 7 days, one digit per day (0 to 4), oldest week first, Monday first. */
export type HeatmapProps = { grid: string; active: number; hours: string; streak: number };
export type ProfileProps = { name: string; initial: string; level: string; rank: string; xp: number; streak: number; badges: number; coins: number };
export type WidgetSnapshot = StreakProps & ContinueProps & HeatmapProps & ProfileProps;
