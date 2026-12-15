import { extendFileMenu } from './file-menu';
import {
	App,
	CapacitorAdapter,
	FileSystemAdapter,
	FuzzySuggestModal,
	Menu,
	MenuItem,
	Notice,
	Platform,
	TFolder,
	type WorkspaceLeaf,
} from 'obsidian';
import {
	getMenuBookmarkLabel,
	getMenuCopyAbsolutePathLabel,
	getMenuCopyPathLabel,
	getMenuCopyVaultPathLabel,
	getMenuDeleteLabel,
	getMenuEditBookmarkLabel,
	getMenuMakeCopyLabel,
	getMenuMoveFolderLabel,
	getMenuRenameLabel,
	getMenuSearchInFolderLabel,
	getMenuShowInSystemExplorerLabel,
	getNewFolderActionLabel,
	getNewNoteActionLabel,
} from '../constants';

/** Runtime MenuItem API present since Obsidian 1.6 (not yet in public d.ts). */
type MenuItemWithSubmenu = MenuItem & {
	setSubmenu: () => Menu;
};

type AppWithOpenDefault = App & {
	openWithDefaultApp?: (path: string) => void;
	commands?: {
		executeCommandById?: (id: string) => boolean;
	};
};

type BookmarkItem = {
	type?: string;
	path?: string;
	title?: string;
	items?: BookmarkItem[];
};

type BookmarksInstance = {
	items?: BookmarkItem[];
	getBookmarks?: () => BookmarkItem[];
	[key: string]: unknown;
};

type InternalPluginsHost = App & {
	internalPlugins?: {
		getEnabledPluginById?: (id: string) => {
			instance?: BookmarksInstance;
		} | null;
		plugins?: Record<
			string,
			{ enabled?: boolean; instance?: BookmarksInstance }
		>;
	};
};

export interface FolderContextMenuHandlers {
	onNewNote: (folder: TFolder) => void | Promise<void>;
	onNewFolder: (folder: TFolder) => void | Promise<void>;
	onRename: (folder: TFolder) => void;
}

/**
 * File explorer–parity folder context menu with community `file-menu`
 * extensions. Desktop uses native menus so Copy path submenu opens sideways.
 */
export function showFolderContextMenu(
	app: App,
	folder: TFolder,
	evt: MouseEvent,
	handlers: FolderContextMenuHandlers,
	leaf?: WorkspaceLeaf,
): void {
	const menu = new Menu();
	// Native menus: submenu flies out to the right (stock File explorer).
	menu.setUseNativeMenu(Platform.isDesktop);
	if (!Platform.isDesktop) {
		menu.setNoIcon();
	}
	const isRoot = folder.path === '' || folder.isRoot();

	// --- Create ---
	menu.addItem((item) => {
		item
			.setTitle(getNewNoteActionLabel())
			.onClick(() => void handlers.onNewNote(folder));
	});
	menu.addItem((item) => {
		item
			.setTitle(getNewFolderActionLabel())
			.onClick(() => void handlers.onNewFolder(folder));
	});

	// --- Copy / move / search / bookmark ---
	if (!isRoot) {
		menu.addSeparator();
		menu.addItem((item) => {
			item
				.setTitle(getMenuMakeCopyLabel())
				.onClick(() => void makeFolderCopy(app, folder));
		});
		menu.addItem((item) => {
			item
				.setTitle(getMenuMoveFolderLabel())
				.onClick(() => {
					new MoveFolderModal(app, folder).open();
				});
		});
	} else {
		menu.addSeparator();
	}

	menu.addItem((item) => {
		item
			.setTitle(getMenuSearchInFolderLabel())
			.onClick(() => searchInFolder(app, folder));
	});

	if (isCorePluginEnabled(app, 'bookmarks')) {
		const existing = findFolderBookmark(app, folder);
		menu.addItem((item) => {
			item
				.setTitle(
					existing ? getMenuEditBookmarkLabel() : getMenuBookmarkLabel(),
				)
				.onClick(() => openBookmarkUi(app, folder, existing));
		});
	}

	// --- Copy path submenu (side flyout on native menus) ---
	menu.addSeparator();
	menu.addItem((item) => {
		item.setTitle(getMenuCopyPathLabel());
		const submenu = (item as MenuItemWithSubmenu).setSubmenu();
		if (!Platform.isDesktop) {
			submenu.setNoIcon();
		}
		submenu.addItem((sub) => {
			sub
				.setTitle(getMenuCopyVaultPathLabel())
				.onClick(async () => {
					await navigator.clipboard.writeText(folder.path || '/');
				});
		});
		const absolute = getAbsolutePath(app, folder);
		if (absolute !== null) {
			submenu.addItem((sub) => {
				sub
					.setTitle(getMenuCopyAbsolutePathLabel())
					.onClick(async () => {
						await navigator.clipboard.writeText(absolute);
					});
			});
		}
	});

	// --- Show in Finder / Explorer ---
	if (Platform.isDesktop) {
		menu.addSeparator();
		menu.addItem((item) => {
			item
				.setTitle(getMenuShowInSystemExplorerLabel())
				.onClick(() => showInSystemExplorer(app, folder));
		});
	}

	// --- Rename / Delete (bottom) ---
	if (!isRoot) {
		menu.addSeparator();
		menu.addItem((item) => {
			item
				.setTitle(getMenuRenameLabel())
				.onClick(() => handlers.onRename(folder));
		});
		menu.addItem((item) => {
			item
				.setTitle(getMenuDeleteLabel())
				.onClick(() => {
					void deleteFolder(app, folder);
				});
		});
	}

	extendFileMenu(app, menu, folder, leaf);
	menu.showAtMouseEvent(evt);
}

