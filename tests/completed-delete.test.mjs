import test from 'node:test';
import assert from 'node:assert/strict';
import { TFile, MockElement, Notice, setTestLanguage } from './obsidian-mock.mjs';
import { trashNote, isDeletingNote } from '../src/trash/delete-note.ts';
import { addCompletedNoteDeleteButton } from '../src/ui/completed-note-delete-button.ts';
import { TodoFileTreeView } from '../src/ui/todo-file-tree-view.ts';
import { normalizeSettings } from '../src/settings.ts';

import { SwipeRows } from '../src/ui/swipe.ts';

async function trashCompletedNote(app, file, allowed) {
  return Boolean(await trashNote(app, file, allowed, app.trash, 'minus'));
}

function fixture() {
  const file = new TFile('待办/完成事项.md');
  let current = file;
  let completed = true;
  const trashed = [];
  const app = {
    vault: { getAbstractFileByPath: () => current },
    metadataCache: { getFileCache: () => ({ frontmatter: { 'todo-note-completed': completed } }) },
    trash: { archive: async target => { trashed.push(target); current = null; return {}; } },
  };
  return { app, file, trashed, replace: target => { current = target; }, complete: value => { completed = value; } };
}

const flush = () => new Promise(resolve => setImmediate(resolve));

test('completed delete uses the shared archive for exactly the requested file', async () => {
  const f = fixture();
  assert.equal(await trashCompletedNote(f.app, f.file, () => true), true);
  assert.deepEqual(f.trashed, [f.file]);
  assert.equal(isDeletingNote(f.app, f.file), false);
});

test('incomplete, stale, replaced, or no-longer-allowed notes are never deleted', async () => {
  for (const modify of [f => f.complete(false), f => f.replace(null), f => f.replace(new TFile(f.file.path))]) {
    const f = fixture(); modify(f);
    assert.equal(await trashCompletedNote(f.app, f.file, () => true), false);
    assert.equal(f.trashed.length, 0);
  }
  const f = fixture();
  assert.equal(await trashCompletedNote(f.app, f.file, () => false), false);
  assert.equal(f.trashed.length, 0);
});

test('concurrent clicks from different tree views issue only one trash operation', async () => {
  const f = fixture(); let finish;
  f.app.trash.archive = async target => { f.trashed.push(target); await new Promise(resolve => { finish = resolve; }); };
  const first = trashCompletedNote(f.app, f.file, () => true);
  assert.equal(isDeletingNote(f.app, f.file), true);
  assert.equal(await trashCompletedNote(f.app, f.file, () => true), false);
  assert.equal(f.trashed.length, 1);
  finish(); await first;
  assert.equal(isDeletingNote(f.app, f.file), false);
});

test('trash failure never falls back to permanent deletion and permits a later retry', async () => {
  const f = fixture(); let calls = 0;
  f.app.trash.archive = async () => { calls++; throw Error('trash unavailable'); };
  await assert.rejects(trashCompletedNote(f.app, f.file, () => true), /trash unavailable/);
  assert.equal(isDeletingNote(f.app, f.file), false);
  await assert.rejects(trashCompletedNote(f.app, f.file, () => true), /trash unavailable/);
  assert.equal(calls, 2);
});

test('minus appears only for completed notes with no empty slot in incomplete rows', () => {
  const incompleteRow = new MockElement();
  assert.equal(addCompletedNoteDeleteButton(incompleteRow, 'a', false, false, async () => {}), null);
  const completeRow = new MockElement();
  const button = addCompletedNoteDeleteButton(completeRow, 'a', true, false, async () => {});
  assert.equal(button.icon, 'minus');
  assert.equal(button.attrs.type, 'button');
  assert.ok(button.attrs['aria-label'].includes('a'));
  assert.equal(incompleteRow.children.length, 0);
  assert.equal(completeRow.children[0], button);
});

test('delete button isolates touch, mouse and keyboard events and blocks repeated clicks', async () => {
  const row = new MockElement(); let opened = 0; let calls = 0; let finish;
  row.addEventListener('click', () => opened++);
  const button = addCompletedNoteDeleteButton(row, 'a', true, false, async () => { calls++; await new Promise(resolve => { finish = resolve; }); });
  for (const type of ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'keyup', 'contextmenu', 'dblclick']) assert.equal(button.fire(type).stopped, true);
  assert.equal(button.fire('click').prevented, true);
  button.fire('click');
  assert.equal(calls, 1); assert.equal(opened, 0); assert.equal(button.disabled, true);
  finish(); await flush(); assert.equal(button.disabled, false);
});

test('disabled pending-completion button does not delete a note', () => {
  let calls = 0;
  const button = addCompletedNoteDeleteButton(new MockElement(), 'a', true, true, async () => { calls++; });
  button.fire('click'); assert.equal(calls, 0);
});

