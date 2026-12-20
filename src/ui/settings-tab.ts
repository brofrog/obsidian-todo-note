import { App, Notice, PluginSettingTab, Setting } from 'obsidian';
import type TodoNotePlugin from '../main';
import { folderPaths, MIN_DELETE_PERCENT, SWIPE_GAP } from '../settings';
import { pluginT } from '../i18n';
import { availableCreateCommands } from './external-create-command';

// Keep the imperative API for the existing Obsidian 1.8.7 minimum.
export class TodoNoteSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly plugin: TodoNotePlugin) { super(app, plugin); }

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		const settings = this.plugin.settings;
		const save = async (): Promise<void> => {
			try { await this.plugin.saveSettings(); }
			catch (error) { new Notice(pluginT('Could not save settings: ', '无法保存设置：') + String(error)); }
		};
		new Setting(containerEl)
			.setName(pluginT('Folder new note button', '文件夹新建笔记按钮'))
			.setDesc(pluginT('Show a plus button beside folders.', '在文件夹右侧显示加号按钮。'))
			.addToggle((toggle) => toggle.setValue(settings.quickCreateEnabled).onChange(async (value) => {
				settings.quickCreateEnabled = value;
				await save();
			}));
		new Setting(containerEl)
			.setName(pluginT('New note button in all folders', '所有文件夹显示新建按钮'))
			.setDesc(pluginT('Include every folder and subfolder. Turning this off restores your selected folder list.', '为每个文件夹及子文件夹显示加号。关闭后恢复下方指定的文件夹列表。'))
			.addToggle((toggle) => toggle.setValue(settings.quickCreateAllFolders).onChange(async (value) => {
				settings.quickCreateAllFolders = value;
				await save();
				this.display();
			}));
		new Setting(containerEl)
			.setName(pluginT('Folders with a button', '显示按钮的文件夹'))
			.setDesc(pluginT('One exact vault-relative path per line; e.g. 待办 or Projects/Inbox. No automatic descendants.', '每行一个仓库内完整相对路径，如“待办”或“项目/收件箱”；不自动包含子文件夹。'))
			.addTextArea((text) => text.setDisabled(settings.quickCreateAllFolders).setValue(settings.quickCreateFolders.join('\n')).onChange(async (value) => {
				settings.quickCreateFolders = folderPaths(value.split('\n'));
				await save();
			}));
		new Setting(containerEl)
			.setName(pluginT('Checkboxes in all folders', '所有文件夹显示勾选框'))
			.setDesc(pluginT('Turning this off limits checkboxes; stored completion is never removed.', '关闭后仅指定范围显示勾选框；不会删除已有完成状态。'))
			.addToggle((toggle) => toggle.setValue(settings.checkboxFolders === null).onChange(async (value) => {
				settings.checkboxFolders = value ? null : ['待办'];
				await save();
				this.display();
			}));
		if (settings.checkboxFolders !== null) {
			new Setting(containerEl)
				.setName(pluginT('Checkbox folders', '勾选框文件夹'))
				.setDesc(pluginT('One path per line, including its descendants. Empty hides all checkboxes.', '每行一个路径，包含其所有子文件夹。留空则隐藏全部勾选框。'))
				.addTextArea((text) => text.setValue(settings.checkboxFolders?.join('\n') ?? '').onChange(async (value) => {
					settings.checkboxFolders = folderPaths(value.split('\n'));
					await save();
				}));
		}
		new Setting(containerEl)
			.setName(pluginT('New note title entry', '新建笔记标题输入方式'))
			.addDropdown((dropdown) => dropdown
				.addOption('inline-title', pluginT('Open and select inline title', '打开并选中页内标题'))
				.addOption('prompt', pluginT('Enter title before creating', '先输入标题再创建'))
				.addOption('command', pluginT('Use Create Note in Folder command', '调用 Create Note in Folder 命令'))
				.setValue(settings.newNoteMode).onChange(async (value) => {
					settings.newNoteMode = value === 'prompt' || value === 'command' ? value : 'inline-title';
					await save();
					this.display();
				}));
		new Setting(containerEl).setName(pluginT('Trash and gestures', '回收站与手势')).setHeading();
		for (const [key, name, zh] of [
			['recordDeletes', 'Record deletions in Todo Note Trash', '将删除记录保存到 Todo Note Trash'],
			['swipeEnabled', 'Swipe right on notes without checkboxes', '无勾选框的笔记右滑删除'],
			['vibrate', 'Vibrate at the delete threshold', '达到删除阈值时振动'],
			['showUndo', 'Show undo after deletion', '删除后显示撤销'],
			['showTrash', 'Show trash in the tree', '显示回收站入口'],
			['showCount', 'Show trash count', '显示回收站数量'],
		] as const) {
			const setting = new Setting(containerEl).setName(pluginT(name, zh));
			if (key === 'recordDeletes') setting.setDesc(pluginT(
				'Stores notes and paths in a regular vault folder that sync tools can upload. Turning this off disables tree deletion.',
				'笔记及原路径保存在普通仓库目录，可由同步工具上传。关闭后停用树内笔记删除。'));
			setting.addToggle(toggle => toggle.setValue(settings[key]).onChange(async value => {
				settings[key] = value;
				await save();
			}));
		}
		for (const [key, name, zh, min, max] of [
			['revealPercent', 'Reveal delete button (%)', '显示删除按钮（%）', 10, 40],
			['deletePercent', 'Delete on release (%)', '松手直接删除（%）', MIN_DELETE_PERCENT, 90],
			['undoSeconds', 'Undo duration (seconds)', '撤销提示时长（秒）', 2, 30],
		] as const) {
			new Setting(containerEl).setName(pluginT(name, zh)).addSlider(slider =>
				slider.setLimits(min, max, key === 'deletePercent' ? 0.5 : 1).setValue(settings[key]).setDynamicTooltip().onChange(async value => {
					// Keep a short-swipe range even when either slider is adjusted.
					if (key === 'deletePercent') value = Math.max(value, settings.revealPercent + SWIPE_GAP);
					if (key === 'revealPercent') value = Math.min(value, Math.floor(settings.deletePercent - SWIPE_GAP));
					slider.setValue(value);
					settings[key] = value;
					await save();
				}));
		}
		if (settings.newNoteMode !== 'command') return;
		const commands = availableCreateCommands(this.app);
		new Setting(containerEl)
			.setName(pluginT('Refresh available commands', '刷新可用命令'))
			.setDesc(pluginT('Map each target folder to its configured command. Commands choose their own destination; verify it in Create Note in Folder.', '为目标文件夹选择已配置的命令。实际目的地由该插件决定，请先核对其配置。未映射时会提示，不会擅自新建。'))
			.addButton((button) => button.setButtonText(pluginT('Refresh', '刷新')).onClick(() => this.display()));
		if (Object.keys(commands).length === 0) {
			containerEl.createEl('p', { text: pluginT('Enable Create Note in Folder and configure its folder commands first.', '请先启用 Create Note in Folder 并配置文件夹命令。') });
		}
		const folders = new Set([...settings.quickCreateFolders, ...this.app.vault.getAllFolders(true).map((folder) => folder.path)]);
		for (const path of folders) {
			new Setting(containerEl).setName(path).addDropdown((dropdown) => {
				dropdown.addOption('', pluginT('Not configured', '未配置'));
				for (const [id, name] of Object.entries(commands)) dropdown.addOption(id, name);
				const saved = settings.folderCommands[path] ?? '';
				if (saved && !commands[saved]) dropdown.addOption(saved, pluginT(`Unavailable: ${saved}`, `不可用：${saved}`));
				dropdown.setValue(saved).onChange(async (value) => {
					if (value) settings.folderCommands[path] = value;
					else delete settings.folderCommands[path];
					await save();
				});
			});
		}
	}
}
