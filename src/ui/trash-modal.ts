import { type App, Modal, Notice } from 'obsidian';
import { pluginT as t } from '../i18n';
import { parentOf, type Entry, type TrashStore } from '../trash/store';

class MissingFolders extends Modal {
	constructor(app: App, private paths: string[], private resume: () => void) { super(app); }

	onOpen(): void {
		this.setTitle(t('Recreate missing folders?', '重新创建以下原文件夹？'));
		for (const path of this.paths) this.contentEl.createEl('p', { text: path });
		this.contentEl.createEl('button', { text: t('Cancel', '取消') }).onclick = () => this.close();
		this.contentEl.createEl('button', { text: t('Create and restore', '创建并恢复'), cls: 'mod-cta' }).onclick = () => {
			this.close();
			this.resume();
		};
	}
}

export function requestRestore(app: App, store: TrashStore, entries: Entry[], done: () => void): void {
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
	if (missing.length) new MissingFolders(app, missing, () => void run()).open();
	else void run();
}

export class TrashModal extends Modal {
	private generation = 0;
	private query = '';

	constructor(app: App, private readonly store: TrashStore) { super(app); }

	onOpen(): void {
		this.setTitle(t('Trash', '回收站'));
		void this.load();
	}

	onClose(): void {
		this.generation++;
		this.contentEl.empty();
	}

	private async load(): Promise<void> {
		const generation = ++this.generation;
		const root = this.contentEl;
		root.empty();
		root.createEl('button', { text: t('Refresh', '刷新') }).onclick = () => void this.load();
		try {
			const { entries, pending, damaged } = await this.store.list();
			if (generation !== this.generation) return;
			if (damaged) root.createEl('p', { text: t('Check trash records before deleting more notes.', '记录异常，请检查回收站索引。') });
			if (pending) root.createEl('p', { text: t(`${pending} incomplete records. Sync and refresh.`, `${pending} 条记录不完整，请同步后刷新。`) });
			const search = root.createEl('input', { type: 'search', placeholder: t('Search by name or folder', '搜索名称或文件夹') });
			search.value = this.query;
			const batch = root.createEl('button', { cls: 'mod-cta' });
			const list = root.createDiv();
			const selected = new Set<Entry>();
			const update = () => {
				batch.disabled = !selected.size;
				batch.textContent = t(`Restore selected (${selected.size})`, `恢复选中项（${selected.size}）`);
			};
			const restore = (items: Entry[]) => requestRestore(this.app, this.store, items, () => {
				if (generation === this.generation) void this.load();
			});
			batch.onclick = () => restore([...selected]);
			const draw = () => {
				selected.clear();
				update();
				list.empty();
				this.query = search.value;
				for (const entry of entries) {
					if (!entry.original.toLowerCase().includes(this.query.trim().toLowerCase())) continue;
					const row = list.createDiv({ cls: 'todo-trash-row' });
					const check = row.createEl('input', { type: 'checkbox', attr: { 'aria-label': entry.original } });
					check.onchange = () => {
						if (check.checked) selected.add(entry);
						else selected.delete(entry);
						update();
					};
					const info = row.createDiv();
					info.createDiv({ text: entry.original.split('/').pop()?.slice(0, -3) });
					info.createEl('small', { text: (parentOf(entry.original) || '/') + ' · ' + new Date(entry.time).toLocaleString() });
					row.createEl('button', { text: t('Restore', '恢复') }).onclick = () => restore([entry]);
				}
				if (!list.childElementCount) list.createEl('p', { text: t('No notes found', '暂无匹配的笔记') });
			};
			search.oninput = draw;
			draw();
		} catch (error) { new Notice(String(error)); }
	}
}
