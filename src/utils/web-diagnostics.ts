import type { EditorDiagnostic } from '@/types/editor';
import type { LanguageCode } from '@/types/user';
import type { DeployFile, WebFiles } from '@/types/web-lab';

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const OPTIONAL_CLOSE = new Set(['html', 'head', 'body', 'li', 'p', 'dt', 'dd', 'tr', 'td', 'th', 'thead', 'tbody', 'tfoot', 'option', 'optgroup']);

const messages = {
  en: {
    unclosed: (tag: string) => `The <${tag}> tag is never closed. Add </${tag}>.`,
    stray: (tag: string) => `</${tag}> has no opening <${tag}> tag.`,
    wrongOrder: (open: string, close: string) => `Close <${open}> before </${close}>.`,
    notDefined: (name: string) => `"${name}" does not exist yet. Check the spelling, or create it with let or const first.`,
    nullRead: 'Your code looked for something that is not on the page. Check the selector or id.',
    notFunction: (name: string) => `"${name}" is not a function, so it cannot be called with ().`,
    missingEnd: 'Your code ends too early. A bracket or quote is probably not closed.',
    unexpected: 'JavaScript found a symbol it did not expect here. Check the brackets, quotes and commas.',
  },
  ta: {
    unclosed: (tag: string) => `<${tag}> குறிச்சொல் மூடப்படவில்லை. </${tag}> சேர்க்கவும்.`,
    stray: (tag: string) => `</${tag}>-க்கு தொடக்க <${tag}> குறிச்சொல் இல்லை.`,
    wrongOrder: (open: string, close: string) => `</${close}>-க்கு முன் <${open}>-ஐ மூடவும்.`,
    notDefined: (name: string) => `"${name}" இன்னும் இல்லை. எழுத்துப்பிழையைச் சரிபாருங்கள், அல்லது முதலில் let அல்லது const கொண்டு உருவாக்குங்கள்.`,
    nullRead: 'பக்கத்தில் இல்லாத ஒன்றை உங்கள் குறியீடு தேடியது. selector அல்லது id-ஐச் சரிபாருங்கள்.',
    notFunction: (name: string) => `"${name}" ஒரு செயல்பாடு அல்ல, எனவே அதை () கொண்டு அழைக்க முடியாது.`,
    missingEnd: 'உங்கள் குறியீடு முன்கூட்டியே முடிகிறது. ஓர் அடைப்புக்குறி அல்லது மேற்கோள் மூடப்படாமல் இருக்கலாம்.',
    unexpected: 'இங்கே எதிர்பாராத குறியீடு உள்ளது. அடைப்புக்குறிகள், மேற்கோள்கள், காற்புள்ளிகளைச் சரிபாருங்கள்.',
  },
};

const lineAt = (text: string, index: number) => text.slice(0, index).split('\n').length;

/** Finds mismatched tags and explains them in the student's language. */
export function lintHtml(source: string, language: LanguageCode): EditorDiagnostic[] {
  const m = messages[language];
  const text = source
    .replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi, (_, open: string, __: string, body: string, close: string) => open + body.replace(/[^\n]/g, ' ') + close);
  const stack: { tag: string; line: number }[] = [];
  const out: EditorDiagnostic[] = [];
  const pattern = /<(\/?)([a-zA-Z][\w:-]*)(?:"[^"]*"|'[^']*'|[^'">])*?(\/?)>/g;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    const [, closing, raw, selfClosed] = match;
    const tag = raw.toLowerCase();
    const line = lineAt(text, match.index);
    if (VOID_TAGS.has(tag)) continue;
    if (!closing) {
      if (!selfClosed) stack.push({ tag, line });
      continue;
    }
    let index = stack.length - 1;
    while (index >= 0 && stack[index].tag !== tag) index -= 1;
    if (index < 0) {
      out.push({ line, severity: 'error', message: m.stray(tag) });
      continue;
    }
    for (const open of stack.splice(index + 1)) {
      if (!OPTIONAL_CLOSE.has(open.tag)) out.push({ line: open.line, severity: 'error', message: m.wrongOrder(open.tag, tag) });
    }
    stack.pop();
  }
  for (const open of stack) {
    if (!OPTIONAL_CLOSE.has(open.tag)) out.push({ line: open.line, severity: 'error', message: m.unclosed(open.tag) });
  }
  return out;
}

/** Turns a common browser error into plain language. */
export function explainError(message: string, language: LanguageCode): string | undefined {
  const m = messages[language];
  const notDefined = message.match(/(?:ReferenceError: )?([\w$]+) is not defined/);
  if (notDefined) return m.notDefined(notDefined[1]);
  if (/Cannot (?:read|set) propert|of null|of undefined/.test(message)) return m.nullRead;
  const notFunction = message.match(/([\w$.]+) is not a function/);
  if (notFunction) return m.notFunction(notFunction[1]);
  if (/Unexpected end of input|missing \)|Unterminated|Invalid or unexpected token/i.test(message)) return m.missingEnd;
  if (/SyntaxError|Unexpected (?:token|identifier|string|number)/.test(message)) return m.unexpected;
  return undefined;
}

/** Text that looks like personal details, shown as a warning before publishing. */
export function findPrivateInfo(files: WebFiles): string[] {
  const text = files['index.html'].replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  const found = new Set<string>();
  // Indian mobile numbers, written with or without spaces or dashes.
  for (const match of text.matchAll(/(?:\+?91[\s-]?)?\b[6-9](?:[\s-]?\d){9}\b/g)) found.add(match[0].trim());
  for (const match of text.matchAll(/\b[^\s,.]{1,40}\s+(?:street|st\.|road|rd\.|nagar|colony|avenue|lane)\b[^.\n]{0,30}/gi)) found.add(match[0].trim());
  for (const match of text.matchAll(/\b\d{6}\b/g)) found.add(match[0]);
  return [...found].slice(0, 5);
}

export function suggestSiteName(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
    .replace(/-+$/g, '');
  return slug.length >= 3 ? slug : 'my-site';
}

export const validSiteName = (name: string) => /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(name) && !name.includes('--');

export function deployFiles(files: WebFiles, assets: { name: string; base64: string }[]): DeployFile[] {
  return [
    { path: 'index.html', contentType: 'text/html', body: files['index.html'], encoding: 'text' },
    { path: 'style.css', contentType: 'text/css', body: files['style.css'], encoding: 'text' },
    { path: 'script.js', contentType: 'text/javascript', body: files['script.js'], encoding: 'text' },
    ...assets.map((asset) => ({ path: asset.name, contentType: 'image/jpeg', body: asset.base64, encoding: 'base64' as const })),
  ];
}
