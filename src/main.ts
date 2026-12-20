import { TrashStore } from './trash/store';
import { TrashModal } from './ui/trash-modal';
import { pluginT } from './i18n';
import { Plugin } from 'obsidian';
import {
	COMMAND_OPEN_TODO_FILE_TREE,
	VIEW_TYPE_TODO_FILE_TREE,
	getOpenTodoNoteTreeLabel,
} from './constants';
import { openTodoFileTree } from './commands/open-todo-tree';
import { TodoFileTreeView } from './ui/todo-file-tree-view';
import {
	DEFAULT_SETTINGS,
	normalizeSettings,
	type TodoNoteSettings,
} from './settings';
import { TodoNoteSettingTab } from './ui/settings-tab';

export default class TodoNotePlugin extends Plugin {
	settings: TodoNoteSettings = { ...DEFAULT_SETTINGS };

	trash!: TrashStore;

	async onload() {
		this.trash = new TrashStore(this.app.vault);
		this.addCommand({
			id: 'open-trash',
			name: pluginT('Open trash', '打开回收站'),
			callback: () => new TrashModal(this.app, this.trash).open(),
		});
		await this.loadSettings();
		this.addSettingTab(new TodoNoteSettingTab(this.app, this));

		this.registerView(
			VIEW_TYPE_TODO_FILE_TREE,
			(leaf) => new TodoFileTreeView(leaf, this),
		);

		const openLabel = getOpenTodoNoteTreeLabel();
		this.addCommand({
			id: COMMAND_OPEN_TODO_FILE_TREE,
			name: openLabel,
			callback: () => {
				void openTodoFileTree(this.app.workspace);
			},
		});

		this.addRibbonIcon('list-todo', openLabel, () => {
			void openTodoFileTree(this.app.workspace);
		});

		// Do not force-open the tree on load (FR-016). Workspace layout
		// restores an existing leaf if the user left it open.
	}

	onunload() {}

	async loadSettings(): Promise<void> {
		this.settings = normalizeSettings(await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_TODO_FILE_TREE)) {
			if (leaf.view instanceof TodoFileTreeView) leaf.view.refreshSettings();
		}
	}
}
