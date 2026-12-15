import { setIcon } from 'obsidian';
import type { TodoNoteSettings } from '../settings';
import { pluginT } from '../i18n';

export function addFolderCreateButton(
	row: HTMLElement, path: string, settings: TodoNoteSettings, create: () => void,
): HTMLButtonElement | null {
	if (!settings.quickCreateEnabled || (!settings.quickCreateAllFolders && !settings.quickCreateFolders.includes(path))) return null;
	const button = row.createEl('button', {
		cls: 'todo-note-folder-create clickable-icon',
		attr: {
			type: 'button',
			'aria-label': pluginT(`New note in ${path}`, `在 ${path} 中新建笔记`),
		},
	});
	setIcon(button, 'plus');
	// Isolate touch, mouse and keyboard activation from the folder toggle.
	for (const event of ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'keyup', 'contextmenu']) {
		button.addEventListener(event, (evt) => evt.stopPropagation());
	}
	button.addEventListener('click', (evt) => {
		evt.preventDefault();
		evt.stopPropagation();
		create();
	});
	return button;
}
