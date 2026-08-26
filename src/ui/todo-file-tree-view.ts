import {
	ItemView,
	TAbstractFile,
	TFile,
	TFolder,
	WorkspaceLeaf,
	setIcon,
} from 'obsidian';
import {
	COMPLETED_TITLE_CLASS,
	VIEW_TYPE_TODO_FILE_TREE,
} from '../constants';
import { setNoteCompleted } from '../completion/frontmatter';
import { buildVaultTodoTree } from '../tree/vault-tree';
import type { TreeFolderNode, TreeNode, TreeNoteNode } from '../types';

const DEBOUNCE_MS = 200;
/** Skip full remount for our own frontmatter writes (metadataCache 'changed'). */
const SELF_WRITE_SUPPRESS_MS = 400;

export class TodoFileTreeView extends ItemView {
	private expanded = new Set<string>(['/']);
	private refreshTimer: number | null = null;
	private treeRootEl!: HTMLElement;
	/** Paths whose completion we just wrote; avoid full-tree remount churn. */
	private selfWritePaths = new Set<string>();

	constructor(leaf: WorkspaceLeaf) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_TODO_FILE_TREE;
	}

	getDisplayText(): string {
		return 'Todo file tree';
	}

	getIcon(): string {
		return 'list-todo';
	}

	async onOpen(): Promise<void> {
		const container = this.contentEl;
		container.empty();
		container.addClass('todo-note-tree-view');

		this.treeRootEl = container.createDiv({ cls: 'todo-note-tree' });
		this.renderTree();
		this.registerVaultListeners();
	}

	async onClose(): Promise<void> {
		if (this.refreshTimer !== null) {
			window.clearTimeout(this.refreshTimer);
			this.refreshTimer = null;
		}
		this.selfWritePaths.clear();
	}

	private registerVaultListeners(): void {
		const schedule = (): void => this.scheduleRefresh();

		this.app.workspace.onLayoutReady(() => {
			this.registerEvent(this.app.vault.on('create', schedule));
		});
		this.registerEvent(this.app.vault.on('delete', schedule));
		this.registerEvent(
			this.app.vault.on('rename', (file: TAbstractFile, _oldPath: string) => {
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
				// Our checkbox write already updated the row; skip full remount.
				if (this.selfWritePaths.has(file.path)) {
					return;
				}
				schedule();
			}),
		);
	}

	private scheduleRefresh(): void {
		if (this.refreshTimer !== null) {
			window.clearTimeout(this.refreshTimer);
		}
		this.refreshTimer = window.setTimeout(() => {
			this.refreshTimer = null;
			this.renderTree();
		}, DEBOUNCE_MS);
	}

	/** Rebuild tree while keeping scroll position (HIGH fix from review). */
	private renderTree(): void {
		const scrollParent = this.contentEl;
		const scrollTop = scrollParent.scrollTop;

		const root = buildVaultTodoTree(this.app);
		this.treeRootEl.empty();

		if (root.children.length === 0) {
			this.treeRootEl.createDiv({
				cls: 'todo-note-tree-empty',
				text: 'No notes yet',
			});
			scrollParent.scrollTop = scrollTop;
			return;
		}

		this.renderChildren(this.treeRootEl, root.children, 0);
		scrollParent.scrollTop = scrollTop;
	}

	private renderChildren(
		parentEl: HTMLElement,
		nodes: TreeNode[],
		depth: number,
	): void {
		for (const node of nodes) {
			if (node.kind === 'folder') {
				this.renderFolder(parentEl, node, depth);
			} else {
				this.renderNote(parentEl, node, depth);
			}
		}
	}

	private renderFolder(
		parentEl: HTMLElement,
		node: TreeFolderNode,
		depth: number,
	): void {
		const pathKey = node.path === '' ? '/' : node.path;
		const isExpanded = this.expanded.has(pathKey);

		const row = parentEl.createDiv({ cls: 'todo-note-tree-row is-folder' });
		row.style.setProperty('--todo-note-depth', String(depth));

		const toggle = row.createSpan({ cls: 'todo-note-tree-gutter' });
		setIcon(toggle, isExpanded ? 'chevron-down' : 'chevron-right');
		toggle.addEventListener('click', (evt) => {
			evt.preventDefault();
			evt.stopPropagation();
			if (this.expanded.has(pathKey)) {
				this.expanded.delete(pathKey);
			} else {
				this.expanded.add(pathKey);
			}
			this.renderTree();
		});

		row.createSpan({
			cls: 'todo-note-tree-folder-name',
			text: node.name === '/' ? this.app.vault.getName() : node.name,
		});

		if (isExpanded) {
			const childWrap = parentEl.createDiv({ cls: 'todo-note-tree-children' });
			this.renderChildren(childWrap, node.children, depth + 1);
		}
	}

	private renderNote(
		parentEl: HTMLElement,
		node: TreeNoteNode,
		depth: number,
	): void {
		// Single source: completed from vault-tree build (not a second cache read).
		const completed = node.completed;
		const row = parentEl.createDiv({
			cls: 'todo-note-tree-row is-note',
			attr: { 'data-path': node.path },
		});
		row.style.setProperty('--todo-note-depth', String(depth));

		// Same width as folder chevron gutter so titles align.
		row.createSpan({ cls: 'todo-note-tree-gutter is-spacer' });

		const checkbox = row.createEl('input', {
			cls: 'todo-note-tree-checkbox',
			type: 'checkbox',
			attr: { 'aria-label': `Mark ${node.name} complete` },
		});
		checkbox.checked = completed;

		const titleEl = row.createSpan({
			cls: 'todo-note-tree-note-title',
			text: node.name,
		});
		if (completed) {
			titleEl.addClass(COMPLETED_TITLE_CLASS);
		}

		checkbox.addEventListener('click', (evt) => {
			evt.stopPropagation();
		});
		checkbox.addEventListener('change', (evt) => {
			evt.stopPropagation();
			const next = checkbox.checked;
			void this.applyCompletion(node, titleEl, checkbox, next);
		});

		titleEl.addEventListener('click', (evt) => {
			evt.preventDefault();
			evt.stopPropagation();
			void (async () => {
				const leaf = this.app.workspace.getLeaf(false);
				await leaf.openFile(node.file);
			})();
		});
	}

	private async applyCompletion(
		node: TreeNoteNode,
		titleEl: HTMLElement,
		checkbox: HTMLInputElement,
		next: boolean,
	): Promise<void> {
		this.selfWritePaths.add(node.path);
		try {
			await setNoteCompleted(this.app, node.file, next);
			node.completed = next;
			titleEl.toggleClass(COMPLETED_TITLE_CLASS, next);
		} catch (err) {
			checkbox.checked = !next;
			console.error('todo-note: failed to update completion', err);
		} finally {
			window.setTimeout(() => {
				this.selfWritePaths.delete(node.path);
			}, SELF_WRITE_SUPPRESS_MS);
		}
	}
}
