import { Plugin } from 'obsidian';
import {
	COMMAND_OPEN_TODO_FILE_TREE,
	VIEW_TYPE_TODO_FILE_TREE,
} from './constants';
import { openTodoFileTree } from './commands/open-todo-tree';
import { TodoFileTreeView } from './ui/todo-file-tree-view';

export default class TodoNotePlugin extends Plugin {
	async onload() {
		this.registerView(
			VIEW_TYPE_TODO_FILE_TREE,
			(leaf) => new TodoFileTreeView(leaf),
		);

		this.addCommand({
			id: COMMAND_OPEN_TODO_FILE_TREE,
			name: 'Open todo file tree',
			callback: () => {
				void openTodoFileTree(this.app.workspace);
			},
		});

		this.addRibbonIcon('list-todo', 'Open todo file tree', () => {
			void openTodoFileTree(this.app.workspace);
		});

		// Do not force-open the tree on load (FR-016). Workspace layout
		// restores an existing leaf if the user left it open.
	}

	onunload() {}
}
