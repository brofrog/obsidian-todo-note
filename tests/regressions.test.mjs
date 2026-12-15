import test from 'node:test';
import assert from 'node:assert/strict';
import { TFolder, TFile, setTestLanguage } from './obsidian-mock.mjs';
import { buildVaultTodoTree } from '../src/tree/vault-tree.ts';
import { addFolderCreateButton } from '../src/ui/folder-create-button.ts';
import { MockElement } from './obsidian-mock.mjs';
import { normalizeSettings } from '../src/settings.ts';

test('existing tree behavior retains empty folders, hides dot folders, and sorts incomplete before completed', () => {
  const root = new TFolder('/'); const folder = new TFolder('待办');
  const empty = new TFolder('Empty'); const hidden = new TFolder('.hidden');
  const a = new TFile('待办/A.md'); const b = new TFile('待办/B.md');
  folder.children = [a, b]; root.children = [folder, hidden, empty];
  const app = { vault: { getRoot: () => root }, metadataCache: { getFileCache: file => ({ frontmatter: { 'todo-note-completed': file === a } }) } };
  const tree = buildVaultTodoTree(app, 'name-asc');
  assert.equal(tree.children.length, 2);
  assert.ok(tree.children.some(node => node.path === 'Empty' && node.children.length === 0));
  assert.deepEqual(tree.children.find(node => node.path === '待办').children.map(node => node.path), ['待办/B.md', '待办/A.md']);
  const override = buildVaultTodoTree(app, 'name-asc', new Map([['待办/A.md', false]]));
  assert.deepEqual(override.children.find(node => node.path === '待办').children.map(node => node.path), ['待办/A.md', '待办/B.md']);
});

test('new folder button has a Chinese accessible label when the app language is Chinese', () => {
  setTestLanguage('zh-CN');
  try {
    const button = addFolderCreateButton(new MockElement(), '待办', normalizeSettings(null), () => {});
    assert.equal(button.attrs['aria-label'], '在 待办 中新建笔记');
  } finally { setTestLanguage('en'); }
});
