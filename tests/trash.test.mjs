import test from 'node:test';
import assert from 'node:assert/strict';
import { TFile, TFolder, MockElement } from './obsidian-mock.mjs';
import { BIN, TrashStore, safeOriginal } from '../src/trash/store.ts';
import { buildVaultTodoTree } from '../src/tree/vault-tree.ts';
import { normalizeSettings } from '../src/settings.ts';
import { SwipeRows, outcome } from '../src/ui/swipe.ts';

function device() {
  const files = new Map();
  const root = new TFolder('/');
  function put(path, content) {
    assert.ok(!files.has(path), 'no overwrites: ' + path);
    const file = content === undefined ? new TFolder(path) : new TFile(path);
    if (path.endsWith('.json')) { file.extension = 'json'; file.basename = file.name.slice(0,-5); }
    file.stat = { mtime: 1, size: content?.length ?? 0 };
    file.text = content;
    file.parent = files.get(path.split('/').slice(0,-1).join('/')) ?? root;
    file.parent.children.push(file);
    files.set(path, file);
    return file;
  }
  function take(path) {
    const file = files.get(path);
    files.delete(path);
    file.parent.children.splice(file.parent.children.indexOf(file), 1);
    return file.text;
  }
  const vault = {
    getAbstractFileByPath: path => files.get(path) ?? null,
    getRoot: () => root,
    adapter: { exists: async path => files.has(path) },
    create: async (path, data) => put(path, data),
    createFolder: async path => put(path),
    read: async file => file.text,
    modify: async (file, text) => { file.text = text; },
    process: async (file, fn) => { file.text = fn(file.text); },
    delete: async file => { take(file.path); },
    rename: async (file, path) => {
      assert.ok(!files.has(path));
      put(path, take(file.path));
      file.path = path;
    },
  };
  const store = new TrashStore(vault);
  return { files, put, take, vault, store, archive: (path, data = 'body') => store.archive(put(path, data), 'swipe', () => true) };
}
const index = BIN + '/index.json';

test('preserves bytes, frontmatter and root paths, hides archive, restores exactly once', async () => {
  const d = device();
  const body = '---\ntodo-note-completed: true\n---\n正文\n';
  const entry = await d.archive('中文.md', body);
  assert.equal(d.store.count(), 1);
  assert.deepEqual(buildVaultTodoTree({ vault: d.vault }, 'name-asc').children, []);
  assert.deepEqual((await d.store.list()).entries, [entry]);
  assert.equal(await d.store.restore(entry), true);
  assert.equal(d.files.get('中文.md').text, body);
  assert.equal(d.store.count(), 0);
  assert.ok(JSON.parse(d.files.get(index).text)[0].restored);
  await assert.rejects(d.store.restore(entry));
});

test('two offline devices can lose the last index write but recover both independent records', async () => {
  const a = device(), b = device();
  a.put('A'); b.put('B');
  const one = await a.archive('A/同名.md', 'a');
  const two = await b.archive('B/同名.md', 'b');
  assert.notEqual(one.id, two.id);
  b.put(one.path, a.files.get(one.path).text);
  assert.equal((await b.store.list()).pending, 1);
  const receipt = one.path.replace('.md', '.json');
  b.put(receipt, a.files.get(receipt).text);
  assert.equal((await b.store.list()).entries.length, 2);
  assert.equal(JSON.parse(b.files.get(index).text).length, 2);
  await assert.rejects(b.store.restore(one), /missing/);
  await Promise.all([b.store.restore(one, true), b.store.restore(two)]);
  assert.equal(b.files.get(one.original).text, 'a');
  assert.equal(b.files.get(two.original).text, 'b');
});

test('index first is never treated as a restorable file; a missing index is rebuilt', async () => {
  const a = device(), b = device();
  const entry = await a.archive('a.md');
  b.put(BIN); b.put(index, a.files.get(index).text);
  assert.equal((await b.store.list()).entries.length, 0);
  a.take(index);
  assert.deepEqual((await a.store.list()).entries, [entry]);
  assert.deepEqual(JSON.parse(a.files.get(index).text), [entry]);
});

