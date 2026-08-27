# Implementation Plan: Todo tree row selection

**Branch**: `004-tree-row-selection` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-tree-row-selection/spec.md`

## Summary

Make Todo file tree rows behave like stock File explorer: clicking a note
**row** (not only the title) opens the note; the matching row shows
`.tree-item-self.is-active` driven by the workspace active file; folder rows
toggle expand/collapse on whole-row click; checkboxes never open files.

## Technical Context

**Language/Version**: TypeScript (strict), Node 18+  
**Primary Dependencies**: Obsidian API (`obsidian`), esbuild, npm  
**Storage**: N/A (view-local active path mirror; no new settings)  
**Testing**: Manual via quickstart; `npm run lint` / `npm run build`  
**Target Platform**: Obsidian desktop + mobile  
**Project Type**: Obsidian community plugin (`todo-note`)  
**Performance Goals**: Highlight updates within ~1s of active-file change; prefer class toggle over full remount when only highlight changes  
**Constraints**: Reuse core `.tree-item-self.is-active`; vault-local; `register*` listeners  
**Scale/Scope**: Changes concentrated in `src/ui/todo-file-tree-view.ts` (+ minimal CSS if needed)  
**Docs**: Context7 — `getActiveFile`, `file-open`, `WorkspaceLeaf.openFile`

## Constitution Check

- **Todo Note UX**: Pass — checkboxes unchanged; open/highlight only for notes  
- **Privacy**: Pass — no network  
- **Architecture**: Pass — view-only change  
- **Lifecycle**: Pass — reuse existing `file-open` registration pattern  
- **Performance**: Pass — highlight sync without mandatory full rebuild  
- **Docs**: Official workspace APIs  

**Post-design**: Pass. No Complexity Tracking.

## Project Structure

```text
specs/004-tree-row-selection/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/row-selection.md
└── tasks.md

src/ui/todo-file-tree-view.ts   # row click + is-active
styles.css                      # only if core is-active needs help in our pane
```

**Structure Decision**: Keep logic in the existing view; no new modules unless click helpers grow large.

## Complexity Tracking

> None
