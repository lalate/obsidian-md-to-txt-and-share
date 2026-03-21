import { App, PluginSettingTab, Setting } from 'obsidian';
import type MdToTxtAndSharePlugin from './main';

export class MdToTxtAndShareSettingTab extends PluginSettingTab {
	plugin: MdToTxtAndSharePlugin;

	constructor(app: App, plugin: MdToTxtAndSharePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('.txt save location')
			.setDesc('Folder to save .txt files. Leave empty to save next to the original Markdown file.')
			.addText(text => text
				.setPlaceholder('e.g. exports/txt')
				.setValue(this.plugin.settings.txtSaveLocation)
				.onChange(async (value) => {
					this.plugin.settings.txtSaveLocation = value.trim();
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Insert filename header')
			.setDesc('Prepend "# 【note name】_【datetime】" header to shared text.')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.insertFilenameHeader)
				.onChange(async (value) => {
					this.plugin.settings.insertFilenameHeader = value;
					await this.plugin.saveSettings();
				}));
	}
}
