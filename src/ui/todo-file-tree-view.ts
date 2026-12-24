import { trackUndoPosition } from './undo-position';
import { BIN, type Entry, type Method } from '../trash/store';
import { TrashModal, requestRestore } from './trash-modal';
import { SwipeRows } from './swipe';
import {
	ItemView,
	Menu,
	Notice,
	Platform,
	TAbstractFile,
	TFile,
	TFolder,
	WorkspaceLeaf,
	setIcon,
} from 'obsidian';
import {
	COMPLETED_TITLE_CLASS,
	SECONDARY_SORT_RULES,
	VIEW_TYPE_TODO_FILE_TREE,
	getAutoRevealActionLabel,
	getCollapseAllActionLabel,
	getExpandAllActionLabel,
	getNewFolderActionLabel,
	getNewNoteActionLabel,
	getSecondarySortLabel,
	getSortActionLabel,
	getTodoNoteTreeTitleLabel,
} from '../constants';
import { setNoteCompleted } from '../completion/frontmatter';
import { isDeletingNote, trashNote } from '../trash/delete-note';
import { addCompletedNoteDeleteButton } from './completed-note-delete-button';
import { buildVaultTodoTree } from '../tree/vault-tree';
import type { SecondarySortRule, TreeFolderNode, TreeNode, TreeNoteNode } from '../types';
import type TodoNotePlugin from '../main';
import { nextUntitledFolderPath, nextUntitledRootFolderName } from './create-untitled-folder';
import { createNoteInFolder } from './create-note';
import { NoteNameModal } from './note-name-modal';
import { executeCreateCommand } from './external-create-command';
import { addFolderCreateButton } from './folder-create-button';
import { showsCheckbox } from '../settings';
import { pluginT } from '../i18n';
import { showFolderContextMenu } from './folder-context-menu';
import { showNoteContextMenu } from './note-context-menu';

const DEBOUNCE_MS = 200;
/** Skip full remount for our own frontmatter writes (metadataCache 'changed'). */
const SELF_WRITE_SUPPRESS_MS = 400;

export class TodoFileTreeView extends ItemView {
	private swipes = new SwipeRows();
	private undoEl?: HTMLElement;
	private undoTimer?: number;
	private stopUndoPosition?: () => void;
	private titleRequest?: AbortController;
	private readonly plugin: TodoNotePlugin;
	private expanded = new Set<string>(['/']);
	private refreshTimer: number | null = null;
	private treeRootEl!: HTMLElement;
	/** Paths whose completion we just wrote; avoid full-tree remount churn. */
	private selfWritePaths = new Set<string>();
	/** Local optimistic completion state until metadata cache catches up. */
	private completionOverrides = new Map<string, boolean>();
	private listenersRegistered = false;
	private autoRevealBtnEl: HTMLElement | null = null;
	private collapseBtnEl: HTMLElement | null = null;
	/** Stock-parity header (`.nav-header` on `containerEl`). */
	private navHeaderEl: HTMLElement | null = null;
	/** Stock-parity tree scroll host (`.nav-files-container` on `containerEl`). */
	private navFilesContainerEl: HTMLElement | null = null;
	/** Last built tree root (for expand/collapse-all folder enumeration). */
	private lastRoot: TreeFolderNode | null = null;
	/** Workspace active file path (drives note row `is-active`). */
	private activeFilePath: string | null = null;
	/** Selected folder path (highlight + rename target). */
	private selectedFolderPath: string | null = null;
	/** After create: start inline rename for this folder path on next render. */
	private pendingRenamePath: string | null = null;
	/** Skip vault create/rename remounts that would abort inline rename. */
	private suppressTreeRefreshPaths = new Set<string>();
	private creatingNote = false;
	private renameSession: { path: string; originalName: string } | null = null;

	constructor(leaf: WorkspaceLeaf, plugin: TodoNotePlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return VIEW_TYPE_TODO_FILE_TREE;
	}

	getDisplayText(): string {
		return getTodoNoteTreeTitleLabel();
	}

	getIcon(): string {
		return 'list-todo';
	}

	async onOpen(): Promise<void> {
		// Stock File explorer DOM: containerEl > .nav-header + .nav-files-container
		this.renderToolbar();
		this.contentEl.empty();

		this.navFilesContainerEl?.remove();
		this.navFilesContainerEl = this.containerEl.createDiv({
			cls: 'nav-files-container todo-note-tree',
		});
		this.treeRootEl = this.navFilesContainerEl;
		this.registerDomEvent(this.treeRootEl.ownerDocument, 'pointerdown', event => this.swipes.close(event.target), true);
		this.registerDomEvent(this.treeRootEl, 'scroll', () => this.swipes.close());

		this.setActiveFilePath(this.app.workspace.getActiveFile());
		this.renderTree();
		if (!this.listenersRegistered) {
			this.registerVaultListeners();
			this.listenersRegistered = true;
		}
		if (this.plugin.settings.autoReveal) {
			this.revealActiveFile();
		}
	}

