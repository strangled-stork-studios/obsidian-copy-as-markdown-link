import { describe, expect, it } from 'vitest';
import { buildMarkdownLinks, type LinkableFile } from '../src/link';

// Black box: only the exported buildMarkdownLinks, as main.ts calls it. A single link is a list
// of one file.
const note = (basename: string): LinkableFile => ({ path: `${basename}.md`, basename });
const linkTo = (vaultName: string, file: LinkableFile): string => buildMarkdownLinks(vaultName, [file]);

// Expected values: the built-in "Copy Obsidian URL" recorded by the spike (Obsidian 1.15.0) for
// "Notiz (alt)" and "Einfache Notiz", and its observed rule "encoded like encodeURIComponent,
// .md dropped" for the other cases, plus the design rule that ( and ) are percent-encoded so they
// cannot end a Markdown link target. Subfolders and other extensions are cross-checked by hand
// against the real built-in URL in Obsidian before each release.
describe('link target', () => {
	it('matches the built-in URL for a plain note and drops .md', () => {
		expect(linkTo('Vault A', note('Einfache Notiz'))).toBe(
			'[Einfache Notiz](obsidian://open?vault=Vault%20A&file=Einfache%20Notiz)',
		);
	});

	it('encodes umlauts as UTF-8', () => {
		expect(linkTo('Vault A', note('Größe ä ü ß'))).toBe(
			'[Größe ä ü ß](obsidian://open?vault=Vault%20A&file=Gr%C3%B6%C3%9Fe%20%C3%A4%20%C3%BC%20%C3%9F)',
		);
	});

	it('encodes parentheses in the file name', () => {
		expect(linkTo('Vault A', note('Notiz (alt)'))).toBe(
			'[Notiz (alt)](obsidian://open?vault=Vault%20A&file=Notiz%20%28alt%29)',
		);
	});

	it('encodes parentheses in the vault name', () => {
		expect(linkTo('Mein Vault (privat)', note('Notiz'))).toBe(
			'[Notiz](obsidian://open?vault=Mein%20Vault%20%28privat%29&file=Notiz)',
		);
	});

	it('takes the URL from the path, folder separator encoded, and the link text from the name', () => {
		expect(linkTo('Vault A', { path: 'Ordner/Notiz.md', basename: 'Notiz' })).toBe(
			'[Notiz](obsidian://open?vault=Vault%20A&file=Ordner%2FNotiz)',
		);
	});

	it('encodes #, &, ? and %', () => {
		expect(linkTo('Vault A', note('Unter #1 & Co? 100%'))).toBe(
			'[Unter #1 & Co? 100%](obsidian://open?vault=Vault%20A&file=Unter%20%231%20%26%20Co%3F%20100%25)',
		);
	});

	it('keeps extensions other than .md', () => {
		expect(linkTo('Vault A', { path: 'Board.canvas', basename: 'Board' })).toBe(
			'[Board](obsidian://open?vault=Vault%20A&file=Board.canvas)',
		);
	});

	it('drops only a trailing .md', () => {
		expect(linkTo('Vault A', { path: 'notes.md.bak', basename: 'notes.md' })).toBe(
			'[notes.md](obsidian://open?vault=Vault%20A&file=notes.md.bak)',
		);
	});
});

// Expected values: CommonMark link syntax; \, [ and ] in the link text are escaped with a backslash.
// The backtick is escaped too; its test is under "multiple selection", where it breaks links across lines.
describe('link text', () => {
	it('escapes square brackets', () => {
		expect(linkTo('Vault A', note('[Klammer] Titel'))).toBe(
			'[\\[Klammer\\] Titel](obsidian://open?vault=Vault%20A&file=%5BKlammer%5D%20Titel)',
		);
	});

	it('escapes a backslash', () => {
		expect(linkTo('Vault A', note('a\\b'))).toBe('[a\\\\b](obsidian://open?vault=Vault%20A&file=a%5Cb)');
	});
});

// Expected values: user's decision for multiple selection — one link per line, selection order kept;
// CommonMark: a code span takes precedence over link brackets and may span a line break.
describe('multiple selection', () => {
	it('puts one link per line in the given order', () => {
		expect(buildMarkdownLinks('Vault A', [note('Notiz (alt)'), note('Einfache Notiz')])).toBe(
			'[Notiz (alt)](obsidian://open?vault=Vault%20A&file=Notiz%20%28alt%29)\n' +
				'[Einfache Notiz](obsidian://open?vault=Vault%20A&file=Einfache%20Notiz)',
		);
	});

	it('escapes backticks, so a code span cannot swallow links across lines', () => {
		expect(buildMarkdownLinks('Vault A', [note('a`b'), note('c`d')])).toBe(
			'[a\\`b](obsidian://open?vault=Vault%20A&file=a%60b)\n' +
				'[c\\`d](obsidian://open?vault=Vault%20A&file=c%60d)',
		);
	});

	it('gives a single link without a trailing newline for one file', () => {
		expect(buildMarkdownLinks('Vault A', [note('Einfache Notiz')])).toBe(
			'[Einfache Notiz](obsidian://open?vault=Vault%20A&file=Einfache%20Notiz)',
		);
	});

	it('gives an empty string for no files', () => {
		expect(buildMarkdownLinks('Vault A', [])).toBe('');
	});
});
