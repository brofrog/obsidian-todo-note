/** Distances from the bottom of the absolute positioning block, in CSS pixels.
 * A resized WebView and a shrunken visual viewport can describe the same IME.
 * Intersect their bounds rather than adding two keyboard heights.
 */
export function undoBounds(
	parentBottom: number, tree: Pick<DOMRect, 'top' | 'bottom'>,
	viewport: { offsetTop: number; height: number }, header?: Pick<DOMRect, 'top' | 'bottom'>,
) {
	const visibleBottom = viewport.offsetTop + viewport.height;
	const toolbarTop = header && header.bottom > header.top && header.top > tree.top &&
		header.bottom >= Math.min(tree.bottom, visibleBottom) - 100 ? header.top : tree.bottom;
	const bottom = Math.min(tree.bottom, toolbarTop, visibleBottom);
	return {
		treeInset: Math.max(0, parentBottom - bottom),
		viewportInset: parentBottom - visibleBottom,
		available: Math.max(0, bottom - Math.max(viewport.offsetTop, tree.top)),
	};
}

/** Track only while Undo is present, using the sidebar's own window on mobile. */
export function trackUndoPosition(bar: HTMLElement, tree: HTMLElement, header: HTMLElement | null): () => void {
	const win = bar.ownerDocument.defaultView;
	if (!win) return () => {};
	const viewport = win.visualViewport;
	let frame = 0;
	const place = () => {
		frame = 0;
		if (!bar.isConnected || !tree.isConnected) return;
		const parent = bar.offsetParent ?? bar.parentElement;
		if (!parent) return;
		const bounds = undoBounds(parent.getBoundingClientRect().bottom, tree.getBoundingClientRect(),
			viewport ?? { offsetTop: 0, height: win.innerHeight }, header?.getBoundingClientRect());
		bar.style.setProperty('--todo-tree-inset', bounds.treeInset + 'px');
		bar.style.setProperty('--todo-viewport-inset', bounds.viewportInset + 'px');
		bar.style.setProperty('--todo-visible-height', bounds.available + 'px');
	};
	const schedule = () => {
		if (!frame) frame = win.requestAnimationFrame(place);
	};
	const observer = win.ResizeObserver ? new win.ResizeObserver(schedule) : null;
	observer?.observe(tree);
	if (header) observer?.observe(header);
	if (bar.parentElement) observer?.observe(bar.parentElement);
	win.addEventListener('resize', schedule);
	viewport?.addEventListener('resize', schedule);
	viewport?.addEventListener('scroll', schedule);
	place();
	return () => {
		win.cancelAnimationFrame(frame);
		observer?.disconnect();
		win.removeEventListener('resize', schedule);
		viewport?.removeEventListener('resize', schedule);
		viewport?.removeEventListener('scroll', schedule);
	};
}