	async onClose(): Promise<void> {
		this.titleRequest?.abort();
		this.swipes.close();
		this.clearUndo();
		if (this.refreshTimer !== null) {
			window.clearTimeout(this.refreshTimer);
			this.refreshTimer = null;
		}
		this.navHeaderEl?.remove();
		this.navHeaderEl = null;
		this.navFilesContainerEl?.remove();
		this.navFilesContainerEl = null;
		this.selfWritePaths.clear();
		this.completionOverrides.clear();
		this.autoRevealBtnEl = null;
		this.collapseBtnEl = null;
		this.lastRoot = null;
		this.activeFilePath = null;
		this.selectedFolderPath = null;
		this.pendingRenamePath = null;
		this.suppressTreeRefreshPaths.clear();
		this.renameSession = null;
	}

	/**
	 * Match stock File explorer: `.nav-header` prepended on `containerEl`
	 * (not inside `.view-content`), so core + style plugins style it the same.
	 */
	private renderToolbar(): void {
		this.navHeaderEl?.remove();
		const toolbar = this.containerEl.createDiv({
			cls: 'nav-header',
			prepend: true,
		});
		this.navHeaderEl = toolbar;
		const navButtons = toolbar.createDiv({ cls: 'nav-buttons-container' });

		const newNoteBtn = this.createNavButton(
			navButtons,
			'lucide-edit',
			getNewNoteActionLabel(),
		);
		newNoteBtn.addEventListener('click', (evt: MouseEvent) => {
			evt.preventDefault();
			void this.createNewNote();
		});

		const newFolderBtn = this.createNavButton(
			navButtons,
			'lucide-folder-plus',
			getNewFolderActionLabel(),
		);
		newFolderBtn.addEventListener('click', (evt: MouseEvent) => {
			evt.preventDefault();
			void this.createNewFolder();
		});

		const sortBtn = this.createNavButton(
			navButtons,
			'lucide-sort-asc',
			getSortActionLabel(),
		);
		sortBtn.addEventListener('click', (evt: MouseEvent) => {
			evt.preventDefault();
			this.showSortMenu(evt, sortBtn);
		});

		this.autoRevealBtnEl = this.createNavButton(
			navButtons,
			'lucide-gallery-vertical',
			getAutoRevealActionLabel(),
		);
		this.syncAutoRevealButton();
		this.autoRevealBtnEl.addEventListener('click', (evt: MouseEvent) => {
			evt.preventDefault();
			void this.toggleAutoReveal();
		});

		this.collapseBtnEl = this.createNavButton(
			navButtons,
			'lucide-chevrons-up-down',
			getExpandAllActionLabel(),
		);
		this.collapseBtnEl.addEventListener('click', (evt: MouseEvent) => {
			evt.preventDefault();
			this.toggleCollapseAll();
		});
	}

	private createNavButton(
		parent: HTMLElement,
		icon: string,
		label: string,
	): HTMLElement {
		const btn = parent.createDiv({
			cls: 'clickable-icon nav-action-button',
			attr: {
				'aria-label': label,
				'data-tooltip-position': 'bottom',
			},
		});
		setIcon(btn, icon);
		return btn;
	}

	/** Settings refresh does not interrupt an active inline rename. */
	refreshSettings(): void {
		this.syncAutoRevealButton();
		if (this.treeRootEl && !this.renameSession) this.renderTree();
	}

	private async createNewNote(): Promise<void> {
		const selected = this.selectedFolderPath
			? this.app.vault.getAbstractFileByPath(this.selectedFolderPath) : null;
		const active = this.app.workspace.getActiveFile();
		const parent = selected instanceof TFolder ? selected
			: this.app.fileManager.getNewFileParent(active?.path ?? '');
		await this.createNewNoteInFolder(parent.path === BIN ? this.app.vault.getRoot() : parent);
	}

	private async createNewFolder(): Promise<void> {
		const name = nextUntitledRootFolderName(this.app);
		await this.createFolderAtPath(name);
	}

	/** All new-note entry points share the selected title-entry policy. */
	private async createNewNoteInFolder(parent: TFolder): Promise<void> {
		if (this.creatingNote) return;
		if (this.plugin.settings.newNoteMode === 'prompt') {
			new NoteNameModal(this.app, (name) => this.createAndOpenNote(parent, name)).open();
			return;
		}
		try {
			if (this.plugin.settings.newNoteMode === 'command') {
				const id = this.plugin.settings.folderCommands[parent.path] ?? '';
				if (!executeCreateCommand(this.app, id)) {
					new Notice(pluginT('Configure an available Create Note in Folder command for this folder in Todo Note settings.', '请在 Todo Note 设置中为此文件夹配置可用的 Create Note in Folder 命令。'));
				}
				return;
			}
			await this.createAndOpenNote(parent);
		} catch (error) {
			new Notice(pluginT('Could not create or open note: ', '无法创建或打开笔记：') + String(error));
		}
	}

