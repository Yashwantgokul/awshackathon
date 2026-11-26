import type { SandboxOutcome } from './js-sandbox-document';

/** A pinned release. Update all of its files together. */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.7/full/';
/** Compressed size of the runtime files, measured from the CDN. */
export const PYTHON_DOWNLOAD_MB = 6;
export const PYTHON_LOAD_TIMEOUT_MS = 90000;
/** Warm Python uses a lot of memory, so it is released when not in use. */
export const PYTHON_IDLE_MS = 3 * 60 * 1000;

/** Runs a program with a fresh namespace and restores anything it changed. */
const RUNNER_PY = `
import builtins, sys, traceback

def __educloud_run(source):
    saved_modules = set(sys.modules)
    saved_builtins = dict(builtins.__dict__)
    saved_limit = sys.getrecursionlimit()
    saved_streams = (sys.stdin, sys.stdout, sys.stderr)
    namespace = {"__name__": "__main__"}
    try:
        try:
            code = compile(source, "main.py", "exec")
        except (SyntaxError, ValueError) as error:
            return ("compile_error", "".join(traceback.format_exception_only(type(error), error)))
        try:
            exec(code, namespace)
        except SystemExit:
            pass
        except BaseException as error:
            tb = error.__traceback__.tb_next if error.__traceback__ else None
            return ("runtime_error", "".join(traceback.format_exception(type(error), error, tb)))
        return ("accepted", "")
    finally:
        sys.stdin, sys.stdout, sys.stderr = saved_streams
        sys.setrecursionlimit(saved_limit)
        builtins.__dict__.update(saved_builtins)
        for name in [key for key in builtins.__dict__ if key not in saved_builtins]:
            del builtins.__dict__[name]
        for name in set(sys.modules) - saved_modules:
            if name.partition(".")[0] not in sys.stdlib_module_names:
                del sys.modules[name]
`;

const WORKER = `
var BASE=${JSON.stringify(PYODIDE_URL)},LIMIT=65536,py=null,runner=null,job=null,out='',err='',size=0,lines=[],at=0;
function add(kind,s){if(size>=LIMIT)return;s=s.slice(0,LIMIT-size);size+=s.length;if(kind==='out')out+=s;else err+=s}
self.__educloudEmit=function(s){if(job)postMessage({source:'educloud-runner',job:job.id,partial:String(s)})};
importScripts(BASE+'pyodide.js');
loadPyodide({indexURL:BASE}).then(function(p){
  py=p;
  py.setStdout({batched:function(s){add('out',s+'\\n')}});
  py.setStderr({batched:function(s){add('err',s+'\\n')}});
  py.setStdin({stdin:function(){return at<lines.length?lines[at++]+'\\n':null}});
  py.runPython(${JSON.stringify(RUNNER_PY)});
  runner=py.globals.get('__educloud_run');
  ['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches','BroadcastChannel'].forEach(function(k){try{Object.defineProperty(self,k,{value:undefined,configurable:false})}catch(e){}});
  postMessage({source:'educloud-runner',ready:true});
}).catch(function(e){postMessage({source:'educloud-runner',failed:String(e&&e.message||e)})});
self.onmessage=function(e){
  if(!runner||job)return;
  job=e.data;out='';err='';size=0;lines=job.stdin.split('\\n');at=0;self.__educloudStdin=job.stdin;
  var started=performance.now(),status='internal_error',detail='',compile;
  try{
    var r=runner(job.source);var parts=r.toJs();r.destroy();status=parts[0];detail=parts[1];
  }catch(x){status='internal_error';detail=String(x&&x.message||x)}
  try{py.runPython('import sys\\nsys.stdout.flush()\\nsys.stderr.flush()')}catch(x){}
  if(status==='compile_error'){compile=detail;detail=''}
  var id=job.id;job=null;
  postMessage({source:'educloud-runner',job:id,status:status,stdout:out,stderr:err+detail,compileOutput:compile,timeMs:Math.round(performance.now()-started)});
};
`;

const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net";

/** The sandboxed page. It can reach only the pinned Python files. */
export function pythonDocument() {
  const worker = JSON.stringify(WORKER).replace(/</g, '\\u003c');
  const boot = `var w=new Worker(URL.createObjectURL(new Blob([${worker}],{type:'text/javascript'})));w.onmessage=function(e){parent.postMessage(e.data,'*')};w.onerror=function(e){parent.postMessage({source:'educloud-runner',failed:String(e.message||'Python stopped.')},'*')};addEventListener('message',function(e){if(e.source===parent)w.postMessage(e.data)});`;
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><script>${boot}</script>`;
}

export type PythonSignal = { kind: 'ready' } | { kind: 'failed'; message: string };

export function readPythonSignal(data: unknown): PythonSignal | null {
  if (typeof data !== 'object' || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.source !== 'educloud-runner') return null;
  if (m.ready === true) return { kind: 'ready' };
  if (typeof m.failed === 'string') return { kind: 'failed', message: m.failed };
  return null;
}

export const pythonUnavailable = (): SandboxOutcome => ({
  status: 'internal_error',
  stdout: '',
  stderr: 'Python could not load. Connect to the internet once, or use JavaScript, which works offline.\n',
});
