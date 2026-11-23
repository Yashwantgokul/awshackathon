import { safeJson } from '@/utils/safe-json';

/** Runs inside a Worker, with network APIs removed and output capped. */
const WORKER = `
(function(){
// Private scope, so a student's "var size" or "function end" cannot break the runner.
var J=__JOB__,out='',err='',size=0,LIMIT=65536,lines=J.stdin.split('\\n'),at=0,timers=0,ended=false,started=performance.now();
Object.defineProperty(self,'__educloudStdin',{value:J.stdin});
Object.defineProperty(self,'__educloudEmit',{value:function(s){postMessage({source:'educloud-runner',job:J.id,partial:String(s)})}});
['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches','BroadcastChannel'].forEach(function(k){try{Object.defineProperty(self,k,{value:undefined,configurable:false})}catch(e){}});
function text(v){try{if(v instanceof Error)return v.name+': '+v.message;if(typeof v==='object'&&v!==null)return JSON.stringify(v);return String(v)}catch(e){return String(v)}}
function write(kind,args){if(size>=LIMIT)return;var s=[].map.call(args,text).join(' ')+'\\n';s=s.slice(0,LIMIT-size);size+=s.length;if(kind==='out')out+=s;else err+=s}
self.console={log:function(){write('out',arguments)},info:function(){write('out',arguments)},debug:function(){write('out',arguments)},warn:function(){write('err',arguments)},error:function(){write('err',arguments)}};
self.readLine=function(){return at<lines.length?lines[at++]:null};
self.prompt=function(){return self.readLine()};
function end(status,extra){if(ended)return;ended=true;postMessage({job:J.id,status:status,stdout:out,stderr:err+(extra||''),timeMs:Math.round(performance.now()-started)})}
function settle(){if(timers===0)setTimeoutNative(function(){if(timers===0)end('accepted')},0)}
var setTimeoutNative=self.setTimeout.bind(self);
self.setTimeout=function(f,ms){timers++;var a=[].slice.call(arguments,2);return setTimeoutNative(function(){timers--;try{typeof f==='function'&&f.apply(null,a)}catch(e){end('runtime_error',text(e)+'\\n');return}settle()},ms)};
self.addEventListener('unhandledrejection',function(e){end('runtime_error',text(e.reason)+'\\n')});
postMessage({source:'educloud-runner',job:J.id,started:true});
try{new Function(J.source)}catch(e){postMessage({job:J.id,status:'compile_error',stdout:'',stderr:'',compileOutput:text(e),timeMs:0});ended=true}
if(!ended){try{(0,eval)(J.source);Promise.resolve().then(settle)}catch(e){end('runtime_error',text(e)+'\\n')}}
})();
`;

/** A page for a sandboxed frame. The Worker lets an endless loop be stopped. */
export function sandboxDocument(id: string, source: string, stdin: string) {
  const worker = WORKER.replace('__JOB__', () => safeJson({ id, source, stdin }));
  const boot = `var w=new Worker(URL.createObjectURL(new Blob([${safeJson(worker)}],{type:'text/javascript'})));w.onmessage=function(e){e.data.source='educloud-runner';parent.postMessage(e.data,'*');if(e.data.status)w.terminate()};w.onerror=function(e){parent.postMessage({source:'educloud-runner',job:${safeJson(id)},status:'internal_error',stdout:'',stderr:String(e.message||'The runner stopped.')},'*')};`;
  return `<!doctype html><meta charset="utf-8"><script>${boot}</script>`;
}

export const RUN_TIMEOUT_MS = 3000;
/** Busy phones can take a while to start a sandbox. That time is not the student's. */
export const START_TIMEOUT_MS = 30000;
/** Stops a program that floods the app with progress lines. */
export const MAX_PARTIAL_CHARS = 256 * 1024;

export type SandboxOutcome = {
  status: 'accepted' | 'compile_error' | 'runtime_error' | 'time_limit' | 'internal_error';
  stdout: string;
  stderr: string;
  compileOutput?: string;
  timeMs?: number;
};

export function readSandboxMessage(data: unknown, id: string): SandboxOutcome | null {
  if (typeof data !== 'object' || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.source !== 'educloud-runner' || m.job !== id) return null;
  if (!['accepted', 'compile_error', 'runtime_error', 'internal_error'].includes(m.status as string)) return null;
  return {
    status: m.status as SandboxOutcome['status'],
    stdout: typeof m.stdout === 'string' ? m.stdout : '',
    stderr: typeof m.stderr === 'string' ? m.stderr : '',
    compileOutput: typeof m.compileOutput === 'string' ? m.compileOutput : undefined,
    timeMs: typeof m.timeMs === 'number' ? m.timeMs : undefined,
  };
}

/** A line sent before the program ended, so finished tests survive a timeout. */
export function readSandboxPartial(data: unknown, id: string): string | null {
  if (typeof data !== 'object' || data === null) return null;
  const m = data as Record<string, unknown>;
  return m.source === 'educloud-runner' && m.job === id && typeof m.partial === 'string' ? m.partial : null;
}

/** The program is about to run, so its time limit starts now. */
export function readSandboxStarted(data: unknown, id: string) {
  if (typeof data !== 'object' || data === null) return false;
  const m = data as Record<string, unknown>;
  return m.source === 'educloud-runner' && m.job === id && m.started === true;
}

export const didNotStart = (): SandboxOutcome => ({
  status: 'internal_error',
  stdout: '',
  stderr: 'The runner took too long to start, so your answer was not marked. Try again.\n',
});

/** Collects partial lines up to a fixed size. */
export function partialBuffer() {
  let text = '';
  return {
    add(line: string) {
      if (text.length < MAX_PARTIAL_CHARS) text += `${line.slice(0, MAX_PARTIAL_CHARS - text.length)}\n`;
    },
    merge: (outcome: SandboxOutcome): SandboxOutcome => (text ? { ...outcome, stdout: text + outcome.stdout } : outcome),
  };
}

export const timedOut = (limitMs: number = RUN_TIMEOUT_MS): SandboxOutcome => ({
  status: 'time_limit',
  stdout: '',
  stderr: `Stopped after ${limitMs / 1000} seconds. Check for a loop that never ends.\n`,
  timeMs: limitMs,
});