	private async createAndOpenNote(parent: TFolder, name?: string): Promise<void> {
		if (this.creatingNote) return;
		this.creatingNote = true;
		this.clearScheduledRefresh();
		const request = new AbortController();
		this.titleRequest = request;
		try {
			const { file, titleFocused } = await createNoteInFolder(this.app, parent, name, request.signal);
			if (request.signal.aborted || titleFocused === undefined) return;
			this.activeFilePath = file.path;
			if (name === undefined && !titleFocused) {
				new Notice(pluginT('Note created. Tap its title to rename, or use “Enter title before creating” in Todo Note settings.', '笔记已创建。请点按标题重命名，或在 Todo Note 设置中改用“先输入标题再创建”。'));
			}
		} finally {
			this.titleRequest = undefined;
			this.creatingNote = false;
			this.clearScheduledRefresh();
			// Preserve folder expansion state, including when + is tapped.
			if (this.treeRootEl?.isConnected) this.renderTree();
		}
	}

	/** Create untitled folder under a specific parent (context menu). */
	private async createNewFolderInParent(parent: TFolder): Promise<void> {
		const path = nextUntitledFolderPath(parent);
		await this.createFolderAtPath(path, parent);
	}

	private async createFolderAtPath(path: string, parent?: TFolder): Promise<void> {
		// Suppress BEFORE create — vault 'create' fires during createFolder and
		// would otherwise schedule a remount that aborts inline rename.
		this.suppressTreeRefreshPaths.add(path);
		this.clearScheduledRefresh();
		try {
			const folder = await this.app.vault.createFolder(path);
			this.suppressTreeRefreshPaths.add(folder.path);
			if (parent) {
				const parentKey = parent.path === '' ? '/' : parent.path;
				this.expanded.add(parentKey);
			}
			this.expanded.add('/');
			this.selectedFolderPath = folder.path;
			this.pendingRenamePath = folder.path;
			this.renderTree();
			window.setTimeout(() => {
				this.suppressTreeRefreshPaths.delete(path);
				this.suppressTreeRefreshPaths.delete(folder.path);
			}, SELF_WRITE_SUPPRESS_MS);
		} catch (err) {
			this.suppressTreeRefreshPaths.delete(path);
			const message = err instanceof Error ? err.message : String(err);
			new Notice(`Could not create folder: ${message}`);
			console.error('todo-note: createFolder failed', err);
		}
	}

	private requestFolderRename(folder: TFolder): void {
		if (!folder.path) {
			return;
		}
		if (this.renameSession) {
			return;
		}
		const parent = folder.parent;
		if (parent) {
			const parentKey = parent.path === '' ? '/' : parent.path;
			this.expanded.add(parentKey);
		}
		this.expanded.add('/');
		this.selectedFolderPath = folder.path;
		this.pendingRenamePath = folder.path;
		this.renderTree();
	}

	private requestNoteRename(file: TFile): void {
		if (this.renameSession) {
			return;
		}
		const parent = file.parent;
		if (parent) {
			const parentKey = parent.path === '' ? '/' : parent.path;
			this.expanded.add(parentKey);
		}
		this.expanded.add('/');
		this.selectedFolderPath = null;
		this.activeFilePath = file.path;
		this.pendingRenamePath = file.path;
		this.renderTree();
	}

	private async toggleAutoReveal(): Promise<void> {
		const next = !this.plugin.settings.autoReveal;
		this.plugin.settings.autoReveal = next;
		await this.plugin.saveSettings();
		this.syncAutoRevealButton();
		if (next) {
			this.revealActiveFile();
		}
	}

	private syncAutoRevealButton(): void {
		const btn = this.autoRevealBtnEl;
		if (!btn) {
			return;
		}
		btn.setAttribute('aria-label', getAutoRevealActionLabel());
		btn.toggleClass('is-active', this.plugin.settings.autoReveal);
	}

	private toggleCollapseAll(): void {
		const root = this.lastRoot ?? this.buildCurrentTree();
		const folderKeys = collectFolderKeys(root);
		const anyCollapsed = folderKeys.some((key) => !this.expanded.has(key));

		if (anyCollapsed) {
			for (const key of folderKeys) {
				this.expanded.add(key);
			}
		} else {
			this.expanded.clear();
			this.expanded.add('/');
		}
		this.renderTree();
	}

