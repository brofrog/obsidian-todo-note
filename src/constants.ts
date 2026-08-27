import type { SecondarySortRule } from './types';
import { coreT, coreTKeys, pluginT } from './i18n';
import { Platform } from 'obsidian';

export const VIEW_TYPE_TODO_FILE_TREE = 'todo-note-file-tree';

/** Frontmatter key for note completion (stable after release). */
export const FRONTMATTER_COMPLETED_KEY = 'todo-note-completed';

/** Command id → becomes `todo-note:open-todo-file-tree` with plugin id. */
export const COMMAND_OPEN_TODO_FILE_TREE = 'open-todo-file-tree';

/** Ribbon / command palette: open the todo note tree (plugin i18n). */
export function getOpenTodoNoteTreeLabel(): string {
	return pluginT('Open todo note tree', '打开待办笔记树');
}

/** Left pane title (`getDisplayText`) for the todo note tree (plugin i18n). */
export function getTodoNoteTreeTitleLabel(): string {
	return pluginT('Todo note tree', '待办笔记树');
}

export const COMPLETED_TITLE_CLASS = 'todo-note-completed';

/**
 * Menu order matches stock File Explorer
 * (`plugins.file-explorer.label-sort-*` key order).
 */
export const SECONDARY_SORT_RULES: readonly SecondarySortRule[] = [
	'name-asc',
	'name-desc',
	'mtime-new',
	'mtime-old',
	'ctime-old',
	'ctime-new',
] as const;

/** Core i18n keys used by Obsidian's File Explorer sort menu. */
const SECONDARY_SORT_I18N_KEYS: Record<SecondarySortRule, string> = {
	'name-asc': 'plugins.file-explorer.label-sort-a-to-z',
	'name-desc': 'plugins.file-explorer.label-sort-z-to-a',
	'mtime-new': 'plugins.file-explorer.label-sort-new-to-old',
	'mtime-old': 'plugins.file-explorer.label-sort-old-to-new',
	'ctime-old': 'plugins.file-explorer.label-sort-created-old-to-new',
	'ctime-new': 'plugins.file-explorer.label-sort-created-new-to-old',
};

/** English fallbacks (same copy as Obsidian core defaults). */
const SECONDARY_SORT_FALLBACKS: Record<SecondarySortRule, string> = {
	'name-asc': 'File name (A to Z)',
	'name-desc': 'File name (Z to A)',
	'mtime-new': 'Modified time (new to old)',
	'mtime-old': 'Modified time (old to new)',
	'ctime-old': 'Created time (old to new)',
	'ctime-new': 'Created time (new to old)',
};

const SORT_ACTION_I18N_KEY = 'plugins.file-explorer.action-change-sort';
const SORT_ACTION_FALLBACK = 'Change sort order';

const NEW_FOLDER_I18N_KEY = 'plugins.file-explorer.action-new-folder';
const NEW_FOLDER_FALLBACK = 'New folder';

const NEW_NOTE_I18N_KEY = 'plugins.file-explorer.action-new-note';
const NEW_NOTE_FALLBACK = 'New note';

const AUTO_REVEAL_I18N_KEY = 'plugins.file-explorer.action-auto-reveal';
const AUTO_REVEAL_FALLBACK = 'Auto-reveal current file';

const EXPAND_ALL_I18N_KEY = 'plugins.file-explorer.action-expand-all';
const EXPAND_ALL_FALLBACK = 'Expand all';

const COLLAPSE_ALL_I18N_KEY = 'plugins.file-explorer.action-collapse-all';
const COLLAPSE_ALL_FALLBACK = 'Collapse all';

/** Localized sort menu label for a rule (follows Obsidian UI language). */
export function getSecondarySortLabel(rule: SecondarySortRule): string {
	return coreT(SECONDARY_SORT_I18N_KEYS[rule], SECONDARY_SORT_FALLBACKS[rule]);
}

/** Localized tooltip for the sort toolbar button. */
export function getSortActionLabel(): string {
	return coreT(SORT_ACTION_I18N_KEY, SORT_ACTION_FALLBACK);
}

/** Localized tooltip for New folder. */
export function getNewFolderActionLabel(): string {
	return coreT(NEW_FOLDER_I18N_KEY, NEW_FOLDER_FALLBACK);
}

/** Localized tooltip for New note. */
export function getNewNoteActionLabel(): string {
	return coreT(NEW_NOTE_I18N_KEY, NEW_NOTE_FALLBACK);
}

const UNTITLED_FOLDER_I18N_KEY = 'plugins.file-explorer.label-untitled-folder';
const UNTITLED_FOLDER_FALLBACK = 'Untitled';

/** Localized default name for a newly created folder (stock File explorer). */
export function getUntitledFolderLabel(): string {
	return coreT(UNTITLED_FOLDER_I18N_KEY, UNTITLED_FOLDER_FALLBACK);
}

const UNTITLED_FILE_I18N_KEY = 'plugins.file-explorer.label-untitled-file';
const UNTITLED_FILE_FALLBACK = 'Untitled';

