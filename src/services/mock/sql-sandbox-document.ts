import type { QueryOutcome } from '@/types/sql';

/** A pinned release of SQLite compiled to WebAssembly. Update both files together. */
const SQLJS_URL = 'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/';
/** Size of the engine files before compression (about half that over the wire). */
export const SQL_DOWNLOAD_MB = 0.7;
export const SQL_LOAD_TIMEOUT_MS = 60000;
/** A query that runs this long is stopped, such as a recursive CTE that never ends. */
export const SQL_RUN_TIMEOUT_MS = 6000;
/** SQLite is small, but it is still released when not in use. */
export const SQL_IDLE_MS = 5 * 60 * 1000;
/** Results are cut off here, so an accidental cross join cannot flood the app. */
const MAX_ROWS = 2000;

/**
 * Each run gets a brand new in-memory database: the setup script builds the tables,
 * then the student's SQL runs, and the last result set is the answer.
 */
const WORKER = `
var BASE=${JSON.stringify(SQLJS_URL)},MAX=${MAX_ROWS},SQL=null;
function cell(v){if(v===null||v===undefined)return null;if(typeof v==='number'||typeof v==='string')return v;if(typeof v==='bigint')return Number(v);return '[blob]'}
function one(run){
  var db=new SQL.Database();
  try{
    try{db.exec(run.setup)}catch(x){return {ok:false,kind:'unavailable',error:'The practice database could not be built: '+String(x&&x.message||x)}}
    var started=performance.now();
    try{
      // Statements are stepped one by one, so an empty result still keeps its column names.
      var last=null,it=db.iterateStatements(run.sql),next=it.next();
      while(!next.done){
        var st=next.value,cols=st.getColumnNames(),rows=[];
        while(st.step()){rows.push(st.get().map(cell));if(rows.length>=MAX)break}
        if(cols.length)last={columns:cols,rows:rows};
        next=it.next();
      }
      return {ok:true,ms:Math.round(performance.now()-started),table:last||{columns:[],rows:[]}};
    }catch(x){return {ok:false,kind:'sql_error',error:String(x&&x.message||x)}}
  }finally{db.close()}
}
importScripts(BASE+'sql-wasm.js');
initSqlJs({locateFile:function(f){return BASE+f}}).then(function(s){
  SQL=s;
  ['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches','BroadcastChannel'].forEach(function(k){try{Object.defineProperty(self,k,{value:undefined,configurable:false})}catch(e){}});
  postMessage({source:'educloud-sql',ready:true});
}).catch(function(e){postMessage({source:'educloud-sql',failed:String(e&&e.message||e)})});
self.onmessage=function(e){
  if(!SQL)return;
  var job=e.data,results=[];
  for(var i=0;i<job.runs.length;i++)results.push(one(job.runs[i]));
  postMessage({source:'educloud-sql',job:job.id,results:results});
};
`;

const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net";

/** The sandboxed page. It can reach only the pinned SQLite files. */
export function sqlDocument() {
  const worker = JSON.stringify(WORKER).replace(/</g, '\\u003c');
  const boot = `var w=new Worker(URL.createObjectURL(new Blob([${worker}],{type:'text/javascript'})));w.onmessage=function(e){parent.postMessage(e.data,'*')};w.onerror=function(e){parent.postMessage({source:'educloud-sql',failed:String(e.message||'SQLite stopped.')},'*')};addEventListener('message',function(e){if(e.source===parent)w.postMessage(e.data)});`;
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><script>${boot}</script>`;
}

export type SqlRun = { setup: string; sql: string };
export type SqlJob = { id: string; runs: SqlRun[] };

export type SqlSignal = { kind: 'ready' } | { kind: 'failed'; message: string };

export function readSqlSignal(data: unknown): SqlSignal | null {
  if (typeof data !== 'object' || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.source !== 'educloud-sql') return null;
  if (m.ready === true) return { kind: 'ready' };
  if (typeof m.failed === 'string') return { kind: 'failed', message: m.failed };
  return null;
}

function readOutcome(value: unknown): QueryOutcome {
  const r = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  if (r.ok === true && typeof r.table === 'object' && r.table !== null) {
    const table = r.table as { columns?: unknown; rows?: unknown };
    return {
      ok: true,
      ms: typeof r.ms === 'number' ? r.ms : 0,
      table: {
        columns: Array.isArray(table.columns) ? table.columns.map(String) : [],
        rows: Array.isArray(table.rows) ? (table.rows as unknown[]).filter(Array.isArray).map((row) => (row as unknown[]).map((v) => (v === null || typeof v === 'number' ? v : String(v)))) : [],
      },
    };
  }
  const kind = r.kind === 'unavailable' ? 'unavailable' : 'sql_error';
  return { ok: false, kind, error: typeof r.error === 'string' ? r.error : 'The query failed.' };
}

export function readSqlResults(data: unknown, id: string): QueryOutcome[] | null {
  if (typeof data !== 'object' || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.source !== 'educloud-sql' || m.job !== id || !Array.isArray(m.results)) return null;
  return m.results.map(readOutcome);
}

export const sqlUnavailable = (): QueryOutcome => ({
  ok: false,
  kind: 'unavailable',
  error: 'SQLite could not load. Connect to the internet once and try again.',
});

export const sqlTimedOut = (): QueryOutcome => ({
  ok: false,
  kind: 'time_limit',
  error: `Your query ran for more than ${SQL_RUN_TIMEOUT_MS / 1000} seconds, so it was stopped. Check for a join without a condition, or a recursive query that never ends.`,
});