	private syncCollapseButton(): void {
		const btn = this.collapseBtnEl;
		if (!btn || !this.lastRoot) {
			return;
		}
		const folderKeys = collectFolderKeys(this.lastRoot);
		const anyCollapsed = folderKeys.some((key) => !this.expanded.has(key));
		if (anyCollapsed) {
			setIcon(btn, 'lucide-chevrons-up-down');
			btn.setAttribute('aria-label', getExpandAllActionLabel());
		} else {
			setIcon(btn, 'lucide-chevrons-down-up');
			btn.setAttribute('aria-label', getCollapseAllActionLabel());
		}
	}

	private setActiveFilePath(file: TFile | null): void {
		if (file && file.extension === 'md') {
			this.activeFilePath = file.path;
		} else {
			this.activeFilePath = null;
		}
	}

	/** Toggle `is-active` on note rows without a full remount. */
	private syncActiveHighlight(): void {
		if (!this.treeRootEl) {
			return;
		}
		const active = this.activeFilePath;
		this.treeRootEl.querySelectorAll('.tree-item.nav-file').forEach((el) => {
			const selfEl = el.querySelector(':scope > .tree-item-self');
			if (!selfEl?.instanceOf(HTMLElement)) {
				return;
			}
			const path = el.getAttribute('data-path');
			selfEl.toggleClass('is-active', path !== null && path === active);
		});
	}

	private toggleFolderExpanded(pathKey: string): void {
		if (this.expanded.has(pathKey)) {
			this.expanded.delete(pathKey);
		} else {
			this.expanded.add(pathKey);
		}
		this.renderTree();
	}

	private async openNote(file: TFile): Promise<void> {
		const leaf = this.app.workspace.getLeaf(false);
		await leaf.openFile(file);
	}

	private revealActiveFile(): void {
		const file = this.app.workspace.getActiveFile();
		if (!file || file.extension !== 'md') {
			return;
		}
		this.revealFile(file);
	}

	private expandAncestorsForPath(filePath: string): void {
		this.expanded.add('/');
		const parts = filePath.split('/');
		if (parts.length <= 1) {
			return;
		}
		let prefix = '';
		for (let i = 0; i < parts.length - 1; i++) {
			const segment = parts[i];
			if (!segment) {
				continue;
			}
			prefix = prefix ? `${prefix}/${segment}` : segment;
			this.expanded.add(prefix);
		}
	}

	private revealFile(file: TFile): void {
		this.expandAncestorsForPath(file.path);
		this.renderTree();
		window.requestAnimationFrame(() => {
			const row = this.treeRootEl.querySelector(
				`[data-path="${CSS.escape(file.path)}"]`,
			);
			if (row instanceof HTMLElement) {
				row.scrollIntoView({ block: 'nearest' });
			}
		});
	}

	private showSortMenu(evt: MouseEvent, anchorEl: HTMLElement): void {
		if (anchorEl.hasClass('has-active-menu')) {
			return;
		}
		// Same as stock File explorer / folder menus: native system menu on desktop.
		const menu = new Menu();
		menu.setUseNativeMenu(Platform.isDesktop);
		if (!Platform.isDesktop) {
			menu.setNoIcon();
		}
		const current = this.plugin.settings.secondarySort;

		for (const rule of SECONDARY_SORT_RULES) {
			menu.addItem((item) => {
				item
					.setTitle(getSecondarySortLabel(rule))
					.setChecked(rule === current)
					.onClick(() => {
						void this.applySortRule(rule);
					});
			});
		}

		menu.showAtMouseEvent(evt);
	}

	private async applySortRule(rule: SecondarySortRule): Promise<void> {
		if (this.plugin.settings.secondarySort === rule) {
			return;
		}
		this.plugin.settings.secondarySort = rule;
		await this.plugin.saveSettings();
		this.renderTree();
	}

	private registerVaultListeners(): void {
		const schedule = (): void => this.scheduleRefresh();

		this.app.workspace.onLayoutReady(() => {
			this.registerEvent(
				this.app.vault.on('create', (file: TAbstractFile) => {
					if (this.suppressTreeRefreshPaths.has(file.path)) {
						return;
					}
					schedule();
				}),
			);
		});
		this.registerEvent(this.app.vault.on('delete', schedule));
		this.registerEvent(
			this.app.vault.on('rename', (file: TAbstractFile, oldPath: string) => {
				if (this.suppressTreeRefreshPaths.has(file.path) || this.suppressTreeRefreshPaths.has(oldPath)) {
					return;
				}
				if (file instanceof TFolder || file instanceof TFile) {
					schedule();
				}
			}),
		);
		this.registerEvent(
			this.app.metadataCache.on('changed', (file: TFile) => {
				if (file.extension !== 'md') {
					return;
				}
				if (this.selfWritePaths.has(file.path)) {
					return;
				}
				schedule();
			}),
		);
		this.registerEvent(
			this.app.workspace.on('file-open', (file: TFile | null) => {
				this.setActiveFilePath(file);
				this.syncActiveHighlight();
				if (
					this.plugin.settings.autoReveal &&
					file &&
					!this.pendingRenamePath &&
					!this.creatingNote &&
					!this.renameSession
				) {
					this.revealFile(file);
				}
			}),
		);
	}

