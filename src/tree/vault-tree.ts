import { TFile, TFolder, type App } from 'obsidian';
import type { TreeFolderNode, TreeNode, TreeNoteNode } from '../types';
import { isNoteCompleted } from '../completion/frontmatter';

function isDotFolder(name: string): boolean {
	return name.startsWith('.');
}

function compareNodes(a: TreeNode, b: TreeNode): number {
	if (a.kind !== b.kind) {
		return a.kind === 'folder' ? -1 : 1;
	}
	return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}

function buildFolderNode(app: App, folder: TFolder): TreeFolderNode {
	const children: TreeNode[] = [];

	for (const child of folder.children) {
		if (child instanceof TFolder) {
			if (isDotFolder(child.name)) {
				continue;
			}
			children.push(buildFolderNode(app, child));
			continue;
		}
		if (child instanceof TFile && child.extension === 'md') {
			const note: TreeNoteNode = {
				kind: 'note',
				path: child.path,
				name: child.basename,
				file: child,
				completed: isNoteCompleted(app, child),
			};
			children.push(note);
		}
	}

	children.sort(compareNodes);

	return {
		kind: 'folder',
		path: folder.path,
		name: folder.name || '/',
		folder,
		children,
	};
}

/** Whole-vault tree: folders (incl. empty) + Markdown notes; skips dot-folders. */
export function buildVaultTodoTree(app: App): TreeFolderNode {
	return buildFolderNode(app, app.vault.getRoot());
}