function isCorePluginEnabled(app: App, id: string): boolean {
	const host = app as InternalPluginsHost;
	if (host.internalPlugins?.getEnabledPluginById?.(id)) {
		return true;
	}
	return !!host.internalPlugins?.plugins?.[id]?.enabled;
}

function getBookmarksInstance(app: App): BookmarksInstance | null {
	const host = app as InternalPluginsHost;
	const enabled = host.internalPlugins?.getEnabledPluginById?.('bookmarks');
	if (enabled?.instance) {
		return enabled.instance;
	}
	const wrapped = host.internalPlugins?.plugins?.['bookmarks'];
	if (wrapped?.enabled && wrapped.instance) {
		return wrapped.instance;
	}
	return null;
}

function collectBookmarks(instance: BookmarksInstance): BookmarkItem[] {
	if (typeof instance.getBookmarks === 'function') {
		try {
			return instance.getBookmarks() ?? [];
		} catch {
			// fall through
		}
	}
	const out: BookmarkItem[] = [];
	const walk = (items: BookmarkItem[] | undefined): void => {
		if (!items) {
			return;
		}
		for (const item of items) {
			out.push(item);
			if (item.type === 'group' && item.items) {
				walk(item.items);
			}
		}
	};
	walk(instance.items);
	return out;
}

function findFolderBookmark(app: App, folder: TFolder): BookmarkItem | null {
	const instance = getBookmarksInstance(app);
	if (!instance) {
		return null;
	}
	const path = folder.path;
	for (const item of collectBookmarks(instance)) {
		if (item.type === 'folder' && item.path === path) {
			return item;
		}
	}
	return null;
}

/**
 * Invoke the same Bookmarks menu action File explorer uses: trigger `file-menu`
 * so the core plugin registers its item, then run that item's click handler.
 * This opens the stock Add bookmark / Edit bookmark modal on Obsidian 1.13+.
 */
function invokeStockBookmarksMenuAction(app: App, folder: TFolder): boolean {
	const menu = new Menu();
	menu.setUseNativeMenu(false);

	const capturedClicks: Array<() => void> = [];
	const originalAddItem = menu.addItem.bind(menu);
	menu.addItem = ((cb: (item: MenuItem) => unknown) => {
		return originalAddItem((item) => {
			let titleText = '';
			const clickBox: {
				fn: ((evt: MouseEvent | KeyboardEvent) => unknown) | null;
			} = { fn: null };

			const originalSetTitle = item.setTitle.bind(item);
			item.setTitle = (title: string | DocumentFragment) => {
				titleText =
					typeof title === 'string' ? title : (title.textContent ?? '');
				return originalSetTitle(title);
			};

			const originalOnClick = item.onClick.bind(item);
			item.onClick = (callback: (evt: MouseEvent | KeyboardEvent) => unknown) => {
				clickBox.fn = callback;
				return originalOnClick(callback);
			};

			cb(item);

			const clickFn = clickBox.fn;
			if (isBookmarkActionTitle(titleText) && clickFn !== null) {
				capturedClicks.push(() => {
					void clickFn(new MouseEvent('click'));
				});
			}
		});
	}) as Menu['addItem'];

	try {
		app.workspace.trigger(
			'file-menu',
			menu,
			folder,
			'file-explorer-context-menu',
		);
	} catch (err) {
		console.error('todo-note: file-menu trigger failed', err);
		return false;
	}

	if (capturedClicks.length === 0) {
		return false;
	}
	try {
		capturedClicks[0]?.();
		return true;
	} catch (err) {
		console.error('todo-note: bookmark menu click failed', err);
		return false;
	}
}