	private clearScheduledRefresh(): void {
		if (this.refreshTimer !== null) {
			window.clearTimeout(this.refreshTimer);
			this.refreshTimer = null;
		}
	}

	private scheduleRefresh(): void {
		// Remounting mid-rename detaches the input and exits rename mode.
		if (this.creatingNote || this.renameSession || this.pendingRenamePath) {
			return;
		}
		this.clearScheduledRefresh();
		this.refreshTimer = window.setTimeout(() => {
			this.refreshTimer = null;
			if (this.creatingNote || this.renameSession || this.pendingRenamePath) {
				return;
			}
			this.renderTree();
		}, DEBOUNCE_MS);
	}

	private buildCurrentTree(): TreeFolderNode {
		return buildVaultTodoTree(
			this.app,
			this.plugin.settings.secondarySort,
			this.completionOverrides,
		);
	}

	/** Rebuild tree while keeping scroll position. */
	private renderTree(): void {
		const scrollParent = this.treeRootEl;
		const scrollTop = scrollParent.scrollTop;

		const root = this.buildCurrentTree();
		this.lastRoot = root;
		this.swipes.close();
		this.treeRootEl.empty();

		if (root.children.length === 0) {
			this.treeRootEl.createDiv({
				cls: 'todo-note-tree-empty',
				text: 'No notes yet',
			});
		}

		this.renderChildren(this.treeRootEl, root.children);
		if (this.plugin.settings.showTrash) {
			const button = this.treeRootEl.createEl('button', { cls: 'todo-trash-entry clickable-icon' });
			setIcon(button.createSpan(), 'trash-2');
			const suffix = this.plugin.settings.showCount ? ' (' + this.plugin.trash.count() + ')' : '';
			button.createSpan({ text: pluginT('Trash', '回收站') + suffix });
			button.onclick = () => new TrashModal(this.app, this.plugin.trash).open();
		}
		scrollParent.scrollTop = scrollTop;
		this.syncCollapseButton();
	}

	private renderChildren(parentEl: HTMLElement, nodes: TreeNode[]): void {
		for (const node of nodes) {
			if (node.kind === 'folder') {
				this.renderFolder(parentEl, node);
			} else {
				this.renderNote(parentEl, node);
			}
		}
	}

	private renderFolder(parentEl: HTMLElement, node: TreeFolderNode): void {
		const pathKey = node.path === '' ? '/' : node.path;
		const isExpanded = this.expanded.has(pathKey);
		const isRoot = pathKey === '/';

		// Stock File explorer: tree-item nav-folder (+ title / children classes).
		const itemEl = parentEl.createDiv({
			cls: 'tree-item nav-folder',
			attr: isRoot ? undefined : { 'data-path': node.path },
		});
		if (!isExpanded) {
			itemEl.addClass('is-collapsed');
		}

		const selfEl = itemEl.createDiv({
			cls: 'tree-item-self nav-folder-title is-clickable mod-collapsible',
		});
		if (!isRoot && this.selectedFolderPath === node.path) {
			selfEl.addClass('is-selected');
		}

		const collapseEl = selfEl.createDiv({
			cls: 'tree-item-icon collapse-icon',
		});
		if (!isExpanded) {
			collapseEl.addClass('is-collapsed');
		}
		setIcon(collapseEl, 'right-triangle');
		const toggle = (evt: Event): void => {
			evt.preventDefault();
			evt.stopPropagation();
			if (selfEl.hasClass('is-being-renamed')) {
				return;
			}
			if (!isRoot) {
				this.selectedFolderPath = node.path;
			}
			this.toggleFolderExpanded(pathKey);
		};
		collapseEl.addEventListener('click', toggle);
		selfEl.addEventListener('click', toggle);

		selfEl.addEventListener('contextmenu', (evt: MouseEvent) => {
			evt.preventDefault();
			evt.stopPropagation();
			if (selfEl.hasClass('is-being-renamed') || this.renameSession) {
				return;
			}
			if (!isRoot) {
				this.selectedFolderPath = node.path;
				selfEl.addClass('is-selected');
				this.treeRootEl
					.querySelectorAll(
						'.tree-item.nav-folder > .tree-item-self.nav-folder-title.is-selected',
					)
					.forEach((el) => {
						if (el !== selfEl && el.instanceOf(HTMLElement)) {
							el.removeClass('is-selected');
						}
					});
			} else {
				this.selectedFolderPath = null;
			}
			showFolderContextMenu(this.app, node.folder, evt, {
				onNewNote: (folder) => this.createNewNoteInFolder(folder),
				onNewFolder: (folder) => this.createNewFolderInParent(folder),
				onRename: (folder) => this.requestFolderRename(folder),
			}, this.leaf);
		});

		const displayName = node.name === '/' ? this.app.vault.getName() : node.name;
		const innerEl = selfEl.createDiv({
			cls: 'tree-item-inner nav-folder-title-content',
			text: displayName,
		});

		addFolderCreateButton(selfEl, node.path, this.plugin.settings, () => {
			void this.createNewNoteInFolder(node.folder);
		});

		if (isExpanded) {
			const childWrap = itemEl.createDiv({
				cls: 'tree-item-children nav-folder-children',
			});
			this.renderChildren(childWrap, node.children);
		}

		if (!isRoot && this.pendingRenamePath === node.path) {
			this.pendingRenamePath = null;
			window.requestAnimationFrame(() => {
				this.beginFolderRename(node.folder, selfEl, innerEl);
			});
		}
	}

