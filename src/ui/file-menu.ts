import type { App, Menu, TAbstractFile, WorkspaceLeaf } from 'obsidian';

/** Public event; use the same source as Files for source-filtering plugins. */
export function extendFileMenu(app: App, menu: Menu, file: TAbstractFile, leaf?: WorkspaceLeaf): void {
	try {
		app.workspace.trigger('file-menu', menu, file, 'file-explorer-context-menu', leaf);
	} catch (error) {
		// A failing third-party handler must not prevent our existing menu opening.
		console.error('todo-note: file-menu listener failed', error);
	}
	try { removeDuplicateMenuItems(menu); }
	catch (error) { console.error('todo-note: menu deduplication unavailable', error); }
}

/**
 * Obsidian exposes no public menu enumeration/removal API. Feature-detect the
 * runtime shape used by Create Note in Folder; leave unfamiliar menus alone.
 * Keep the first exact title, preserving submenus and distinct actions.
 */
export function removeDuplicateMenuItems(menu: Menu): void {
	type RuntimeItem = { title?: string; titleEl?: HTMLElement; section?: string; dom?: HTMLElement; submenu?: unknown };
	const runtime = menu as Menu & { items?: RuntimeItem[] };
	if (!Array.isArray(runtime.items)) return;
	const seen = new Set<string>();
	for (let index = 0; index < runtime.items.length; index++) {
		const item = runtime.items[index];
		if (!item || item.submenu) continue;
		const title = (typeof item.title === 'string' ? item.title : item.titleEl?.textContent)?.trim();
		if (!title) continue; // Separators and items whose representation is unknown.
		const key = title.replace(/(?:\.{3}|…)$/, '').trim();
		if (seen.has(key)) {
			if (typeof item.dom?.remove === 'function') item.dom.remove();
			runtime.items.splice(index--, 1);
		} else seen.add(key);
	}
}
