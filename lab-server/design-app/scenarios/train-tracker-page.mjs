/**
 * The Live Train Tracker's live site: Metro City Suburban Rail's tracker.
 *
 * What a student can feel here:
 * - Trains glide along the line map. When the tracker falls behind, they freeze, the map greys
 *   out and the "updated" badge turns amber, then red.
 * - "Your phone" shows exactly what this page does on the network: a request every second when
 *   polling, a request held open when long polling, or a single stream with pushed events.
 */
export const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Metro City Suburban Rail · Live tracker</title>
<style>
  :root { --ink:#0f1b2d; --muted:#5a6577; --line:#e2e6ee; --brand:#12355b; --accent:#f59e0b; --ok:#15803d; --warn:#b45309; --bad:#b91c1c; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; color:var(--ink); background:#eef2f7; }
  header { background:var(--brand); color:#fff; padding:12px 16px; display:flex; gap:12px; align-items:center; }
  header b { display:block; font-size:17px; }
  header small { opacity:.85; font-size:12px; }
  .strip { background:#fff7e6; border-bottom:1px solid #f3dca8; padding:8px 16px; font-size:13px; display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; }
  main { max-width:560px; margin:0 auto; padding:14px; }
  .card { background:#fff; border:1px solid var(--line); border-radius:14px; padding:14px; margin-bottom:12px; }
  h2 { font-size:15px; margin:0 0 10px; display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .tabs { display:flex; gap:6px; margin-bottom:10px; overflow-x:auto; }
  .tab { flex:none; font:inherit; font-size:13px; font-weight:700; padding:8px 12px; border-radius:20px; border:1.5px solid var(--line); background:#fff; color:var(--ink); cursor:pointer; }
  .tab.on { color:#fff; border-color:transparent; }
  .badge { font-size:12px; font-weight:800; padding:4px 9px; border-radius:20px; white-space:nowrap; }
  .badge.ok { background:#dcfce7; color:var(--ok); }
  .badge.warn { background:#fef3c7; color:var(--warn); }
  .badge.bad { background:#fee2e2; color:var(--bad); }
  .map { position:relative; height:250px; overflow-x:auto; overflow-y:hidden; }
  .track { position:relative; width:760px; height:230px; }
  .rail { position:absolute; left:30px; right:30px; top:110px; height:6px; border-radius:3px; }
  .stn { position:absolute; top:104px; width:18px; height:18px; margin-left:-9px; border-radius:50%; background:#fff; border:4px solid; }
  .stn span { position:absolute; left:50%; top:24px; transform:translateX(-4px) rotate(50deg); transform-origin:left top; font-size:11px; white-space:nowrap; color:var(--muted); font-weight:600; }
  .train { position:absolute; width:46px; height:26px; margin-left:-23px; border-radius:8px; color:#fff; font-size:11px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:2px; cursor:pointer; transition:left 1s linear; box-shadow:0 1px 3px rgba(0,0,0,.25); border:2px solid #fff; }
  .train.up { top:66px; }
  .train.down { top:136px; }
  .train.me { outline:3px solid var(--accent); outline-offset:1px; z-index:2; }
  .map.stale .train { filter:grayscale(1); opacity:.55; transition:none; }
  .staleNote { display:none; position:absolute; left:50%; top:8px; transform:translateX(-50%); background:var(--bad); color:#fff; font-size:12px; font-weight:800; padding:5px 10px; border-radius:20px; z-index:3; white-space:nowrap; }
  .map.stale .staleNote { display:block; }
  .legend { font-size:12px; color:var(--muted); }
  .mine .name { font-size:18px; font-weight:800; }
  .mine .towards { color:var(--muted); font-size:13px; }
  .stops { list-style:none; padding:0; margin:10px 0 0; }
  .stops li { display:flex; justify-content:space-between; padding:8px 0; border-top:1px solid var(--line); font-size:14px; }
  .stops li b { font-variant-numeric:tabular-nums; }
  .phone { background:#0f1b2d; color:#fff; border-radius:20px; padding:14px; }
  .phone h2 { color:#fff; }
  .mode { font-size:13px; color:#cbd5e1; margin-bottom:10px; }
  .stats { display:flex; gap:8px; margin-bottom:10px; }
  .stats div { flex:1; background:#1e293b; border-radius:10px; padding:8px; }
  .stats b { display:block; font-size:17px; font-variant-numeric:tabular-nums; }
  .stats small { color:#94a3b8; font-size:11px; }
  .log { list-style:none; padding:0; margin:0; font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace; color:#cbd5e1; }
  .log li { display:flex; justify-content:space-between; gap:8px; border-top:1px solid #1e293b; padding:3px 0; }
  .log .push { color:#86efac; }
  .log .err { color:#fca5a5; }
  .log .hold { color:#fcd34d; }
  footer { text-align:center; font-size:11.5px; color:var(--muted); padding:6px 16px 22px; }
</style>
</head>
<body>
<header>
  <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff" opacity=".15"/><rect x="11" y="8" width="18" height="20" rx="5" fill="#fff"/><rect x="14" y="11" width="12" height="7" rx="1.5" fill="#12355b"/><circle cx="15.5" cy="23" r="1.6" fill="#12355b"/><circle cx="24.5" cy="23" r="1.6" fill="#12355b"/><path d="M14 28l-3 5h3.2l2-3h7.6l2 3H29l-3-5z" fill="#fff"/></svg>
  <div><b>Metro City Suburban Rail</b><small>Live train tracker</small></div>
</header>
<div class="strip"><span>🚆 Evening rush: trains every 4 minutes on all lines.</span><span id="clock"></span></div>
<main>
  <section class="card">
    <div class="tabs" id="tabs"></div>
    <h2><span id="lineName">Loading the network…</span><span class="badge" id="fresh">Connecting…</span></h2>
    <div class="map" id="map"><div class="staleNote" id="staleNote"></div><div class="track" id="track"></div></div>
    <div class="legend">Tap a train to follow it. Top row runs towards <span id="endA"></span>, bottom row towards <span id="endB"></span>.</div>
  </section>

  <section class="card mine" id="mine" hidden>
    <h2><span>Your train</span><span class="badge" id="mineFresh"></span></h2>
    <div class="name" id="mineName"></div>
    <div class="towards" id="mineTowards"></div>
    <ul class="stops" id="mineStops"></ul>
  </section>

  <section class="phone card">
    <h2><span>📱 Your phone on the network</span></h2>
    <div class="mode" id="mode">Reading the tracker's settings…</div>
    <div class="stats">
      <div><b id="sReq">0</b><small>requests sent</small></div>
      <div><b id="sKb">0 KB</b><small>data received</small></div>
      <div><b id="sUpd">0</b><small>new positions</small></div>
    </div>
    <ul class="log" id="log"></ul>
  </section>
</main>
<footer><span id="design"></span><br>Practice system for the Uptime System Design Lab. Metro City Suburban Rail and its trains are fictional.</footer>
<script>
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let config = null, lines = [], line = null, data = null, shownAt = 0, mine = null;
  let requests = 0, bytes = 0, updates = 0, freshMs = 3000;
  const log = [];

  function note(kind, text, right) {
    log.unshift({ kind, text, right });
    if (log.length > 7) log.pop();
    $('log').innerHTML = log.map((l) => '<li class="' + l.kind + '"><span>' + esc(l.text) + '</span><span>' + esc(l.right || '') + '</span></li>').join('');
    $('sReq').textContent = requests.toLocaleString('en-IN');
    $('sKb').textContent = Math.round(bytes / 1024).toLocaleString('en-IN') + ' KB';
    $('sUpd').textContent = updates.toLocaleString('en-IN');
  }

  function accept(text) {
    bytes += text.length;
    let next;
    try { next = JSON.parse(text); } catch (e) { return false; }
    if (!next || !next.at) return false;
    if (next.at > shownAt) { shownAt = next.at; data = next; updates += 1; render(); }
    return true;
  }

  // ---- The map.
  const X = (pos) => 30 + (pos / 11) * 700;
  function drawLine() {
    if (!line) return;
    $('lineName').textContent = line.name;
    $('endA').textContent = line.stations[line.stations.length - 1];
    $('endB').textContent = line.stations[0];
    $('tabs').innerHTML = lines.map((l) => '<button class="tab' + (l.id === line.id ? ' on' : '') + '" data-id="' + l.id + '" style="' + (l.id === line.id ? 'background:' + l.color : '') + '">' + esc(l.name) + '</button>').join('');
    $('track').innerHTML = '<div class="rail" style="background:' + line.color + '"></div>' +
      line.stations.map((s, i) => '<div class="stn" style="left:' + X(i) + 'px;border-color:' + line.color + '"><span>' + esc(s) + '</span></div>').join('');
    render();
  }

  function render() {
    if (!line || !data) return;
    const track = $('track');
    const trains = data.trains.filter((t) => t.line === line.id);
    for (const t of trains) {
      let el = track.querySelector('[data-train="' + t.id + '"]');
      if (!el) {
        el = document.createElement('div');
        el.className = 'train';
        el.dataset.train = t.id;
        el.style.background = line.color;
        el.style.left = X(t.pos) + 'px';
        track.appendChild(el);
      }
      el.className = 'train ' + (t.dir > 0 ? 'up' : 'down') + (mine === t.id ? ' me' : '');
      el.textContent = (t.dir > 0 ? '' : '◀ ') + t.id + (t.dir > 0 ? ' ▶' : '');
      el.style.left = X(t.pos) + 'px';
    }
    const t = data.trains.find((x) => x.id === mine);
    if (t) {
      $('mine').hidden = false;
      $('mineName').textContent = t.id + ' · ' + t.name;
      $('mineTowards').textContent = 'Towards ' + t.towards + (t.delay > 0 ? ' · running ' + t.delay + ' min late' : t.delay < 0 ? ' · ' + -t.delay + ' min early' : ' · on time');
      const age = (Date.now() - data.at) / 1000;
      $('mineStops').innerHTML = t.next.map((n) => {
        const left = Math.max(0, Math.round(n.etaS - age));
        return '<li><span>' + esc(n.station) + '</span><b>' + (left < 30 ? 'arriving' : Math.floor(left / 60) + ' min ' + (left % 60) + ' s') + '</b></li>';
      }).join('') || '<li><span>Terminating here</span><b></b></li>';
    }
  }

  function tickFresh() {
    $('clock').textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (!shownAt) return;
    const age = (Date.now() - shownAt) / 1000;
    const kind = age * 1000 < freshMs ? 'ok' : age < 10 ? 'warn' : 'bad';
    const text = 'Updated ' + age.toFixed(1) + ' s ago';
    for (const id of ['fresh', 'mineFresh']) { $(id).className = 'badge ' + kind; $(id).textContent = text; }
    $('map').classList.toggle('stale', kind !== 'ok');
    $('staleNote').textContent = 'Positions are ' + Math.round(age) + ' s old';
  }

  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b) return;
    line = lines.find((l) => l.id === b.dataset.id);
    drawLine();
  });
  $('track').addEventListener('click', (e) => {
    const el = e.target.closest('.train');
    if (!el) return;
    mine = el.dataset.train;
    render();
  });

  // ---- Getting positions, the way the tracker's design says.
  async function get(path, timeoutMs) {
    const started = performance.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    requests += 1;
    try {
      const res = await fetch(path, { signal: ctrl.signal, cache: 'no-store' });
      const text = await res.text();
      const ms = Math.round(performance.now() - started);
      return { status: res.status, text, ms };
    } finally { clearTimeout(timer); }
  }

  async function poll(every) {
    for (;;) {
      const started = Date.now();
      if (!document.hidden) {
        try {
          const r = await get('api/trains', 8000);
          if (r.status === 200 && accept(r.text)) note('', 'GET /api/trains', r.status + ' · ' + r.ms + ' ms · ' + (r.text.length / 1024).toFixed(1) + ' KB');
          else note('err', 'GET /api/trains', r.status + ' · ' + r.ms + ' ms');
        } catch (e) { note('err', 'GET /api/trains', 'no answer'); }
      }
      await new Promise((ok) => setTimeout(ok, Math.max(0, every - (Date.now() - started))));
    }
  }

  async function longPoll() {
    for (;;) {
      note('hold', 'GET /api/trains?after=…', 'held open');
      try {
        const r = await get('api/trains?after=' + (shownAt || 1), 30000);
        if (r.status === 200 && accept(r.text)) { log.shift(); note('', 'GET /api/trains?after=…', r.status + ' · held ' + r.ms + ' ms'); }
        else { log.shift(); note('err', 'GET /api/trains?after=…', r.status + ' · ' + r.ms + ' ms'); await new Promise((ok) => setTimeout(ok, 1000)); }
      } catch (e) { log.shift(); note('err', 'GET /api/trains?after=…', 'no answer'); await new Promise((ok) => setTimeout(ok, 1000)); }
    }
  }

  function stream() {
    requests += 1;
    note('hold', 'GET /api/stream', 'stream open');
    const source = new EventSource('api/stream');
    source.onmessage = (e) => { if (accept(e.data)) note('push', '← pushed update', (e.data.length / 1024).toFixed(1) + ' KB'); };
    source.onerror = () => { note('err', 'stream dropped', 'reconnecting'); requests += 1; };
  }

  async function start() {
    for (;;) {
      try {
        const r = await get('api/config', 8000);
        if (r.status === 200) { config = JSON.parse(r.text); break; }
      } catch (e) { /* the tracker is busy */ }
      await new Promise((ok) => setTimeout(ok, 1500));
    }
    lines = config.lines;
    freshMs = config.freshMs || 3000;
    line = lines[0];
    drawLine();
    const MODES = {
      poll1: 'Short polling: this phone asks for every train, every 1 s, whether anything moved or not.',
      poll5: 'Short polling: this phone asks for every train, every 5 s.',
      long: 'Long polling: this phone asks, and the server holds the request until trains move.',
      sse: 'Server-Sent Events: one stream stays open, and the server pushes each update.',
    };
    $('mode').textContent = MODES[config.updates] || MODES.poll1;
    $('design').textContent = 'This tracker: ' + ({ poll1: 'polling every 1 s', poll5: 'polling every 5 s', long: 'long polling', sse: 'Server-Sent Events' })[config.updates] +
      ' · reads from ' + (config.reads === 'cache' ? 'Redis' : 'the history table') + ' · ' + (config.fanout === 'shared' ? 'one shared read per update' : 'a read for every request') + ' · served by ' + config.servedBy;
    if (config.updates === 'sse') stream();
    else if (config.updates === 'long') void longPoll();
    else void poll(config.updates === 'poll5' ? 5000 : 1000);
  }

  setInterval(tickFresh, 200);
  setInterval(render, 1000);
  void start();
})();
</script>
</body>
</html>`;
