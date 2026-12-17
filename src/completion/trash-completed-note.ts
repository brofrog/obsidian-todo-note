import type { App, TFile } from 'obsidian';
import { isNoteCompleted } from './frontmatter';

// Share the lock between tree views without retaining closed app instances.
const pendingDeletes = new WeakMap<App, Set<TFile>>();

export function isDeletingCompletedNote(app: App, file: TFile): boolean {
	return pendingDeletes.get(app)?.has(file) ?? false;
}

/** Revalidate the exact file and completion before using Obsidian's trash API. */
export async function trashCompletedNote(
	app: App, file: TFile, canDelete: () => boolean,
): Promise<boolean> {
	if (isDeletingCompletedNote(app, file) || !canDelete()) return false;
	if (app.vault.getAbstractFileByPath(file.path) !== file || !isNoteCompleted(app, file)) return false;
	let pending = pendingDeletes.get(app);
	if (!pending) {
		pending = new Set<TFile>();
		pendingDeletes.set(app, pending);
	}
	pending.add(file);
	try {
		await app.fileManager.trashFile(file);
		return true;
	} finally {
		pending.delete(file);
	}
}
