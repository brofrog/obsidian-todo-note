import test from 'node:test';
import assert from 'node:assert/strict';
import { Platform, TFile, TFolder } from './obsidian-mock.mjs';
import { focusOpenedTitle } from '../src/ui/focus-note-title.ts';
import { createNoteInFolder } from '../src/ui/create-note.ts';
import { undoBounds, trackUndoPosition } from '../src/ui/undo-position.ts';

function android(t) {
  const previous = Platform.isAndroidApp;
  Platform.isAndroidApp = true;
  t.after(() => { Platform.isAndroidApp = previous; });
  const doc = new EventTarget();
  const file = new TFile('待办/Untitled.md');
  const calls = { focus: 0, select: 0, native: 0, web: 0, timer: 0, create: 0 };
  const win = doc.defaultView = {
    getComputedStyle: () => ({ display: 'block' }),
    getSelection: () => ({ selectAllChildren() { calls.select++; } }),
    setTimeout(resolve) { calls.timer++; win.step?.(calls.timer); resolve(); },
    Capacitor: { Plugins: { Keyboard: { show() { calls.native++; } } } },
    navigator: { virtualKeyboard: { show() { calls.web++; } } },
  };
  const title = { ownerDocument: doc, textContent: file.basename, isContentEditable: true, hidden: false,
    getAttribute() { return null; }, getClientRects: () => [1], scrollIntoView() {},
    focus() { calls.focus++; doc.activeElement = this; } };
  const leaf = { view: { file, containerEl: { ownerDocument: doc, querySelector: () => title } },
    async openFile() {} };
  const app = { workspace: { getActiveFile: () => file, getLeaf: () => leaf, async revealLeaf() {} },
    vault: { async create() { calls.create++; return file; } } };
  return { win, doc, title, leaf, file, app, calls, run: signal => focusOpenedTitle(app, leaf, file, signal) };
}

test('Android waits for a delayed inline title without creating a second note', async t => {
  const f = android(t);
  f.title.hidden = true;
  f.win.step = i => { if (i === 2) f.title.hidden = false; };
  const result = await createNoteInFolder(f.app, new TFolder('待办'));
  assert.equal(result.titleFocused, true);
  assert.deepEqual(f.calls, { focus: 1, select: 1, native: 1, web: 0, timer: 3, create: 1 });
});

test('lost drawer focus is recovered; an existing selection is left alone', async t => {
  const f = android(t);
  f.win.step = i => { if (i === 1) f.doc.activeElement = null; };
  assert.equal(await f.run(), true);
  assert.equal(f.calls.focus, 2);
  assert.equal(f.calls.select, 2);
  assert.equal(f.calls.native, 1);
});

test('Android keyboard requests are skipped if visible or unsupported', async t => {
  const f = android(t);
  f.win.navigator.virtualKeyboard.boundingRect = { height: 310 };
  assert.equal(await f.run(), true);
  delete f.win.Capacitor;
  delete f.win.navigator.virtualKeyboard;
  assert.equal(await f.run(), true);
  assert.equal(f.calls.native + f.calls.web, 0);
});

test('a rejected native keyboard call falls back once, without selecting again', async t => {
  const f = android(t);
  f.win.Capacitor.Plugins.Keyboard.show = async () => { throw Error('unavailable'); };
  assert.equal(await f.run(), true);
  assert.equal(f.calls.web, 1);
  assert.equal(f.calls.select, 1);
});

test('typing, taps, IME composition, navigation and close cancel delayed title work', async t => {
  for (const change of [
    f => f.doc.dispatchEvent(new Event('pointerdown')),
    f => f.doc.dispatchEvent(new Event('beforeinput')),
    f => f.doc.dispatchEvent(new Event('compositionstart')),
    f => { f.app.workspace.getActiveFile = () => new TFile('other.md'); },
    f => { f.file.path = 'renamed.md'; },
    (f, ctrl) => ctrl.abort(),
  ]) {
    const f = android(t);
    const ctrl = new AbortController();
    f.win.step = () => { f.doc.activeElement = null; change(f, ctrl); };
    assert.equal(await f.run(ctrl.signal), undefined);
    assert.equal(f.calls.focus, 1);
    assert.equal(f.calls.native + f.calls.web, 0);
  }
});

test('a hidden or changed title never forces the keyboard or reselects new text', async t => {
  const f = android(t);
  f.title.textContent = '用户已经输入';
  assert.equal(await f.run(), false);
  assert.equal(f.calls.focus + f.calls.native + f.calls.web, 0);
});

test('Undo uses the visible intersection and never double-counts a resized WebView', () => {
  const tree = { top: 75, bottom: 800 };
  assert.deepEqual(undoBounds(800, tree, {offsetTop:0,height:800}),
    {treeInset:0, viewportInset:0, available:725});
  assert.deepEqual(undoBounds(800, tree, {offsetTop:50,height:400}),
    {treeInset:350, viewportInset:350, available:375});
  assert.deepEqual(undoBounds(450, {top:75,bottom:450}, {offsetTop:0,height:450}),
    {treeInset:0, viewportInset:0, available:375});
  assert.equal(undoBounds(800, tree, {offsetTop:0,height:800}, {top:690,bottom:735}).treeInset, 110);
  assert.equal(undoBounds(800, tree, {offsetTop:0,height:800}, {top:0,bottom:55}).treeInset, 0);
});

test('Undo follows keyboard resize and stops observing on dismissal', () => {
  const win = new EventTarget();
  const viewport = win.visualViewport = new EventTarget();
  Object.assign(viewport, {height:700, offsetTop:0});
  let frame, disconnected = false;
  win.requestAnimationFrame = callback => { frame = callback; return 1; };
  win.cancelAnimationFrame = () => { frame = null; };
  win.ResizeObserver = class { observe() {} disconnect() { disconnected = true; } };
  const styles = {};
  const tree = {isConnected:true, getBoundingClientRect: () => ({top:70,bottom:700})};
  const bar = { ownerDocument:{defaultView:win}, isConnected:true, parentElement:tree,
    style:{setProperty(key,value) { styles[key] = value; }} };
  const stop = trackUndoPosition(bar,tree,null);
  assert.equal(styles['--todo-tree-inset'],'0px');
  viewport.height = 450;
  viewport.dispatchEvent(new Event('resize'));
  frame();
  assert.equal(styles['--todo-tree-inset'],'250px');
  stop();
  viewport.dispatchEvent(new Event('scroll'));
  assert.equal(frame,null);
  assert.equal(disconnected,true);
});
