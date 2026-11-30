import { sendJson } from '../lib/web.mjs';
import { celebrity, premiere, printing } from './core-models.mjs';
import { corePage } from './core-page.mjs';

function practice({ model, traffic, ...settings }) {
  const modes = new Set([...settings.modes.map(([id]) => id), ...Object.values(traffic).flat()]);
  return {
    id: settings.id,
    seed: async () => {},
    page: corePage(settings),
    api({ env }) {
      const design = env.SIMULATION_DESIGN ?? '{}';
      const choices = JSON.parse(design);
      const results = new Map();
      return async (req, res, url) => {
        const grade = url.pathname === '/api/outcome';
        if (req.method !== 'GET' || (!grade && url.pathname !== '/api/replay')) return false;
        const mode = url.searchParams.get('mode');
        if (!modes.has(mode)) return sendJson(res, 400, { error: 'Choose a workload.' });
        if (!results.has(mode)) results.set(mode, model(choices, mode));
        const result = results.get(mode);
        return sendJson(res, 200, grade ? { outcome: result.outcome } : { design, result });
      };
    },
    crowd: {
      async journey(visit, { level }) {
        const workloads = traffic[level] ?? traffic.calm;
        let outcome = 'good';
        for (const mode of workloads) {
          const response = await visit.step('GET', '/api/outcome?mode=' + mode, { tries: 1 });
          if (response.status !== 200 || response.json?.outcome === 'failed') return 'failed';
          if (response.json?.outcome === 'slow') outcome = 'slow';
        }
        return outcome;
      },
    },
  };
}

export const coreSubjects = [
  practice({
    id: 'premiere-night', model: premiere, brand: 'Uptime Cinema', title: 'Premiere Night',
    description: 'Play a short animated film. Follow each segment as network conditions change.',
    inspector: 'Playback on your phone', action: 'Play film',
    modes: [['premiere', 'Premiere rush'], ['mobile', 'Weak mobile data'], ['peak', 'Both at once']],
    traffic: { calm: ['calm'], busy: ['premiere'], peak: ['peak'] },
  }),
  practice({
    id: 'celebrity-hotspot', model: celebrity, brand: 'Uptime Social', title: 'Celebrity Hotspot',
    description: 'Send two test requests, one to a viral post and one to an ordinary post, while fans do the same.',
    inspector: 'Database shard queues', action: 'Start rush',
    modes: [['reads', 'Read rush'], ['likes', 'Like rush']],
    traffic: { calm: ['calm'], busy: ['busy'], peak: ['reads', 'likes'] },
  }),
  practice({
    id: 'print-shop', model: printing, brand: 'Uptime Campus Print', title: 'Print Shop',
    description: 'Send a 60-page project and three one-page forms to the same printer.',
    inspector: 'Printer and waiting jobs', action: 'Send print jobs',
    modes: [['calm', 'Project and three forms'], ['peak', 'Keep adding forms']],
    traffic: { calm: ['calm'], busy: ['busy'], peak: ['peak'] },
  }),
];
