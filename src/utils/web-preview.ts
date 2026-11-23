import type { CheckResult, ConsoleLevel, PreviewMessage, WebAsset, WebCheck, WebFiles } from '@/types/web-lab';

import { safeJson } from './safe-json';

const dataUrl = (type: string, text: string) => `data:${type};charset=utf-8,${encodeURIComponent(text)}`;
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Kept on one line so line numbers in errors still match the student's HTML. */
function runtime(nonce: string, checks: WebCheck[]) {
  const list = checks.map(({ id, code }) => ({ id, code }));
  const source = `(function(){var N=${safeJson(nonce)},C=${safeJson(list)};function S(m){m.source='educloud-preview';m.nonce=N;parent.postMessage(m,'*')}function F(v){try{if(v instanceof Error)return v.name+': '+v.message;if(typeof v==='object'&&v!==null)return JSON.stringify(v);return String(v)}catch(e){return String(v)}}['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){S({type:'console',level:k,text:[].map.call(arguments,F).join(' ').slice(0,2000)});o.apply(console,arguments)}});addEventListener('error',function(e){if(e.target&&e.target!==window){var u=e.target.src||e.target.href||'';if(u.indexOf('data:')!==0)S({type:'console',level:'warn',text:'Could not load '+u.slice(0,160)});return}var f=(e.filename||'').indexOf('data:text/javascript')===0?'script.js':'index.html';S({type:'error',message:e.message||'Error',file:f,line:e.lineno})},true);addEventListener('unhandledrejection',function(e){S({type:'error',message:'Unhandled promise: '+F(e.reason)})});var M={};try{Object.defineProperty(window,'localStorage',{value:{getItem:function(k){return k in M?M[k]:null},setItem:function(k,v){M[k]=String(v)},removeItem:function(k){delete M[k]},clear:function(){M={}},key:function(i){return Object.keys(M)[i]||null},get length(){return Object.keys(M).length}}})}catch(e){}window.alert=function(m){S({type:'console',level:'info',text:'alert: '+F(m)})};window.confirm=function(m){S({type:'console',level:'info',text:'confirm: '+F(m)});return false};window.prompt=function(m){S({type:'console',level:'info',text:'prompt: '+F(m)});return null};document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(h.charAt(0)==='#')return;e.preventDefault();S({type:'console',level:'info',text:'Link to '+h.slice(0,160)+' opens after you deploy.'})});if(C.length)addEventListener('load',function(){var R=[];(function next(i){if(i>=C.length){S({type:'check-results',results:R});return}Promise.resolve().then(function(){return new Function('return (async function(){'+C[i].code+'})()')()}).then(function(r){R.push({id:C[i].id,passed:!!r});next(i+1)},function(){R.push({id:C[i].id,passed:false});next(i+1)})})(0)})})();`;
  return `<script>${source}</script>`;
}

function injectRuntime(html: string, script: string) {
  const head = html.match(/<head(?:\s[^>]*)?>/i);
  if (head?.index !== undefined) {
    const at = head.index + head[0].length;
    return html.slice(0, at) + script + html.slice(at);
  }
  const doctype = html.match(/^\s*<!doctype[^>]*>/i);
  if (doctype) return doctype[0] + script + html.slice(doctype[0].length);
  return script + html;
}

/** Builds the page shown in the sandboxed preview. */
export function buildPreview(files: WebFiles, assets: WebAsset[], nonce: string, checks: WebCheck[] = []) {
  const withAssets = (text: string) =>
    assets.reduce((out, asset) => {
      const name = escapeRegExp(asset.name);
      const uri = `data:image/jpeg;base64,${asset.base64}`;
      return out
        .replace(new RegExp(`(\\b(?:src|href)\\s*=\\s*)(["'])(?:\\./)?${name}\\2`, 'gi'), (_, attr: string, quote: string) => `${attr}${quote}${uri}${quote}`)
        .replace(new RegExp(`url\\(\\s*(["']?)(?:\\./)?${name}\\1\\s*\\)`, 'gi'), () => `url("${uri}")`);
    }, text);

  const css = dataUrl('text/css', withAssets(files['style.css']));
  const js = dataUrl('text/javascript', files['script.js']);
  const page = withAssets(files['index.html'])
    .replace(/(<link\b[^>]*\bhref\s*=\s*)(["'])(?:\.\/)?style\.css\2/gi, (_, before: string, quote: string) => `${before}${quote}${css}${quote}`)
    .replace(/(<script\b[^>]*\bsrc\s*=\s*)(["'])(?:\.\/)?script\.js\2/gi, (_, before: string, quote: string) => `${before}${quote}${js}${quote}`);
  return injectRuntime(page, runtime(nonce, checks));
}

export function readPreviewMessage(data: unknown, nonce: string): PreviewMessage | null {
  if (typeof data !== 'object' || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.source !== 'educloud-preview' || m.nonce !== nonce) return null;
  if (m.type === 'console' && typeof m.text === 'string' && ['log', 'info', 'warn', 'error'].includes(m.level as string)) {
    return { type: 'console', level: m.level as ConsoleLevel, text: m.text.slice(0, 2000) };
  }
  if (m.type === 'error' && typeof m.message === 'string') {
    return {
      type: 'error',
      message: m.message.slice(0, 600),
      file: typeof m.file === 'string' ? m.file : undefined,
      line: typeof m.line === 'number' && m.line > 0 ? m.line : undefined,
    };
  }
  if (m.type === 'check-results' && Array.isArray(m.results)) {
    const results: CheckResult[] = m.results
      .filter((r): r is CheckResult => typeof r?.id === 'string' && typeof r?.passed === 'boolean')
      .map((r) => ({ id: r.id, passed: r.passed }));
    return { type: 'check-results', results };
  }
  return null;
}
