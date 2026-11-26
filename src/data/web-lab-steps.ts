import type { WebFiles, WebLabStep } from '@/types/web-lab';

const page = (title: string, body: string) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
${body}
  <script src="script.js"></script>
</body>
</html>
`;

const files = (html: string, css = '/* Your styles go here */\n', js = '// Your JavaScript goes here\n'): WebFiles => ({
  'index.html': html,
  'style.css': css,
  'script.js': js,
});

const hasText = (selector: string) => `const el = document.querySelector(${JSON.stringify(selector)}); return !!el && el.textContent.trim().length > 0;`;

export const webLabSteps: WebLabStep[] = [
  {
    id: 'web-step-1',
    lessonId: 'wd-1-1',
    number: 1,
    title: { en: 'Hello page', ta: 'வணக்கப் பக்கம்' },
    concepts: 'Tags, headings, paragraphs',
    goal: {
      en: 'Add a big heading with your name, then a paragraph that says hello.',
      ta: 'உங்கள் பெயருடன் ஒரு பெரிய தலைப்பையும், வணக்கம் சொல்லும் ஒரு பத்தியையும் சேர்க்கவும்.',
    },
    starter: files(page('My first page', '  <!-- Add an h1 and a p below this line -->\n')),
    checks: [
      {
        id: 'h1',
        label: { en: 'The page has an h1 heading with text', ta: 'பக்கத்தில் உரையுடன் h1 தலைப்பு உள்ளது' },
        hint: { en: 'Try: <h1>Your name</h1>', ta: 'இதை முயலுங்கள்: <h1>உங்கள் பெயர்</h1>' },
        code: hasText('h1'),
      },
      {
        id: 'p',
        label: { en: 'The page has a paragraph with text', ta: 'பக்கத்தில் உரையுடன் ஒரு பத்தி உள்ளது' },
        hint: { en: 'Try: <p>Hello, world!</p>', ta: 'இதை முயலுங்கள்: <p>வணக்கம், உலகமே!</p>' },
        code: hasText('p'),
      },
    ],
  },
  {
    id: 'web-step-2',
    lessonId: 'wd-1-2',
    number: 2,
    title: { en: 'About-me page', ta: 'என்னைப் பற்றிய பக்கம்' },
    concepts: 'Images, links, lists',
    goal: {
      en: 'Add a picture with a description, a link, and a list of three things you like.',
      ta: 'விளக்கத்துடன் ஒரு படம், ஓர் இணைப்பு, உங்களுக்குப் பிடித்த மூன்று விஷயங்களின் பட்டியல் ஆகியவற்றைச் சேர்க்கவும்.',
    },
    starter: files(page('About me', '  <h1>About me</h1>\n  <!-- Add an img, an a link and a ul list -->\n')),
    checks: [
      {
        id: 'img',
        label: { en: 'An image has alt text', ta: 'படத்துக்கு alt விளக்கம் உள்ளது' },
        hint: { en: 'Tap the image button, then fill in alt="..."', ta: 'பட பொத்தானைத் தட்டி, alt="..." நிரப்புங்கள்' },
        code: `const img = document.querySelector('img'); return !!img && !!img.getAttribute('src') && (img.getAttribute('alt') || '').trim().length > 0;`,
      },
      {
        id: 'link',
        label: { en: 'A link goes somewhere', ta: 'ஓர் இணைப்பு ஓரிடத்துக்குச் செல்கிறது' },
        hint: { en: 'Try: <a href="https://example.com">My link</a>', ta: 'இதை முயலுங்கள்: <a href="https://example.com">என் இணைப்பு</a>' },
        code: `const a = document.querySelector('a[href]'); return !!a && a.getAttribute('href').trim().length > 1 && a.textContent.trim().length > 0;`,
      },
      {
        id: 'list',
        label: { en: 'A list has at least three items', ta: 'பட்டியலில் குறைந்தது மூன்று உருப்படிகள் உள்ளன' },
        hint: { en: 'Put three <li> items inside <ul> ... </ul>', ta: '<ul> ... </ul> உள்ளே மூன்று <li> சேர்க்கவும்' },
        code: `return [...document.querySelectorAll('ul, ol')].some((list) => [...list.children].filter((li) => li.tagName === 'LI' && li.textContent.trim()).length >= 3);`,
      },
    ],
  },
  {
    id: 'web-step-3',
    lessonId: 'wd-1-3',
    number: 3,
    title: { en: 'Make it pretty', ta: 'அழகாக்குங்கள்' },
    concepts: 'Colours, fonts, spacing',
    goal: {
      en: 'In style.css, give the page a background colour, colour the heading, choose a font and add padding.',
      ta: 'style.css-இல் பக்கத்துக்குப் பின்னணி நிறம், தலைப்புக்கு நிறம், ஓர் எழுத்துரு மற்றும் padding சேர்க்கவும்.',
    },
    starter: files(page('Make it pretty', '  <h1>My colourful page</h1>\n  <p>Change how I look using style.css.</p>\n'), 'body {\n  /* background-color, font-family, padding */\n}\n\nh1 {\n  /* color */\n}\n'),
    checks: [
      {
        id: 'background',
        label: { en: 'The page has a background colour', ta: 'பக்கத்துக்குப் பின்னணி நிறம் உள்ளது' },
        hint: { en: 'In body, try: background-color: lavender;', ta: 'body-இல் முயலுங்கள்: background-color: lavender;' },
        code: `const c = getComputedStyle(document.body).backgroundColor; return c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent';`,
      },
      {
        id: 'heading-color',
        label: { en: 'The heading has its own colour', ta: 'தலைப்புக்குத் தனி நிறம் உள்ளது' },
        hint: { en: 'In h1, try: color: purple;', ta: 'h1-இல் முயலுங்கள்: color: purple;' },
        code: `const h = document.querySelector('h1'); return !!h && getComputedStyle(h).color !== getComputedStyle(document.body).color;`,
      },
      {
        id: 'font',
        label: { en: 'The page uses a chosen font', ta: 'பக்கம் தேர்ந்தெடுத்த எழுத்துருவைப் பயன்படுத்துகிறது' },
        hint: { en: 'In body, try: font-family: sans-serif;', ta: 'body-இல் முயலுங்கள்: font-family: sans-serif;' },
        code: `const probe = document.createElement('iframe'); probe.style.display = 'none'; document.body.appendChild(probe); const base = probe.contentWindow.getComputedStyle(probe.contentDocument.documentElement).fontFamily; const used = getComputedStyle(document.body).fontFamily; probe.remove(); return used !== base;`,
      },
      {
        id: 'padding',
        label: { en: 'The page has padding', ta: 'பக்கத்தில் padding உள்ளது' },
        hint: { en: 'In body, try: padding: 24px;', ta: 'body-இல் முயலுங்கள்: padding: 24px;' },
        code: `return parseFloat(getComputedStyle(document.body).paddingTop) > 0 || parseFloat(getComputedStyle(document.body).paddingLeft) > 0;`,
      },
    ],
  },
  {
    id: 'web-step-4',
    lessonId: 'wd-1-4',
    number: 4,
    title: { en: 'Profile card', ta: 'சுயவிவர அட்டை' },
    concepts: 'Box model, flexbox',
    goal: {
      en: 'Style .card with flexbox so its items sit in a row, then add padding and rounded corners.',
      ta: '.card-இன் உருப்படிகள் ஒரே வரிசையில் அமைய flexbox பயன்படுத்தி, padding மற்றும் வட்டமான மூலைகளைச் சேர்க்கவும்.',
    },
    starter: files(
      page('Profile card', '  <div class="card">\n    <div class="avatar">A</div>\n    <div>\n      <h2>Your name</h2>\n      <p>Future web developer</p>\n    </div>\n  </div>\n'),
      'body {\n  font-family: sans-serif;\n  padding: 24px;\n  background: #f3f3f2;\n}\n\n.avatar {\n  width: 64px;\n  height: 64px;\n  border-radius: 50%;\n  background: #7f7bde;\n  color: white;\n  display: grid;\n  place-items: center;\n  font-size: 28px;\n}\n\n.card {\n  background: white;\n  /* display, gap, padding, border-radius */\n}\n',
    ),
    checks: [
      {
        id: 'flex',
        label: { en: '.card uses flexbox', ta: '.card flexbox பயன்படுத்துகிறது' },
        hint: { en: 'In .card, try: display: flex;', ta: '.card-இல் முயலுங்கள்: display: flex;' },
        code: `const c = document.querySelector('.card'); return !!c && getComputedStyle(c).display.includes('flex');`,
      },
      {
        id: 'padding',
        label: { en: '.card has padding', ta: '.card-இல் padding உள்ளது' },
        hint: { en: 'In .card, try: padding: 16px;', ta: '.card-இல் முயலுங்கள்: padding: 16px;' },
        code: `const c = document.querySelector('.card'); return !!c && parseFloat(getComputedStyle(c).paddingTop) > 0;`,
      },
      {
        id: 'radius',
        label: { en: '.card has rounded corners', ta: '.card-க்கு வட்டமான மூலைகள் உள்ளன' },
        hint: { en: 'In .card, try: border-radius: 16px;', ta: '.card-இல் முயலுங்கள்: border-radius: 16px;' },
        code: `const c = document.querySelector('.card'); return !!c && parseFloat(getComputedStyle(c).borderTopLeftRadius) > 0;`,
      },
    ],
  },
];

export const findWebLabStep = (id: string) => webLabSteps.find((s) => s.id === id) ?? null;
export const webStepForLesson = (lessonId: string) => webLabSteps.find((s) => s.lessonId === lessonId) ?? null;
