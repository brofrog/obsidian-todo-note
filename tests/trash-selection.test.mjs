import test from 'node:test';
import { Modal } from './obsidian-mock.mjs';
import { TrashModal } from '../src/ui/trash-modal.ts';
import assert from 'node:assert/strict';
import { selectRange } from '../src/ui/trash-selection.ts';

const list = ['a','b','c','d','e'];
test('fast drags fill skipped rows in either direction, reversing keeps unrelated selections', () => {
  const initial = new Set(['e']);
  assert.deepEqual(selectRange(list, initial, 3, 0), new Set(list));
  assert.deepEqual(selectRange(list, initial, 1, 3), new Set(['b','c','d','e']));
  assert.deepEqual(selectRange(list, initial, 1, 2), new Set(['b','c','e']));
  assert.deepEqual(initial, new Set(['e']));
});

test('dragging from a checked item deselects the range, leaving other rows untouched', () => {
  const initial = new Set(['a','c','d','e']);
  assert.deepEqual(selectRange(list, initial, 3, 1), new Set(['a','e']));
  assert.deepEqual(selectRange(list, initial, 3, 3), new Set(['a','c','e']));
  assert.deepEqual(selectRange(list, initial, 3, 4), new Set(['a','c']));
});

const flush = () => new Promise(resolve => setImmediate(resolve));
async function fixture(damaged = false) {
  const removed = [], restored = [];
  const entries = ['one.md', 'two.md'].map(original => ({ original, time: 1234 }));
  const modal = new TrashModal({ vault: {} }, {
    list: async () => ({ entries, damaged }),
    purge: async e => { removed.push(e.original); return true; },
    restore: async e => { restored.push(e.original); return true; },
  });
  modal.contentEl.ownerDocument = { defaultView: { cancelAnimationFrame() {} } };
  modal.open();
  await flush();
  const [actions, search, list, batch] = modal.contentEl.children;
  function checkRow(i) {
    const check = list.children.filter(row => row.hasClass('todo-trash-row'))[i].children[0].children[0];
    check.checked = true;
    check.onchange();
  }
  return {modal, search, list, batch, remove:actions.children[1], checkRow, removed, restored};
}

test('delete requires selection, confirmation and a current dialog; cancel preserves selection', async () => {
  const f = await fixture();
  assert.ok(f.remove.disabled && f.batch.disabled);
  f.checkRow(0);
  f.checkRow(1);
  f.remove.onclick();
  assert.deepEqual(f.removed, []);
  const actions = () => Modal.last.contentEl.children.at(-1).children;
  assert.ok(actions()[0].focused);
  actions()[0].onclick();
  assert.equal(f.remove.textContent, 'Delete (2)');
  assert.equal(f.remove.disabled, false);
  assert.deepEqual(f.removed, []);
  f.remove.onclick();
  const confirm = actions()[1];
  confirm.onclick();
  confirm.onclick();
  await flush();
  assert.deepEqual(f.removed, ['one.md','two.md']);
  assert.deepEqual(f.restored, []);
});

test('search clears selection and restore is the last control, outside the scrolling list', async () => {
  const f = await fixture();
  assert.equal(f.modal.contentEl.children.at(-1), f.batch);
  f.checkRow(0);
  f.search.value = 'two';
  f.search.oninput();
  assert.ok(f.remove.disabled && f.batch.disabled);
  assert.equal(f.list.children.length, 1);
  f.checkRow(0);
  f.batch.onclick();
  await flush();
  assert.deepEqual(f.restored, ['two.md']);
  assert.deepEqual(f.removed, []);
});

test('damaged history blocks permanent deletion and closing the parent invalidates confirmation', async () => {
  const damaged = await fixture(true);
  damaged.checkRow(0);
  assert.ok(damaged.remove.disabled);
  assert.equal(damaged.batch.disabled, false);
  const f = await fixture();
  f.checkRow(0);
  f.remove.onclick();
  f.modal.close();
  Modal.last.contentEl.children.at(-1).children[1].onclick();
  await flush();
  assert.deepEqual(f.removed, []);
});

test('a touch after a sweep opens review only; moving on the button cancels the tap', async () => {
  const f = await fixture();
  f.checkRow(0);
  const point = { identifier: 1, clientX: 40, clientY: 42 };
  const start = () => f.remove.fire('touchstart', { touches: [point] });
  const end = () => f.remove.fire('touchend', { changedTouches: [point], cancelable: true });
  start();
  f.remove.fire('touchmove');
  end();
  assert.equal(Modal.last, f.modal);
  start();
  assert.equal(end().prevented, true);
  assert.notEqual(Modal.last, f.modal);
  assert.deepEqual(f.removed, []);
});
