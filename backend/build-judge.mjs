/**
 * Bundles the DSA judge (problems, hidden tests, test harness) for the code Lambda. The judge
 * logic is the same code the app uses in practice mode; only the runner behind it changes.
 * Run from anywhere: node backend/build-judge.mjs
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const common = {
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  tsconfig: join(root, 'tsconfig.json'),
  logLevel: 'warning',
};

await build({
  ...common,
  entryPoints: [join(root, 'backend/judge/entry.mjs')],
  outfile: join(root, 'backend/src/judge-bundle.mjs'),
  plugins: [
    {
      name: 'server-runner',
      setup(b) {
        // The judge calls ./codeRunner; on the server that means the runner Lambda.
        b.onResolve({ filter: /\/codeRunner$/ }, () => ({ path: './runner-client.mjs', external: true }));
      },
    },
  ],
});

await build({ ...common, entryPoints: [join(root, 'backend/judge/hunt-entry.mjs')], outfile: join(root, 'backend/src/hunt-bundle.mjs') });
await build({ ...common, entryPoints: [join(root, 'backend/judge/card-entry.mjs')], outfile: join(root, 'backend/src/card-bundle.mjs') });
console.log('Judge, Key Hunt and profile card bundles built.');
