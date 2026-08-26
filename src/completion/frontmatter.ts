import type { App, TFile } from 'obsidian';
import { FRONTMATTER_COMPLETED_KEY } from '../constants';

export function isNoteCompleted(app: App, file: TFile): boolean {
	const cache = app.metadataCache.getFileCache(file);
	const value: unknown = cache?.frontmatter?.[FRONTMATTER_COMPLETED_KEY];
	return value === true;
}

export async function setNoteCompleted(
	app: App,
	file: TFile,
	completed: boolean,
): Promise<void> {
	await app.fileManager.processFrontMatter(file, (frontmatter) => {
		const fm = frontmatter as Record<string, unknown>;
		if (completed) {
			fm[FRONTMATTER_COMPLETED_KEY] = true;
		} else {
			delete fm[FRONTMATTER_COMPLETED_KEY];
		}
	});
}
