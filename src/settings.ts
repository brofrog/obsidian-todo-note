import type { SecondarySortRule } from './types';
import { SECONDARY_SORT_RULES } from './constants';

export interface TodoNoteSettings {
	secondarySort: SecondarySortRule;
	/** When true, reveal the active file in the Todo tree (default off). */
	autoReveal: boolean;
}

export const DEFAULT_SETTINGS: TodoNoteSettings = {
	secondarySort: 'name-asc',
	autoReveal: false,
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
