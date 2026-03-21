import {MarkdownView, Notice, Plugin, addIcon, normalizePath, TFile, FileSystemAdapter} from 'obsidian';
import {DEFAULT_SETTINGS, MdToTxtAndShareSettings} from './settings';
import {MdToTxtAndShareSettingTab} from './settingTab';

const EXPORT_ICON_ID = 'export-md-as-txt';
const EXPORT_ICON_SVG = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M22 18h40l16 16v48H22z" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M62 18v16h16" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M34 66h32M50 34v28m0 0l-10-10m10 10l10-10" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const DIRECT_SHARE_ICON_ID = 'share-md-directly';
const DIRECT_SHARE_ICON_SVG = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 20v40m0 0l-15-15m15 15l15-15" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 60v10a10 10 0 0 0 10 10h30a10 10 0 0 0 10-10v-10" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const TEXT_SHARE_ICON_ID = 'share-md-text';
const TEXT_SHARE_ICON_SVG = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M20 30h60M20 50h60M20 70h40" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 70l10 10 10-10" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

type ShareCapableNavigator = Navigator & {
	canShare?: (data: ShareData) => boolean;
};

export default class MdToTxtAndSharePlugin extends Plugin {
	settings: MdToTxtAndShareSettings = DEFAULT_SETTINGS;

