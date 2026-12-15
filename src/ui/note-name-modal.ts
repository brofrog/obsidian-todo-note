import { App, Modal, Notice, Setting } from 'obsidian';
import { pluginT } from '../i18n';
import { getUntitledFileLabel } from '../constants';

/** Reject path traversal and names invalid on supported desktop platforms. */
export function validNoteName(value: string): boolean {
	return !!value && value !== '.' && value !== '..' && !/[\\/:*?"<>|]/.test(value) && ![...value].some((char) => char.charCodeAt(0) < 32)
		&& !/[. ]$/.test(value) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(value);
}

export class NoteNameModal extends Modal {
	private submitting = false;
	constructor(app: App, private readonly submitName: (name: string) => Promise<void>) {
		super(app);
	}

	onOpen(): void {
		this.setTitle(pluginT('New note', '新建笔记'));
		const form = this.contentEl.createEl('form');
		const input = form.createEl('input', {
			cls: 'todo-note-name-input', type: 'text',
			attr: { 'aria-label': pluginT('Note title', '笔记标题'), enterkeyhint: 'done' },
		});
		input.value = getUntitledFileLabel();
		const actions = new Setting(form);
		actions.addButton((button) => {
			button.buttonEl.type = 'button';
			button.setButtonText(pluginT('Cancel', '取消')).onClick(() => this.close());
		});
		actions.addButton((button) => {
			button.setButtonText(pluginT('Create', '创建')).setCta();
			button.buttonEl.type = 'submit';
		});
		input.addEventListener('keydown', (event) => {
			if (event.key === 'Enter' && event.isComposing) event.preventDefault();
		});
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			const name = input.value.trim().replace(/\.md$/i, '');
			if (!validNoteName(name)) {
				new Notice(pluginT('Enter a valid note title', '请输入有效的笔记标题'));
				return;
			}
			if (this.submitting) return;
			this.submitting = true;
			void this.submitName(name).then(() => this.close()).catch((error: unknown) => {
				this.submitting = false;
				new Notice(pluginT('Could not create note: ', '无法创建笔记：') + String(error));
			});
		});
		// Synchronous focus during open retains the originating touch activation.
		input.focus();
		input.select();
	}

	onClose(): void { this.contentEl.empty(); }
}
