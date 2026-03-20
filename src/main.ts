import {MarkdownView, Notice, Plugin, addIcon, normalizePath, TFile, FileSystemAdapter} from 'obsidian';

const EXPORT_ICON_ID = 'export-md-as-txt';
const EXPORT_ICON_SVG = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M22 18h40l16 16v48H22z" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M62 18v16h16" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M34 66h32M50 34v28m0 0l-10-10m10 10l10-10" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

type ShareCapableNavigator = Navigator & {
	canShare?: (data: ShareData) => boolean;
};

export default class MyPlugin extends Plugin {
	async onload() {
		addIcon(EXPORT_ICON_ID, EXPORT_ICON_SVG);

		this.addRibbonIcon(EXPORT_ICON_ID, 'Save active note as TXT and share', () => {
			void this.exportAndShareActiveNote();
		});

		this.addCommand({
			id: 'save-active-note-as-txt-and-share',
			name: 'Save active note as TXT and share',
			checkCallback: (checking: boolean) => {
				const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (!markdownView?.file) {
					return false;
				}

				if (!checking) {
					void this.exportAndShareActiveNote();
				}

				return true;
			}
		});
	}

	private async exportAndShareActiveNote(): Promise<void> {
		const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
		const mdFile = markdownView?.file;
		if (!mdFile) {
			new Notice('No active markdown file.');
			return;
		}

		const content = await this.app.vault.cachedRead(mdFile);
		const txtPath = this.toTxtPath(mdFile.path);

		const existingFile = this.app.vault.getAbstractFileByPath(txtPath);
		if (existingFile instanceof TFile) {
			await this.app.vault.modify(existingFile, content);
		} else {
			await this.app.vault.create(txtPath, content);
		}
		new Notice(`Saved: ${txtPath}`);

		await this.shareSavedTextFile(txtPath, content);
	}

	private toTxtPath(markdownPath: string): string {
		const extensionIndex = markdownPath.lastIndexOf('.');
		if (extensionIndex === -1) {
			return normalizePath(`${markdownPath}.txt`);
		}

		return normalizePath(`${markdownPath.slice(0, extensionIndex)}.txt`);
	}

	private async shareSavedTextFile(txtPath: string, content: string): Promise<void> {
		const fileName = txtPath.split('/').pop() ?? 'export.txt';
		const nav = window.navigator as ShareCapableNavigator;

		if (typeof nav.share === 'function') {
			const file = new File([content], fileName, {type: 'text/plain'});
			const fileShareData: ShareData = {
				title: fileName,
				files: [file]
			};

			if (nav.canShare && nav.canShare(fileShareData)) {
				try {
					await nav.share(fileShareData);
					new Notice('Share dialog opened.');
					return;
				} catch (error) {
					if (error instanceof Error && error.name === 'AbortError') {
						new Notice('Share canceled.');
						return;
					}
					new Notice('Failed to share file using system share.');
				}
			} else {
				const textShareData: ShareData = {
					title: fileName,
					text: content
				};
				if (nav.canShare && nav.canShare(textShareData)) {
					try {
						await nav.share(textShareData);
						new Notice('Share dialog opened.');
						return;
					} catch (error) {
						if (error instanceof Error && error.name === 'AbortError') {
							new Notice('Share canceled.');
							return;
						}
					}
				}
			}
		}

		await this.copySharePathToClipboard(txtPath);
	}

	private async copySharePathToClipboard(txtPath: string): Promise<void> {
		const nav = window.navigator;
		if (!nav.clipboard?.writeText) {
			new Notice(`Sharing API is not available. File saved at: ${txtPath}`);
			return;
		}

		const sharePath = this.resolveSharePath(txtPath);
		await nav.clipboard.writeText(sharePath);
		new Notice('Sharing API is not available. File path copied to clipboard.');
	}

	private resolveSharePath(txtPath: string): string {
		const adapter = this.app.vault.adapter;
		if (adapter instanceof FileSystemAdapter) {
			return `${adapter.getBasePath()}/${txtPath}`;
		}
		return txtPath;
	}
}