	async onload() {
		await this.loadSettings();

		addIcon(EXPORT_ICON_ID, EXPORT_ICON_SVG);
		addIcon(DIRECT_SHARE_ICON_ID, DIRECT_SHARE_ICON_SVG);
		addIcon(TEXT_SHARE_ICON_ID, TEXT_SHARE_ICON_SVG);

		this.addRibbonIcon(EXPORT_ICON_ID, 'Save active note as txt and share', () => {
			void this.exportAndShareActiveNote();
		});

		this.addRibbonIcon(DIRECT_SHARE_ICON_ID, 'Share active note directly (without saving)', () => {
			void this.shareActiveNoteDirectly();
		});

		this.addRibbonIcon(TEXT_SHARE_ICON_ID, 'Share active note as text', () => {
			void this.shareActiveNoteAsText();
		});

		this.addCommand({
			id: 'save-active-note-as-txt-and-share',
			name: 'Save active note as txt and share',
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

		this.addCommand({
			id: 'share-active-note-directly',
			name: 'Share active note directly (without saving)',
			checkCallback: (checking: boolean) => {
				const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (!markdownView?.file) {
					return false;
				}

				if (!checking) {
					void this.shareActiveNoteDirectly();
				}

				return true;
			}
		});

		this.addCommand({
			id: 'share-active-note-as-text',
			name: 'Share active note as text',
			checkCallback: (checking: boolean) => {
				const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (!markdownView?.file) {
					return false;
				}

				if (!checking) {
					void this.shareActiveNoteAsText();
				}

				return true;
			}
		});

		this.addSettingTab(new MdToTxtAndShareSettingTab(this.app, this));
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData()) as MdToTxtAndShareSettings;
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	private async exportAndShareActiveNote(): Promise<void> {
		const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
		const mdFile = markdownView?.file;
		if (!mdFile) {
			new Notice('No active file');
			return;
		}

		const content = await this.app.vault.cachedRead(mdFile);
		const txtPath = this.toTxtPath(mdFile.path, mdFile.basename);

		const saveFolder = this.settings.txtSaveLocation.trim();
		if (saveFolder !== '') {
			const folderExists = this.app.vault.getAbstractFileByPath(saveFolder);
			if (!folderExists) {
				await this.app.vault.createFolder(saveFolder);
			}
		}

		const existingFile = this.app.vault.getAbstractFileByPath(txtPath);
		if (existingFile instanceof TFile) {
			await this.app.vault.modify(existingFile, content);
		} else {
			await this.app.vault.create(txtPath, content);
		}
		new Notice(`Saved: ${txtPath}`);

		await this.shareSavedTextFile(txtPath, content);
	}

	private async shareActiveNoteDirectly(): Promise<void> {
		const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
		const mdFile = markdownView?.file;
		if (!mdFile) {
			new Notice('No active file');
			return;
		}

		const content = await this.app.vault.cachedRead(mdFile);
		const formattedTime = this.getFormattedTime(mdFile.stat.mtime);
		const virtualFileName = `${mdFile.basename}_${formattedTime}.txt`;

		await this.shareVirtualTextFile(virtualFileName, content);
	}

	private async shareActiveNoteAsText(): Promise<void> {
		const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
		const mdFile = markdownView?.file;
		if (!mdFile) {
			new Notice('No active file');
			return;
		}

		const originalContent = await this.app.vault.cachedRead(mdFile);
		const formattedTime = this.getFormattedTime(mdFile.stat.mtime);
		let contentToShare: string;
		if (this.settings.insertFilenameHeader) {
			const header = `# ${mdFile.basename}_${formattedTime}\n\n`;
			contentToShare = header + originalContent;
		} else {
			contentToShare = originalContent;
		}

		const nav = window.navigator as ShareCapableNavigator;

		if (typeof nav.share === 'function') {
			const shareData: ShareData = {
				title: mdFile.basename,
				text: contentToShare
			};

			if (nav.canShare && nav.canShare(shareData)) {
				try {
					await nav.share(shareData);
					new Notice('Share dialog opened');
					return;
				} catch (error) {
					if (error instanceof Error && error.name === 'AbortError') {
						new Notice('Share canceled');
						return;
					}
					new Notice('Failed to share text using system share');
				}
			}
		}

		await this.copyContentToClipboard(contentToShare);
	}

	private getFormattedTime(mtime: number): string {
		const date = new Date(mtime);
		const yyyy = date.getFullYear();
		const MM = String(date.getMonth() + 1).padStart(2, '0');
		const dd = String(date.getDate()).padStart(2, '0');
		const hh = String(date.getHours()).padStart(2, '0');
		const mm = String(date.getMinutes()).padStart(2, '0');
		return `${yyyy}${MM}${dd}${hh}${mm}`;
	}

	private toTxtPath(markdownPath: string, basename: string): string {
		const saveFolder = this.settings.txtSaveLocation.trim();
		if (saveFolder !== '') {
			return normalizePath(`${saveFolder}/${basename}.txt`);
		}

		const extensionIndex = markdownPath.lastIndexOf('.');
		if (extensionIndex === -1) {
			return normalizePath(`${markdownPath}.txt`);
		}

		return normalizePath(`${markdownPath.slice(0, extensionIndex)}.txt`);
	}

	private async shareVirtualTextFile(fileName: string, content: string): Promise<void> {
		const nav = window.navigator as ShareCapableNavigator;

		if (typeof nav.share === 'function') {
			const file = new File([content], fileName, {type: 'text/plain'});
			const fileShareData: ShareData = {
				files: [file]
			};

			if (nav.canShare && nav.canShare(fileShareData)) {
				try {
					await nav.share(fileShareData);
					new Notice('Share dialog opened');
					return;
				} catch (error) {
					if (error instanceof Error && error.name === 'AbortError') {
						new Notice('Share canceled');
						return;
					}
					new Notice('Failed to share file using system share');
				}
			} else {
				const textShareData: ShareData = {
					title: fileName,
					text: content
				};
				if (nav.canShare && nav.canShare(textShareData)) {
					try {
						await nav.share(textShareData);
						new Notice('Share dialog opened');
						return;
					} catch (error) {
						if (error instanceof Error && error.name === 'AbortError') {
							new Notice('Share canceled');
							return;
						}
					}
				}
			}
		}

		await this.copyContentToClipboard(content);
	}

	private async shareSavedTextFile(txtPath: string, content: string): Promise<void> {
		const fileName = txtPath.split('/').pop() ?? 'export.txt';
		const nav = window.navigator as ShareCapableNavigator;

		if (typeof nav.share === 'function') {
			const file = new File([content], fileName, {type: 'text/plain'});
			const fileShareData: ShareData = {
				files: [file]
			};

			if (nav.canShare && nav.canShare(fileShareData)) {
				try {
					await nav.share(fileShareData);
					new Notice('Share dialog opened');
					return;
				} catch (error) {
					if (error instanceof Error && error.name === 'AbortError') {
						new Notice('Share canceled');
						return;
					}
					new Notice('Failed to share file using system share');
				}
			} else {
				const textShareData: ShareData = {
					title: fileName,
					text: content
				};
				if (nav.canShare && nav.canShare(textShareData)) {
					try {
						await nav.share(textShareData);
						new Notice('Share dialog opened');
						return;
					} catch (error) {
						if (error instanceof Error && error.name === 'AbortError') {
							new Notice('Share canceled');
							return;
						}
					}
				}
			}
		}

		await this.copySharePathToClipboard(txtPath);
	}

	private async copyContentToClipboard(content: string): Promise<void> {
		const nav = window.navigator;
		if (!nav.clipboard?.writeText) {
			new Notice('Sharing not available');
			return;
		}

		await nav.clipboard.writeText(content);
		new Notice('Content copied to clipboard');
	}

	private async copySharePathToClipboard(txtPath: string): Promise<void> {
		const nav = window.navigator;
		if (!nav.clipboard?.writeText) {
			new Notice(`Sharing API is not available. File saved at: ${txtPath}`);
			return;
		}

		const sharePath = this.resolveSharePath(txtPath);
		await nav.clipboard.writeText(sharePath);
		new Notice('Sharing API is not available. File path copied to clipboard');
	}

	private resolveSharePath(txtPath: string): string {
		const adapter = this.app.vault.adapter;
		if (adapter instanceof FileSystemAdapter) {
			return `${adapter.getBasePath()}/${txtPath}`;
		}
		return txtPath;
	}
}
