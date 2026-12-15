import { build } from 'esbuild';
import { readdir, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const files = (await readdir('tests')).filter((file) => file.endsWith('.test.mjs'));
if (!files.length) throw new Error('No tests discovered');
await mkdir('dist/tests', { recursive: true });
const outputs = [];
for (const file of files) {
  const outfile = `dist/tests/${file.replace('.mjs', '.cjs')}`;
  await build({ entryPoints: [`tests/${file}`], outfile, bundle: true, platform: 'node', format: 'cjs',
    alias: { obsidian: resolve('tests/obsidian-mock.mjs') } });
  outputs.push(outfile);
}
const result = spawnSync(process.execPath, ['--test', ...outputs], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
