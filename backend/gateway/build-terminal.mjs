// Bundles the terminal page (xterm.js) into static/terminal/.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { build } from 'esbuild';

const here = import.meta.dirname;
const out = join(here, 'static/terminal');
mkdirSync(out, { recursive: true });
await build({
  entryPoints: [join(here, 'terminal/client.js')],
  bundle: true,
  minify: true,
  outfile: join(out, 'client.js'),
  loader: { '.css': 'css' },
  target: 'es2020',
});
copyFileSync(join(here, 'terminal/index.html'), join(out, 'index.html'));
