import { TFile, TFolder, type Vault } from 'obsidian';
import { pluginT as t } from '../i18n';

export const BIN = 'Todo Note Trash';
const INDEX = BIN + '/index.json';
const ID = /^[a-f0-9]{32}$/;
export type Method = 'minus' | 'swipe' | 'menu';
export interface Entry {
	id: string;
	original: string;
	path: string;
	time: number;
	method: Method;
	restored?: number;
	purged?: number;
}

function finished(entry?: Entry): boolean {
	return entry?.restored !== undefined || entry?.purged !== undefined;
}

function receipt(id: string): string { return BIN + '/' + id + '.json'; }
function payload(id: string): string { return BIN + '/' + id + '.md'; }

export function safeOriginal(path: string): boolean {
	return path.endsWith('.md') && !path.includes('\\') && !path.includes(':') &&
		path.split('/').every(part => part && !part.startsWith('.') && !part.includes('\0')) &&
		path.split('/')[0]?.toLowerCase() !== BIN.toLowerCase();
}

function valid(value: unknown): value is Entry {
	const e = value as Partial<Entry> | null;
	return !!e && typeof e.id === 'string' && ID.test(e.id) && e.path === payload(e.id)
		&& typeof e.original === 'string' && safeOriginal(e.original)
		&& typeof e.time === 'number' && Number.isSafeInteger(e.time)
		&& (e.restored === undefined || Number.isSafeInteger(e.restored))
		&& (e.purged === undefined || Number.isSafeInteger(e.purged))
		&& (e.method === 'minus' || e.method === 'menu' || e.method === 'swipe');
}

function parseIndex(raw: string): Entry[] {
	const data: unknown = JSON.parse(raw);
	if (!Array.isArray(data) || !data.every(valid)) {
		throw Error(t('Invalid trash index', '回收站索引异常'));
	}
	return data;
}

export function parentOf(path: string): string {
	return path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
}

export class TrashStore {
	private queue = Promise.resolve();
	private listed = new WeakMap<Entry, { file: TFile; mtime: number; size: number }>();
	constructor(private readonly vault: Vault) {}

	private serialize<T>(action: () => Promise<T>): Promise<T> {
		const result = this.queue.then(action);
		this.queue = result.then(() => undefined, () => undefined);
		return result;
	}

	private files(): TFile[] {
		const root = this.vault.getAbstractFileByPath(BIN);
		return root instanceof TFolder ? root.children.filter((file): file is TFile =>
			file instanceof TFile && ID.test(file.basename) && file.path === payload(file.basename)) : [];
	}

	count(): number { return this.files().length; }

	private async readReceipt(id: string): Promise<Entry | null> {
		const file = this.vault.getAbstractFileByPath(receipt(id));
		if (!(file instanceof TFile)) return null;
		const data: unknown = JSON.parse(await this.vault.read(file));
		if (!valid(data) || data.id !== id) throw Error(t('Invalid trash record', '删除记录异常'));
		return data;
	}

	// Each device may sync the same index last. Merge independent receipts back
	// into it, without discarding rows whose payload has not arrived yet.
	private async merge(entries: Entry[]): Promise<void> {
		const index = this.vault.getAbstractFileByPath(INDEX);
		if (!index) {
			await this.vault.create(INDEX, JSON.stringify(entries));
			return;
		}
		if (!(index instanceof TFile)) throw Error(INDEX);
		await this.vault.process(index, raw => {
			const rows = new Map(parseIndex(raw).map(row => [row.id, row]));
			for (const entry of entries) {
				// A late sync or repair must never reopen a finished record.
				if (!finished(rows.get(entry.id))) rows.set(entry.id, entry);
			}
			return JSON.stringify([...rows.values()]);
		});
	}

	async list(): Promise<{ entries: Entry[]; pending: number; damaged: boolean }> {
		const index = this.vault.getAbstractFileByPath(INDEX);
		let damaged = false;
		const rows = new Map<string, Entry>();
		if (index instanceof TFile) {
			try {
				for (const row of parseIndex(await this.vault.read(index))) rows.set(row.id, row);
			} catch { damaged = true; }
		}
		const entries: Entry[] = [];
		const repairs: Entry[] = [];
		const files = new Set(this.files().map(file => file.basename));
		const ids = new Set(files);
		const folder = this.vault.getAbstractFileByPath(BIN);
		if (folder instanceof TFolder) {
			for (const child of folder.children) {
				if (child instanceof TFile && ID.test(child.basename) && child.path === receipt(child.basename)
					&& !finished(rows.get(child.basename))) ids.add(child.basename);
			}
		}
		let pending = 0;
		for (const id of ids) {
			const row = rows.get(id);
			try {
				const record = await this.readReceipt(id);
				if (!record) { pending++; continue; }
				if (row && row.original !== record.original) { damaged = true; pending++; continue; }
				if (!row || (finished(record) && !finished(row))) repairs.push(record);
				if (finished(record) || finished(row)) {
					if (files.has(id)) pending++;
					continue;
				}
				const file = this.vault.getAbstractFileByPath(record.path);
				if (!(file instanceof TFile) || !files.has(id)) { pending++; continue; }
				this.listed.set(record, { file, mtime: file.stat.mtime, size: file.stat.size });
				entries.push(record);
			} catch { damaged = true; pending++; }
		}
		if (repairs.length && !damaged) {
			try { await this.serialize(() => this.merge(repairs)); }
			catch { damaged = true; }
		}
		return { entries: entries.sort((a, b) => b.time - a.time), pending, damaged };
	}