test('same-name conflict keeps both copies; retry after resolving succeeds', async () => {
  const d = device();
  const entry = await d.archive('a.md', 'before');
  d.put('a.md', 'after');
  await assert.rejects(d.store.restore(entry), /Conflict/);
  assert.equal(d.files.get(entry.path).text, 'before');
  assert.equal(d.take('a.md'), 'after');
  await d.store.restore(entry);
  assert.equal(d.files.get('a.md').text, 'before');
});

test('failed receipt, move, or corrupt index cannot lose the source note', async () => {
  for (const fail of ['receipt', 'move', 'index']) {
    const d = device();
    if (fail === 'receipt') {
      const create = d.vault.create;
      d.vault.create = (p, data) => { if (p !== index) throw Error('disk full'); return create(p, data); };
    }
    if (fail === 'move') d.vault.rename = async () => { throw Error('denied'); };
    if (fail === 'index') { d.put(BIN); d.put(index, '{'); }
    await assert.rejects(d.archive('note.md'));
    assert.equal(d.files.get('note.md').text, 'body');
    assert.equal(d.store.count(), 0);
  }
});

test('damaged index does not block recovery from a valid independent record', async () => {
  const d = device();
  const entry = await d.archive('a.md');
  d.files.get(index).text = 'broken';
  const result = await d.store.list();
  assert.equal(result.damaged, true);
  assert.deepEqual(result.entries, [entry]);
  assert.equal(await d.store.restore(entry), false);
  assert.equal(d.files.get('a.md').text, 'body');
});

test('sync cannot redirect a restore outside notes or substitute another payload', async () => {
  const d = device();
  const entry = await d.archive('a.md');
  for (const path of ['../bad.md', 'A/../bad.md', '.obsidian/a.md', 'A\\a.md', '/x.md', 'A//b.md', BIN+'/x.md', 'a.js']) {
    assert.equal(safeOriginal(path), false);
    await assert.rejects(d.store.restore({ ...entry, original: path }, true));
  }
  await assert.rejects(d.store.restore({ ...entry, path: 'other.md' }));
  await assert.rejects(d.store.restore({ ...entry, original: 'other.md' }));
  assert.equal(d.store.count(), 1);
});

test('rapid local deletes serialize, and stale permissions are checked after async writes', async () => {
  const d = device();
  await Promise.all([d.archive('a.md'), d.archive('b.md')]);
  assert.equal(JSON.parse(d.files.get(index).text).length, 2);
  let checks = 0;
  await assert.rejects(d.store.archive(d.put('c.md','c'), 'minus', () => ++checks === 1));
  assert.equal(d.files.get('c.md').text, 'c');
});

test('15% and 32.5% boundaries use row width; invalid settings are bounded', () => {
  const settings = normalizeSettings({});
  assert.deepEqual([-20, 0, 53, 54, 116, 117, 360].map(x => outcome(x, 360, settings)),
    ['cancel', 'cancel', 'cancel', 'show', 'show', 'delete', 'delete']);
  assert.equal(outcome(200, 0, settings), 'cancel');
  assert.equal(normalizeSettings({deletePercent: -3}).deletePercent, 25);
  assert.equal(normalizeSettings({revealPercent: 99}).revealPercent, 40);
});

test('saved 1.2.0 default is halved once and later user choices survive reload', () => {
  const migrated = normalizeSettings({ deletePercent: 65, revealPercent: 15, checkboxFolders: ['01-待办'] });
  assert.equal(migrated.deletePercent, 32.5);
  assert.deepEqual(migrated.checkboxFolders, ['01-待办']);
  assert.equal(normalizeSettings(JSON.parse(JSON.stringify(migrated))).deletePercent, 32.5);
  assert.equal(normalizeSettings({ ...migrated, deletePercent: 65 }).deletePercent, 65);
  assert.equal(normalizeSettings({ deletePercent: 55 }).deletePercent, 55);
  assert.equal(normalizeSettings({ revealPercent: 40, deletePercent: 65 }).deletePercent, 45);
});

