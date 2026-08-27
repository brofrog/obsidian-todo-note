import { Plugin } from 'obsidian';
import {
	COMMAND_OPEN_TODO_FILE_TREE,
	VIEW_TYPE_TODO_FILE_TREE,
	getOpenTodoNoteTreeLabel,
} from './constants';
import { openTodoFileTree } from './commands/open-todo-tree';
import { TodoFileTreeView } from './ui/todo-file-tree-view';
import {
	coerceAutoReveal,
	coerceSecondarySort,
	DEFAULT_SETTINGS,
	type TodoNoteSettings,
} from './settings';

export default class TodoNotePlugin extends Plugin {
	settings: TodoNoteSettings = { ...DEFAULT_SETTINGS };

	async onload() {
		await this.loadSettings();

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
		const raw = (await this.loadData()) as Partial<TodoNoteSettings> | null;
		this.settings = {
			...DEFAULT_SETTINGS,
			...raw,
			secondarySort: coerceSecondarySort(raw?.secondarySort),
			autoReveal: coerceAutoReveal(raw?.autoReveal),
		};
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
