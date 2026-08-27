# Implementation Plan: Todo tree nav toolbar parity

**Branch**: `003-tree-nav-toolbar` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-tree-nav-toolbar/spec.md`

## Summary

Add stock File Explorer–parity header actions to the Todo file tree toolbar:
**New folder** (vault root), **Auto-reveal current file** (persisted, default off),
and **Expand/collapse all** (single toggle), ordered
**New folder → Sort → Auto-reveal → Expand/collapse**. Reuse core i18n keys and
icons; leave the stock explorer untouched. Implementation extends the existing
in-pane `nav-header` in `TodoFileTreeView`, plugin settings for `autoReveal`,
and small helpers for create-folder modal + reveal/expand logic.

## Technical Context

**Language/Version**: TypeScript (strict), Node 18+ for build

**Primary Dependencies**: Obsidian API (`obsidian` types), esbuild, npm

**Storage**: Plugin `data.json` via `loadData`/`saveData` — add `autoReveal: boolean`
(default `false`); folder creation writes into the vault filesystem

**Testing**: Manual via Dev vault symlink + [quickstart.md](./quickstart.md);
`npm run lint` / `npm run build`

**Target Platform**: Obsidian desktop + mobile (no desktop-only APIs)

**Project Type**: Obsidian community plugin (`id`: `todo-note`)

**Performance Goals**: Reveal and expand/collapse feel instant for typical
personal vaults; no heavy work in `onload` beyond existing view registration

**Constraints**: Vault-local/offline; listeners via `register*`; reuse core
file-explorer i18n; do not patch stock File explorer

**Scale/Scope**: One ItemView toolbar + settings field + small UI helpers

**Docs**: Context7 `/obsidianmd/obsidian-developer-docs` — `Vault.createFolder`,
`Modal`+`Setting` text prompt, `Notice`, `Workspace.on('file-open')`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Todo Note UX**: Pass — checkboxes / completed styling unchanged; only nav
  chrome and expand/reveal behavior added
- **Privacy**: Pass — vault folder create + local settings only; no network
- **Architecture**: Pass — logic in `ui/`, `settings.ts`, optional small modal
  module; `main.ts` stays lifecycle-only
- **Lifecycle**: Pass — `file-open` / vault listeners via existing
  `registerEvent` patterns on the view/plugin
- **Performance**: Pass — reveal scrolls existing DOM; expand rebuilds tree
  (same as today’s collapse toggles); debounce already present for vault events
- **Local dev**: Dev vault symlink for manual verify
- **Docs**: APIs cited from Context7 (createFolder, Modal input, file-open)

**Post-design**: Still pass; no Complexity Tracking entries.

## Project Structure

### Documentation (this feature)

```text
specs/003-tree-nav-toolbar/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── toolbar-actions.md
│   └── auto-reveal.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── main.ts                      # unchanged pattern (settings load already)
├── settings.ts                  # + autoReveal
├── constants.ts                 # + i18n helpers for nav actions
├── i18n.ts                      # existing coreT
├── types.ts                     # if needed for settings typing only
├── ui/
│   ├── todo-file-tree-view.ts   # toolbar buttons + reveal/expand/create wiring
│   └── new-folder-modal.ts      # Modal prompt for folder name (new)
styles.css                       # optional active state for auto-reveal button
```

**Structure Decision**: Extend existing Todo tree view toolbar; extract a small
`NewFolderModal` so `todo-file-tree-view.ts` stays focused. No new view type.

## Complexity Tracking

> None — no constitution violations.
