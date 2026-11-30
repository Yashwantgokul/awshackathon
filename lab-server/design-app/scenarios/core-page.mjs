const styles = `
  * { box-sizing:border-box; }
  body { margin:0; background:#ecf1f5; color:#14263c; font:15px/1.45 system-ui,sans-serif; }
  header { background:#133458; color:#fff; padding:14px 18px; }
  header strong { display:block; font-size:20px; }
  header small { color:#dbe8f5; }
  .strip { background:#fff6e3; border-bottom:1px solid #e9d5a7; padding:10px 18px; }
  main { width:min(100%, 690px); margin:auto; padding:14px; }
  section { background:white; border:1px solid #d8e2eb; border-radius:17px; padding:14px; margin-bottom:12px; }
  h1,h2,p { margin:0 0 8px; }
  h1 { font-size:20px; } h2 { font-size:17px; }
  button { border:1px solid #d8e2eb; color:inherit; background:white; border-radius:24px; min-height:44px; padding:8px 13px; font:inherit; font-weight:700; cursor:pointer; }
  button[aria-pressed=true], #run { background:#08728b; color:#fff; border-color:#08728b; }
  button:disabled { opacity:.6; cursor:default; }
  .buttons,.row { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
  .stage { position:relative; overflow:hidden; background:#112237; border-radius:12px; margin:10px 0; }
  canvas { display:block; width:100%; aspect-ratio:16/9; }
  #overlay { position:absolute; inset:0; display:grid; place-items:center; color:white; background:#0d192584; font-weight:800; }
  #overlay[hidden] { display:none; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(108px,1fr)); gap:8px; margin:8px 0; }
  .tile { background:#eef3f7; padding:9px; border-radius:9px; overflow-wrap:anywhere; }
  .tile strong { display:block; font-size:17px; }
  .dark { background:#111d30; color:white; }
  .dark .tile { background:#223049; }
  .dark small { color:#d0dfed; }
  progress, meter { width:100%; accent-color:#08728b; }
  ol { margin:0; padding-left:22px; }
  li { padding:3px 0; overflow-wrap:anywhere; }
  footer { text-align:center; color:#445973; font-size:12px; }
`;

