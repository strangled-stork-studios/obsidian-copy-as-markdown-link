import { Menu, MenuItem, Notice, Plugin, TFile } from 'obsidian';
import { buildMarkdownLinks } from './link';
import { menuEntryFor, NotebookNavigatorMenu, type NnFileMenuContext } from './notebook-navigator';

// Obsidian groups menu sections whose id contains a dot into submenus; 'info.copy' is the section
// of the file menu's "Copy path" submenu, an id independent of the UI language. The multi-select
// menu has no such submenu and shows the item flat.
const COPY_PATH_SECTION = 'info.copy';

interface InternalApp {
	plugins?: { plugins?: Record<string, { api?: unknown } | undefined> };
}

export default class CopyAsMarkdownLinkPlugin extends Plugin {
	private readonly notebookNavigatorMenu = new NotebookNavigatorMenu<NnFileMenuContext<TFile, MenuItem>>(
		// The one access to Obsidian internals: NN's API is only reachable through app.plugins, the
		// way NN's own API reference names. Without it, only the NN item is missing.
		() => (this.app as unknown as InternalApp).plugins?.plugins?.['notebook-navigator']?.api,
		(context) => this.addNotebookNavigatorItem(context),
	);

	onload(): void {
		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (file instanceof TFile) this.addCopyItem(menu, 'Markdown link', [file]);
			}),
		);

		this.registerEvent(
			this.app.workspace.on('files-menu', (menu, files) => {
				const selectedFiles = files.filter((file): file is TFile => file instanceof TFile);
				if (selectedFiles.length > 0) this.addCopyItem(menu, 'Copy as Markdown links', selectedFiles);
			}),
		);

		this.app.workspace.onLayoutReady(() => {
			this.notebookNavigatorMenu.sync();
			this.registerEvent(this.app.workspace.on('layout-change', () => this.notebookNavigatorMenu.sync()));
		});
		this.register(() => this.notebookNavigatorMenu.unregister());

		this.addCommand({
			id: 'copy-markdown-link',
			name: 'Copy link to current note',
			checkCallback: (checking) => {
				const file = this.app.workspace.getActiveFile();
				if (!file) return false;
				if (!checking) void this.copyLinks([file]);
				return true;
			},
		});
	}

	private addCopyItem(menu: Menu, title: string, files: TFile[]): void {
		menu.addItem((item) => this.configureCopyItem(item, title, files).setSection(COPY_PATH_SECTION));
	}

	/** No section: NN does not know 'info.copy' and would put the item first in its menu. */
	private addNotebookNavigatorItem(context: NnFileMenuContext<TFile, MenuItem>): void {
		const entry = menuEntryFor(context.file, context.selection);
		context.addItem((item) => this.configureCopyItem(item, entry.title, entry.files));
	}

	private configureCopyItem(item: MenuItem, title: string, files: readonly TFile[]): MenuItem {
		return item
			.setTitle(title)
			.setIcon('link')
			.onClick(() => void this.copyLinks(files));
	}

	private async copyLinks(files: readonly TFile[]): Promise<void> {
		const text = buildMarkdownLinks(this.app.vault.getName(), files);
		try {
			await navigator.clipboard.writeText(text);
			new Notice(files.length === 1 ? 'Markdown link copied' : `${files.length} Markdown links copied`);
		} catch (error) {
			const reason = error instanceof Error ? error.message : String(error);
			new Notice(`Could not copy to the clipboard: ${reason}`);
		}
	}
}
