# Copy as Markdown link

An Obsidian plugin that copies a note as a Markdown link with an `obsidian://` URL, so the link
opens the note from another vault or from any app that renders Markdown:

```
[Meeting notes](obsidian://open?vault=Work&file=Projects%2FMeeting%20notes)
```

Obsidian's own *Copy path → Copy Obsidian URL* gives the bare URL; this plugin adds the note name
as link text.

## Usage

| Where | What you get |
|---|---|
| Right-click a file → *Copy path* → **Markdown link** | one link |
| Select several files in the file explorer, right-click → **Copy as Markdown links** | one link per line; folders in the selection are skipped |
| In [Notebook Navigator](https://github.com/johansan/notebook-navigator): right-click a note → **Copy as Markdown link**, or several selected notes → **Copy as Markdown links** | one link, or one per line |
| Command palette → **Copy link to current note** | a link to the active note |

A notice confirms the copy, or names the clipboard error.

**Hotkey:** the plugin sets none. Bind one under *Settings → Hotkeys*, search for
"Copy link to current note". The hotkey copies the active note only, not a multiple selection in
the file explorer.

## Limits

- **Two vaults with the same name:** the URL names the vault only by its name, so Obsidian cannot
  tell which one to open. Give your vaults distinct names.
- **Renaming or moving the target note** breaks links copied before, because the link contains the
  path.

## Installation

In Obsidian: *Settings → Community plugins → Browse*, search for "Copy as Markdown link", install
and enable it.

Before a version is listed there: install the
[BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin, choose *Add beta plugin* and enter this
repository's URL.

## Bugs and ideas

Open an issue in this repository's *Issues* tab. Please open an issue rather than a pull request:
this repository is generated from another one, so a pull request can't be merged as it is. Code
from one is carried over by hand and credited in the release notes.

## License

[MIT](LICENSE)
