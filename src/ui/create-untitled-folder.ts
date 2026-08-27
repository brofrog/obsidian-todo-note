import type { App, TFolder } from 'obsidian';
import { getUntitledFolderLabel } from '../constants';

/**
 * Next free folder name under `parent`: `Base`, `Base 1`, `Base 2`, …
 * (stock File explorer spacing; case-insensitive collision).
 */
export function nextUntitledFolderName(parent: TFolder): string {
	const base = getUntitledFolderLabel();
	const taken = new Set(
		parent.children.map((child) => child.name.toLowerCase()),
	);

	if (!taken.has(base.toLowerCase())) {
		return base;
	}

	let n = 1;
	while (taken.has(`${base} ${n}`.toLowerCase())) {
		n += 1;
	}
	return `${base} ${n}`;
}

/** Vault-root convenience (toolbar New folder). */
export function nextUntitledRootFolderName(app: App): string {
	return nextUntitledFolderName(app.vault.getRoot());
}

/** Full path for a new untitled folder under `parent`. */
export function nextUntitledFolderPath(parent: TFolder): string {
	const name = nextUntitledFolderName(parent);
	return parent.path ? `${parent.path}/${name}` : name;
}

/** Create a uniquely named untitled folder at the vault root. */
export async function createUntitledRootFolder(app: App): Promise<TFolder> {
	const name = nextUntitledRootFolderName(app);
	return app.vault.createFolder(name);
}