function browser({ id, modes }) {
  const get = (id) => document.getElementById(id);
  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };
  const tiles = (container, pairs) => {
    get(container).replaceChildren(...pairs.map(([label, value]) => {
      const tile = node('div', null, 'tile');
      tile.append(node('strong', value), node('small', label));
      return tile;
    }));
  };
  const log = (lines) => get('log').replaceChildren(...lines.map((line) => node('li', line)));
  const seconds = (n) => n.toFixed(1) + ' s';
  let mode = modes[0][0];
  let timer;
  let resume;
  let generation = 0;
  let pending = false;
  let history = {};
  try { history = JSON.parse(sessionStorage.getItem('core-lab:' + location.pathname) ?? '{}'); } catch { /* storage may be disabled */ }

  const buttons = modes.map(([key, label]) => {
    const button = node('button', label);
    button.setAttribute('aria-pressed', String(key === mode));
    button.onclick = () => {
      if (pending) return;
      mode = key;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      void run();
    };
    return button;
  });
  get('modes').append(...buttons);

  function movie(frame) {
    const canvas = get('film');
    const width = frame.quality === '360p' ? 160 : 640;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = width * 9 / 16;
    }
    const ctx = canvas.getContext('2d');
    const height = canvas.height;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#213d75');
    sky.addColorStop(1, '#ffb685');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#ffdd97';
    ctx.beginPath();
    ctx.arc(width * 0.73, height * 0.36, height * 0.13, 0, Math.PI * 2);
    ctx.fill();
    for (let layer = 0; layer < 3; layer += 1) {
      ctx.fillStyle = ['#6475a3', '#354d78', '#132a43'][layer];
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += width / 80) {
        const y = 0.7 + layer * 0.08 + Math.sin(x / width * (8 + layer * 4) + frame.played * (0.35 + layer * 0.3)) * 0.11;
        ctx.lineTo(x, height * y);
      }
      ctx.lineTo(width, height);
      ctx.fill();
    }
    ctx.fillStyle = '#fff4d6';
    ctx.font = 'bold ' + width / 13 + 'px system-ui';
    ctx.fillText('The Last Train', width * 0.075, height * 0.37);
    get('overlay').textContent = frame.stalled ? 'Buffering…' : 'Starting…';
    get('overlay').hidden = frame.startup !== null && !frame.stalled;
    get('progress').max = 14;
    get('progress').value = frame.played;
  }

  function render(result, frame, complete) {
    get('elapsed').textContent = seconds(frame.time) + (complete ? ' · Replay complete' : ' · Replay running');
    if (id === 'premiere-night') {
      movie(frame);
      get('state').textContent = (frame.weak ? 'Weak mobile data' : 'Normal mobile data') + ' · ' + result.source + ' · ' + frame.quality;
      tiles('live', [['Playback', seconds(frame.played)], ['Buffered', seconds(frame.buffer)], ['Stalled', seconds(frame.stalls)]]);
      log(result.segments.filter((s) => s.start <= frame.time).slice(-4).map((s) =>
        s.quality + ' segment · ' + (s.finish <= frame.time ? 'arrived at ' + seconds(s.finish) : 'downloading')));
    } else if (id === 'celebrity-hotspot') {
      get('state').textContent = frame.likes + ' unique likes on the viral post';
      tiles('live', frame.queues.map((count, i) => ['Shard ' + (i + 1), count + ' in queue']));
      for (const [i, tile] of Array.from(get('live').children).entries()) {
        const meter = node('meter');
        meter.max = 80;
        meter.value = frame.queues[i];
        meter.setAttribute('aria-label', 'Shard ' + (i + 1) + ' queue length');
        tile.append(meter);
      }
      log(result.probes.map((probe) => {
        const label = probe.post === 'viral' ? 'Viral post' : 'Ordinary post';
        if (probe.time > frame.time) return label + ' · Your request starts at 4 s';
        if (probe.end > frame.time) return label + ' · Waiting for ' + (probe.shard === null ? 'cache' : 'shard ' + (probe.shard + 1));
        return label + ' · ' + (probe.read ? 'Opened' : 'Like saved') + ' in ' + seconds(probe.end - probe.time);
      }));
    } else {
      get('state').textContent = frame.active ? 'Printing ' + frame.active : complete ? 'Printer idle' : 'Choosing next job';
      get('progress').max = frame.pages || 1;
      get('progress').value = frame.printed;
      tiles('live', [['Current job', frame.active ? frame.printed + '/' + frame.pages + ' pages' : 'Idle'], ['Jobs printed', String(frame.done)], ['Waiting', String(frame.next.length)]]);
      log([
        frame.projectWaiting ? 'Project is in the queue' : 'Project has reached the printer',
        'Waiting: ' + (frame.next.slice(0, 5).join(', ') || 'None') + (frame.next.length > 5 ? ' and ' + (frame.next.length - 5) + ' more' : ''),
        ...result.jobs.filter((j) => j.end <= frame.time).slice(-3).map((j) => j.name + ' finished at ' + seconds(j.end)),
      ]);
    }
  }

  async function run() {
    const current = ++generation;
    const selected = mode;
    clearInterval(timer);
    resume = undefined;
    get('pause').disabled = true;
    get('pause').textContent = 'Pause replay';
    pending = true;
    get('run').disabled = true;
    get('status').textContent = 'Loading the deployed design…';
    get('summary').hidden = true;
    try {
      const response = await fetch('api/replay?mode=' + encodeURIComponent(selected));
      if (!response.ok) throw Error('Replay unavailable');
      const { result, design } = await response.json();
      if (current !== generation) return;
      get('status').textContent = 'Running with the deployed settings';
      let elapsed = 0;
      let start = performance.now();
      const latest = history[selected];
      const before = latest?.design === design ? latest.previous : latest;
      const update = () => {
        const index = Math.min(result.frames.length - 1, Math.floor((elapsed + performance.now() - start) / 125));
        const complete = index === result.frames.length - 1;
        render(result, result.frames[index], complete);
        if (!complete) return;
        clearInterval(timer);
        resume = undefined;
        get('pause').disabled = true;
        get('status').textContent = 'Replay complete';
        get('summary').hidden = false;
        tiles('results', result.metrics);
        get('compare').textContent = before && before.design !== design
          ? 'Previous design, same workload: ' + before.metrics.map(([label, value]) => label + ' ' + value).join(' · ')
          : 'Deploy a different design and replay this workload to compare.';
        if (latest?.design !== design) {
          history[selected] = { design, metrics: result.metrics, previous: latest && { design: latest.design, metrics: latest.metrics } };
          try { sessionStorage.setItem('core-lab:' + location.pathname, JSON.stringify(history)); } catch { /* optional comparison persistence */ }
        }
      };
      resume = () => {
        if (get('pause').textContent === 'Resume replay') {
          start = performance.now();
          timer = setInterval(update, 125);
          get('pause').textContent = 'Pause replay';
          get('status').textContent = 'Running with the deployed settings';
        } else {
          elapsed += performance.now() - start;
          clearInterval(timer);
          get('pause').textContent = 'Resume replay';
          get('status').textContent = 'Replay paused';
        }
      };
      get('pause').disabled = false;
      update();
      timer = setInterval(update, 125);
    } catch {
      get('status').textContent = 'The replay could not start. Try again after the deploy finishes.';
    } finally {
      pending = false;
      get('run').disabled = false;
    }
  }

  get('run').onclick = () => void run();
  get('pause').onclick = () => resume?.();
}

export function corePage({ id, brand, title, description, inspector, modes, action }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title}</title><style>${styles}</style></head><body>
    <header><strong>${brand}</strong><small>${title}</small></header>
    <div class="strip">${description}</div>
    <main>
      <section>
        <h1>${title}</h1>
        <div class="buttons" id="modes" aria-label="Workload"></div>
        <div class="row"><button id="run">${action}</button><button id="pause" disabled>Pause replay</button></div>
        ${id === 'premiere-night' ? '<div class="stage"><canvas id="film" width="640" height="360" aria-label="Simulated film playback"></canvas><span id="overlay">Ready to play</span></div>' : ''}
        <p id="status" role="status">Choose a workload or start the replay.</p>
        <p id="state"></p>
        ${id !== 'celebrity-hotspot' ? '<progress id="progress" value="0" max="1" aria-label="Progress"></progress>' : ''}
      </section>
      <section class="dark">
        <h2>${inspector}</h2>
        <small id="elapsed">Waiting for a replay</small>
        <div class="grid" id="live"></div><ol id="log"></ol>
      </section>
      <section id="summary" hidden><h2>Replay results</h2><div class="grid" id="results"></div><p id="compare"></p></section>
      <footer>Interactive simulation · Replays run at 2× speed</footer>
    </main>
    <script>(${browser.toString()})(${JSON.stringify({ id, modes })});</script>
    </body></html>`;
}
