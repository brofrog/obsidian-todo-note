import { Notice, setIcon } from 'obsidian';
import { pluginT } from '../i18n';

/** Append the completed-note action after the title, without a left-hand slot. */
export function addCompletedNoteDeleteButton(
	row: HTMLElement, name: string, completed: boolean, disabled: boolean,
	remove: () => Promise<void>,
): HTMLButtonElement | null {
	if (!completed) return null;
	const button = row.createEl('button', {
		cls: 'todo-note-delete-completed clickable-icon',
		attr: {
			type: 'button',
			'aria-label': pluginT(`Move completed note ${name} to trash`, `将已完成笔记 ${name} 移入回收站`),
		},
	});
	setIcon(button, 'minus');
	button.disabled = disabled;
	let busy = false;
	for (const type of ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'keyup', 'contextmenu', 'dblclick']) {
		button.addEventListener(type, (event) => event.stopPropagation());
	}
	button.addEventListener('click', (event) => {
		event.preventDefault();
		event.stopPropagation();
		if (busy || button.disabled) return;
		busy = true;
		button.disabled = true;
		void (async () => {
			try { await remove(); }
			catch (error) {
				new Notice(pluginT('Could not move note to trash: ', '无法将笔记移入回收站：') + String(error));
				console.error('todo-note: delete button failed', error);
			} finally {
				busy = false;
				if (button.isConnected) button.disabled = disabled;
			}
		})();
	});
	return button;
}