	archive(file: TFile, method: Method, allowed: () => boolean): Promise<Entry> {
		const original = file.path;
		return this.serialize(async () => {
			const verify = () => {
				if (!safeOriginal(original) || file.path !== original ||
					this.vault.getAbstractFileByPath(original) !== file || !allowed()) {
					throw Error(t('Note changed. Try again.', '笔记状态已变化，请重试。'));
				}
			};
			verify();
			const id = Array.from(crypto.getRandomValues(new Uint8Array(16)),
				n => n.toString(16).padStart(2, '0')).join('');
			const entry: Entry = { id, original, method, time: Date.now(), path: payload(id) };
			if (!this.vault.getAbstractFileByPath(BIN)) await this.vault.createFolder(BIN);
			// Write both records first. A failed move leaves no restorable payload.
			await this.merge([entry]);
			await this.vault.create(receipt(id), JSON.stringify(entry));
			if (await this.vault.adapter.exists(entry.path)) throw Error(entry.path);
			verify();
			// Avoid rewriting links in other notes to point into the bin.
			await this.vault.rename(file, entry.path);
			return entry;
		});
	}

	restore(entry: Entry, recreate = false): Promise<boolean> {
		return this.serialize(async () => {
			if (!valid(entry)) throw Error(t('Invalid path', '路径异常'));
			const record = await this.readReceipt(entry.id);
			const file = this.vault.getAbstractFileByPath(entry.path);
			if (!record || record.original !== entry.original || finished(record) || !(file instanceof TFile)) {
				throw Error(t('Already restored or still syncing', '已恢复或尚未同步完成'));
			}
			const index = this.vault.getAbstractFileByPath(INDEX);
			if (index instanceof TFile) {
				let rows: Entry[] = [];
				const raw = await this.vault.read(index);
				try { rows = parseIndex(raw); } catch { /* A valid receipt can recover a damaged index. */ }
				if (rows.some(row => row.id === entry.id && (finished(row) || row.original !== entry.original))) {
					throw Error(t('Conflicting record. Sync and refresh.', '记录有冲突，请同步后刷新。'));
				}
			}
			let parent = this.vault.getRoot();
			for (const part of entry.original.split('/').slice(0, -1)) {
				const path = parent.isRoot() ? part : parent.path + '/' + part;
				let next = this.vault.getAbstractFileByPath(path);
				if (!next && recreate) next = await this.vault.createFolder(path);
				if (!(next instanceof TFolder)) throw Error(t('Folder missing', '原文件夹不存在'));
				parent = next;
			}
			const target = entry.original.split('/').pop()?.normalize().toLowerCase();
			if (parent.children.some(child => child.name.normalize().toLowerCase() === target)) {
				throw Error(t('Conflict, no overwrite: ', '文件冲突，未覆盖：') + entry.original);
			}
			if (await this.vault.adapter.exists(entry.original) ||
				this.vault.getAbstractFileByPath(entry.original) ||
				this.vault.getAbstractFileByPath(entry.path) !== file) {
				throw Error(t('Conflict, no overwrite: ', '文件冲突，未覆盖：') + entry.original);
			}
			await this.vault.rename(file, entry.original);
			return this.finish({ ...record, restored: Date.now() });
		});
	}

	/** Only a confirmed, still-current archive payload may be permanently removed. */
	purge(entry: Entry): Promise<boolean> {
		return this.serialize(async () => {
			const snapshot = this.listed.get(entry);
			const changed = t('Trash changed. Refresh and select again.', '回收站已变化，请刷新后重新选择。');
			if (!snapshot || !valid(entry) || finished(entry)) throw Error(changed);
			const index = this.vault.getAbstractFileByPath(INDEX);
			if (!(index instanceof TFile)) throw Error(changed);
			const matches = parseIndex(await this.vault.read(index)).filter(row => row.id === entry.id);
			const record = await this.readReceipt(entry.id);
			const current = (row?: Entry | null) => row && !finished(row) && row.original === entry.original
				&& row.time === entry.time && row.method === entry.method && row.path === entry.path;
			const { file, mtime, size } = snapshot;
			if (matches.length !== 1 || !current(matches[0]) || !current(record)
				|| file.path !== payload(entry.id) || this.vault.getAbstractFileByPath(entry.path) !== file
				|| file.stat.mtime !== mtime || file.stat.size !== size) throw Error(changed);
			await this.vault.delete(file);
			this.listed.delete(entry);
			return this.finish({ ...entry, purged: Date.now() });
		});
	}

	private async finish(entry: Entry): Promise<boolean> {
		// The payload has already moved or been removed. Report metadata failures separately.
		try {
			const meta = this.vault.getAbstractFileByPath(receipt(entry.id));
			if (!(meta instanceof TFile)) return false;
			await this.vault.modify(meta, JSON.stringify(entry));
			await this.merge([entry]);
			return true;
		} catch {
			return false;
		}
	}
}
