import { Menu, Notice, Plugin, TFile } from 'obsidian';
import { buildMarkdownLinks } from './link';

// Obsidian groups menu sections whose id contains a dot into submenus; 'info.copy' is the section
// of the file menu's "Copy path" submenu, an id independent of the UI language. The multi-select
// menu has no such submenu and shows the item flat.
const COPY_PATH_SECTION = 'info.copy';

export default class CopyAsMarkdownLinkPlugin extends Plugin {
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
		menu.addItem((item) =>
			item
				.setTitle(title)
				.setIcon('link')
				.setSection(COPY_PATH_SECTION)
				.onClick(() => void this.copyLinks(files)),
		);
	}

	private async copyLinks(files: TFile[]): Promise<void> {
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
