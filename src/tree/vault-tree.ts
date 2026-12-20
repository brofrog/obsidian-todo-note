import { BIN } from '../trash/store';
import { TFile, TFolder, type App } from 'obsidian';
import type { SecondarySortRule, TreeFolderNode, TreeNode, TreeNoteNode } from '../types';
import { isNoteCompleted } from '../completion/frontmatter';
import { compareSiblings } from './sort';

export type CompletionOverrideLookup = ReadonlyMap<string, boolean>;

function isDotFolder(name: string): boolean {
	return name.startsWith('.');
}

function buildFolderNode(
	app: App,
	folder: TFolder,
	rule: SecondarySortRule,
	completionOverrides?: CompletionOverrideLookup,
): TreeFolderNode {
	const children: TreeNode[] = [];

	for (const child of folder.children) {
		if (child instanceof TFolder) {
			if (child.path === BIN || isDotFolder(child.name)) {
				continue;
			}
			children.push(buildFolderNode(app, child, rule, completionOverrides));
			continue;
		}
		if (child instanceof TFile && child.extension === 'md') {
			const note: TreeNoteNode = {
				kind: 'note',
				path: child.path,
				name: child.basename,
				file: child,
				completed:
					completionOverrides?.get(child.path) ?? isNoteCompleted(app, child),
			};
			children.push(note);
		}
	}

	children.sort((a, b) => compareSiblings(a, b, rule));

	return {
		kind: 'folder',
		path: folder.path,
		name: folder.name || '/',
		folder,
		children,
	};
}

/** Whole-vault tree: folders (incl. empty) + Markdown notes; skips dot-folders. */
export function buildVaultTodoTree(
	app: App,
	rule: SecondarySortRule,
	completionOverrides?: CompletionOverrideLookup,
): TreeFolderNode {
	return buildFolderNode(app, app.vault.getRoot(), rule, completionOverrides);
}
