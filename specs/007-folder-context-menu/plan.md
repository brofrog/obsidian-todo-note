# Implementation Plan: Folder context menu

**Branch**: `007-folder-context-menu` | **Date**: 2026-08-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/007-folder-context-menu/spec.md`

## Summary

Add stock-parity **folder** (and vault-root) right-click context menus on the Todo
file tree. Build a core File explorer–equivalent `Menu` (no third-party
`file-menu` injections), select the target folder on right-click, and wire
actions via public Obsidian APIs / existing Todo create+rename helpers with
**parent = right-clicked folder**.

## Technical Context

**Language/Version**: TypeScript strict (existing plugin)  
**Primary Dependencies**: Obsidian API (`Menu`, `FileManager`, `Vault`, `TFolder`)  
**Storage**: Vault filesystem only  
**Testing**: Manual quickstart; `npm run lint && npm run build`  
**Target Platform**: Obsidian desktop/mobile (same as plugin)  
**Project Type**: Obsidian community plugin  
**Performance Goals**: Menu open &lt; 1s; no vault-wide scans beyond folder children  
**Constraints**: Offline; `registerDomEvent` / view-local listeners; no invented APIs  
**Scale/Scope**: Folder + vault-root rows; note menus out of scope  
**Docs**: Context7 `/obsidianmd/obsidian-developer-docs` — Menu, file-menu (reference only), FileManager.trashFile / promptForDeletion / renameFile

## Constitution Check

*GATE: pass*

- Todo UX preserved (checkbox tree unchanged)
- Privacy: vault-local only
- Architecture: menu builder module under `src/ui/`; view wires gesture
- Lifecycle: contextmenu via existing view DOM / `registerDomEvent` pattern
- Performance: menu built on demand
- Docs: Context7-backed Menu / FileManager usage

Post-design: still pass.

## Project Structure

### Documentation (this feature)

```text
specs/007-folder-context-menu/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/folder-context-menu.md
└── tasks.md              # /speckit-tasks
```

### Source Code

```text
src/constants.ts                 # menu label i18n helpers (coreT)
src/ui/create-untitled-folder.ts # generalize unique name under any parent
src/ui/create-untitled-note.ts   # already parent-aware
src/ui/folder-context-menu.ts    # build + show core folder/vault menu
src/ui/todo-file-tree-view.ts    # contextmenu on folder rows; action callbacks
```

## Complexity Tracking

| Violation | Why needed | Simpler alternative rejected |
|-----------|------------|------------------------------|
| Manual core menu (not triggering `file-menu`) | Spec excludes third-party injections; public API only adds *to* menus, does not expose stock menu wholesale | Triggering `file-menu` would include other plugins |
| Best-effort parity for Move / Search / Open-in-window via public APIs + commands | No public “show stock explorer menu” API | Reverse-engineering app.js internals (fragile, against constitution) |