function gesture(swipes = new SwipeRows()) {
  const row = new MockElement(), title = row.createDiv();
  row.getBoundingClientRect = () => ({width: 200});
  title.style = { removeProperty() {} };
  let calls = 0;
  swipes.bind(row, title, normalizeSettings({vibrate:false}), () => calls++);
  const point = (clientX,clientY) => ({ identifier: 1, clientX, clientY });
  const start = () => row.fire('touchstart', { touches: [point(0,0)] });
  const move = (x, y=0) => row.fire('touchmove', { cancelable:true, touches:[point(x,y)] });
  const end = x => row.fire('touchend', { changedTouches:[point(x,0)] });
  return { row, start, move, end, calls: () => calls, button: row.querySelector('.todo-swipe-delete') };
}

test('swipe bin appears closed, opens at the threshold, closes on reversal and resets on cancel', () => {
  const g = gesture();
  const bin = () => g.row.querySelector('.todo-swipe-bin');
  assert.equal(bin(), null);
  g.start(); g.move(45);
  const icon = bin();
  assert.equal(icon.tag, 'svg');
  assert.equal(icon.attrs['aria-hidden'], 'true');
  assert.ok(icon.querySelector('.todo-swipe-lid'));
  assert.equal(g.row.hasClass('todo-swipe-dragging'), true);
  assert.equal(g.row.hasClass('todo-swipe-ready'), false);
  g.move(65);
  assert.equal(g.row.hasClass('todo-swipe-ready'), true);
  g.move(55);
  assert.equal(g.row.hasClass('todo-swipe-ready'), false);
  g.row.fire('touchcancel');
  assert.equal(g.row.hasClass('todo-swipe-dragging'), false);
  g.start(); g.move(65); g.end(65);
  assert.equal(bin(), icon);
  assert.equal(g.row.children.filter(child => child.tag === 'svg').length, 1);
  assert.equal(g.row.hasClass('todo-swipe-ready'), false);
  assert.equal(g.row.hasClass('todo-swipe-dragging'), false);
  assert.equal(g.calls(), 1);
});

test('only one short swipe opens; tapping delete once invokes exactly one callback', () => {
  const s = new SwipeRows(), a = gesture(s), b = gesture(s);
  a.start(); a.move(60); a.end(60);
  assert.equal(a.button.hidden, false);
  b.start(); b.move(64); b.end(64);
  assert.equal(a.button.hidden, true);
  assert.equal(b.calls(), 0);
  b.button.fire('click'); b.button.fire('click');
  assert.equal(b.calls(), 1);
});

test('at 65 px of a 200 px row deletion waits for release and reversing disarms it', () => {
  const g = gesture();
  g.start(); g.move(65);
  assert.equal(g.calls(), 0);
  g.move(64); g.end(64);
  assert.equal(g.button.hidden, false);
  assert.equal(g.calls(), 0);
  g.start(); g.move(65); g.end(65);
  assert.equal(g.calls(), 1);
});

test('long swipe commits on release only and can reverse or cancel', () => {
  const g = gesture();
  g.start(); g.move(160); g.move(5); g.end(5);
  g.start(); g.move(160); g.row.fire('touchcancel'); g.end(160);
  g.start(); g.move(160);
  assert.equal(g.calls(), 0);
  g.end(160);
  assert.equal(g.calls(), 1);
});

test('left swipe, vertical scroll, multi-touch and context menu never commit deletion', () => {
  const g = gesture();
  for (const [dx,dy] of [[-40,0],[12,40]]) {
    g.start(); assert.equal(g.move(dx,dy).prevented, false); g.end(160);
  }
  g.start(); g.move(160); g.row.fire('touchstart', { touches:[{},{}] }); g.end(160);
  g.start(); g.move(160); g.row.fire('contextmenu'); g.end(160);
  assert.equal(g.calls(), 0);
});

test('late index replacement does not revive a restored entry and is repaired', async () => {
  const d = device();
  const entry = await d.archive('note.md');
  const old = d.files.get(index).text;
  await d.store.restore(entry);
  d.files.get(index).text = old;
  const result = await d.store.list();
  assert.equal(result.entries.length, 0);
  assert.ok(JSON.parse(d.files.get(index).text)[0].restored);
  d.put(entry.path, 'stale');
  assert.equal((await d.store.list()).pending, 1);
  await assert.rejects(d.store.restore(entry));
});

