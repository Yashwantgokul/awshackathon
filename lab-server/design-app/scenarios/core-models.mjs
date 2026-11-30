/** Quarter-second steps in a seven-segment video trace. Rates are illustrative Mbps. */
export function premiere(design, mode) {
  const edge = design.delivery === 'edge';
  const segments = [];
  const frames = [];
  let size = 0, remaining = 0, downloaded = 0, played = 0, startup = null, stalls = 0, bytes = 0;
  for (let tick = 1; tick <= 200 && played < 14; tick += 1) {
    const time = tick / 4;
    const weak = (mode === 'mobile' || mode === 'peak') && time >= 2 && time < 12;
    const rush = mode === 'premiere' || mode === 'peak';
    const bandwidth = Math.min(weak ? 1.55 : 8, rush && !edge ? 1.6 : 9);
    if (!remaining && downloaded < 14) {
      size = design.quality === 'adaptive' && bandwidth < 3 ? 2 : 7;
      remaining = size;
      segments.push({ start: time, quality: size === 7 ? '720p' : '360p' });
    }
    if (remaining) {
      const transfer = Math.min(remaining, bandwidth / 4);
      remaining -= transfer;
      bytes += transfer;
      if (remaining < 0.00001) {
        remaining = 0;
        downloaded += 2;
        segments.at(-1).finish = time;
      }
    }
    if (startup === null && downloaded >= (design.buffer === 'large' ? 6 : 2)) startup = time;
    const stalled = startup !== null && downloaded <= played;
    if (stalled) stalls += 0.25;
    if (startup !== null && !stalled) played += 0.25;
    frames.push({
      time, played, buffer: Math.max(0, downloaded - played), stalls, startup, weak, stalled,
      quality: segments[Math.min(Math.floor(played / 2), segments.length - 1)].quality,
    });
  }
  return {
    frames, segments, source: edge ? 'Nearby edge' : 'Origin',
    metrics: [
      ['Startup', startup === null ? 'Timed out' : startup + ' s'],
      ['Rebuffering', stalls + ' s'],
      ['Downloaded', (bytes / 8).toFixed(1) + ' MB'],
    ],
    outcome: played < 14 ? 'failed' : startup <= 2 && stalls === 0 ? 'good' : 'slow',
  };
}

/** Each shard is a separate FIFO queue with the same processing capacity. */
export function celebrity(design, mode) {
  const count = Number(design.shards) || 2;
  const available = Array(count).fill(0);
  const writes = new Set();
  const events = [];
  let cacheHits = 0;
  const volume = mode === 'calm' ? 12 : mode === 'busy' ? 36 : 120;
  const reads = mode === 'reads' || mode === 'calm';
  const input = Array.from({ length: volume }, (_, i) => ({
    time: i * 0.045, post: i % 10 === 0 ? 'ordinary' : 'viral',
    user: i % 13 === 0 ? 1 : i, read: reads || mode !== 'likes' && i % 2 === 0,
  }));
  input.push({ time: 4, post: 'viral', user: -1, read: reads, yours: true });
  input.push({ time: 4, post: 'ordinary', user: -1, read: reads, yours: true });
  input.sort((a, b) => a.time - b.time);
  for (const item of input) {
    const { post, user, read, time } = item;
    const cache = read && post === 'viral' && design.reads === 'cache' && !item.yours && user % 15 !== 0;
    const ownHit = read && post === 'viral' && design.reads === 'cache' && item.yours;
    if (cache || ownHit) {
      cacheHits += 1;
      events.push({ ...item, shard: null, start: time, end: time + 0.04, added: false });
      continue;
    }
    const shard = !read && design.likes === 'bucket'
      ? Math.abs(user) % count : post === 'viral' ? 0 : 1;
    const start = Math.max(time, available[shard]);
    const end = start + (read ? 0.115 : 0.14);
    available[shard] = end;
    const key = post + ':' + user;
    const added = !read && !writes.has(key);
    if (added) writes.add(key);
    events.push({ ...item, shard, start, end, added });
  }
  const probes = events.filter((item) => item.yours);
  const last = Math.ceil(Math.max(...available, ...probes.map((item) => item.end)) * 4);
  const frames = Array.from({ length: last + 1 }, (_, i) => {
    const time = i / 4;
    return {
      time,
      queues: available.map((_, shard) => events.filter((event) => event.shard === shard && event.time <= time && event.end > time).length),
      likes: events.filter((event) => event.added && event.post === 'viral' && event.end <= time).length,
    };
  });
  const waits = probes.map((item) => item.end - item.time);
  return {
    frames, events, probes,
    metrics: [['Viral response', waits[0].toFixed(2) + ' s'], ['Ordinary response', waits[1].toFixed(2) + ' s'], ['Cache hits', String(cacheHits)]],
    outcome: waits[0] <= 1 ? 'good' : 'slow',
  };
}

/** A single non-preemptive printer at 6 pages/second. Aging only affects the next selection. */
export function printing(design, mode) {
  const jobs = [
    { name: 'Project', pages: 60, arrival: 0 },
    ...[1, 2, 3].map((n) => ({ name: 'Form ' + n, pages: 1, arrival: 0 })),
  ];
  const arrivals = mode === 'peak' ? 66 : mode === 'busy' ? 24 : 0;
  for (let i = 0; i < arrivals; i += 1) {
    jobs.push({ name: 'Form ' + (i + 4), pages: 1, arrival: (i + 1) * 0.15 });
  }
  const pending = [...jobs];
  const results = [];
  let time = 0;
  while (pending.length) {
    const ready = pending.filter((job) => job.arrival <= time + 0.00001);
    if (!ready.length) {
      time = pending[0].arrival;
      continue;
    }
    const aged = design.schedule === 'aging' && ready.find((job) => time - job.arrival >= 5 - 0.00001);
    const next = aged || (design.schedule === 'fifo'
      ? ready[0] : ready.reduce((best, job) => job.pages < best.pages ? job : best));
    pending.splice(pending.indexOf(next), 1);
    const end = time + next.pages / 6;
    results.push({ ...next, start: time, end });
    time = end;
  }
  const project = results.find((job) => job.pages === 60);
  const forms = Math.max(...results.filter((job) => ['Form 1', 'Form 2', 'Form 3'].includes(job.name)).map((job) => job.end));
  const frames = Array.from({ length: Math.ceil(time * 4) + 1 }, (_, i) => {
    const at = i / 4;
    const active = results.find((job) => job.start <= at && job.end > at);
    return {
      time: at, active: active?.name ?? '', printed: active ? Math.floor((at - active.start) * 6) : 0,
      pages: active?.pages ?? 0, done: results.filter((job) => job.end <= at).length,
      next: results.filter((job) => job.arrival <= at && job.start > at).map((job) => job.name),
      projectWaiting: project.start > at,
    };
  });
  return {
    frames, jobs: results,
    metrics: [['First three forms done', forms.toFixed(1) + ' s'], ['Project starts', project.start.toFixed(1) + ' s'], ['All jobs printed', time.toFixed(1) + ' s']],
    outcome: forms <= 3 && project.start <= 5.001 ? 'good' : 'slow',
  };
}