function isBookmarkActionTitle(title: string): boolean {
	const t = title.trim().toLowerCase();
	if (!t) {
		return false;
	}
	const exact = new Set(
		[
			getMenuBookmarkLabel(),
			getMenuEditBookmarkLabel(),
			'Bookmark',
			'Bookmark...',
			'Edit bookmark',
			'收藏',
			'编辑书签',
		].map((s) => s.trim().toLowerCase()),
	);
	if (exact.has(t)) {
		return true;
	}
	if (t.includes('show bookmark')) {
		return false;
	}
	if (t.includes('bookmark') || t.includes('书签') || t === '收藏') {
		return true;
	}
	return false;
}

function openBookmarkUi(
	app: App,
	folder: TFolder,
	existing: BookmarkItem | null,
): void {
	if (!isCorePluginEnabled(app, 'bookmarks')) {
		new Notice('Bookmarks is unavailable');
		return;
	}

	// Primary: reuse Bookmarks' own file-menu handler → stock modal.
	if (invokeStockBookmarksMenuAction(app, folder)) {
		return;
	}

	// Secondary: probe instance methods (varies by Obsidian build).
	const instance = getBookmarksInstance(app);
	if (instance && tryBookmarksInstanceModal(app, instance, folder, existing)) {
		return;
	}

	new Notice(
		existing
			? 'Could not open Edit bookmark'
			: 'Could not open Add bookmark',
	);
}

function tryBookmarksInstanceModal(
	app: App,
	instance: BookmarksInstance,
	folder: TFolder,
	existing: BookmarkItem | null,
): boolean {
	const proto = Object.getPrototypeOf(instance) as object | null;
	const names = new Set<string>([
		...Object.keys(instance),
		...(proto ? Object.getOwnPropertyNames(proto) : []),
	]);

	const prefer = existing
		? ['editBookmark', 'editItem', 'openEditModal', 'edit']
		: [
				'bookmarkFile',
				'bookmarkFolder',
				'addBookmark',
				'createBookmark',
				'addItem',
			];

	const payload = existing ?? {
		type: 'folder',
		path: folder.path,
		title: folder.name || app.vault.getName(),
	};

	for (const name of prefer) {
		if (!names.has(name)) {
			continue;
		}
		const fn = instance[name];
		if (typeof fn !== 'function') {
			continue;
		}
		try {
			(fn as (arg: unknown) => unknown).call(instance, payload);
			return true;
		} catch {
			try {
				(fn as (a: unknown, b: unknown) => unknown).call(
					instance,
					folder,
					payload,
				);
				return true;
			} catch (err) {
				console.error(`todo-note: bookmarks.${name} failed`, err);
			}
		}
	}

	for (const name of names) {
		const lower = name.toLowerCase();
		if (!lower.includes('bookmark')) {
			continue;
		}
		if (!/(modal|edit|add|create|open)/.test(lower)) {
			continue;
		}
		const fn = instance[name];
		if (typeof fn !== 'function') {
			continue;
		}
		try {
			(fn as (arg: unknown) => unknown).call(instance, payload);
			return true;
		} catch {
			// try next
		}
	}
	return false;
}

function getAbsolutePath(app: App, folder: TFolder): string | null {
	const adapter = app.vault.adapter;
	const normalized = folder.path || '/';
	if (adapter instanceof FileSystemAdapter) {
		return adapter.getFullPath(folder.path || '');
	}
	if (adapter instanceof CapacitorAdapter) {
		return adapter.getFullPath(normalized === '/' ? '' : normalized);
	}
	return null;
}

