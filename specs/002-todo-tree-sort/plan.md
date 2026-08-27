# Implementation Plan: Todo Tree Sort

**Branch**: `002-todo-tree-sort` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-todo-tree-sort/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Add an **additive** sort control to the existing todo file tree (`ItemView`):
six secondary rules (name / mtime / created × direction), persisted in plugin
`data.json` (default name A–Z). Within each folder: **folders first** (name
A–Z), then notes **incomplete above completed**, then the selected secondary
rule. Do **not** change the stock file explorer sort UI. Implement by
parameterizing sibling sort in `vault-tree.ts`, adding a header `Menu` via
`ItemView.addAction`, and restoring `settings.ts` + `loadData`/`saveData` in
`main.ts`.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node 18+ tooling

**Primary Dependencies**: `obsidian` API (`TFile.stat`, `Menu`,
`ItemView.addAction`, `Plugin.loadData`/`saveData`); esbuild; no new runtime
npm deps

**Storage**: Plugin `data.json` key for secondary sort preference; completion
remains frontmatter `todo-note-completed` from `001`

**Testing**: Manual Dev vault (`~/Documents/Obsidian/Dev`); `npm run lint` /
`npm run build`

**Target Platform**: Obsidian desktop + mobile (`isDesktopOnly: false`)

**Project Type**: Obsidian community plugin (single package)

**Performance Goals**: Secondary sort change reorders within 1s (SC-002);
completion toggle repositions within 1s (SC-004); keep debounced remount from
`001`

**Constraints**: Offline-only; no core explorer patching; Context7
`/obsidianmd/obsidian-developer-docs` for APIs; stable settings key after
ship

**Scale/Scope**: Same whole-vault Markdown tree as `001`; sort only among
direct children per folder

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status (pre) | Status (post-design) |
|------|--------------|----------------------|
| Todo Note UX | PASS | PASS — checkbox/mute/completion unchanged; sort only orders rows |
| Privacy | PASS | PASS — preference in plugin data.json; no network |
| Architecture | PASS | PASS — sort module + settings; `main.ts` lifecycle only |
| Lifecycle | PASS | PASS — existing `registerEvent`; settings via load/save |
| Performance | PASS | PASS — sort at tree build; no extra vault scans |
| Local dig symlink | PASS | PASS — quickstart |
| Docs (Context7) | PASS | PASS — research.md cites FileStats / Menu / loadData |

No Constitution Check violations; Complexity Tracking empty.

## Project Structure

### Documentation (this feature)

```text
specs/002-todo-tree-sort/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── sort-menu.md
│   └── sibling-order.md
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks (not created here)
```

### Source Code (repository root)

```text
src/
├── main.ts                      # load/save settings; pass plugin into view
├── settings.ts                  # TodoNoteSettings + DEFAULT (secondarySort)
├── constants.ts                 # sort option ids / labels if needed
├── types.ts                     # SecondarySortRule union
├── tree/
│   ├── vault-tree.ts            # accept sort rule; call sibling comparator
│   └── sort.ts                  # compare siblings: folder→note groups + rule
├── ui/
│   └── todo-file-tree-view.ts   # addAction + Menu; re-render on change
├── completion/frontmatter.ts    # unchanged
└── commands/open-todo-tree.ts   # unchanged

styles.css                       # optional sort-button polish only if needed
```

**Structure Decision**: Extend `001` modules; isolate comparator in
`src/tree/sort.ts`; reintroduce minimal `settings.ts` for the sort preference
only (no settings tab required for v1 — control lives on the tree).

## Complexity Tracking

> No violations requiring justification.
