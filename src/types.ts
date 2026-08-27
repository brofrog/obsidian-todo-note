import type { TFile, TFolder } from 'obsidian';

/** Persisted secondary sort menu selection (stable ids). */
export type SecondarySortRule =
	| 'name-asc'
	| 'name-desc'
	| 'mtime-new'
	| 'mtime-old'
	| 'ctime-new'
	| 'ctime-old';

export interface TreeNoteNode {
	kind: 'note';
	path: string;
	name: string;
	file: TFile;
	completed: boolean;
}

export interface TreeFolderNode {
	kind: 'folder';
	path: string;
	name: string;
	folder: TFolder;
	children: TreeNode[];
}

export type TreeNode = TreeFolderNode | TreeNoteNode;
