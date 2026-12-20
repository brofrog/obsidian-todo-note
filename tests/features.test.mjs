import { SwipeRows } from '../src/ui/swipe.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Menu, MockElement, TFile, TFolder, Notice } from './obsidian-mock.mjs';
import { normalizeSettings, folderPaths, showsCheckbox } from '../src/settings.ts';
import { extendFileMenu, removeDuplicateMenuItems } from '../src/ui/file-menu.ts';
import { showFolderContextMenu } from '../src/ui/folder-context-menu.ts';
import { showNoteContextMenu } from '../src/ui/note-context-menu.ts';
import { addFolderCreateButton } from '../src/ui/folder-create-button.ts';
import { focusNoteTitle } from '../src/ui/focus-note-title.ts';
import { availableCreateCommands, executeCreateCommand } from '../src/ui/external-create-command.ts';
import { createNoteInFolder } from '../src/ui/create-note.ts';
import { NoteNameModal, validNoteName } from '../src/ui/note-name-modal.ts';
import { TodoFileTreeView } from '../src/ui/todo-file-tree-view.ts';
import { isNoteCompleted, setNoteCompleted } from '../src/completion/frontmatter.ts';

// These are behavioral tests with an Obsidian API/DOM mock, not device tests.
test('old settings and unknown custom folder keys survive normalization and JSON save', () => {
  const old = { secondarySort: 'mtime-old', autoReveal: true, customFolders: ['待办', '工作'], nested: { enabled: true } };
  const result = normalizeSettings(old);
  assert.equal(result.secondarySort, old.secondarySort);
  assert.equal(result.autoReveal, true);
  assert.deepEqual(JSON.parse(JSON.stringify(result)).customFolders, old.customFolders);
  assert.deepEqual(result.nested, old.nested);
  assert.deepEqual(result.quickCreateFolders, ['待办']);
  assert.deepEqual(result.checkboxFolders, ['待办']);
  assert.equal(result.newNoteMode, 'inline-title');
  assert.equal(Object.hasOwn(old, 'quickCreateEnabled'), false);
});

test('invalid settings are coerced; explicit false, empty folders and all-vault survive', () => {
  for (const value of [null, [], 'bad', 42]) assert.equal(normalizeSettings(value).secondarySort, 'name-asc');
  const result = normalizeSettings({ quickCreateEnabled: false, quickCreateFolders: [], checkboxFolders: null, newNoteMode: 'bad' });
  assert.equal(result.quickCreateEnabled, false);
  assert.deepEqual(result.quickCreateFolders, []);
  assert.equal(result.checkboxFolders, null);
  assert.equal(result.newNoteMode, 'inline-title');
  const a = normalizeSettings(null); a.quickCreateFolders.push('extra');
  assert.deepEqual(normalizeSettings(null).quickCreateFolders, ['待办']);
});

test('folder paths normalize separators, deduplicate and reject traversal', () => {
  assert.deepEqual(folderPaths([' /待办/ ', '待办', '项目\\收件箱', 'a//b', '../bad', 'x/./y', '', 5]), ['待办', '项目/收件箱', 'a/b']);
});

test('checkbox scope includes descendants and respects path boundaries', () => {
  assert.equal(showsCheckbox('待办/子目录/a.md', ['待办']), true);
  assert.equal(showsCheckbox('待办其他/a.md', ['待办']), false);
  assert.equal(showsCheckbox('其他/待办/a.md', ['待办']), false);
  assert.equal(showsCheckbox('待办/a.md', []), false);
  assert.equal(showsCheckbox('any.md', null), true);
});

