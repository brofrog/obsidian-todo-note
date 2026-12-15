# 实现与验证

使用现有 TypeScript/esbuild/npm 工具，不增加运行时或开发依赖。分支 feat/mobile-folder-actions。

Constitution check：保持 todo-note ID、命令 ID、todo-note-completed key；所有运行时文件操作限于仓库；新建不覆盖；离线运行；新功能分模块；事件/输入监听绑定到关闭即移除的视图/Modal DOM；不新增全局监听或定时器。

例外与依据：Context7 MCP 在本任务工具目录中不可用，因此直接查询同一官方文档仓库 obsidianmd/obsidian-developer-docs（663ebfc61060c22e85e0af12e681f63aa74b99bd），配合安装的 obsidian.d.ts。保留 imperative Setting API 以兼容原 minAppVersion 1.8.7；ESLint 可能建议采用 1.13+ declarative API，不通过伪造空定义消除提示。

参考 Create Note in Folder（mara-li/obsidian-create-note-in-folder，9136d37b1788da4d9ca5f4e1c7ef3282a4e346b4）：打开笔记后聚焦 .inline-title 并 selectAllChildren；file-menu 监听的文件/父文件夹路径用于匹配配置。本实现独立编写且增加文件身份、可编辑性、可见性及异常检查。

菜单使用公开 workspace file-menu 事件；重复菜单清理和命令分发使用特性检测后的运行时 API，无可用私有结构时安全退化。未验证真实手机软键盘，不承诺系统一定允许程序化唤起。

测试：Node 内建 runner + 已有 esbuild 打包测试，Obsidian/DOM mock 验证配置、菜单、按钮、新建及取消、错误和原完成元数据逻辑；生产构建、独立类型检查、Lint、ZIP 完整性验证。Actions 复用现有 CI 的 Node 20/22/24 矩阵，分支 push 自动构建可下载 artifact，并添加 workflow_dispatch；只有 tag 才触发现有发布工作流。
