const pad = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const level = (m: number) => (m <= 0 ? 0 : m < 10 ? 1 : m < 20 ? 2 : m < 35 ? 3 : 4);

/** Same grid as the Progress heatmap: 12 weeks, Monday first, oldest week first, one digit (0 to 4) per day. */
export function heatmapGrid(history: Record<string, number>, weeks = 12) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7);
  let grid = '';
  let active = 0;
  let minutes = 0;
  for (let i = 0; i < weeks * 7; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const m = date > today ? 0 : (history[key(date)] ?? 0);
    if (m > 0) {
      active += 1;
      minutes += m;
    }
    grid += String(level(m));
  }
  const hours = minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
  return { grid, active, hours };
}