function showInSystemExplorer(app: App, folder: TFolder): void {
	const openDefault = (app as AppWithOpenDefault).openWithDefaultApp;
	if (typeof openDefault === 'function') {
		try {
			openDefault.call(app, folder.path || '/');
			return;
		} catch (err) {
			console.error('todo-note: openWithDefaultApp failed', err);
		}
	}
	new Notice('Show in system explorer is unavailable');
}

function searchInFolder(app: App, folder: TFolder): void {
	const path = folder.path || '';
	const query = path ? `path:"${path}"` : 'path:""';

	const host = app as InternalPluginsHost;
	const searchPlugin = host.internalPlugins?.getEnabledPluginById?.(
		'global-search',
	);
	const instance = searchPlugin?.instance as
		| { openGlobalSearch?: (q: string) => void }
		| undefined;
	if (typeof instance?.openGlobalSearch === 'function') {
		instance.openGlobalSearch(query);
		return;
	}

	const wrapped = host.internalPlugins?.plugins?.['global-search'];
	const wrappedInstance = wrapped?.instance as
		| { openGlobalSearch?: (q: string) => void }
		| undefined;
	if (wrapped?.enabled && typeof wrappedInstance?.openGlobalSearch === 'function') {
		wrappedInstance.openGlobalSearch(query);
		return;
	}

	// Fallback: open Search leaf then set query when possible.
	const executed = (app as AppWithOpenDefault).commands?.executeCommandById?.(
		'global-search:open',
	);
	window.setTimeout(() => {
		const leaves = app.workspace.getLeavesOfType('search');
		for (const leaf of leaves) {
			const view = leaf.view as {
				setQuery?: (q: string) => void;
				searchQuery?: string;
				setState?: (state: unknown, result: unknown) => Promise<void>;
			};
			if (typeof view.setQuery === 'function') {
				view.setQuery(query);
				return;
			}
			if ('searchQuery' in view) {
				view.searchQuery = query;
				return;
			}
		}
		if (!executed) {
			new Notice('Search is unavailable');
		}
	}, 50);
}

async function deleteFolder(app: App, folder: TFolder): Promise<void> {
	try {
		await app.fileManager.trashFile(folder);
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		new Notice(`Could not delete folder: ${message}`);
		console.error('todo-note: delete folder failed', err);
	}
}

async function makeFolderCopy(app: App, folder: TFolder): Promise<void> {
	const parent = folder.parent ?? app.vault.getRoot();
	const copyPath = nextCopyPath(parent, folder.name);
	try {
		await app.vault.copy(folder, copyPath);
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		new Notice(`Could not copy folder: ${message}`);
		console.error('todo-note: copy folder failed', err);
	}
}

function nextCopyPath(parent: TFolder, originalName: string): string {
	const taken = new Set(
		parent.children.map((child) => child.name.toLowerCase()),
	);
	const prefix = parent.path ? `${parent.path}/` : '';
	const base = `${originalName} copy`;
	if (!taken.has(base.toLowerCase())) {
		return `${prefix}${base}`;
	}
	let n = 2;
	while (taken.has(`${base} ${n}`.toLowerCase())) {
		n += 1;
	}
	return `${prefix}${base} ${n}`;
}

class MoveFolderModal extends FuzzySuggestModal<TFolder> {
	private readonly target: TFolder;

	constructor(app: App, target: TFolder) {
		super(app);
		this.target = target;
		this.setPlaceholder(getMenuMoveFolderLabel());
	}

	getItems(): TFolder[] {
		const all = this.app.vault.getAllFolders(true);
		return all.filter((folder) => {
			if (folder.path === this.target.path) {
				return false;
			}
			if (
				this.target.path &&
				folder.path.startsWith(`${this.target.path}/`)
			) {
				return false;
			}
			return true;
		});
	}

	getItemText(folder: TFolder): string {
		return folder.path || '/';
	}

	onChooseItem(dest: TFolder): void {
		const newPath = dest.path
			? `${dest.path}/${this.target.name}`
			: this.target.name;
		void (async () => {
			try {
				await this.app.fileManager.renameFile(this.target, newPath);
			} catch (err) {
				const message = err instanceof Error ? err.message : String(err);
				new Notice(`Could not move folder: ${message}`);
				console.error('todo-note: move folder failed', err);
			}
		})();
	}
}