	private beginFolderRename(
		folder: TFolder,
		selfEl: HTMLElement,
		innerEl: HTMLElement,
	): void {
		if (this.renameSession) {
			return;
		}
		this.clearScheduledRefresh();
		const originalName = folder.name;
		this.renameSession = { path: folder.path, originalName };
		this.selectedFolderPath = folder.path;
		selfEl.addClass('is-selected');
		selfEl.addClass('is-being-renamed');
		innerEl.setAttr('contenteditable', 'true');
		innerEl.spellcheck = false;
		innerEl.focus();
		selectElementContents(innerEl);
		selfEl.scrollIntoView({ block: 'nearest' });

		let finished = false;
		/** Ignore blur caused by focus races right after entering rename. */
		const blurArmedAt = Date.now() + 150;
		const finish = (commit: boolean): void => {
			if (finished || this.renameSession?.path !== folder.path) {
				return;
			}
			finished = true;
			this.renameSession = null;
			innerEl.removeAttribute('contenteditable');
			selfEl.removeClass('is-being-renamed');

			const nextName = (innerEl.textContent ?? '').trim();
			if (
				!commit ||
				!nextName ||
				nextName === originalName ||
				nextName.includes('/') ||
				nextName.includes('\\') ||
				nextName === '.' ||
				nextName === '..'
			) {
				innerEl.setText(originalName);
				return;
			}

			const parentPath = folder.parent?.path ?? '';
			const newPath = parentPath ? `${parentPath}/${nextName}` : nextName;
			this.suppressTreeRefreshPaths.add(folder.path);
			this.suppressTreeRefreshPaths.add(newPath);
			void (async () => {
				try {
					await this.app.vault.rename(folder, newPath);
					this.selectedFolderPath = newPath;
					this.renderTree();
				} catch (err) {
					innerEl.setText(originalName);
					const message = err instanceof Error ? err.message : String(err);
					new Notice(`Could not rename folder: ${message}`);
					console.error('todo-note: rename folder failed', err);
				} finally {
					window.setTimeout(() => {
						this.suppressTreeRefreshPaths.delete(folder.path);
						this.suppressTreeRefreshPaths.delete(newPath);
					}, SELF_WRITE_SUPPRESS_MS);
				}
			})();
		};

		innerEl.addEventListener('keydown', (evt) => {
			if (evt.key === 'Enter') {
				evt.preventDefault();
				evt.stopPropagation();
				finish(true);
			} else if (evt.key === 'Escape') {
				evt.preventDefault();
				evt.stopPropagation();
				finish(false);
			}
		});
		innerEl.addEventListener('click', (evt) => {
			evt.stopPropagation();
		});
		innerEl.addEventListener('blur', () => {
			if (Date.now() < blurArmedAt) {
				window.setTimeout(() => {
					if (!finished && this.renameSession?.path === folder.path) {
						innerEl.focus();
						selectElementContents(innerEl);
					}
				}, 0);
				return;
			}
			finish(true);
		});
	}

