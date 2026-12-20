import type { SecondarySortRule } from './types';
import { SECONDARY_SORT_RULES } from './constants';

export const SWIPE_GAP = 5;
export const MIN_DELETE_PERCENT = 25;

export const trashDefaults = {
	swipeThresholdVersion: 2,
	swipeEnabled: true, revealPercent: 15, deletePercent: 32.5, vibrate: true,
	showUndo: true, undoSeconds: 5, showTrash: true, showCount: true, recordDeletes: true,
};

function trashSettings(raw: Record<string, unknown>) {
	const settings = { ...trashDefaults };
	for (const key of ['swipeEnabled', 'vibrate', 'showUndo', 'showTrash', 'showCount', 'recordDeletes'] as const) {
		if (typeof raw[key] === 'boolean') settings[key] = raw[key];
	}
	for (const [key, min, max] of [['revealPercent', 10, 40], ['undoSeconds', 2, 30]] as const) {
		const value = raw[key];
		if (typeof value === 'number' && Number.isFinite(value)) settings[key] = Math.min(max, Math.max(min, Math.round(value)));
	}
	// 1.2.0 saved its 65% default even when only unrelated settings changed.
	// Keep explicit custom thresholds, including a later choice of 65%.
	const value = raw.deletePercent;
	const oldDefault = raw.swipeThresholdVersion === undefined && value === 65;
	if (!oldDefault && typeof value === 'number' && Number.isFinite(value)) {
		settings.deletePercent = Math.min(90, Math.max(MIN_DELETE_PERCENT, Math.round(value * 2) / 2));
	}
	settings.deletePercent = Math.max(settings.deletePercent, settings.revealPercent + SWIPE_GAP);
	return settings;
}

type TrashSettings = typeof trashDefaults;

export interface TodoNoteSettings extends TrashSettings {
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
	...trashDefaults,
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
		...trashSettings(raw),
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
