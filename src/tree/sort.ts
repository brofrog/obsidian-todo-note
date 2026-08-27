import type { SecondarySortRule, TreeNode, TreeNoteNode } from '../types';

/**
 * Chinese-friendly compare that still keeps English/numeric names sensible.
 * Do not use `sensitivity: 'base'` here: on some ICU builds it can collapse
 * distinct CJK names to equality, making asc/desc appear unchanged.
 */
const nameCollator = new Intl.Collator(['zh-CN', 'zh', 'en'], {
	numeric: true,
	sensitivity: 'variant',
});

function compareNames(a: string, b: string): number {
	const primary = nameCollator.compare(a, b);
	if (primary !== 0) {
		return primary;
	}
	if (a !== b) {
		return a < b ? -1 : 1;
	}
	return 0;
}

function compareNotesSecondary(
	a: TreeNoteNode,
	b: TreeNoteNode,
	rule: SecondarySortRule,
): number {
	switch (rule) {
		case 'name-asc':
			return compareNames(a.name, b.name);
		case 'name-desc':
			return compareNames(b.name, a.name);
		case 'mtime-new':
			return b.file.stat.mtime - a.file.stat.mtime;
		case 'mtime-old':
			return a.file.stat.mtime - b.file.stat.mtime;
		case 'ctime-new':
			return b.file.stat.ctime - a.file.stat.ctime;
		case 'ctime-old':
			return a.file.stat.ctime - b.file.stat.ctime;
		default: {
			const _exhaustive: never = rule;
			return _exhaustive;
		}
	}
}

/**
 * Sibling order: folders (fixed name A–Z) → incomplete notes → completed notes;
 * the selected secondary rule only applies within each note group.
 */
export function compareSiblings(
	a: TreeNode,
	b: TreeNode,
	rule: SecondarySortRule,
): number {
	if (a.kind !== b.kind) {
		return a.kind === 'folder' ? -1 : 1;
	}

	if (a.kind === 'folder' && b.kind === 'folder') {
		return compareNames(a.name, b.name);
	}

	const noteA = a as TreeNoteNode;
	const noteB = b as TreeNoteNode;

	if (noteA.completed !== noteB.completed) {
		return noteA.completed ? 1 : -1;
	}

	const secondary = compareNotesSecondary(noteA, noteB, rule);
	if (secondary !== 0) {
		return secondary;
	}
	if (rule === 'name-desc') {
		return noteB.path.localeCompare(noteA.path);
	}
	return noteA.path.localeCompare(noteB.path);
}
