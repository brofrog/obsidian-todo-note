import type { App, TFile } from 'obsidian';
import { isNoteCompleted } from '../completion/frontmatter';
import type { Entry, Method, TrashStore } from './store';

// Share the lock between tree views without retaining closed app instances.
const pendingDeletes = new WeakMap<App, Set<TFile>>();

export function isDeletingNote(app: App, file: TFile): boolean {
	return pendingDeletes.get(app)?.has(file) ?? false;
}

export async function trashNote(
	app: App, file: TFile, canDelete: () => boolean, store: TrashStore, method: Method,
): Promise<Entry | null> {
	const allowed = () => canDelete() && (method !== 'minus' || isNoteCompleted(app, file));
	if (isDeletingNote(app, file) || app.vault.getAbstractFileByPath(file.path) !== file || !allowed()) return null;
	let pending = pendingDeletes.get(app);
	if (!pending) {
		pending = new Set<TFile>();
		pendingDeletes.set(app, pending);
	}
	pending.add(file);
	try {
		return await store.archive(file, method, allowed);
	} finally {
		pending.delete(file);
	}
}
