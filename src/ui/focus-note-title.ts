import { Platform, type App, type TFile, type WorkspaceLeaf } from 'obsidian';

function editableTitle(leaf: WorkspaceLeaf, file: TFile): HTMLElement | null {
	if (!('file' in leaf.view) || leaf.view.file !== file) return null;
	const title = leaf.view.containerEl.querySelector<HTMLElement>('.inline-title');
	if (!title?.isContentEditable || title.hidden || title.getAttribute('aria-hidden') === 'true') return null;
	const win = title.ownerDocument.defaultView;
	if (!win || title.getClientRects().length === 0) return null;
	const style = win.getComputedStyle(title);
	return style.display === 'none' || style.visibility === 'hidden' ? null : title;
}

/** Same DOM mechanism as Create Note in Folder, scoped to the opened leaf. */
export function focusNoteTitle(leaf: WorkspaceLeaf, file: TFile): boolean {
	try {
		const title = editableTitle(leaf, file);
		if (!title) return false;
		title.scrollIntoView({ block: 'nearest' });
		title.focus({ preventScroll: true });
		if (title.ownerDocument.activeElement !== title) return false;
		title.ownerDocument.defaultView?.getSelection()?.selectAllChildren(title);
		return true;
	} catch (error) {
		console.error('todo-note: inline title focus unavailable', error);
		return false;
	}
}

type Keyboard = { show?(): void | Promise<void> };
type AndroidWindow = Window & {
	Capacitor?: { Plugins?: { Keyboard?: Keyboard } };
	navigator: Navigator & { virtualKeyboard?: Keyboard & { boundingRect?: DOMRect } };
};

// Android can keep the DOM selection but dismiss the IME as the drawer closes.
// Neither keyboard interface is guaranteed to be exposed by Obsidian.
function requestKeyboard(win: AndroidWindow, title: HTMLElement): void {
	const web = () => {
		try {
			if (title.ownerDocument.activeElement !== title) return;
			void Promise.resolve(win.navigator.virtualKeyboard?.show?.()).catch(() => {});
		} catch { /* WebView may restrict keyboard requests. */ }
	};
	try {
		if (win.navigator.virtualKeyboard?.boundingRect?.height) return;
		const native = win.Capacitor?.Plugins?.Keyboard;
		if (typeof native?.show === 'function') {
			void Promise.resolve(native.show()).catch(web);
		} else web();
	} catch { web(); }
}

/** Undefined means the user took over. Never select the title again after that. */
export async function focusOpenedTitle(
	app: App, leaf: WorkspaceLeaf, file: TFile, signal?: AbortSignal,
): Promise<boolean | undefined> {
	if (signal?.aborted) return;
	if (!Platform.isAndroidApp) return focusNoteTitle(leaf, file);
	const doc = leaf.view.containerEl.ownerDocument;
	const win = doc.defaultView;
	if (!win) return false;
	const path = file.path;
	const events = ['pointerdown', 'keydown', 'beforeinput', 'input', 'compositionstart', 'visibilitychange'];
	let interrupted = false;
	const stop = () => { interrupted = true; };
	for (const event of events) doc.addEventListener(event, stop, true);
	let focused: HTMLElement | null = null;
	try {
		// Keep the immediate focus, then cover delayed mount and drawer animations.
		const delays = [0, 70, 120, 180];
		for (const [attempt, delay] of delays.entries()) {
			if (delay) await new Promise<void>(resolve => win.setTimeout(resolve, delay));
			if (interrupted || signal?.aborted || doc.hidden || file.path !== path ||
				leaf.view.containerEl.ownerDocument !== doc) return;
			const active = app.workspace.getActiveFile();
			if (active && active !== file) return;
			if (!active) continue;
			const title = editableTitle(leaf, file);
			if (!title || title.textContent?.trim() !== file.basename) continue;
			if (focused !== title || doc.activeElement !== title) {
				if (!focusNoteTitle(leaf, file)) continue;
				focused = title;
			}
			if (attempt === delays.length - 1 && doc.activeElement === title) {
				requestKeyboard(win, title);
				return true;
			}
		}
		return false;
	} finally {
		for (const event of events) doc.removeEventListener(event, stop, true);
	}
}