for (const kind of ['folder', 'file']) test(`${kind} menu retains original actions and sends one public event with correct target/source/leaf`, () => {
  const target = kind === 'folder' ? new TFolder('待办') : new TFile('待办/a.md');
  const leaf = {};
  const calls = [];
  const app = { vault: { adapter: {} }, workspace: { trigger: (...args) => {
    calls.push(args);
    args[1].addItem(item => item.setTitle('Create Note in Folder test').setSection('create-note-in-folder').onClick(() => {}));
  } } };
  const event = {};
  const handlers = { onNewNote() {}, onNewFolder() {}, onRename() {} };
  if (kind === 'folder') showFolderContextMenu(app, target, event, handlers, leaf);
  else showNoteContextMenu(app, target, event, handlers, leaf);
  const menu = Menu.last;
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], ['file-menu', menu, target, 'file-explorer-context-menu', leaf]);
  assert.equal(menu.shown, event);
  const titles = menu.items.map(item => item.title).filter(Boolean);
  assert.ok(titles.includes('Create Note in Folder test'));
  assert.ok(titles.includes('Rename...') || titles.includes('Rename'));
  assert.ok(titles.some(title => title.includes('Delete')));
});

test('menu duplicates are removed while separators, submenus, and different actions remain', () => {
  const menu = new Menu();
  menu.addItem(item => item.setTitle('Bookmark'));
  menu.addSeparator();
  menu.addItem(item => item.setTitle('Bookmark').setSection('bookmarks'));
  menu.addItem(item => { item.setTitle('Copy path'); item.setSubmenu(); });
  menu.addItem(item => item.setTitle('Create in folder'));
  removeDuplicateMenuItems(menu);
  assert.equal(menu.items.filter(item => item.title === 'Bookmark').length, 1);
  assert.equal(menu.items.length, 4);
  removeDuplicateMenuItems({}); // Unknown private runtime shape is safe.
});

test('an exception in a third-party menu listener does not break the menu', () => {
  const menu = new Menu();
  const original = console.error; console.error = () => {};
  try { assert.doesNotThrow(() => extendFileMenu({ workspace: { trigger() { throw Error('bad plugin'); } } }, menu, new TFolder('待办'))); }
  finally { console.error = original; }
});

test('button appears only on exact configured folders and supports touch and mouse without toggling', () => {
  const settings = normalizeSettings({ quickCreateFolders: ['待办', '项目/收件箱'] });
  for (const path of ['待办', '项目/收件箱']) {
    const row = new MockElement(); let toggles = 0; let creates = 0;
    row.addEventListener('click', () => toggles++);
    row.addEventListener('pointerdown', () => toggles++);
    const button = addFolderCreateButton(row, path, settings, () => creates++);
    assert.equal(button.tag, 'button');
    assert.equal(button.attrs.type, 'button');
    assert.ok(button.attrs['aria-label'].includes(path));
    for (const type of ['touchstart', 'pointerdown', 'mousedown', 'keydown', 'keyup', 'contextmenu']) assert.equal(button.fire(type).stopped, true);
    button.fire('click'); // Browser-generated touch, mouse or keyboard click.
    assert.equal(creates, 1); assert.equal(toggles, 0);
  }
  for (const path of ['待办/子目录', '待办其他', '其他/待办', '']) assert.equal(addFolderCreateButton(new MockElement(), path, settings, () => {}), null);
  settings.quickCreateEnabled = false;
  assert.equal(addFolderCreateButton(new MockElement(), '待办', settings, () => {}), null);
});

function titleFixture() {
  const file = new TFile('待办/Untitled.md');
  const doc = { activeElement: null };
  let selected = null;
  doc.defaultView = { getComputedStyle: () => ({ display: 'block' }), getSelection: () => ({ selectAllChildren: el => { selected = el; } }) };
  const title = { ownerDocument: doc, isContentEditable: true, hidden: false, getAttribute: () => null,
    getClientRects: () => [1], scrollIntoView() {}, focus() { doc.activeElement = this; } };
  const leaf = { view: { file, containerEl: { querySelector: () => title } } };
  return { file, title, leaf, doc, selected: () => selected };
}

test('opened note inline title is focused and all its contents selected', () => {
  const f = titleFixture();
  assert.equal(focusNoteTitle(f.leaf, f.file), true);
  assert.equal(f.doc.activeElement, f.title);
  assert.equal(f.selected(), f.title);
});