	private renderNote(parentEl: HTMLElement, node: TreeNoteNode): void {
		const inScope = showsCheckbox(node.path, this.plugin.settings.checkboxFolders);
		const completed = inScope && node.completed;
		// Stock File explorer: tree-item nav-file (+ title classes).
		const itemEl = parentEl.createDiv({
			cls: 'tree-item nav-file',
			attr: { 'data-path': node.path },
		});

		const selfEl = itemEl.createDiv({
			cls: 'tree-item-self nav-file-title tappable is-clickable',
		});
		if (this.activeFilePath === node.path) {
			selfEl.addClass('is-active');
		}

		const checkbox = selfEl.createEl('input', {
			cls: 'todo-note-tree-checkbox',
			type: 'checkbox',
			attr: { 'aria-label': `Mark ${node.name} complete` },
		});
		checkbox.checked = completed;
		checkbox.hidden = !inScope;
		checkbox.disabled = !inScope || isDeletingNote(this.app, node.file);

		const titleEl = selfEl.createDiv({
			cls: 'tree-item-inner nav-file-title-content',
			text: node.name,
		});
		if (completed) {
			titleEl.addClass(COMPLETED_TITLE_CLASS);
		}

		const deleteDisabled = this.selfWritePaths.has(node.path) || isDeletingNote(this.app, node.file);
		if (inScope) {
			addCompletedNoteDeleteButton(selfEl, node.name, completed, deleteDisabled, async () => {
				await this.deleteNote(node, selfEl, 'minus');
			});
		} else if (Platform.isMobile && this.plugin.settings.swipeEnabled && this.plugin.settings.recordDeletes) {
			this.swipes.bind(selfEl, titleEl, this.plugin.settings, () => void this.deleteNote(node, selfEl, 'swipe'));
		}

		checkbox.addEventListener('click', (evt) => {
			evt.stopPropagation();
		});
		checkbox.addEventListener('change', (evt) => {
			evt.stopPropagation();
			const next = checkbox.checked;
			void this.applyCompletion(node, titleEl, checkbox, next);
		});

		selfEl.addEventListener('click', (evt) => {
			evt.preventDefault();
			if (selfEl.hasClass('is-being-renamed')) {
				return;
			}
			void this.openNote(node.file);
		});

		selfEl.addEventListener('contextmenu', (evt: MouseEvent) => {
			evt.preventDefault();
			evt.stopPropagation();
			if (selfEl.hasClass('is-being-renamed') || this.renameSession) {
				return;
			}
			this.selectedFolderPath = null;
			this.activeFilePath = node.path;
			this.syncActiveHighlight();
			showNoteContextMenu(this.app, node.file, evt, {
				onRename: (file) => this.requestNoteRename(file),
				onDelete: () => void this.deleteNote(node, selfEl, 'menu'),
			}, this.leaf);
		});

		if (this.pendingRenamePath === node.path) {
			this.pendingRenamePath = null;
			window.requestAnimationFrame(() => {
				this.beginNoteRename(node.file, selfEl, titleEl);
			});
		}
	}

	private beginNoteRename(
		file: TFile,
		selfEl: HTMLElement,
		titleEl: HTMLElement,
	): void {
		if (this.renameSession) {
			return;
		}
		this.clearScheduledRefresh();
		const originalName = file.basename;
		this.renameSession = { path: file.path, originalName };
		selfEl.addClass('is-active');
		selfEl.addClass('is-being-renamed');
		titleEl.setAttr('contenteditable', 'true');
		titleEl.spellcheck = false;
		titleEl.focus();
		selectElementContents(titleEl);
		selfEl.scrollIntoView({ block: 'nearest' });

		let finished = false;
		const blurArmedAt = Date.now() + 150;
		const finish = (commit: boolean): void => {
			if (finished || this.renameSession?.path !== file.path) {
				return;
			}
			finished = true;
			this.renameSession = null;
			titleEl.removeAttribute('contenteditable');
			selfEl.removeClass('is-being-renamed');

			const nextName = (titleEl.textContent ?? '').trim();
			if (
				!commit ||
				!nextName ||
				nextName === originalName ||
				nextName.includes('/') ||
				nextName.includes('\\') ||
				nextName === '.' ||
				nextName === '..'
			) {
				titleEl.setText(originalName);
				return;
			}

			const parentPath = file.parent?.path ?? '';
			const newPath = parentPath
				? `${parentPath}/${nextName}.md`
				: `${nextName}.md`;
			this.suppressTreeRefreshPaths.add(file.path);
			this.suppressTreeRefreshPaths.add(newPath);
			void (async () => {
				try {
					await this.app.fileManager.renameFile(file, newPath);
					this.activeFilePath = newPath;
					this.renderTree();
				} catch (err) {
					titleEl.setText(originalName);
					const message = err instanceof Error ? err.message : String(err);
					new Notice(`Could not rename note: ${message}`);
					console.error('todo-note: rename note failed', err);
				} finally {
					window.setTimeout(() => {
						this.suppressTreeRefreshPaths.delete(file.path);
						this.suppressTreeRefreshPaths.delete(newPath);
					}, SELF_WRITE_SUPPRESS_MS);
				}
			})();
		};

		titleEl.addEventListener('keydown', (evt) => {
			if (evt.key === 'Enter') {
				evt.preventDefault();
				evt.stopPropagation();
				finish(true);
			} else if (evt.key === 'Escape') {
				evt.preventDefault();
				evt.stopPropagation();
				finish(false);
			}
		});
		titleEl.addEventListener('click', (evt) => {
			evt.stopPropagation();
		});
		titleEl.addEventListener('blur', () => {
			if (Date.now() < blurArmedAt) {
				window.setTimeout(() => {
					if (!finished && this.renameSession?.path === file.path) {
						titleEl.focus();
						selectElementContents(titleEl);
					}
				}, 0);
				return;
			}
			finish(true);
		});
	}

