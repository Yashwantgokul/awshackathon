import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import './client.css';

const params = new URLSearchParams(location.hash.slice(1));
const lab = params.get('lab') ?? '';
const key = params.get('key') ?? '';
const parentOrigin = params.get('parent') ?? '';
history.replaceState(null, '', '/terminal/');

const statusEl = document.getElementById('status');
const statusText = document.getElementById('status-text');
const reconnectBtn = document.getElementById('reconnect');
const ctrlBtn = document.querySelector('[data-ctrl]');
let ctrl = false;

function notify(state) {
  const message = { source: 'uptime-terminal', state };
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(message));
  else if (parentOrigin && window.parent !== window) window.parent.postMessage(message, parentOrigin);
}
function show(text, retry) {
  statusText.textContent = text;
  reconnectBtn.hidden = !retry;
  statusEl.hidden = false;
}

const term = new Terminal({
  cursorBlink: true,
  fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
  fontSize: 14,
  theme: { background: '#0d0d0f', foreground: '#e7e6ee', cursor: '#a78bfa' },
  scrollback: 5000,
  allowProposedApi: true,
});
const fit = new FitAddon();
term.loadAddon(fit);
term.open(document.getElementById('term'));

let ws = null;
let retries = 0;
const send = (data) => ws && ws.readyState === 1 && ws.send(data);
const sendSize = () => send(JSON.stringify({ resize: [term.cols, term.rows] }));
const refit = () => {
  try {
    fit.fit();
    sendSize();
  } catch {}
};
new ResizeObserver(refit).observe(document.getElementById('term'));
term.onResize(sendSize);

term.onData((data) => {
  if (ctrl && data.length === 1) {
    const code = data.toUpperCase().charCodeAt(0);
    if (code >= 64 && code <= 95) data = String.fromCharCode(code - 64);
    ctrl = false;
    ctrlBtn.setAttribute('aria-pressed', 'false');
  }
  send(data);
});

document.getElementById('bar').addEventListener('pointerdown', (e) => e.preventDefault());
document.getElementById('bar').addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.ctrl) {
    ctrl = !ctrl;
    button.setAttribute('aria-pressed', String(ctrl));
  } else if (button.dataset.send) send(button.dataset.send);
  term.focus();
});

function connect() {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  show('Connecting to your terminal', false);
  ws = new WebSocket(`${scheme}://${location.host}/v1/labs/${lab}/terminal/socket`, ['binary', `key.${key}`]);
  ws.onopen = () => {
    retries = 0;
    statusEl.hidden = true;
    refit();
    term.focus();
    notify('connected');
  };
  ws.onmessage = (event) => term.write(typeof event.data === 'string' ? event.data : new Uint8Array(event.data));
  ws.onclose = () => {
    ws = null;
    if (retries < 3) {
      retries += 1;
      show('Reconnecting', false);
      setTimeout(connect, 800 * retries);
      return;
    }
    show('Your terminal disconnected.', true);
    notify('disconnected');
  };
}
reconnectBtn.addEventListener('click', () => {
  retries = 0;
  connect();
});

if (/^[a-f0-9]{24}$/.test(lab) && /^[a-f0-9]{64}$/.test(key)) connect();
else {
  show('Open your terminal from the Uptime app.', false);
  notify('disconnected');
}