test('missing, hidden, noneditable or replaced titles fail safely without selecting another note', () => {
  for (const change of [f => { f.leaf.view.file = new TFile('other.md'); }, f => { f.title.hidden = true; }, f => { f.title.isContentEditable = false; }, f => { f.title.getClientRects = () => []; }, f => { f.leaf.view.containerEl.querySelector = () => null; }]) {
    const f = titleFixture(); change(f);
    assert.equal(focusNoteTitle(f.leaf, f.file), false);
    assert.equal(f.selected(), null);
  }
});

test('command availability requires an enabled plugin and registered scoped command', () => {
  let executed = '';
  const app = { plugins: { getPlugin: () => ({}) }, commands: { commands: { 'create-note-in-folder:Inbox': { name: 'Inbox' }, 'unrelated:delete': {} }, executeCommandById(id) { executed = id; return true; } } };
  assert.deepEqual(availableCreateCommands(app), { 'create-note-in-folder:Inbox': 'Inbox' });
  assert.equal(executeCreateCommand(app, 'unrelated:delete'), false);
  assert.equal(executeCreateCommand(app, 'create-note-in-folder:missing'), false);
  assert.equal(executeCreateCommand(app, 'create-note-in-folder:Inbox'), true);
  assert.equal(executed, 'create-note-in-folder:Inbox');
  app.plugins.getPlugin = () => null;
  assert.deepEqual(availableCreateCommands(app), {});
  assert.equal(executeCreateCommand({}, 'create-note-in-folder:Inbox'), false);
});

function creationFixture(path = '待办') {
  const parent = new TFolder(path); const f = titleFixture(); const created = []; const opened = [];
  const leaf = f.leaf; leaf.openFile = async (file, options) => { opened.push([file, options]); leaf.view.file = file; };
  const app = { vault: { create: async (path, text) => { const file = new TFile(path); parent.children.push(file); created.push([path, text]); return file; } },
    workspace: { getLeaf: () => leaf, revealLeaf: async () => {} } };
  return { app, parent, created, opened, leaf, f };
}

test('new note opens active in the requested folder, selects title and never overwrites collisions', async () => {
  const f = creationFixture(); f.parent.children.push(new TFile('待办/untitled.md'));
  const result = await createNoteInFolder(f.app, f.parent);
  assert.equal(result.file.path, '待办/Untitled 1.md');
  assert.equal(result.titleFocused, true);
  assert.equal(f.opened[0][1].active, true);
  assert.deepEqual(f.created, [['待办/Untitled 1.md', '']]);
});

test('vault root does not create a double slash path', async () => {
  const f = creationFixture('/');
  assert.equal((await createNoteInFolder(f.app, f.parent)).file.path, 'Untitled.md');
});

test('named creation rejects invalid/duplicate names before any write', async () => {
  const f = creationFixture(); f.parent.children.push(new TFile('待办/Existing.md'));
  await assert.rejects(createNoteInFolder(f.app, f.parent, 'existing'), /already exists/);
  await assert.rejects(createNoteInFolder(f.app, f.parent, '../bad'), /Invalid/);
  assert.equal(f.created.length, 0);
  const result = await createNoteInFolder(f.app, f.parent, '中文标题');
  assert.equal(result.file.path, '待办/中文标题.md');
  assert.equal(result.titleFocused, false);
});

test('open failure reports already-created note and never deletes it or retries creation', async () => {
  const f = creationFixture(); f.leaf.openFile = async () => { throw Error('failed'); };
  await assert.rejects(createNoteInFolder(f.app, f.parent), /Note created at 待办\/Untitled.md/);
  assert.equal(f.created.length, 1); assert.equal(f.parent.children.length, 1);
});

test('vault create failure does not try opening a nonexistent note', async () => {
  const f = creationFixture(); f.app.vault.create = async () => { throw Error('denied'); };
  await assert.rejects(createNoteInFolder(f.app, f.parent), /denied/);
  assert.equal(f.opened.length, 0);
});