	private clearUndo(): void {
		this.stopUndoPosition?.();
		this.stopUndoPosition = undefined;
		if (this.undoTimer !== undefined) window.clearTimeout(this.undoTimer);
		this.undoEl?.remove();
		this.undoEl = undefined;
		this.undoTimer = undefined;
	}

	private offerUndo(name: string, entry: Entry): void {
		this.clearUndo();
		if (!this.plugin.settings.showUndo || !this.treeRootEl?.isConnected) return;
		const bar = this.containerEl.createDiv({ cls: 'todo-trash-undo', attr: { role: 'status' } });
		// Keep mobile sidebar bottom padding on the last child (the scrollable tree).
		this.treeRootEl.before(bar);
		this.undoEl = bar;
		bar.createSpan({ text: pluginT(`Deleted “${name}”`, `已删除「${name}」`) });
		bar.createEl('button', { text: pluginT('Undo', '撤销'), cls: 'mod-cta' }).onclick = () => {
			this.clearUndo();
			requestRestore(this.app, this.plugin.trash, [entry], () => this.scheduleRefresh());
		};
		if (Platform.isMobile && bar.ownerDocument?.defaultView) {
			bar.addClass('todo-undo-mobile');
			this.stopUndoPosition = trackUndoPosition(bar, this.treeRootEl, this.navHeaderEl);
		}
		this.undoTimer = window.setTimeout(() => this.clearUndo(), this.plugin.settings.undoSeconds * 1000);
	}

	private async deleteNote(node: TreeNoteNode, row: HTMLElement, method: Method): Promise<void> {
		if (!this.plugin.settings.recordDeletes) {
			new Notice(pluginT('Enable deletion history first.', '请先开启删除记录。'));
			return;
		}
		if (!row.isConnected) return;
		const checkbox = row.querySelector<HTMLInputElement>('.todo-note-tree-checkbox');
		if (checkbox) checkbox.disabled = true;
		try {
			const deleted = await trashNote(this.app, node.file, () => {
				const settings = this.plugin.settings;
				if (!settings.recordDeletes || this.renameSession || this.selfWritePaths.has(node.path) ||
					node.path !== node.file.path) return false;
				const inScope = showsCheckbox(node.path, settings.checkboxFolders);
				if (method === 'swipe') return !inScope && settings.swipeEnabled;
				return method === 'menu' || (inScope && (this.completionOverrides.get(node.path) ?? node.completed));
			}, this.plugin.trash, method);
			if (!deleted) return;
			this.offerUndo(node.name, deleted);
			this.completionOverrides.delete(node.path);
			if (this.activeFilePath === node.path) this.activeFilePath = null;
			this.clearScheduledRefresh();
			if (this.treeRootEl?.isConnected && !this.renameSession) this.renderTree();
		} catch (error) {
			new Notice(pluginT('Could not move note to trash: ', '无法将笔记移入回收站：') + String(error));
			console.error('todo-note: trash note failed', error);
		} finally {
			if (checkbox && row.isConnected) {
				checkbox.disabled = !showsCheckbox(node.file.path, this.plugin.settings.checkboxFolders);
			}
		}
	}

	private async applyCompletion(
		node: TreeNoteNode,
		titleEl: HTMLElement,
		checkbox: HTMLInputElement,
		next: boolean,
	): Promise<void> {
		this.selfWritePaths.add(node.path);
		this.completionOverrides.set(node.path, next);
		try {
			node.completed = next;
			titleEl.toggleClass(COMPLETED_TITLE_CLASS, next);
			this.renderTree();
			await setNoteCompleted(this.app, node.file, next);
		} catch (err) {
			this.completionOverrides.set(node.path, !next);
			node.completed = !next;
			checkbox.checked = !next;
			titleEl.toggleClass(COMPLETED_TITLE_CLASS, !next);
			this.renderTree();
			console.error('todo-note: failed to update completion', err);
		} finally {
			window.setTimeout(() => {
				this.completionOverrides.delete(node.path);
				this.selfWritePaths.delete(node.path);
				this.renderTree();
			}, SELF_WRITE_SUPPRESS_MS);
		}
	}
}

/** Collect folder path keys from a tree (includes vault root `/`). */
function collectFolderKeys(root: TreeFolderNode): string[] {
	const keys: string[] = ['/'];
	const walk = (nodes: TreeNode[]): void => {
		for (const node of nodes) {
			if (node.kind !== 'folder') {
				continue;
			}
			const key = node.path === '' ? '/' : node.path;
			if (key !== '/') {
				keys.push(key);
			}
			walk(node.children);
		}
	};
	walk(root.children);
	return keys;
}

function selectElementContents(el: HTMLElement): void {
	const selection = window.getSelection();
	if (!selection) {
		return;
	}
	const range = activeDocument.createRange();
	range.selectNodeContents(el);
	selection.removeAllRanges();
	selection.addRange(range);
}
