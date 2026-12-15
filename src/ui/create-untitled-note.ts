import type { TFolder } from 'obsidian';
import { getUntitledFileLabel } from '../constants';

/**
 * Next free markdown path under `parent`: `Base.md`, `Base 1.md`, …
 * (stock File explorer spacing; case-insensitive collision on child names).
 */
export function nextUntitledNotePath(parent: TFolder): string {
	const base = getUntitledFileLabel();
	const taken = new Set(
		parent.children.map((child) => child.name.toLowerCase()),
	);
	const prefix = parent.isRoot() ? '' : `${parent.path}/`;

	const fileName0 = `${base}.md`;
	if (!taken.has(fileName0.toLowerCase())) {
		return `${prefix}${fileName0}`;
	}

	let n = 1;
	while (taken.has(`${base} ${n}.md`.toLowerCase())) {
		n += 1;
	}
	return `${prefix}${base} ${n}.md`;
}
