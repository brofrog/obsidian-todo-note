import type { Workspace } from 'obsidian';
import { VIEW_TYPE_TODO_FILE_TREE } from '../constants';

/**
 * Open or reveal the todo file tree in the left sidebar.
 * Does not force-open on plugin load — only when commanded.
 */
export async function openTodoFileTree(workspace: Workspace): Promise<void> {
	const existing = workspace.getLeavesOfType(VIEW_TYPE_TODO_FILE_TREE);
	if (existing.length > 0) {
		const leaf = existing[0];
		if (leaf) {
			await workspace.revealLeaf(leaf);
		}
		return;
	}

	const leaf = await workspace.ensureSideLeaf(VIEW_TYPE_TODO_FILE_TREE, 'left', {
		active: true,
		reveal: true,
	});
	await workspace.revealLeaf(leaf);
}
