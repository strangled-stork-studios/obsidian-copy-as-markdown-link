// Notebook Navigator (NN) never fires Obsidian's file-menu events, by design; it offers its own
// documented, versioned Menus API instead (since NN API 1.2.0).

/** What NN hands a file-menu callback about the selection (NN API 2.0.0). */
export interface NnSelection<F> {
	mode: 'single' | 'multiple';
	files: readonly F[];
}

/** What NN's registerFileMenu hands its callback (NN API 2.0.0). */
export interface NnFileMenuContext<F, I> {
	addItem(callback: (item: I) => void): void;
	file: F;
	selection: NnSelection<F>;
}

/** The part of NN's API this plugin uses; present since NN API 1.2.0. */
interface NnApi<C> {
	menus?: {
		registerFileMenu?: (callback: (context: C) => void) => () => void;
	};
}

export interface MenuEntry<F> {
	title: string;
	files: readonly F[];
}

/** One note: the right-clicked one. Several: all of them, in the order NN hands them over. */
export function menuEntryFor<F>(file: F, selection: NnSelection<F>): MenuEntry<F> {
	const files = selection.mode === 'multiple' ? selection.files : [file];
	return { title: files.length === 1 ? 'Copy as Markdown link' : 'Copy as Markdown links', files };
}

/**
 * Keeps one registration in NN's file menu. NN builds a new API object when it is enabled again
 * or updated, and the registration on the old one is lost; NN announces neither, so the caller
 * calls sync() on Obsidian's layout-change, which comes when NN's view opens.
 */
export class NotebookNavigatorMenu<C> {
	private api: unknown = undefined;
	private dispose: (() => void) | undefined = undefined;

	constructor(
		private readonly readApi: () => unknown,
		private readonly onFileMenu: (context: C) => void,
	) {}

	sync(): void {
		const api = this.readApi();
		if (api === this.api) return;
		this.unregister();
		this.api = api;
		const menus = (api as NnApi<C> | null | undefined)?.menus;
		if (typeof menus?.registerFileMenu !== 'function') return;
		this.dispose = menus.registerFileMenu(this.onFileMenu);
	}

	unregister(): void {
		this.dispose?.();
		this.dispose = undefined;
	}
}