function viewFixture(f, { path = f.file.path, complete = true, writing = false } = {}) {
  const view = Object.create(TodoFileTreeView.prototype);
  Object.assign(view, {
    app: f.app, swipes: new SwipeRows(), plugin: { trash: f.app.trash, settings: normalizeSettings({ showUndo: false }) }, treeRootEl: new MockElement(),
    selfWritePaths: new Set(writing ? [path] : []), completionOverrides: new Map(),
    activeFilePath: null, selectedFolderPath: null, pendingRenamePath: null,
    refreshTimer: null, renameSession: null,
  });
  const node = { kind: 'note', path, name: f.file.basename, file: f.file, completed: complete };
  let refreshes = 0;
  view.renderTree = () => { refreshes++; };
  view.renderNote(view.treeRootEl, node);
  const row = view.treeRootEl.children[0].children[0];
  return { view, node, row, refreshes: () => refreshes };
}

test('rendered minus follows the title while checkbox stays first, and deletes without opening', async () => {
  const f = fixture(); const v = viewFixture(f); let opens = 0;
  v.view.openNote = async () => { opens++; };
  const button = v.row.querySelector('.todo-note-delete-completed');
  assert.ok(button);
  assert.ok(v.row.children[0].hasClass('todo-note-tree-checkbox'));
  assert.ok(v.row.children[1].hasClass('nav-file-title-content'));
  assert.equal(v.row.children[2], button);
  button.fire('click'); await flush();
  assert.deepEqual(f.trashed, [f.file]); assert.equal(opens, 0); assert.equal(v.refreshes(), 1);
});

test('render hides minus for incomplete and out-of-scope notes and disables it during completion write', () => {
  const f = fixture();
  assert.equal(viewFixture(f, { complete: false }).row.querySelector('.todo-note-delete-completed'), null);
  assert.equal(viewFixture(f, { path: '其他/a.md' }).row.querySelector('.todo-note-delete-completed'), null);
  const button = viewFixture(f, { writing: true }).row.querySelector('.todo-note-delete-completed');
  assert.equal(button.disabled, true);
});

test('stale button cannot trash a note after completion, scope or rename state changes', async () => {
  for (const change of [v => { v.node.completed = false; }, v => { v.view.plugin.settings.checkboxFolders = []; }, v => { v.view.renameSession = {}; }, v => { v.view.selfWritePaths.add(v.node.path); }, v => { v.row.isConnected = false; }]) {
    const f = fixture(); const v = viewFixture(f); change(v);
    v.row.querySelector('.todo-note-delete-completed').fire('click'); await flush();
    assert.equal(f.trashed.length, 0);
  }
});

test('failed delete keeps the row usable, restores checkbox and reports an error', async () => {
  const f = fixture(); f.app.trash.archive = async () => { throw Error('denied'); };
  const v = viewFixture(f); const previous = console.error; console.error = () => {};
  try {
    const button = v.row.querySelector('.todo-note-delete-completed');
    button.fire('click'); await flush();
    assert.equal(button.disabled, false);
    assert.equal(v.row.querySelector('.todo-note-tree-checkbox').disabled, false);
    assert.equal(v.refreshes(), 0);
    assert.ok(Notice.messages.at(-1).includes('denied'));
  } finally { console.error = previous; }
});

test('minus has a Chinese accessible trash label in Chinese UI', () => {
  setTestLanguage('zh-CN');
  try {
    const button = addCompletedNoteDeleteButton(new MockElement(), '事项', true, false, async () => {});
    assert.equal(button.attrs['aria-label'], '将已完成笔记 事项 移入回收站');
  } finally { setTestLanguage('en'); }
});

test('unexpected button callback rejection is contained and restores the button', async () => {
  const previous = console.error; console.error = () => {};
  try {
    const button = addCompletedNoteDeleteButton(new MockElement(), 'a', true, false, async () => { throw Error('callback failed'); });
    button.fire('click'); await flush();
    assert.equal(button.disabled, false);
    assert.ok(Notice.messages.at(-1).includes('callback failed'));
  } finally { console.error = previous; }
});

test('undo leaves the scrolling tree last for mobile bottom padding and keeps its full label', (t) => {
  const { view } = viewFixture(fixture());
  const container = new MockElement();
  view.containerEl = container;
  view.treeRootEl = container.createDiv();
  view.treeRootEl.before = element => {
    container.children.splice(container.children.indexOf(element), 1);
    container.children.splice(container.children.indexOf(view.treeRootEl), 0, element);
  };
  view.plugin.settings.showUndo = true;
  const previous = globalThis.window;
  globalThis.window = { setTimeout: (callback, ms) => { assert.equal(ms, 5000); return 1; }, clearTimeout() {} };
  t.after(() => { globalThis.window = previous; });
  const title = '01 轴瓦确认'.repeat(10);
  view.offerUndo(title, {});
  assert.equal(container.children.at(-1), view.treeRootEl);
  assert.equal(container.children[0], view.undoEl);
  assert.equal(view.undoEl.children[0].textContent, 'Deleted “' + title + '”');
  assert.equal(view.undoEl.children[1].textContent, 'Undo');
  const bar = view.undoEl;
  view.clearUndo();
  assert.equal(bar.removed, true);
});