test('stale restore is refused if only the restored index has synced', async () => {
  const d = device();
  const entry = await d.archive('note.md');
  d.files.get(index).text = JSON.stringify([{...entry, restored: Date.now()}]);
  await assert.rejects(d.store.restore(entry));
  assert.equal(d.store.count(), 1);
});

test('cross-platform case collisions block restore and nested recreation requires consent', async () => {
  const d = device();
  const entry = await d.archive('A/B/Note.md');
  await assert.rejects(d.store.restore(entry));
  assert.equal(d.files.has('A'), false);
  d.put('A'); d.put('A/B'); d.put('A/B/note.md', 'new');
  await assert.rejects(d.store.restore(entry), /Conflict/);
  assert.equal(d.files.get('A/B/note.md').text, 'new');
  const nested = await d.archive('C/D/note.md');
  await d.store.restore(nested, true);
  assert.ok(d.files.has('C/D'));
});

test('purge removes only the selected archive, retaining same-name notes and history', async () => {
  const d = device();
  const first = await d.archive('a.md', 'first');
  const second = await d.archive('a.md', 'second');
  d.put('a.md', 'live');
  const target = (await d.store.list()).entries.find(e => e.id === first.id);
  assert.equal(await d.store.purge(target), true);
  assert.equal(d.files.has(first.path), false);
  assert.equal(d.files.get('a.md').text, 'live');
  assert.equal(d.files.get(second.path).text, 'second');
  assert.ok(JSON.parse(d.files.get(index).text).find(e => e.id === first.id).purged);
  assert.deepEqual((await d.store.list()).entries, [second]);
  await assert.rejects(d.store.purge(target));
  await assert.rejects(d.store.restore(target));
});

test('permanent removal rejects replaced, modified, restored and conflicting items', async () => {
  for (const change of [
    (d, e) => { d.take(e.path); d.put(e.path, 'other'); },
    (d, e) => { d.files.get(e.path).stat.mtime++; },
    (d, e) => { d.files.get(e.path).stat.size++; },
    (d, e) => { d.take(e.path.replace('.md','.json')); },
    (d, e) => { d.files.get(index).text = JSON.stringify([{...e,restored:1}]); },
    (d, e) => { d.files.get(index).text = JSON.stringify([{...e,original:'other.md'}]); },
    (d, e) => { d.files.get(index).text = 'broken'; },
    (d, e) => { d.files.get(index).text = '[]'; },
    (d, e) => { d.files.get(e.path.replace('.md','.json')).text = JSON.stringify({...e,purged:1}); },
  ]) {
    const d = device();
    await d.archive('a.md');
    const [e] = (await d.store.list()).entries;
    change(d, e);
    await assert.rejects(d.store.purge(e));
    assert.ok(d.files.has(e.path));
  }
});

test('a delayed payload after purge cannot be restored or automatically deleted by sync', async () => {
  const d = device();
  await d.archive('a.md');
  const [e] = (await d.store.list()).entries;
  const old = d.files.get(index).text;
  await d.store.purge(e);
  d.files.get(index).text = old;
  d.put(e.path, 'late sync');
  const result = await d.store.list();
  assert.equal(result.pending, 1);
  assert.equal(result.entries.length, 0);
  await assert.rejects(d.store.restore(e));
  assert.ok(d.files.has(e.path));
  assert.ok(JSON.parse(d.files.get(index).text)[0].purged);
});

test('failed purge remains retriable, and restore wins if enqueued first', async () => {
  const d = device();
  await d.archive('a.md');
  const [e] = (await d.store.list()).entries;
  d.vault.delete = async () => { throw Error('denied'); };
  await assert.rejects(d.store.purge(e), /denied/);
  assert.equal((await d.store.list()).entries.length, 1);
  const restore = d.store.restore(e);
  const purge = d.store.purge(e);
  assert.equal(await restore, true);
  await assert.rejects(purge, /Refresh/);
  assert.equal(d.files.get('a.md').text, 'body');
});
