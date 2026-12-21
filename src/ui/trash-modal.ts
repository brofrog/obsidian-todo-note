import { bindTrashSelection } from './trash-selection';
import { type App, Modal, Notice } from 'obsidian';
import { pluginT as t } from '../i18n';
import { parentOf, type Entry, type TrashStore } from '../trash/store';

// WebViews can suppress the next click after a fast drag. A stationary touch
// can trigger a toolbar action, but permanent deletion still needs a native
// confirmation click in a separate modal.
function bindAction(button: HTMLButtonElement, action: () => void): void {
	button.onclick = action;
	let tap: Touch | undefined;
	button.addEventListener('touchstart', event => {
		tap = event.touches.length === 1 ? event.touches[0] : undefined;
	});
	const clearTap = () => { tap = undefined; };
	button.addEventListener('touchcancel', clearTap);
	button.addEventListener('touchmove', clearTap);
	button.addEventListener('touchend', event => {
		const end = event.changedTouches[0];
		const start = tap;
		tap = undefined;
		if (!button.disabled && start && end && start.identifier === end.identifier && event.cancelable &&
			Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) < 8) {
			event.preventDefault();
			action();
		}
	}, { passive: false });
}

class MissingFolders extends Modal {
	constructor(app: App, private paths: string[], private resume: () => void, private cancel: () => void) { super(app); }
	private accepted = false;
	onClose(): void { if (!this.accepted) this.cancel(); }

	onOpen(): void {
		this.setTitle(t('Recreate missing folders?', '重新创建以下原文件夹？'));
		for (const path of this.paths) this.contentEl.createEl('p', { text: path });
		this.contentEl.createEl('button', { text: t('Cancel', '取消') }).onclick = () => this.close();
		this.contentEl.createEl('button', { text: t('Create and restore', '创建并恢复'), cls: 'mod-cta' }).onclick = () => {
			this.accepted = true;
			this.close();
			this.resume();
		};
	}
}

export function requestRestore(app: App, store: TrashStore, entries: Entry[], done: () => void, cancel = () => {}): void {
	const missing = [...new Set(entries.map(e => parentOf(e.original))
		.filter(path => path && !app.vault.getAbstractFileByPath(path)))];
	const run = async () => {
		let count = 0;
		const failures: string[] = [];
		for (const entry of entries) {
			try {
				if (!await store.restore(entry, missing.includes(parentOf(entry.original)))) {
					new Notice(t('Restored, but history needs checking.', '笔记已恢复，请检查删除记录。'));
				}
				count++;
			} catch (error) { failures.push(String(error)); }
		}
		new Notice([t(`Restored ${count} of ${entries.length}`, `已恢复 ${count}/${entries.length} 篇`), ...failures.slice(0, 3)].join('\n'));
		done();
	};
	if (missing.length) new MissingFolders(app, missing, () => void run(), cancel).open();
	else void run();
}

class ConfirmPurge extends Modal {
	private accepted = false;

	constructor(app: App, private entries: Entry[], private confirm: () => void, private cancel: () => void) {
		super(app);
	}

	onOpen(): void {
		const count = this.entries.length;
		this.setTitle(t(`Permanently delete (${count})?`, `永久删除 ${count} 篇笔记？`));
		this.contentEl.createEl('p', { text: t(
			'This cannot be undone. Deletions may sync to your other devices.',
			'删除后无法撤销或恢复，且可能同步至其他设备。') });
		const paths = this.contentEl.createEl('ul', { cls: 'todo-trash-paths' });
		for (const entry of this.entries) paths.createEl('li', {
			text: entry.original + ' · ' + new Date(entry.time).toLocaleString(),
		});
		const actions = this.contentEl.createDiv({ cls: 'todo-trash-actions' });
		const cancel = actions.createEl('button', { text: t('Cancel', '取消') });
		cancel.onclick = () => this.close();
		const confirm = actions.createEl('button', { cls: 'mod-warning', text: t('Delete forever', '永久删除') });
		confirm.onclick = () => {
			if (this.accepted) return;
			this.accepted = true;
			this.close();
			this.confirm();
		};
		cancel.focus();
	}

	onClose(): void {
		if (!this.accepted) this.cancel();
	}
}

export class TrashModal extends Modal {
	private generation = 0;
	private query = '';
	private stopSelection?: () => void;

	constructor(app: App, private readonly store: TrashStore) { super(app); }

