import type { TFile, WorkspaceLeaf } from 'obsidian';

/** Same DOM mechanism as Create Note in Folder, scoped to the opened leaf. */
export function focusNoteTitle(leaf: WorkspaceLeaf, file: TFile): boolean {
	try {
		// Deferred or replaced leaves must never steal focus from a different note.
		if (!('file' in leaf.view) || leaf.view.file !== file) return false;
		const title = leaf.view.containerEl.querySelector<HTMLElement>('.inline-title');
		if (!title || !title.isContentEditable || title.hidden || title.getAttribute('aria-hidden') === 'true') return false;
		const win = title.ownerDocument.defaultView;
		if (!win || win.getComputedStyle(title).display === 'none' || title.getClientRects().length === 0) return false;
		title.scrollIntoView({ block: 'nearest' });
		title.focus({ preventScroll: true });
		win.getSelection()?.selectAllChildren(title);
		return title.ownerDocument.activeElement === title;
	} catch (error) {
		console.error('todo-note: inline title focus unavailable', error);
		return false;
	}
}
