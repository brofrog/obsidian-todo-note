# Contract: Toolbar actions

**Feature**: `003-tree-nav-toolbar`  
**Surface**: Todo file tree pane header (`.todo-note-tree-toolbar`)

## Button order (LTR)

1. **New folder** — icon `lucide-folder-plus`  
   Label: `plugins.file-explorer.action-new-folder`  
   Action: open name modal → `vault.createFolder` at vault root

2. **Sort** — existing (002)  
   Icon / labels unchanged

3. **Auto-reveal** — icon `lucide-gallery-vertical`  
   Label: `plugins.file-explorer.action-auto-reveal`  
   Action: toggle `settings.autoReveal`; pressed/active when true

4. **Expand/collapse all** —  
   When any folder collapsed: icon `lucide-chevrons-up-down`, label
   `plugins.file-explorer.action-expand-all`  
   When all expanded: icon `lucide-chevrons-down-up`, label
   `plugins.file-explorer.action-collapse-all`  
   Action: toggle expand-all / collapse-all

## Non-goals

- New note button
- Patching stock File explorer header
- Folder selection as create target
