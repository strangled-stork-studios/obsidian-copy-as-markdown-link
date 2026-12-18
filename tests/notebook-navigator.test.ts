import { describe, expect, it } from 'vitest';
import { menuEntryFor, NotebookNavigatorMenu } from '../src/notebook-navigator';

// Expected values: the titles decided for this item, and a spike in NN (API 2.0.0): a multiple
// selection arrives as mode 'multiple' with all selected files.
describe('menu entry', () => {
	it('copies the right-clicked note when one note is selected', () => {
		expect(menuEntryFor('A.md', { mode: 'single', files: ['A.md'] })).toEqual({
			title: 'Copy as Markdown link',
			files: ['A.md'],
		});
	});

	it('copies every selected note, in the order NN hands them over', () => {
		expect(menuEntryFor('B.md', { mode: 'multiple', files: ['A.md', 'B.md'] })).toEqual({
			title: 'Copy as Markdown links',
			files: ['A.md', 'B.md'],
		});
	});
});

// A fake of NN's API: only menus.registerFileMenu, which returns a dispose function (NN API 2.0.0,
// registerFileMenu(callback): () => void). A fake of a foreign API, kept to the one method used;
// NN's API 2.x only grows.
function fakeNotebookNavigator() {
	const nn = {
		callbacks: new Set<unknown>(),
		registerCalls: 0,
		api: {
			menus: {
				registerFileMenu(callback: unknown) {
					nn.registerCalls++;
					nn.callbacks.add(callback);
					return () => nn.callbacks.delete(callback);
				},
			},
		},
	};
	return nn;
}

// Expected values: a spike in NN showed that NN enabled again brings a new API object and loses the
// registration on the old one; decided: once per API object, nothing without NN, dispose on unload.
describe('registration in NN\'s file menu', () => {
	const onFileMenu = () => {};

	it('registers once, however often it is synced against the same NN', () => {
		const nn = fakeNotebookNavigator();
		const menu = new NotebookNavigatorMenu(() => nn.api, onFileMenu);
		menu.sync();
		menu.sync();
		expect([...nn.callbacks]).toEqual([onFileMenu]);
		expect(nn.registerCalls).toBe(1);
	});

	it('registers again on the new API object when NN was enabled again', () => {
		const before = fakeNotebookNavigator();
		const after = fakeNotebookNavigator();
		let current: unknown = before.api;
		const menu = new NotebookNavigatorMenu(() => current, onFileMenu);
		menu.sync();
		current = undefined;
		menu.sync();
		current = after.api;
		menu.sync();
		expect(after.callbacks.size).toBe(1);
		expect(before.callbacks.size).toBe(0);
	});

	it('does nothing when NN is missing or has no Menus API', () => {
		for (const api of [undefined, null, {}, { menus: {} }]) {
			const menu = new NotebookNavigatorMenu(() => api, onFileMenu);
			expect(() => {
				menu.sync();
				menu.unregister();
			}).not.toThrow();
		}
	});

	it('leaves nothing behind when this plugin unloads', () => {
		const nn = fakeNotebookNavigator();
		const menu = new NotebookNavigatorMenu(() => nn.api, onFileMenu);
		menu.sync();
		menu.unregister();
		expect(nn.callbacks.size).toBe(0);
	});
});