test('prompt opens focused with default selected, and cancel performs zero writes', () => {
  let calls = 0;
  const modal = new NoteNameModal({}, async () => { calls++; }); modal.open();
  const form = modal.contentEl.children[0]; const input = form.children[0];
  assert.equal(input.focused, true); assert.equal(input.selected, true); assert.equal(input.value, 'Untitled');
  modal.close(); assert.equal(calls, 0);
});

test('prompt confirmation creates exactly once, preserves Chinese input, and blocks IME Enter', async () => {
  const names = []; const modal = new NoteNameModal({}, async name => { names.push(name); }); modal.open();
  const form = modal.contentEl.children[0]; const input = form.children[0];
  assert.equal(input.fire('keydown', { key: 'Enter', isComposing: true }).prevented, true);
  input.value = '中文标题.md'; form.fire('submit'); form.fire('submit');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(names, ['中文标题']); assert.equal(modal.closed, true);
});

test('unsafe filenames are rejected across mobile and desktop', () => {
  for (const name of ['', '.', '..', 'a/b', 'a\\b', 'a:b', 'a\n', 'NUL', 'a.']) assert.equal(validNoteName(name), false, name);
  for (const name of ['中文笔记', 'Meeting 1', 'Untitled']) assert.equal(validNoteName(name), true);
});

function viewFixture(settings = {}) {
  const view = Object.create(TodoFileTreeView.prototype);
  Object.assign(view, { swipes: new SwipeRows(), plugin: { settings: normalizeSettings(settings) }, app: { vault: { getName: () => 'Test' } }, expanded: new Set(), selfWritePaths: new Set(), completionOverrides: new Map(), refreshTimer: null, treeRootEl: new MockElement(), activeFilePath: null, selectedFolderPath: null, pendingRenamePath: null, renameSession: null });
  return view;
}

test('rendered folder button creates in that exact folder without changing expansion', () => {
  const view = viewFixture(); const folder = new TFolder('待办'); let target;
  view.createNewNoteInFolder = async parent => { target = parent; };
  view.renderFolder(view.treeRootEl, { kind: 'folder', path: folder.path, name: folder.name, folder, children: [] });
  const row = view.treeRootEl.children[0].children[0];
  const button = row.children.find(el => el.tag === 'button');
  button.fire('click');
  assert.equal(target, folder); assert.equal(view.expanded.size, 0);
});

test('rendered out-of-scope note hides checkbox and completion style without changing stored state', () => {
  const view = viewFixture(); const file = new TFile('其他/done.md');
  const node = { kind: 'note', path: file.path, name: file.basename, file, completed: true };
  view.renderNote(view.treeRootEl, node);
  const row = view.treeRootEl.children[0].children[0];
  assert.equal(row.children[0].hidden, true); assert.equal(row.children[0].disabled, true);
  assert.equal(row.children[1].hasClass('todo-note-completed'), false);
  assert.equal(node.completed, true);
});

test('completion writes retain other frontmatter and use the original key', async () => {
  const fm = { title: 'Keep me', tags: ['test'] }; const file = new TFile('待办/test.md');
  const app = { metadataCache: { getFileCache: () => ({ frontmatter: fm }) }, fileManager: { processFrontMatter: async (_file, fn) => fn(fm) } };
  await setNoteCompleted(app, file, true); assert.equal(isNoteCompleted(app, file), true);
  assert.equal(fm['todo-note-completed'], true); assert.equal(fm.title, 'Keep me');
  await setNoteCompleted(app, file, false); assert.equal(isNoteCompleted(app, file), false);
  assert.deepEqual(fm, { title: 'Keep me', tags: ['test'] });
});

test('missing mapped external command reports an error and does not create a fallback note', async () => {
  const view = viewFixture({ newNoteMode: 'command' });
  let writes = 0; view.createAndOpenNote = async () => { writes++; };
  const before = Notice.messages.length;
  await view.createNewNoteInFolder(new TFolder('待办'));
  assert.equal(writes, 0); assert.equal(Notice.messages.length, before + 1);
});

