# Implementation Plan: Todo note tree rename & plugin i18n

**Branch**: `010-todo-note-tree-i18n` | **Date**: 2026-08-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/010-todo-note-tree-i18n/spec.md`

## Summary

Rename user-visible **todo file tree** → **todo note tree** on ribbon tooltip,
command palette name, and pane title. Add a **plugin-owned** i18n helper that
supports English + Chinese (all `zh*`), falls back to English otherwise, and
use it for those three labels. Keep stable command/view IDs.

## Technical Context

**Language/Version**: TypeScript (strict) · Obsidian API via `obsidian` types  
**Primary Dependencies**: Existing `getLanguage` / `getUiLanguage`; no new packages  
**Storage**: N/A (static string tables in source)  
**Testing**: Manual quickstart (en / zh / non-zh); `npm run lint` + `npm run build`  
**Target Platform**: Obsidian desktop/mobile (plugin UI strings only)  
**Project Type**: Obsidian community plugin  
**Performance Goals**: Negligible — O(1) locale pick at label read  
**Constraints**: Offline; no network; stable `COMMAND_OPEN_TODO_FILE_TREE` / `VIEW_TYPE_TODO_FILE_TREE`  
**Scale/Scope**: 2 English + 2 Chinese strings; one shared `pluginT` helper

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Todo Note UX**: Unchanged tree/checkbox behavior; naming only  
- **Privacy**: No network; static locales in bundle  
- **Architecture**: Extend `src/i18n.ts` (+ thin wrappers in `constants.ts`); `main.ts` only swaps label sources  
- **Lifecycle**: Command id / view type ids unchanged (FR-008)  
- **Performance**: No heavy work in `onload`  
- **Docs**: Uses existing `getLanguage` pattern already in plugin  

**Post-design**: Pass — no complexity tracking entries.

## Project Structure

### Documentation (this feature)

```text
specs/010-todo-note-tree-i18n/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── plugin-labels.md
└── tasks.md                 # /speckit-tasks
```

### Source Code

```text
src/i18n.ts                  # pluginT / plugin locale resolution (en|zh → en)
src/constants.ts             # getOpenTodoNoteTreeLabel, getTodoNoteTreeTitleLabel
src/main.ts                  # command name + ribbon tooltip via helpers
src/ui/todo-file-tree-view.ts # getDisplayText() via title helper
```

**Structure Decision**: Reuse `src/i18n.ts` for plugin-owned strings (separate
from `coreT` / Obsidian catalog). Call sites stay in `main.ts` and the view.

## Complexity Tracking

None.
