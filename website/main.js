// Uptime marketing site: progressive enhancements. Everything reads fine without this file.

/** Where the buttons point. Update these when the web app and APK are hosted. */
const LINKS = {
  app: 'app/',
  apk: 'downloads/uptime.apk',
};

document.documentElement.classList.add('js');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

$$('[data-link]').forEach((a) => {
  const target = LINKS[a.dataset.link];
  if (target) a.setAttribute('href', target);
});
const year = $('#year');
if (year) year.textContent = String(new Date().getFullYear());

// ---------- Mobile menu ----------
const menuBtn = $('#menuBtn');
const menu = $('#mobileMenu');
if (menuBtn && menu) {
  const set = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => set(menu.hidden));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
}

// ---------- Hero: Byte says hi in a few languages ----------
const hello = $('#hello');
if (hello && !reduce) {
  const words = ['Hi!', 'Hello!', 'Vanakkam!', 'Namaste!', "I'm Byte.", "Let's learn!"];
  let w = 0;
  const type = async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    await sleep(1400);
    for (;;) {
      const word = words[w];
      for (let i = hello.textContent.length; i >= 0; i--) {
        hello.textContent = hello.textContent.slice(0, i);
        await sleep(35);
      }
      for (let i = 1; i <= word.length; i++) {
        hello.textContent = word.slice(0, i);
        await sleep(70);
      }
      w = (w + 1) % words.length;
      await sleep(1600);
    }
  };
  type();
}

// ---------- Reveal (only content below the first screen starts hidden) ----------
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.remove('pending');
        io.unobserve(e.target);
      }),
    { rootMargin: '0px 0px -6% 0px' },
  );
  $$('.reveal').forEach((el, i) => {
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add('pending');
      el.style.transitionDelay = `${(i % 3) * 70}ms`;
      io.observe(el);
    }
  });
}

// ---------- Count-up numbers ----------
const counters = $$('[data-count]');
if (counters.length && !reduce && 'IntersectionObserver' in window) {
  const cio = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const to = Number(e.target.dataset.count);
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1100);
        e.target.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  );
  counters.forEach((c) => cio.observe(c));
}

// ---------- Tour: start the fan in the middle, drag to scroll ----------
const fan = $('#fan');
if (fan) {
  const centre = () => (fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2);
  window.addEventListener('load', centre);
  centre();
  let down = false;
  let x0 = 0;
  let s0 = 0;
  fan.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true;
    x0 = e.clientX;
    s0 = fan.scrollLeft;
    fan.classList.add('drag');
  });
  window.addEventListener('pointermove', (e) => {
    if (down) fan.scrollLeft = s0 - (e.clientX - x0);
  });
  window.addEventListener('pointerup', () => {
    down = false;
    fan.classList.remove('drag');
  });
}

// ---------- Feature cards: each covered card shrinks and dims as the next slides over ----------
const stack = $('#stack');
if (stack) {
  const cards = [...stack.children];
  const wide = window.matchMedia('(min-width: 861px)');
  let raf = 0;
  const update = () => {
    raf = 0;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next || !wide.matches || reduce) {
        card.style.setProperty('--s', '1');
        card.style.setProperty('--d', '0');
        return;
      }
      const top = parseFloat(getComputedStyle(card).top) || 0;
      const gap = next.getBoundingClientRect().top - top;
      const p = Math.min(1, Math.max(0, 1 - gap / card.offsetHeight));
      card.style.setProperty('--s', String(1 - 0.05 * p));
      card.style.setProperty('--d', String(p * 0.45));
    });
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
}

// ---------- FAQ: one answer open at a time (for browsers without <details name>) ----------
const faq = $$('#faqList details');
faq.forEach((d) =>
  d.addEventListener('toggle', () => {
    if (d.open) faq.forEach((o) => o !== d && (o.open = false));
  }),
);

// ---------- Footer: Byte peeks out of the wordmark ----------
const foot = $('#foot');
if (foot && 'IntersectionObserver' in window) {
  const fio = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && foot.classList.add('seen')), { threshold: 0.4 });
  fio.observe(foot);
} else if (foot) foot.classList.add('seen');
const toTop = $('#toTop');
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
