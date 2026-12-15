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
	TFile,
	TFolder,
	type WorkspaceLeaf,
} from 'obsidian';
import {
	getMenuBookmarkLabel,
	getMenuCopyAbsolutePathLabel,
	getMenuCopyObsidianUrlLabel,
	getMenuCopyPathLabel,
	getMenuCopyVaultPathLabel,
	getMenuDeleteLabel,
	getMenuEditBookmarkLabel,
	getMenuMakeCopyLabel,
	getMenuMoveFileLabel,
	getMenuOpenInNewTabGroupLabel,
	getMenuOpenInNewTabLabel,
	getMenuOpenInNewWindowLabel,
	getMenuOpenWithDefaultAppLabel,
	getMenuRenameLabel,
	getMenuShowInSystemExplorerLabel,
} from '../constants';

/** Runtime MenuItem API present since Obsidian 1.6 (not yet in public d.ts). */
type MenuItemWithSubmenu = MenuItem & {
	setSubmenu: () => Menu;
};

type AppWithOpenDefault = App & {
	openWithDefaultApp?: (path: string) => void;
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

export interface NoteContextMenuHandlers {
	onRename: (file: TFile) => void;
}

/**
 * Stock File explorer–parity note context menu.
 * Excludes: Merge this note into…, Open version history.
 */
export function showNoteContextMenu(
	app: App,
	file: TFile,
	evt: MouseEvent,
	handlers: NoteContextMenuHandlers,
	leaf?: WorkspaceLeaf,
): void {
	const menu = new Menu();
	menu.setUseNativeMenu(Platform.isDesktop);
	if (!Platform.isDesktop) {
		menu.setNoIcon();
	}

	// --- Open ---
	menu.addItem((item) => {
		item
			.setTitle(getMenuOpenInNewTabLabel())
			.onClick(() => void openInLeaf(app, file, 'tab'));
	});
	menu.addItem((item) => {
		item
			.setTitle(getMenuOpenInNewTabGroupLabel())
			.onClick(() => void openInLeaf(app, file, 'split'));
	});
	if (Platform.isDesktop) {
		menu.addItem((item) => {
			item
				.setTitle(getMenuOpenInNewWindowLabel())
				.onClick(() => void openInLeaf(app, file, 'window'));
		});
	}

	// --- Copy / move / bookmark ---
	menu.addSeparator();
	menu.addItem((item) => {
		item
			.setTitle(getMenuMakeCopyLabel())
			.onClick(() => void makeFileCopy(app, file));
	});
	menu.addItem((item) => {
		item
			.setTitle(getMenuMoveFileLabel())
			.onClick(() => {
				new MoveFileModal(app, file).open();
			});
	});
	if (isCorePluginEnabled(app, 'bookmarks')) {
		const existing = findFileBookmark(app, file);
		menu.addItem((item) => {
			item
				.setTitle(
					existing ? getMenuEditBookmarkLabel() : getMenuBookmarkLabel(),
				)
				.onClick(() => openBookmarkUi(app, file, existing));
		});
	}

	// --- Copy path submenu (no merge) ---
	menu.addSeparator();
	menu.addItem((item) => {
		item.setTitle(getMenuCopyPathLabel());
		const submenu = (item as MenuItemWithSubmenu).setSubmenu();
		if (!Platform.isDesktop) {
			submenu.setNoIcon();
		}
		submenu.addItem((sub) => {
			sub
				.setTitle(getMenuCopyObsidianUrlLabel())
				.onClick(async () => {
					await navigator.clipboard.writeText(buildObsidianUrl(app, file));
				});
		});
		submenu.addItem((sub) => {
			sub
				.setTitle(getMenuCopyVaultPathLabel())
				.onClick(async () => {
					await navigator.clipboard.writeText(file.path);
				});
		});
		const absolute = getAbsolutePath(app, file);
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

	// --- Default app / Finder ---
	if (Platform.isDesktop) {
		menu.addSeparator();
		menu.addItem((item) => {
			item
				.setTitle(getMenuOpenWithDefaultAppLabel())
				.onClick(() => openWithDefaultApp(app, file));
		});
		menu.addItem((item) => {
			item
				.setTitle(getMenuShowInSystemExplorerLabel())
				.onClick(() => showInSystemExplorer(app, file));
		});
	}

	// --- Rename / Delete ---
	menu.addSeparator();
	menu.addItem((item) => {
		item
			.setTitle(getMenuRenameLabel())
			.onClick(() => handlers.onRename(file));
	});
	menu.addItem((item) => {
		item
			.setTitle(getMenuDeleteLabel())
			.onClick(() => {
				void deleteFile(app, file);
			});
	});

	extendFileMenu(app, menu, file, leaf);
	menu.showAtMouseEvent(evt);
}

async function openInLeaf(
	app: App,
	file: TFile,
	type: 'tab' | 'split' | 'window',
): Promise<void> {
	try {
		const leaf = app.workspace.getLeaf(type);
		await leaf.openFile(file);
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		new Notice(`Could not open note: ${message}`);
		console.error('todo-note: open note leaf failed', err);
	}
}

function buildObsidianUrl(app: App, file: TFile): string {
	const vault = encodeURIComponent(app.vault.getName());
	const path = encodeURIComponent(file.path);
	return `obsidian://open?vault=${vault}&file=${path}`;
}

function getAbsolutePath(app: App, file: TFile): string | null {
	const adapter = app.vault.adapter;
	if (adapter instanceof FileSystemAdapter) {
		return adapter.getFullPath(file.path);
	}
	if (adapter instanceof CapacitorAdapter) {
		return adapter.getFullPath(file.path);
	}
	return null;
}

function openWithDefaultApp(app: App, file: TFile): void {
	const openDefault = (app as AppWithOpenDefault).openWithDefaultApp;
	if (typeof openDefault === 'function') {
		try {
			openDefault.call(app, file.path);
			return;
		} catch (err) {
			console.error('todo-note: openWithDefaultApp failed', err);
		}
	}
	new Notice('Open in default app is unavailable');
}

/** Reveal the file in Finder / Explorer (do not open the file). */
function showInSystemExplorer(app: App, file: TFile): void {
	const absolute = getAbsolutePath(app, file);
	if (absolute === null) {
		new Notice('Show in system explorer is unavailable');
		return;
	}

	try {
		const req = (
			window as Window & {
				require?: (id: string) => {
					shell?: { showItemInFolder?: (path: string) => void };
				};
			}
		).require;
		const showItem = req?.('electron')?.shell?.showItemInFolder;
		if (typeof showItem === 'function') {
			showItem(absolute);
			return;
		}
	} catch (err) {
		console.error('todo-note: electron showItemInFolder failed', err);
	}

	// Some Obsidian builds expose a vault-relative reveal helper.
	const showInFolder = (
		app as App & { showInFolder?: (path: string) => void }
	).showInFolder;
	if (typeof showInFolder === 'function') {
		try {
			showInFolder.call(app, file.path);
			return;
		} catch (err) {
			console.error('todo-note: showInFolder failed', err);
		}
	}

	new Notice('Show in system explorer is unavailable');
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

function findFileBookmark(app: App, file: TFile): BookmarkItem | null {
	const instance = getBookmarksInstance(app);
	if (!instance) {
		return null;
	}
	for (const item of collectBookmarks(instance)) {
		if (item.type === 'file' && item.path === file.path) {
			return item;
		}
	}
	return null;
}

function openBookmarkUi(
	app: App,
	file: TFile,
	_existing: BookmarkItem | null,
): void {
	if (!isCorePluginEnabled(app, 'bookmarks')) {
		new Notice('Bookmarks is unavailable');
		return;
	}
	if (invokeStockBookmarksMenuAction(app, file)) {
		return;
	}
	new Notice(
		_existing
			? 'Could not open Edit bookmark'
			: 'Could not open Add bookmark',
	);
}

function invokeStockBookmarksMenuAction(app: App, file: TFile): boolean {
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
			item.onClick = (
				callback: (evt: MouseEvent | KeyboardEvent) => unknown,
			) => {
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
			file,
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
	return t.includes('bookmark') || t.includes('书签') || t === '收藏';
}

async function deleteFile(app: App, file: TFile): Promise<void> {
	try {
		await app.fileManager.trashFile(file);
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		new Notice(`Could not delete note: ${message}`);
		console.error('todo-note: delete note failed', err);
	}
}

async function makeFileCopy(app: App, file: TFile): Promise<void> {
	const parent = file.parent ?? app.vault.getRoot();
	const copyPath = nextFileCopyPath(parent, file);
	try {
		await app.vault.copy(file, copyPath);
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		new Notice(`Could not copy note: ${message}`);
		console.error('todo-note: copy note failed', err);
	}
}

function nextFileCopyPath(parent: TFolder, file: TFile): string {
	const taken = new Set(
		parent.children.map((child) => child.name.toLowerCase()),
	);
	const prefix = parent.path ? `${parent.path}/` : '';
	const base = `${file.basename} copy`;
	const ext = file.extension ? `.${file.extension}` : '';
	const name0 = `${base}${ext}`;
	if (!taken.has(name0.toLowerCase())) {
		return `${prefix}${name0}`;
	}
	let n = 2;
	while (taken.has(`${base} ${n}${ext}`.toLowerCase())) {
		n += 1;
	}
	return `${prefix}${base} ${n}${ext}`;
}

class MoveFileModal extends FuzzySuggestModal<TFolder> {
	private readonly target: TFile;

	constructor(app: App, target: TFile) {
		super(app);
		this.target = target;
		this.setPlaceholder(getMenuMoveFileLabel());
	}

	getItems(): TFolder[] {
		return this.app.vault.getAllFolders(true);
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
				new Notice(`Could not move note: ${message}`);
				console.error('todo-note: move note failed', err);
			}
		})();
	}
}