test('rapid duplicate native creations are ignored while the first is opening', async () => {
  const f = creationFixture(); const view = viewFixture();
  view.app = f.app; view.renderTree = () => {};
  const first = view.createNewNoteInFolder(f.parent);
  const second = view.createNewNoteInFolder(f.parent);
  await Promise.all([first, second]);
  assert.equal(f.created.length, 1);
  assert.equal(view.creatingNote, false);
  assert.equal(view.expanded.size, 0);
});

test('toolbar New note uses selected folder before the active-note default', async () => {
  const view = viewFixture(); const parent = new TFolder('待办'); let received;
  view.selectedFolderPath = '待办';
  view.app = { vault: { getAbstractFileByPath: () => parent }, workspace: { getActiveFile: () => new TFile('other/a.md') } };
  view.createNewNoteInFolder = async folder => { received = folder; };
  await view.createNewNote();
  assert.equal(received, parent);
});

test('dispatched plugin exception is reported without a second native note', async () => {
  const view = viewFixture({ newNoteMode: 'command', folderCommands: { '待办': 'create-note-in-folder:Inbox' } });
  let writes = 0;
  view.app = { plugins: { getPlugin: () => ({}) }, commands: { commands: { 'create-note-in-folder:Inbox': {} }, executeCommandById: () => { throw Error('plugin error'); } } };
  view.createAndOpenNote = async () => { writes++; };
  await view.createNewNoteInFolder(new TFolder('待办'));
  assert.equal(writes, 0);
  assert.ok(Notice.messages.at(-1).includes('plugin error'));
});

test('all-folder option preserves selected folders across save/reload and defaults off for old settings', () => {
  const old = { quickCreateFolders: ['待办', '项目/收件箱'], checkboxFolders: ['待办'], customFlag: 'keep' };
  const settings = normalizeSettings(old);
  assert.equal(settings.quickCreateAllFolders, false);
  assert.equal(normalizeSettings({ quickCreateAllFolders: 'true' }).quickCreateAllFolders, false);
  settings.quickCreateAllFolders = true;
  const restored = normalizeSettings(JSON.parse(JSON.stringify(settings)));
  assert.equal(restored.quickCreateAllFolders, true);
  assert.deepEqual(restored.quickCreateFolders, old.quickCreateFolders);
  assert.deepEqual(restored.checkboxFolders, old.checkboxFolders);
  assert.equal(restored.customFlag, 'keep');
});

test('all-folder buttons include arbitrary and nested folders; master off and selected mode still apply', () => {
  const settings = normalizeSettings({ quickCreateAllFolders: true, quickCreateFolders: ['待办'] });
  for (const path of ['待办', '临时', 'NAS', '项目/子目录', '新文件夹']) {
    const row = new MockElement(); let toggles = 0; let creates = 0;
    row.addEventListener('click', () => toggles++);
    const button = addFolderCreateButton(row, path, settings, () => creates++);
    assert.ok(button, path);
    button.fire('click'); assert.equal(creates, 1); assert.equal(toggles, 0);
  }
  settings.quickCreateEnabled = false;
  assert.equal(addFolderCreateButton(new MockElement(), '待办', settings, () => {}), null);
  settings.quickCreateEnabled = true;
  settings.quickCreateAllFolders = false;
  assert.equal(addFolderCreateButton(new MockElement(), '项目/子目录', settings, () => {}), null);
  assert.ok(addFolderCreateButton(new MockElement(), '待办', settings, () => {}));
});

test('only ordinary mobile notes with gestures and recording enabled have a swipe button', () => {
  for (const [path, settings, expected] of [
    ['待办/a.md', {}, false], ['待办/sub/b.md', {}, false], ['临时/c.md', {}, true],
    ['临时/c.md', { swipeEnabled: false }, false], ['临时/c.md', { recordDeletes: false }, false],
    ['临时/c.md', { checkboxFolders: null }, false],
  ]) {
    const view = viewFixture(settings);
    const file = new TFile(path);
    view.renderNote(view.treeRootEl, { kind: 'note', path, name:file.basename, file, completed:false });
    assert.equal(!!view.treeRootEl.querySelector('.todo-swipe-delete'), expected);
  }
});
