/** The parts of a file a link needs; matches the shape of Obsidian's `TFile`. */
export interface LinkableFile {
	path: string;
	basename: string;
}

/** `[note name](obsidian://open?…)`, one link per line, in the given order. */
export function buildMarkdownLinks(vaultName: string, files: readonly LinkableFile[]): string {
	return files.map((file) => buildMarkdownLink(vaultName, file)).join('\n');
}

function buildMarkdownLink(vaultName: string, file: LinkableFile): string {
	return `[${escapeLinkText(file.basename)}](${buildObsidianUrl(vaultName, file.path)})`;
}

/**
 * Escapes the characters that would end or break the text part of a Markdown link:
 * `[`, `]` and `\`, plus the backtick, because a code span takes precedence over link brackets
 * and can run across the line break between two links.
 */
function escapeLinkText(text: string): string {
	return text.replace(/[\\[\]`]/g, '\\$&');
}

/**
 * Builds the URL Obsidian's own "Copy Obsidian URL" produces, except that `(` and `)` are also
 * percent-encoded. Like the built-in URL, it drops a trailing `.md`.
 */
function buildObsidianUrl(vaultName: string, filePath: string): string {
	const targetPath = filePath.replace(/\.md$/, '');
	return `obsidian://open?vault=${encodeForMarkdownUrl(vaultName)}&file=${encodeForMarkdownUrl(targetPath)}`;
}

/**
 * Percent-encodes like `encodeURIComponent`, and additionally `(` and `)`:
 * an unencoded `)` would end the link target of a Markdown link early.
 */
function encodeForMarkdownUrl(value: string): string {
	return encodeURIComponent(value).replace(/\(/g, '%28').replace(/\)/g, '%29');
}
