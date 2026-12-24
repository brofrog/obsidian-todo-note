import { type App, type TFolder } from 'obsidian';
import { nextUntitledNotePath } from './create-untitled-note';
import { validNoteName } from './note-name-modal';
import { focusOpenedTitle } from './focus-note-title';

/** Only creates a new file: never modifies or overwrites an existing note. */
export async function createNoteInFolder(app: App, parent: TFolder, name?: string, signal?: AbortSignal) {
	const prefix = parent.isRoot() ? '' : `${parent.path}/`;
	if (name !== undefined && !validNoteName(name)) throw new Error('Invalid note title');
	const path = name === undefined ? nextUntitledNotePath(parent) : `${prefix}${name}.md`;
	const fileName = path.slice(path.lastIndexOf('/') + 1);
	if (parent.children.some((child) => child.name.toLowerCase() === fileName.toLowerCase())) {
		throw new Error('A file with this title already exists / 已存在同名文件');
	}
	const file = await app.vault.create(path, '');
	const leaf = app.workspace.getLeaf(false);
	try {
		await leaf.openFile(file, { active: true });
		await app.workspace.revealLeaf(leaf);
	} catch (error) {
		// Creation already succeeded. Never retry creation or delete the file.
		throw new Error(`Note created at ${file.path}, but could not open it / 笔记已创建但无法打开：${String(error)}`);
	}
	return { file, titleFocused: name === undefined ? await focusOpenedTitle(app, leaf, file, signal) : false };
}
