/**
 * The Fee Payment live site: Uptime University's fee portal on the last night.
 *
 * What a student can feel here:
 * - The bank is slow, so the payment hangs and "Pay again" is right there.
 * - Every real debit arrives as a bank SMS on "your phone", and the balance drops. A second
 *   payment ID for the same invoice means a second SMS.
 * - The live board shows the whole crowd paying tonight. Squares turn red when a student is
 *   charged twice, like the coach chart in Tatkal.
 */
const NAMES = ['Aarthi R', 'Abdul K', 'Anitha S', 'Arjun M', 'Bhavya P', 'Deepa V', 'Dinesh A', 'Fathima B', 'Gokul S', 'Harini K', 'Karthik R', 'Kavya M', 'Meena S', 'Naveen P', 'Priya R', 'Rahul V', 'Ramya K', 'Sanjay B', 'Saranya M', 'Surya K', 'Swathi R', 'Vignesh S', 'Yamini A', 'Yusuf M'];
const DEPARTMENTS = ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication', 'Electrical and Electronics', 'Mechanical Engineering'];

export const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Uptime University · Fee payment</title>
<style>
  :root { --ink:#14213d; --muted:#5b6475; --line:#e3e6ee; --brand:#7a1f2b; --gold:#c99a2e; --ok:#1d7a46; --bad:#b3261e; --wait:#e9b949; --free:#e8ebf2; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; color:var(--ink); background:#f4f5f8; }
  header { background:var(--brand); color:#fff; padding:14px 16px; display:flex; gap:12px; align-items:center; }
  header svg { flex:none; }
  header b { display:block; font-size:17px; letter-spacing:.2px; }
  header small { opacity:.85; font-size:12px; }
  .notice { background:#fff7e0; border-bottom:1px solid #f0dca0; padding:8px 16px; font-size:13px; display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; }
  .notice b { color:var(--bad); }
  main { max-width:520px; margin:0 auto; padding:16px; }
  .card { background:#fff; border:1px solid var(--line); border-radius:14px; padding:16px; margin-bottom:14px; }
  h1 { font-size:18px; margin:0 0 2px; }
  h2 { font-size:15px; margin:0 0 10px; }
  p { margin:0 0 10px; color:var(--muted); font-size:14px; }
  .student { display:flex; gap:12px; align-items:center; }
  .avatar { width:44px; height:44px; border-radius:50%; background:#f3e6e8; color:var(--brand); font-weight:800; display:flex; align-items:center; justify-content:center; flex:none; }
  .student small { display:block; color:var(--muted); font-size:12.5px; }
  .link { background:none; border:0; color:var(--brand); padding:8px 0 0; font-weight:700; font-size:14px; cursor:pointer; }
  table { width:100%; border-collapse:collapse; font-size:14px; margin-top:6px; }
  td { padding:7px 0; border-bottom:1px solid var(--line); }
  td.n { text-align:right; font-variant-numeric:tabular-nums; }
  tr.total td { border-bottom:0; font-weight:800; font-size:16px; padding-top:10px; }
  .methods { display:flex; gap:8px; margin:12px 0 4px; }
  .method { flex:1; font:inherit; font-size:13px; font-weight:700; padding:10px 6px; border-radius:10px; border:1.5px solid var(--line); background:#fff; color:var(--ink); cursor:pointer; }
  .method.on { border-color:var(--brand); background:#fbf3f4; color:var(--brand); }
  .pay { width:100%; margin-top:12px; font-size:16px; font-weight:800; padding:13px; border:0; border-radius:10px; background:var(--brand); color:#fff; cursor:pointer; }
  .pay.again { background:var(--gold); color:#2b1d00; }
  .pay:disabled { opacity:.55; cursor:default; }
  .bank { display:none; margin-top:12px; padding:12px; border-radius:12px; background:#eef2ff; font-size:14px; }
  .bank.on { display:block; }
  .bank.late { background:#fff4d6; }
  .bank .row { display:flex; align-items:center; gap:10px; }
  .spin { width:18px; height:18px; border-radius:50%; border:3px solid #c7cfee; border-top-color:var(--brand); animation:spin .8s linear infinite; flex:none; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .steps { display:flex; gap:6px; margin-top:10px; font-size:11.5px; font-weight:700; color:var(--muted); }
  .steps span { flex:1; text-align:center; padding:5px 0; border-radius:6px; background:#fff; }
  .steps span.on { background:var(--brand); color:#fff; }
  .status { display:none; margin-top:12px; font-size:14px; padding:10px 12px; border-radius:10px; }
  .status.pending { display:block; background:#fff4d6; color:#694800; }
  .status.paid { display:block; background:#e7f6ee; color:var(--ok); }
  .status.bad { display:block; background:#fdecea; color:var(--bad); font-weight:600; }
  .receipt { border:2px dashed var(--ok); position:relative; }
  .receipt.twice { border-color:var(--bad); }
  .stamp { position:absolute; right:14px; top:14px; border:3px solid var(--ok); color:var(--ok); font-weight:900; letter-spacing:2px; padding:2px 8px; border-radius:6px; transform:rotate(-8deg); }
  .receipt.twice .stamp { border-color:var(--bad); color:var(--bad); }
  .chip { display:inline-block; font-size:12px; font-weight:700; padding:4px 8px; border-radius:20px; background:#e7f6ee; color:var(--ok); }
  .chip.meh { background:#fff4d6; color:#8a5a00; }
  .chip.slow { background:#fdecea; color:var(--bad); }
  .small { font-size:13px; color:var(--muted); margin:4px 0; }
  .phone { background:#1c1f26; color:#fff; border-radius:22px; padding:14px; }
  .phone h2 { color:#fff; display:flex; justify-content:space-between; font-size:14px; }
  .phone h2 small { color:#aeb4c2; font-weight:600; }
  .balance { font-size:13px; color:#aeb4c2; margin-bottom:10px; }
  .balance b { color:#fff; font-size:18px; display:block; }
  .balance b.down { color:#ff8a80; }
  .sms { background:#2c313c; border-radius:14px; padding:10px 12px; margin-top:8px; font-size:13px; line-height:1.45; animation:pop .35s ease-out; }
  .sms.extra { background:#4a2326; outline:1px solid #ff8a80; }
  .sms small { display:flex; justify-content:space-between; color:#aeb4c2; font-size:11.5px; margin-bottom:3px; font-weight:700; }
  .empty { color:#8e95a3; font-size:13px; }
  @keyframes pop { from { transform:translateY(6px); opacity:0; } to { transform:none; opacity:1; } }
  .counts { display:flex; gap:8px; margin-bottom:10px; }
  .counts div { flex:1; background:#f4f5f8; border-radius:10px; padding:8px; }
  .counts b { display:block; font-size:18px; font-variant-numeric:tabular-nums; }
  .counts small { font-size:11.5px; color:var(--muted); }
  .counts .bad b { color:var(--bad); }
  .legend { display:flex; flex-wrap:wrap; gap:10px; font-size:12px; color:var(--muted); margin-bottom:8px; }
  .legend i { display:inline-block; width:10px; height:10px; border-radius:2px; margin-right:4px; vertical-align:-1px; }
  .grid { display:grid; grid-template-columns:repeat(16, 1fr); gap:3px; }
  .grid span { aspect-ratio:1; border-radius:3px; background:var(--free); }
  .grid .w { background:var(--wait); }
  .grid .p { background:var(--ok); }
  .grid .x { background:var(--bad); }
  .grid .me { outline:2px solid var(--brand); outline-offset:1px; }
  .switch { display:flex; gap:6px; margin-top:8px; }
  .switch button { flex:1; font:inherit; font-size:13px; font-weight:700; padding:9px 6px; border-radius:10px; border:1.5px solid var(--line); background:#fff; color:var(--ink); cursor:pointer; }
  .switch button.on { border-color:var(--ink); background:var(--ink); color:#fff; }
  .switch button:disabled { opacity:.55; cursor:default; }
  .switch button.on:disabled { opacity:1; }
  footer { text-align:center; font-size:11.5px; color:var(--muted); padding:8px 16px 24px; }
</style>
</head>
<body>
<header>
  <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff" opacity=".15"/><path d="M20 7l11 5v2H9v-2zM11 16h3v11h-3zm7 0h4v11h-4zm8 0h3v11h-3zM8 29h24v3H8z" fill="#fff"/></svg>
  <div><b>Uptime University</b><small>Student Fee Portal · Finance Office</small></div>
</header>
<div class="notice"><span>⏰ Last date for the semester fee is <b>today, 11:59 PM</b>.</span><span id="paying"></span></div>
<main>
  <section class="card">
    <div class="student">
      <div class="avatar" id="initials">…</div>
      <div style="flex:1"><b id="name">Opening your fee account…</b><small id="reg"></small><small id="dept"></small></div>
    </div>
    <button type="button" class="link" id="fresh">Pay as another student</button>
  </section>

  <section class="card">
    <h1>Semester fee · Nov/Dec 2026</h1>
    <p id="invoice">Invoice</p>
    <table>
      <tr><td>Tuition fee</td><td class="n">₹40,000</td></tr>
      <tr><td>Examination fee</td><td class="n">₹2,500</td></tr>
      <tr><td>Laboratory and library</td><td class="n">₹3,500</td></tr>
      <tr><td>Development fee</td><td class="n">₹2,500</td></tr>
      <tr class="total"><td>Total</td><td class="n" id="amount">₹48,500</td></tr>
    </table>
    <div class="methods" id="methods">
      <button type="button" class="method on" data-m="UPI">UPI</button>
      <button type="button" class="method" data-m="Net banking">Net banking</button>
      <button type="button" class="method" data-m="Debit card">Debit card</button>
    </div>
    <button type="button" class="pay" id="pay" disabled>Pay ₹48,500</button>
    <div class="bank" id="bank" role="status">
      <div class="row"><div class="spin"></div><div style="flex:1"><b id="bankTitle">Contacting Uptime Bank…</b><div class="small" id="bankTime"></div></div></div>
      <div class="steps"><span class="on">Portal</span><span id="stepBank">Bank</span><span id="stepDone">Confirmed</span></div>
      <div id="nudge" hidden>
        <p class="small" style="margin:10px 0 0" id="nudgeText">Still waiting? Many students tap Pay again here.</p>
        <button type="button" class="pay again" id="payAgain">Pay again · ₹48,500</button>
      </div>
    </div>
    <div class="status" id="status" role="status"></div>
  </section>

  <section class="card receipt" id="receipt" hidden></section>

  <section class="phone card">
    <h2><span>📱 Your phone</span><small>Uptime Bank · A/c XX4821</small></h2>
    <div class="balance">Account balance<b id="balance">₹1,20,000.00</b></div>
    <div id="sms"><p class="empty">Bank messages appear here when money leaves your account.</p></div>
  </section>

  <section class="card">
    <h2>Tonight's fee payments · live</h2>
    <div class="counts">
      <div><b id="cPaid">0</b><small>paid once</small></div>
      <div><b id="cWork">0</b><small>waiting on the bank</small></div>
      <div class="bad"><b id="cTwice">0</b><small>charged twice</small></div>
    </div>
    <div class="legend"><span><i style="background:var(--wait)"></i>Bank working</span><span><i style="background:var(--ok)"></i>Paid once</span><span><i style="background:var(--bad)"></i>Charged twice</span><span id="extra"></span></div>
    <div class="grid" id="grid"></div>
  </section>

  <section class="card">
    <h2>Try it yourself</h2>
    <p>Pay, and while the bank is slow, tap <b>Pay again</b> like an anxious student would. Watch your phone and the live board.</p>
    <div class="small">Bank speed for your next payment</div>
    <div class="switch" id="speed">
      <button type="button" data-s="slow" class="on">Last-hour rush</button>
      <button type="button" data-s="normal">Normal</button>
    </div>
  </section>
</main>
<footer><span id="design"></span><br>Practice system for the Uptime System Design Lab. The university, bank and all payments are fictional.</footer>
<script>
(() => {
  const $ = (id) => document.getElementById(id);
  const NAMES = ${JSON.stringify(NAMES)};
  const DEPTS = ${JSON.stringify(DEPARTMENTS)};
  const START_BALANCE = 120000;
  const money = (n) => '₹' + n.toLocaleString('en-IN');
  const rupees = (n) => 'Rs.' + n.toLocaleString('en-IN', { minimumFractionDigits: 2 });
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const time = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

  let invoice = null, fee = 48500, method = 'UPI', speed = 'slow';
  let taps = 0, inflight = 0, started = 0, answered = 0, pending = false, problem = '';
  let attempts = [], seen = {}, opening = false, checking = false, ticker = null;

  async function call(path, body) {
    const response = await fetch(path, {
      method: body ? 'POST' : 'GET',
      // Marks requests from this page, so the crowd cannot crowd you out of the portal.
      headers: body ? { 'content-type': 'application/json', 'x-visitor': 'you' } : { 'x-visitor': 'you' },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: response.status, data: await response.json().catch(() => ({})) };
  }

  function charges() { return attempts.filter((a) => a.charged); }
  function confirmed() { return attempts.some((a) => a.confirmed); }

  function renderPay() {
    const done = confirmed() && charges().length > 0;
    const twice = charges().length > 1;
    const waitingNow = inflight > 0;
    const secs = started ? (performance.now() - started) / 1000 : 0;
    const late = waitingNow && secs > 3;

    $('bank').className = 'bank' + (waitingNow ? ' on' : '') + (late ? ' late' : '');
    $('bankTitle').textContent = late ? 'This is taking longer than usual…' : 'Contacting Uptime Bank…';
    $('bankTime').textContent = waitingNow ? 'Waiting ' + secs.toFixed(1) + ' s · paying ' + money(fee) + ' by ' + method : '';
    $('stepBank').className = attempts.length ? 'on' : '';
    $('stepDone').className = done ? 'on' : '';

    const pay = $('pay');
    pay.textContent = taps ? 'Pay again · ' + money(fee) : 'Pay ' + money(fee);
    pay.className = 'pay' + (taps ? ' again' : '');
    const locked = invoice && invoice.guard === 'button' && taps > 0;
    pay.disabled = !invoice || opening || done || locked || taps >= 3 || (taps > 0 && !late && waitingNow);
    pay.hidden = done || late;
    $('nudge').hidden = !late || taps >= 3;
    const reload = invoice && invoice.guard === 'button';
    $('nudgeText').textContent = reload
      ? 'The Pay button is locked. Still waiting? Students reload the page and pay again.'
      : 'Still waiting? Many students tap Pay again here.';
    $('payAgain').textContent = (reload ? 'Reload and pay again · ' : 'Pay again · ') + money(fee);

    const s = $('status');
    if (twice) { s.className = 'status bad'; s.textContent = '⚠ ' + money((charges().length - 1) * fee) + ' extra was debited. The bank got ' + charges().length + ' different payments for one invoice.'; }
    else if (done) { s.className = 'status paid'; s.textContent = 'Fee paid. Your receipt is below.'; }
    else if (pending && !waitingNow) { s.className = 'status pending'; s.textContent = 'Payment pending with the bank. Please do not pay again. We will confirm it here.'; }
    else if (problem && !waitingNow) { s.className = 'status bad'; s.textContent = problem; }
    else { s.className = 'status'; s.textContent = ''; }

    for (const b of document.querySelectorAll('#speed button')) b.disabled = taps > 0;
  }

  function renderReceipt() {
    const el = $('receipt');
    const paid = charges();
    if (!confirmed() || !paid.length) { el.hidden = true; return; }
    const twice = paid.length > 1;
    const secs = answered / 1000;
    el.className = 'card receipt' + (twice ? ' twice' : '');
    el.innerHTML = '<div class="stamp">' + (twice ? 'PAID ×' + paid.length : 'PAID') + '</div>' +
      '<h2>Fee receipt</h2>' +
      '<span class="chip' + (secs > 6 ? ' slow' : secs > 3 ? ' meh' : '') + '">First answer in ' + secs.toFixed(1) + ' s</span>' +
      '<p class="small" style="margin-top:10px"><b>' + $('name').textContent + '</b> · ' + $('reg').textContent + '</p>' +
      '<p class="small">Semester fee · ' + money(fee) + ' · ' + method + '</p>' +
      paid.map((a) => '<p class="small">Bank ref <b>UB' + a.reference.slice(0, 8).toUpperCase() + '</b> · ' + money(fee) + '</p>').join('') +
      (twice ? '<p class="small" style="color:var(--bad);font-weight:700">One invoice, ' + paid.length + ' debits. The bank saw a new payment ID on every tap.</p>' : '');
    el.hidden = false;
  }

  function renderPhone() {
    const paid = charges();
    const left = START_BALANCE - paid.length * fee;
    $('balance').textContent = money(left) + '.00';
    $('balance').className = paid.length > 1 ? 'down' : '';
    if (!paid.length) {
      $('sms').innerHTML = '<p class="empty">Bank messages appear here when money leaves your account.</p>';
      return;
    }
    let balance = START_BALANCE;
    $('sms').innerHTML = paid.map((a, i) => {
      balance -= fee;
      seen[a.reference] = seen[a.reference] || time();
      return '<div class="sms' + (i > 0 ? ' extra' : '') + '"><small><span>UPTBNK</span><span>' + seen[a.reference] + '</span></small>' +
        rupees(fee) + ' debited from A/c XX4821 to UPTIME UNIV FEES. Ref UB' + a.reference.slice(0, 8).toUpperCase() +
        '. Avl bal ' + rupees(balance) + '. Not you? Call 1800-000-0000.</div>';
    }).reverse().join('');
  }

  function render() { renderPay(); renderReceipt(); renderPhone(); }

  async function openInvoice() {
    if (opening) return;
    opening = true;
    render();
    try {
      const result = await call('api/invoice');
      if (result.status !== 200) throw new Error('busy');
      invoice = result.data;
      fee = invoice.fee;
      taps = inflight = started = answered = 0;
      pending = false; problem = ''; attempts = []; seen = {};
      const name = pick(NAMES);
      $('name').textContent = name;
      $('initials').textContent = name.split(' ').map((w) => w[0]).join('');
      $('reg').textContent = 'Reg. no. 2026' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
      $('dept').textContent = 'B.E. ' + pick(DEPTS) + ' · Semester 5';
      $('invoice').textContent = 'Invoice FEE-' + invoice.invoice.slice(0, 8).toUpperCase() + ' · due today';
      $('amount').textContent = money(fee);
      const GUARD = { new: 'no duplicate protection', button: 'Pay button disabled (client side)', key: 'idempotency key', unique: 'UNIQUE(invoice) in the portal DB' };
      const CALL = { wait: 'synchronous bank call', deadline: 'synchronous call, 3 s timeout', timeout: 'async 202 Accepted' };
      $('design').textContent = 'This portal: ' + (GUARD[invoice.guard] || GUARD.new) + ' · ' + (CALL[invoice.calling] || CALL.wait) +
        (invoice.confirm ? ' · ' + (invoice.confirm === 'onread' ? 'confirm on read' : 'background worker') : '') +
        ' · ' + invoice.slots + ' slots per server';
    } catch (e) {
      problem = 'The portal is busy. Tap "Pay as another student" to try again.';
    } finally {
      opening = false;
      render();
    }
  }

  async function checkLedger() {
    if (!invoice || opening || checking || document.hidden || !taps) return;
    const active = invoice;
    checking = true;
    try {
      const result = await call('api/receipt?round=' + active.round + '&invoice=' + active.invoice);
      if (active !== invoice) return;
      if (result.status === 409) return void openInvoice();
      if (result.status === 200) attempts = result.data.attempts;
    } catch (e) {
      // Keep the last state on screen during a deploy or a brief outage.
    } finally {
      checking = false;
      render();
    }
  }

  async function loadBoard() {
    if (document.hidden) return;
    try {
      const result = await call('api/board');
      if (result.status !== 200) return;
      const b = result.data;
      $('cPaid').textContent = b.paid.toLocaleString('en-IN');
      $('cWork').textContent = b.working.toLocaleString('en-IN');
      $('cTwice').textContent = b.twice.toLocaleString('en-IN');
      $('extra').textContent = b.extraRupees ? 'Extra taken tonight: ' + money(b.extraRupees) : '';
      $('extra').style.color = 'var(--bad)';
      $('extra').style.fontWeight = '700';
      $('paying').textContent = b.working ? b.working + (b.working === 1 ? ' student is' : ' students are') + ' paying right now' : '';
      const mine = invoice ? invoice.invoice.slice(0, 8) : '';
      $('grid').innerHTML = b.squares.map((sq) => '<span class="' + sq.state + (sq.id === mine ? ' me' : '') + '" title="Invoice FEE-' + sq.id.toUpperCase() + '"></span>').join('');
    } catch (e) {
      // Busy: keep the last board.
    }
  }

  $('pay').onclick = async () => {
    const active = invoice;
    if (!active) return;
    if (!started) started = performance.now();
    taps += 1;
    inflight += 1;
    problem = '';
    clearInterval(ticker);
    ticker = setInterval(renderPay, 100);
    render();
    try {
      const result = await call('api/pay', { round: active.round, invoice: active.invoice, speed: speed });
      if (active !== invoice) return;
      if (result.status === 409) return void openInvoice();
      if (result.status === 200 || result.status === 202) {
        answered = answered || performance.now() - started;
        pending = result.status === 202;
      } else {
        problem = result.data.error || 'The portal is busy (' + result.status + '). Check your phone before paying again.';
      }
    } catch (e) {
      if (active === invoice) problem = 'Lost the portal response. The bank may still take your money.';
    } finally {
      if (active === invoice) {
        inflight -= 1;
        if (!inflight) clearInterval(ticker);
        render();
        void checkLedger();
      }
    }
  };

  $('payAgain').onclick = () => $('pay').onclick();

  $('methods').onclick = (e) => {
    const b = e.target.closest('.method');
    if (!b || taps) return;
    method = b.dataset.m;
    for (const m of document.querySelectorAll('.method')) m.classList.toggle('on', m === b);
    render();
  };
  $('speed').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || taps) return;
    speed = b.dataset.s;
    for (const s of document.querySelectorAll('#speed button')) s.classList.toggle('on', s === b);
  };
  $('fresh').onclick = openInvoice;

  void openInvoice();
  void loadBoard();
  setInterval(checkLedger, 1100);
  setInterval(loadBoard, 2500);
})();
</script>
</body>
</html>`;
