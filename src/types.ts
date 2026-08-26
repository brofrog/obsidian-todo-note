import type { TFile, TFolder } from 'obsidian';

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
