import type { Entry } from '../trash/store';

// Reversing direction restores the pre-drag state outside the current range.
export function selectRange(entries: Entry[], initial: Set<Entry>, start: number, end: number): Set<Entry> {
	const result = new Set(initial);
	const anchor = entries[start];
	if (!anchor) return result;
	const remove = initial.has(anchor);
	for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
		const entry = entries[i];
		if (!entry) continue;
		if (remove) result.delete(entry);
		else result.add(entry);
	}
	return result;
}

export function bindTrashSelection(
	list: HTMLElement, entries: Entry[], checks: HTMLInputElement[], selected: Set<Entry>, update: () => void,
): () => void {
	const win = list.ownerDocument.defaultView!;
	let drag: { id: number; start: number; last: number; y: number; initial: Set<Entry>; moved: boolean } | null = null;
	let frame = 0;
	let suppressClick = false;

	const apply = (value: Set<Entry>) => {
		selected.clear();
		for (const item of value) selected.add(item);
		checks.forEach((check, i) => { check.checked = selected.has(entries[i]!); });
		update();
	};
	const stop = (cancel: boolean) => {
		win.cancelAnimationFrame(frame);
		frame = 0;
		if (drag?.moved && cancel) apply(drag.initial);
		drag = null;
	};
	const track = (y: number) => {
		if (!drag || !list.isConnected) return;
		const bounds = list.getBoundingClientRect();
		const pos = Math.max(bounds.top + 1, Math.min(y, bounds.bottom - 1));
		const row = list.ownerDocument.elementFromPoint(bounds.left + bounds.width / 2, pos)
			?.closest<HTMLElement>('.todo-trash-row');
		if (row && list.contains(row)) {
			const end = Number(row.dataset.index);
			if (end !== drag.last) {
				drag.last = end;
				apply(selectRange(entries, drag.initial, drag.start, end));
			}
		}
		// Keep extending the selection while the finger rests at either edge.
		const speed = y < bounds.top + 24 ? -6 : y > bounds.bottom - 24 ? 6 : 0;
		const previous = list.scrollTop;
		if (speed) list.scrollTop += speed;
		if (list.scrollTop !== previous) frame = win.requestAnimationFrame(() => track(y));
	};
	list.onpointerdown = event => {
		if (!event.isPrimary) { stop(true); return; }
		suppressClick = false;
		const target = event.target as HTMLElement;
		const handle = target.closest<HTMLElement>('.todo-trash-check');
		if (!handle || event.button !== 0) return;
		const start = Number(handle.parentElement?.dataset.index);
		handle.setPointerCapture(event.pointerId);
		drag = { id: event.pointerId, start, last: -1, y: event.clientY, initial: new Set(selected), moved: false };
	};
	list.onpointermove = event => {
		if (!drag || drag.id !== event.pointerId) return;
		if (!drag.moved && Math.abs(event.clientY - drag.y) < 7) return;
		suppressClick = drag.moved = true;
		win.cancelAnimationFrame(frame);
		track(event.clientY);
	};
	list.onpointerup = event => {
		if (drag?.id !== event.pointerId) return;
		if (drag.moved) {
			win.cancelAnimationFrame(frame);
			track(event.clientY);
		}
		stop(false);
	};
	list.onpointercancel = list.onlostpointercapture = event => {
		if (drag?.id === event.pointerId) stop(true);
	};
	list.onclick = event => {
		if (suppressClick && event.detail > 0) {
			event.preventDefault();
			event.stopPropagation();
		}
	};
	return () => stop(false);
}
