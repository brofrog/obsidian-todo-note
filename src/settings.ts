import type { SecondarySortRule } from './types';
import { SECONDARY_SORT_RULES } from './constants';

export interface TodoNoteSettings {
	secondarySort: SecondarySortRule;
	/** When true, reveal the active file in the Todo tree (default off). */
	autoReveal: boolean;
	quickCreateEnabled: boolean;
	quickCreateAllFolders: boolean;
	quickCreateFolders: string[];
	/** null means the whole vault; otherwise include descendants of these paths. */
	checkboxFolders: string[] | null;
	newNoteMode: 'inline-title' | 'prompt' | 'command';
	/** Exact folder path -> Create Note in Folder command ID. */
	folderCommands: Record<string, string>;
}

export const DEFAULT_SETTINGS: TodoNoteSettings = {
	secondarySort: 'name-asc',
	autoReveal: false,
	quickCreateEnabled: true,
	quickCreateAllFolders: false,
	quickCreateFolders: ['待办'],
	checkboxFolders: ['待办'],
	newNoteMode: 'inline-title',
	folderCommands: {},
};

const RULE_SET = new Set<string>(SECONDARY_SORT_RULES);

/** Coerce unknown persisted value to a valid SecondarySortRule. */
export function coerceSecondarySort(value: unknown): SecondarySortRule {
	if (typeof value === 'string' && RULE_SET.has(value)) {
		return value as SecondarySortRule;
	}
	return DEFAULT_SETTINGS.secondarySort;
}

/** Coerce unknown persisted value to boolean autoReveal (default false). */
export function coerceAutoReveal(value: unknown): boolean {
	return typeof value === 'boolean' ? value : DEFAULT_SETTINGS.autoReveal;
}

export function folderPaths(value: unknown, fallback: string[] = []): string[] {
	if (!Array.isArray(value)) return [...fallback];
	return [...new Set(value.filter((path): path is string => typeof path === 'string')
		.map((path) => path.trim().replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^\/|\/$/g, ''))
		.filter((path) => path && !path.split('/').some((part) => part === '.' || part === '..')))];
}

/** Preserve unknown keys so settings from other versions survive a save. */
export function normalizeSettings(value: unknown): TodoNoteSettings {
	const raw = value && typeof value === 'object' && !Array.isArray(value)
		? value as Record<string, unknown> : {};
	const commands: Record<string, string> = {};
	if (raw.folderCommands && typeof raw.folderCommands === 'object' && !Array.isArray(raw.folderCommands)) {
		for (const [path, id] of Object.entries(raw.folderCommands)) {
			if (typeof id === 'string' && id.startsWith('create-note-in-folder:')) commands[path] = id;
		}
	}
	return {
		...raw,
		secondarySort: coerceSecondarySort(raw.secondarySort),
		autoReveal: coerceAutoReveal(raw.autoReveal),
		quickCreateEnabled: typeof raw.quickCreateEnabled === 'boolean' ? raw.quickCreateEnabled : true,
		quickCreateAllFolders: typeof raw.quickCreateAllFolders === 'boolean' ? raw.quickCreateAllFolders : false,
		quickCreateFolders: folderPaths(raw.quickCreateFolders, DEFAULT_SETTINGS.quickCreateFolders),
		checkboxFolders: raw.checkboxFolders === null ? null : folderPaths(raw.checkboxFolders, ['待办']),
		newNoteMode: raw.newNoteMode === 'prompt' || raw.newNoteMode === 'command' ? raw.newNoteMode : 'inline-title',
		folderCommands: commands,
	};
}

export function showsCheckbox(filePath: string, folders: string[] | null): boolean {
	return folders === null || folders.some((folder) => filePath.startsWith(`${folder}/`));
}
