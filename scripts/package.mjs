import { readFile, mkdir, rm, copyFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { Script } from 'node:vm';
import { resolve } from 'node:path';

const manifest = JSON.parse(await readFile('manifest.json', 'utf8'));
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
if (manifest.id !== 'todo-note' || manifest.version !== pkg.version || !/^\d+\.\d+\.\d+$/.test(manifest.version)) {
  throw new Error('Unexpected plugin identity or inconsistent version');
}
const files = ['main.js', 'manifest.json', 'styles.css'];
const staging = 'dist/install';
await rm(staging, { recursive: true, force: true });
await mkdir(staging, { recursive: true });
for (const file of files) {
  const contents = await readFile(file);
  if (!contents.length) throw new Error(`Empty artifact: ${file}`);
  if (file === 'main.js') new Script(contents.toString(), { filename: file });
  await copyFile(file, `${staging}/${file}`);
}
const archive = resolve(`dist/todo-note-${manifest.version}.zip`);
await rm(archive, { force: true });
const result = spawnSync('zip', ['-X', '-q', archive, ...files], { cwd: staging, stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(`zip failed: ${result.status}`);
const checksum = createHash('sha256').update(await readFile(archive)).digest('hex');
await writeFile(`${archive}.sha256`, `${checksum}  todo-note-${manifest.version}.zip\n`);
console.log(`Installation ZIP: ${archive}\nSHA256: ${checksum}`);
