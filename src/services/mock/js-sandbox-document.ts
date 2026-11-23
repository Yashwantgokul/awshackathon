import { safeJson } from '@/utils/safe-json';

/** Runs inside a Worker, with network APIs removed and output capped. */
const WORKER = `
var J=__JOB__,out='',err='',size=0,LIMIT=65536,lines=J.stdin.split('\\n'),at=0,timers=0,ended=false,started=performance.now();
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
try{new Function(J.source)}catch(e){postMessage({job:J.id,status:'compile_error',stdout:'',stderr:'',compileOutput:text(e),timeMs:0});ended=true}
if(!ended){try{(0,eval)(J.source);Promise.resolve().then(settle)}catch(e){end('runtime_error',text(e)+'\\n')}}
`;

/** A page for a sandboxed frame. The Worker lets an endless loop be stopped. */
export function sandboxDocument(id: string, source: string, stdin: string) {
  const worker = WORKER.replace('__JOB__', () => safeJson({ id, source, stdin }));
  const boot = `var w=new Worker(URL.createObjectURL(new Blob([${safeJson(worker)}],{type:'text/javascript'})));w.onmessage=function(e){e.data.source='educloud-runner';parent.postMessage(e.data,'*');w.terminate()};w.onerror=function(e){parent.postMessage({source:'educloud-runner',job:${safeJson(id)},status:'internal_error',stdout:'',stderr:String(e.message||'The runner stopped.')},'*')};`;
  return `<!doctype html><meta charset="utf-8"><script>${boot}</script>`;
}

export const RUN_TIMEOUT_MS = 3000;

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

export const timedOut = (): SandboxOutcome => ({
  status: 'time_limit',
  stdout: '',
  stderr: `Stopped after ${RUN_TIMEOUT_MS / 1000} seconds. Check for a loop that never ends.\n`,
  timeMs: RUN_TIMEOUT_MS,
});
