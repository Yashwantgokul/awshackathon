import type { DsaLanguage, OutputCompare } from '@/types/dsa';

const MARKER = '\u0001DSA';
export const PREVIEW_CHARS = 400;
const LOG_CHARS = 1000;

export type HarnessSpec = {
  fn: string;
  outArg?: number;
  compare?: OutputCompare;
};

export type HarnessLine = {
  i: number;
  ok: boolean;
  ms?: number;
  len?: number;
  h?: number;
  out?: string;
  log?: string;
  err?: string;
};

/** FNV-1a. Large outputs are compared by hash, so they need not cross the bridge. */
function fnv(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function canonical(value: unknown, compare: OutputCompare = 'exact') {
  if (compare === 'sorted' && Array.isArray(value)) {
    return [...value].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }
  if (compare === 'groups' && Array.isArray(value)) {
    const groups = value.map((group) => (Array.isArray(group) ? [...group].sort() : group));
    return groups
      .map((group) => JSON.stringify(group))
      .sort()
      .map((text) => JSON.parse(text) as unknown);
  }
  return value;
}

/** The same text and hash the harness produces inside the sandbox. */
export function digest(value: unknown, compare?: OutputCompare) {
  const text = JSON.stringify(canonical(value, compare)) ?? 'null';
  return { text, len: text.length, h: fnv(text) };
}

const jsHarness = ({ fn, outArg, compare = 'exact' }: HarnessSpec, publicCount: number) => `
;(function(){
var C=JSON.parse(self.__educloudStdin),E=self.__educloudEmit,N=performance,M=${JSON.stringify(MARKER)},P=${publicCount},A=${outArg ?? -1},K=${JSON.stringify(compare)},O=self.console;
function H(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function Q(v){if(K==='sorted'&&Array.isArray(v))return v.slice().sort(function(a,b){return a<b?-1:a>b?1:0});if(K==='groups'&&Array.isArray(v))return v.map(function(g){return Array.isArray(g)?g.slice().sort():g}).map(function(g){return JSON.stringify(g)}).sort().map(function(t){return JSON.parse(t)});return v}
function W(v){return typeof v==='object'&&v!==null?JSON.stringify(v):String(v)}
function R(e){var m=String(e&&e.stack||'').match(/<anonymous>:(\\d+):\\d+/);return (e&&e.name?e.name+': '+e.message:String(e))+(m?' (line '+m[1]+')':'')}
for(var i=0;i<C.length;i++){
  var log='',pub=i<P,cap=function(){if(log.length<${LOG_CHARS})log+=[].map.call(arguments,W).join(' ')+'\\n'};
  self.console={log:cap,info:cap,debug:cap,warn:cap,error:cap};
  var line={i:i,ok:false},t=N.now();
  try{
    if(typeof ${fn}!=='function')throw new ReferenceError('Keep the function named ${fn}.');
    var r=${fn}.apply(null,C[i]),ms=N.now()-t,v=A>=0?C[i][A]:r,s=JSON.stringify(Q(v===undefined?null:v));
    if(s===undefined)s='null';
    line.ok=true;line.ms=Math.round(ms*10)/10;line.len=s.length;line.h=H(s);if(pub)line.out=s.slice(0,${PREVIEW_CHARS});
  }catch(e){line.err=R(e);line.ms=Math.round((N.now()-t)*10)/10}
  self.console=O;
  if(pub&&log)line.log=log.slice(0,${LOG_CHARS});
  E(M+JSON.stringify(line));
}
})();
`;

const pythonHarness = ({ fn, outArg, compare = 'exact' }: HarnessSpec, publicCount: number) => `

def __educloud_harness():
    import io, json, sys, time, traceback
    from js import __educloudEmit as emit, __educloudStdin as stdin
    cases = json.loads(stdin)
    def text(value):
        return json.dumps(value, separators=(",", ":"), ensure_ascii=False)
    def clean(value):
        if value is None or isinstance(value, (bool, int, str)):
            return value
        if isinstance(value, float):
            return int(value) if value.is_integer() else value
        if isinstance(value, (list, tuple)):
            return [clean(item) for item in value]
        raise TypeError("Return a list, number, string or boolean, not " + type(value).__name__)
    def order(value):
        kind = ${JSON.stringify(compare)}
        if kind == "sorted" and isinstance(value, list):
            return sorted(value)
        if kind == "groups" and isinstance(value, list):
            groups = [sorted(group) if isinstance(group, list) else group for group in value]
            return [json.loads(item) for item in sorted(text(group) for group in groups)]
        return value
    def fnv(value):
        result = 2166136261
        for char in value:
            result = ((result ^ ord(char)) * 16777619) & 0xffffffff
        return result
    real = sys.stdout
    for index, args in enumerate(cases):
        visible = index < ${publicCount}
        sys.stdout = io.StringIO()
        line = {"i": index, "ok": False}
        start = time.perf_counter()
        try:
            target = globals().get(${JSON.stringify(fn)})
            if not callable(target):
                raise NameError("Keep the function named ${fn}.")
            result = target(*args)
            elapsed = (time.perf_counter() - start) * 1000
            value = args[${outArg ?? -1}] if ${outArg === undefined ? 'False' : 'True'} else result
            out = text(order(clean(value)))
            line.update(ok=True, ms=round(elapsed, 1), len=len(out), h=fnv(out))
            if visible:
                line["out"] = out[:${PREVIEW_CHARS}]
        except Exception as error:
            frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename == "main.py" and f.name != "__educloud_harness"]
            where = f" (line {frames[-1].lineno})" if frames else ""
            line.update(err=f"{type(error).__name__}: {error}{where}", ms=round((time.perf_counter() - start) * 1000, 1))
        logged = sys.stdout.getvalue()
        sys.stdout = real
        if visible and logged:
            line["log"] = logged[:${LOG_CHARS}]
        emit(${JSON.stringify(MARKER)} + json.dumps(line))

__educloud_harness()
`;

/** The student's code first, so error line numbers match the editor. */
export function buildProgram(language: DsaLanguage, source: string, spec: HarnessSpec, inputs: unknown[][], publicCount: number) {
  const harness = language === 'python' ? pythonHarness(spec, publicCount) : jsHarness(spec, publicCount);
  return { source: `${source}\n${harness}`, stdin: JSON.stringify(inputs) };
}

/** Splits harness reports from anything the program printed at the top level. */
export function parseHarness(stdout: string) {
  const lines = new Map<number, HarnessLine>();
  const other: string[] = [];
  for (const raw of stdout.split('\n')) {
    if (!raw.startsWith(MARKER)) {
      if (raw) other.push(raw);
      continue;
    }
    try {
      const line = JSON.parse(raw.slice(MARKER.length)) as HarnessLine;
      if (typeof line.i === 'number' && !lines.has(line.i)) lines.set(line.i, line);
    } catch {
      other.push(raw);
    }
  }
  return { lines, other: other.join('\n') };
}

/** Reads "[2,7,11], 9" into arguments. Returns an error message when it cannot. */
export function parseCustomInput(text: string, params: { name: string; type: string }[]): { args: unknown[] } | { error: string } {
  let args: unknown;
  try {
    args = JSON.parse(`[${text}]`);
  } catch {
    return { error: `Write ${params.length} value${params.length === 1 ? '' : 's'} as JSON, separated by commas.` };
  }
  if (!Array.isArray(args) || args.length !== params.length) {
    return { error: `Expected ${params.length} value${params.length === 1 ? '' : 's'}: ${params.map((p) => p.name).join(', ')}.` };
  }
  const valid = (value: unknown, type: string): boolean => {
    if (type === 'int') return Number.isSafeInteger(value);
    if (type === 'string') return typeof value === 'string';
    if (type.endsWith('[]')) return Array.isArray(value) && value.every((item) => valid(item, type.slice(0, -2)));
    return false;
  };
  const bad = params.find((param, index) => !valid(args[index], param.type));
  if (bad) return { error: `${bad.name} should be ${bad.type}.` };
  return { args };
}
