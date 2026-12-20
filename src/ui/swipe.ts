import { pluginT as t } from '../i18n';
import type { TodoNoteSettings } from '../settings';

export function outcome(dx: number, width: number, settings: TodoNoteSettings) {
	if (width <= 0 || dx * 100 < width * settings.revealPercent) return 'cancel';
	return dx * 100 >= width * settings.deletePercent ? 'delete' : 'show';
}

// Build the decorative icon only on rows that actually receive a right swipe.
function createSwipeBin(row: HTMLElement): SVGSVGElement {
	const bin = row.createSvg('svg', {
		cls: 'todo-swipe-bin',
		attr: { viewBox: '-2 -5 28 29', 'aria-hidden': 'true', focusable: 'false', 'stroke-linecap': 'round' },
	});
	bin.createSvg('path', {
		attr: { d: 'M5 8h14l-1 11a2.4 2.4 0 0 1-2.4 2.2H8.4A2.4 2.4 0 0 1 6 19Z', fill: '#ff8997' },
	});
	bin.createSvg('path', {
		attr: { d: 'M10 11.5v6M14 11.5v6', stroke: '#802f41', 'stroke-width': 1.55 },
	});
	bin.createSvg('path', {
		cls: 'todo-swipe-lid',
		attr: {
			d: 'M3.5 6h17M9 6V4q0-1.4 1.5-1.4h3Q15 2.6 15 4v2',
			fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9,
		},
	});
	return bin;
}

export class SwipeRows {
	private active?: HTMLElement;
	private cancel?: () => void;

	close(outside?: EventTarget | null): void {
		if (outside && this.active?.contains(outside as Node)) return;
		this.cancel?.();
		this.cancel = undefined;
		this.active = undefined;
	}

	bind(row: HTMLElement, title: HTMLElement, settings: TodoNoteSettings, remove: () => void): void {
		row.addClass('todo-swipe');
		const button = row.createEl('button', { cls: 'todo-swipe-delete', text: t('Delete', '删除'), attr: { type: 'button' } });
		button.hidden = true;
		let start: { x: number; y: number; id: number; width: number } | null = null;
		let bin: SVGSVGElement | undefined;
		let dragging = false;
		let ready = false;
		let blockedUntil = 0;
		const reset = () => {
			start = null;
			dragging = ready = false;
			title.style.removeProperty('transform');
			row.removeClass('todo-swipe-dragging');
			row.removeClass('todo-swipe-ready');
			row.removeClass('todo-swipe-open');
			button.hidden = true;
		};
		button.addEventListener('click', event => {
			event.stopPropagation();
			event.preventDefault();
			if (button.hidden || this.active !== row) return;
			this.close();
			remove();
		});
		row.addEventListener('touchstart', event => {
			if (event.touches.length !== 1 || row.hasClass('is-being-renamed')) { this.close(); return; }
			if (event.target === button) return;
			if (!button.hidden) blockedUntil = Date.now() + 450;
			this.close();
			const point = event.touches[0]!;
			start = { x: point.clientX, y: point.clientY, id: point.identifier, width: row.getBoundingClientRect().width };
			this.active = row;
			this.cancel = reset;
		}, { passive: true });
		row.addEventListener('touchmove', event => {
			if (!start) return;
			const point = event.touches[0];
			if (!point || point.identifier !== start.id || event.touches.length !== 1) { this.close(); return; }
			const dx = point.clientX - start.x;
			const dy = Math.abs(point.clientY - start.y);
			if (!dragging && Math.max(Math.abs(dx), dy) < 10) return;
			if ((!dragging && dx < dy * 1.5) || dx < 0 || dy > 45 || !event.cancelable) { this.close(); return; }
			event.preventDefault();
			event.stopPropagation();
			dragging = true;
			blockedUntil = Date.now() + 450;
			title.style.transform = 'translateX(' + Math.min(start.width, dx) + 'px)';
			const next = outcome(dx, start.width, settings) === 'delete';
			bin ??= createSwipeBin(row);
			// Give the title room to clear the icon on very small movements.
			row.toggleClass('todo-swipe-dragging', dx >= 30 || next);
			if (next && !ready && settings.vibrate) {
				try { navigator.vibrate?.(15); } catch { /* Optional feedback only. */ }
			}
			ready = next;
			row.toggleClass('todo-swipe-ready', ready);
		}, { passive: false });
		row.addEventListener('touchend', event => {
			if (!start || !dragging) { start = null; return; }
			event.preventDefault();
			event.stopPropagation();
			blockedUntil = Date.now() + 450;
			const point = event.changedTouches[0];
			const result = point?.identifier === start.id && Math.abs(point.clientY - start.y) <= 45
				? outcome(point.clientX - start.x, start.width, settings) : 'cancel';
			const confirmed = ready && result === 'delete';
			reset();
			if (confirmed) { this.close(); remove(); }
			else if (result !== 'cancel') {
				row.addClass('todo-swipe-open');
				button.hidden = false;
			}
		});
		row.addEventListener('touchcancel', () => this.close());
		row.addEventListener('contextmenu', () => this.close());
		row.addEventListener('click', event => {
			if (event.target !== button && (Date.now() < blockedUntil || !button.hidden)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				this.close();
			}
		}, true);
	}
}