/** Localized default basename for a newly created note (stock File explorer). */
export function getUntitledFileLabel(): string {
	return coreT(UNTITLED_FILE_I18N_KEY, UNTITLED_FILE_FALLBACK);
}

/** Localized tooltip for Auto-reveal current file. */
export function getAutoRevealActionLabel(): string {
	return coreT(AUTO_REVEAL_I18N_KEY, AUTO_REVEAL_FALLBACK);
}

/** Localized tooltip for Expand all. */
export function getExpandAllActionLabel(): string {
	return coreT(EXPAND_ALL_I18N_KEY, EXPAND_ALL_FALLBACK);
}

/** Localized tooltip for Collapse all. */
export function getCollapseAllActionLabel(): string {
	return coreT(COLLAPSE_ALL_I18N_KEY, COLLAPSE_ALL_FALLBACK);
}

/**
 * Context-menu labels — Obsidian core i18n keys (from app catalog).
 * File Explorer uses `menu-opt-*` / `action-*`, not `menu-option-*`.
 */
export function getMenuRenameLabel(): string {
	return coreTKeys(
		['plugins.file-explorer.menu-opt-rename'],
		'Rename...',
		'重命名',
	);
}

export function getMenuDeleteLabel(): string {
	return coreTKeys(
		['plugins.file-explorer.menu-opt-delete'],
		'Delete',
		'删除',
	);
}

export function getMenuMakeCopyLabel(): string {
	if (Platform.isMacOS) {
		return coreTKeys(
			['plugins.file-explorer.menu-opt-make-copy-mac'],
			'Duplicate',
			'创建副本',
		);
	}
	return coreTKeys(
		['plugins.file-explorer.menu-opt-make-copy'],
		'Make a copy',
		'创建副本',
	);
}

export function getMenuMoveFolderLabel(): string {
	return coreTKeys(
		['plugins.file-explorer.action-move-folder'],
		'Move folder to...',
		'将文件夹移动到…',
	);
}

export function getMenuSearchInFolderLabel(): string {
	return coreTKeys(
		['plugins.search.menu-opt-search-in-folder'],
		'Search in folder',
		'在文件夹中查找',
	);
}

export function getMenuBookmarkLabel(): string {
	return coreTKeys(
		[
			'plugins.bookmarks.action-bookmark',
			'plugins.bookmarks.label-bookmark',
		],
		'Bookmark...',
		'收藏',
	);
}

export function getMenuEditBookmarkLabel(): string {
	return coreTKeys(
		['plugins.bookmarks.action-edit-bookmark'],
		'Edit bookmark',
		'编辑书签',
	);
}

export function getMenuCopyPathLabel(): string {
	return coreTKeys(
		['interface.menu.copy-path'],
		'Copy path',
		'复制路径',
	);
}

export function getMenuCopyVaultPathLabel(): string {
	return coreTKeys(
		['interface.menu.copy-vault-path'],
		'from vault folder',
		'基于库的相对路径',
	);
}

export function getMenuCopyAbsolutePathLabel(): string {
	return coreTKeys(
		['interface.menu.copy-full-path'],
		'from system root',
		'绝对路径',
	);
}

/** OS-localized: “Reveal in Finder” / “Show in system explorer”. */
export function getMenuShowInSystemExplorerLabel(): string {
	if (Platform.isMacOS) {
		return coreTKeys(
			['plugins.open-with-default-app.action-show-in-folder-mac'],
			'Reveal in Finder',
			'在访达中显示',
		);
	}
	return coreTKeys(
		['plugins.open-with-default-app.action-show-in-folder'],
		'Show in system explorer',
		'在系统资源管理器中显示',
	);
}

export function getMenuMoveFileLabel(): string {
	return coreTKeys(
		['plugins.file-explorer.action-move-file'],
		'Move file to...',
		'将文件移动到…',
	);
}

export function getMenuOpenInNewTabLabel(): string {
	return coreTKeys(
		['interface.menu.open-in-new-tab'],
		'Open in new tab',
		'在新标签页中打开',
	);
}

/** Stock File Explorer uses `open-to-the-right` (zh: 在新标签组中打开). */
export function getMenuOpenInNewTabGroupLabel(): string {
	return coreTKeys(
		['interface.menu.open-to-the-right'],
		'Open to the right',
		'在新标签组中打开',
	);
}

export function getMenuOpenInNewWindowLabel(): string {
	return coreTKeys(
		['interface.menu.open-in-new-window'],
		'Open in new window',
		'在新窗口中打开',
	);
}

export function getMenuOpenWithDefaultAppLabel(): string {
	return coreTKeys(
		['plugins.open-with-default-app.action-open-file'],
		'Open in default app',
		'使用默认应用打开',
	);
}

export function getMenuCopyObsidianUrlLabel(): string {
	return coreTKeys(
		['interface.menu.copy-obsidian-url'],
		'as Obsidian URL',
		'Obsidian URL',
	);
}