	onOpen(): void {
		this.setTitle(t('Trash', '回收站'));
		this.contentEl.addClass('todo-trash-panel');
		void this.load();
	}

	onClose(): void {
		this.generation++;
		this.stopSelection?.();
		this.contentEl.empty();
	}

	private async purge(items: Entry[]): Promise<void> {
		let count = 0;
		const failures: string[] = [];
		for (const item of items) {
			try {
				if (!await this.store.purge(item)) {
					failures.push(t('Deleted, but check history: ', '已删除，请检查记录：') + item.original);
				}
				count++;
			} catch (error) { failures.push(item.original + ' · ' + String(error)); }
		}
		new Notice([t(`Deleted ${count} of ${items.length}`, `已永久删除 ${count}/${items.length} 篇`), ...failures.slice(0, 3)].join('\n'));
	}

	private async load(): Promise<void> {
		const generation = ++this.generation;
		this.stopSelection?.();
		const root = this.contentEl;
		root.empty();
		const actions = root.createDiv({ cls: 'todo-trash-actions' });
		const refresh = actions.createEl('button', { text: t('Refresh', '刷新') });
		bindAction(refresh, () => void this.load());
		const remove = actions.createEl('button', { cls: 'todo-trash-remove', text: t('Delete', '删除') });
		remove.disabled = true;
		try {
			const { entries, pending, damaged } = await this.store.list();
			if (generation !== this.generation) return;
			const search = root.createEl('input', { type: 'search', placeholder: t('Search by name or folder', '搜索名称或文件夹') });
			search.value = this.query;
			const list = root.createDiv({ cls: 'todo-trash-list' });
			const batch = root.createEl('button', { cls: 'mod-cta' });
			const selected = new Set<Entry>();
			let busy = false;
			const update = () => {
				batch.disabled = busy || !selected.size;
				remove.disabled = busy || !selected.size || damaged;
				remove.textContent = t(`Delete (${selected.size})`, `删除（${selected.size}）`);
				batch.textContent = t(`Restore selected (${selected.size})`, `恢复选中项（${selected.size}）`);
			};
			const setBusy = (value: boolean) => {
				busy = value;
				search.disabled = refresh.disabled = value;
				list.inert = value;
				update();
			};
			const done = () => { if (generation === this.generation) void this.load(); };
			const cancel = () => setBusy(false);
			bindAction(batch, () => {
				if (busy || !selected.size) return;
				setBusy(true);
				requestRestore(this.app, this.store, [...selected], done, cancel);
			});
			const askDelete = () => {
				if (busy || damaged || !selected.size) return;
				const items = [...selected];
				setBusy(true);
				new ConfirmPurge(this.app, items, () => {
					if (generation === this.generation) void this.purge(items).finally(done);
				}, cancel).open();
			};
			bindAction(remove, askDelete);
			const draw = () => {
				this.stopSelection?.();
				selected.clear();
				update();
				list.empty();
				list.scrollTop = 0;
				if (damaged) list.createEl('p', { text: t('Check trash records before deleting more notes.', '记录异常，请检查回收站索引。') });
				if (pending) list.createEl('p', { text: t(`${pending} incomplete records. Sync and refresh.`, `${pending} 条记录不完整，请同步后刷新。`) });
				this.query = search.value;
				const query = this.query.trim().toLowerCase();
				const visible = entries.filter(entry => entry.original.toLowerCase().includes(query));
				const checks = visible.map((entry, index) => {
					const row = list.createDiv({ cls: 'todo-trash-row', attr: { 'data-index': index } });
					const handle = row.createEl('label', { cls: 'todo-trash-check' });
					const check = handle.createEl('input', { type: 'checkbox', attr: { 'aria-label': entry.original } });
					check.onchange = () => {
						if (check.checked) selected.add(entry);
						else selected.delete(entry);
						update();
					};
					const info = row.createDiv();
					info.createDiv({ text: entry.original.split('/').pop()?.slice(0, -3) });
					info.createEl('small', { text: (parentOf(entry.original) || '/') + ' · ' + new Date(entry.time).toLocaleString() });
					return check;
				});
				if (!visible.length) list.createEl('p', { text: t('No notes found', '暂无匹配的笔记') });
				this.stopSelection = bindTrashSelection(list, visible, checks, selected, update);
			};
			search.oninput = draw;
			draw();
		} catch (error) { new Notice(String(error)); }
	}
}
