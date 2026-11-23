import KeyTable from '/desktop/novnc/core/input/keysym.js';
import keysyms from '/desktop/novnc/core/input/keysymdef.js';
import RFB from '/desktop/novnc/core/rfb.js';

const params = new URLSearchParams(location.hash.slice(1));
const lab = params.get('lab') ?? '';
const key = params.get('key') ?? '';
const parentOrigin = params.get('parent') ?? '';
// The key stays out of the address bar and browser history.
history.replaceState(null, '', '/desktop/');

const MAX_RETRIES = 5;
const screen = document.getElementById('screen');
const status = document.getElementById('status');
const statusText = document.getElementById('status-text');
const spinner = document.getElementById('spinner');
const reconnect = document.getElementById('reconnect');
const input = document.getElementById('keys');
const held = new Map();
let rfb = null;
let retries = 0;
let retryTimer = null;
let typed = '';

function notify(state) {
  const message = { source: 'educloud-desktop', state };
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(message));
  else if (parentOrigin && window.parent !== window) window.parent.postMessage(message, parentOrigin);
}

function showStatus(text, canRetry) {
  statusText.textContent = text;
  spinner.hidden = canRetry;
  reconnect.hidden = !canRetry;
  status.hidden = false;
}

function applyScale(unit, viewportWidth) {
  if (Number.isFinite(unit) && unit >= 1 && unit <= 4) document.documentElement.style.setProperty('--u', String(unit));
  if (Number.isFinite(viewportWidth) && viewportWidth >= 320 && viewportWidth <= 4096) {
    document.getElementById('viewport').content = `width=${Math.round(viewportWidth)}, user-scalable=no`;
  }
}
window.educloudDesktopScale = applyScale;
applyScale(Number(params.get('u')), Number(params.get('vw')));

function releaseModifiers() {
  if (!rfb) return;
  for (const [button, { keysym, code }] of held) {
    rfb.sendKey(keysym, code, false);
    button.setAttribute('aria-pressed', 'false');
  }
  held.clear();
}

function tapKey(keysym, code) {
  if (!rfb) return;
  rfb.sendKey(keysym, code);
  releaseModifiers();
}

function connect() {
  clearTimeout(retryTimer);
  if (rfb) return;
  showStatus('Connecting to your desktop', false);
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  rfb = new RFB(screen, `${scheme}://${location.host}/v1/labs/${lab}/desktop/socket`, {
    shared: true,
    wsProtocols: ['binary', `key.${key}`],
  });
  rfb.resizeSession = true;
  rfb.scaleViewport = false;
  rfb.clipViewport = false;
  rfb.focusOnClick = true;
  rfb.qualityLevel = 6;
  rfb.compressionLevel = 2;
  rfb.background = '#0d0d0f';

  rfb.addEventListener('connect', () => {
    retries = 0;
    status.hidden = true;
    rfb.focus();
    notify('connected');
  });
  rfb.addEventListener('disconnect', () => {
    held.forEach((_, button) => button.setAttribute('aria-pressed', 'false'));
    held.clear();
    rfb = null;
    if (retries < MAX_RETRIES) {
      retries += 1;
      showStatus('Reconnecting to your desktop', false);
      retryTimer = setTimeout(connect, 600 * retries);
      return;
    }
    showStatus('Your desktop disconnected.', true);
    notify('disconnected');
  });
}

reconnect.addEventListener('click', () => {
  retries = 0;
  connect();
});

/** Phones type into a hidden box, and the difference is sent as key presses. */
input.addEventListener('input', () => {
  if (!rfb) return;
  const next = input.value;
  let same = 0;
  while (same < typed.length && same < next.length && typed[same] === next[same]) same += 1;
  for (let i = typed.length; i > same; i -= 1) tapKey(KeyTable.XK_BackSpace, 'Backspace');
  for (const character of next.slice(same)) {
    if (character === '\n') tapKey(KeyTable.XK_Return, 'Enter');
    else tapKey(keysyms.lookup(character.codePointAt(0)));
  }
  typed = next;
  if (next.length > 64 || next.endsWith('\n')) {
    input.value = '';
    typed = '';
  }
});
input.addEventListener('keydown', (event) => {
  // With an empty box, Backspace produces no input event.
  if (event.key === 'Backspace' && input.value === '') {
    event.preventDefault();
    tapKey(KeyTable.XK_BackSpace, 'Backspace');
  }
});

document.getElementById('bar').addEventListener('pointerdown', (event) => {
  // Keeps focus where it is, so the phone keyboard stays open.
  if (event.target.closest('button')?.dataset.action !== 'keyboard') event.preventDefault();
});
document.getElementById('bar').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || !rfb) return;
  if (button.dataset.action === 'keyboard') {
    input.focus();
    return;
  }
  if (button.dataset.key) {
    tapKey(KeyTable[button.dataset.key], button.dataset.code);
    return;
  }
  const keysym = KeyTable[button.dataset.modifier];
  if (held.has(button)) {
    held.delete(button);
    rfb.sendKey(keysym, button.dataset.code, false);
    button.setAttribute('aria-pressed', 'false');
  } else {
    held.set(button, { keysym, code: button.dataset.code });
    rfb.sendKey(keysym, button.dataset.code, true);
    button.setAttribute('aria-pressed', 'true');
  }
});

window.addEventListener('message', (event) => {
  if (!parentOrigin || event.origin !== parentOrigin || event.source !== window.parent) return;
  if (event.data?.source === 'educloud-app') applyScale(Number(event.data.unit));
});

if (/^[a-f0-9]{24}$/.test(lab) && /^[a-f0-9]{64}$/.test(key)) {
  connect();
} else {
  showStatus('Open your desktop from the EduCloud app.', false);
  spinner.hidden = true;
  notify('disconnected');
}
