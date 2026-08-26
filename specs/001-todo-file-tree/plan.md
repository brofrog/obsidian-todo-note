# Implementation Plan: Todo File Tree

**Branch**: `001-todo-file-tree` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-todo-file-tree/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Deliver a dedicated left-sidebar **todo file tree** for the `todo-note` Obsidian
plugin: folders + Markdown notes with per-note checkboxes, muted titles when
complete, open-on-title-click, and completion stored in note frontmatter for
vault sync. Default file explorer stays untouched. Implementation uses
`ItemView` + `registerView`, `FileManager.processFrontMatter` for writes,
`MetadataCache` for reads, and debounced vault/metadata events for sync.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node 18+ tooling (nvm v23.1.0 locally)

**Primary Dependencies**: `obsidian` API types; esbuild bundle; no new runtime npm deps

**Storage**: Per-note frontmatter key `todo-note-completed` (boolean); plugin
`data.json` only for settings (if any), not completion

**Testing**: Manual vault verification in Dev vault
(`~/Documents/Obsidian/Dev`); `npm run lint` / `npm run build`

**Target Platform**: Obsidian desktop + mobile community plugin (`isDesktopOnly: false`)

**Project Type**: Obsidian community plugin (single package)

**Performance Goals**: Toggle UI update &lt; 1s (SC-002); interactive open on
≥200 notes within 3s (SC-006); light `onload`, defer tree build to view open

**Constraints**: Offline-only; no core explorer DOM patching; hide `.obsidian`
(and other dot-folders) from tree; debounce vault events; Context7
`/obsidianmd/obsidian-developer-docs` for API choices

**Scale/Scope**: Whole-vault Markdown tree; MVP browse/toggle/open/sync only
(no in-tree create/rename/delete/drag; no Joplin sort/hide filters)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status (pre) | Status (post-design) |
|------|--------------|----------------------|
| Todo Note UX (checkbox + muted + persist) | PASS | PASS — frontmatter persistence; custom tree |
| Privacy (offline, vault-only) | PASS | PASS — frontmatter in vault; no network |
| Architecture (`src/` modules, esbuild, id `todo-note`) | PASS | PASS — see Project Structure |
| Lifecycle (`register*`, stable IDs) | PASS | PASS — vault/metadata via `registerEvent` |
| Performance (light onload, debounce) | PASS | PASS — build tree on view open; debounce refresh |
| Local dig symlink | PASS | PASS — documented in quickstart |
| Docs (Context7 APIs) | PASS | PASS — research.md cites Context7 |

No Constitution Check violations; Complexity Tracking empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-file-tree/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── frontmatter-completion.md
│   ├── commands.md
│   └── todo-tree-view.md
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks (not created here)
```

### Source Code (repository root)

```text
src/
├── main.ts                 # lifecycle: register view/command/ribbon; light onload
├── settings.ts             # defaults only if needed (expand state optional later)
├── constants.ts            # VIEW_TYPE, frontmatter key, command ids
├── types.ts                # tree node / completion helpers types
├── completion/
│   └── frontmatter.ts      # read/write todo-note-completed via processFrontMatter
├── tree/
│   └── vault-tree.ts       # build folder+md tree; skip dot-folders / non-md
├── ui/
│   └── todo-file-tree-view.ts  # ItemView: render, checkbox, open note
└── commands/
    └── open-todo-tree.ts   # open/reveal left leaf

styles.css                  # muted completed title; tree row layout
manifest.json               # id: todo-note
```

**Structure Decision**: Single Obsidian plugin package; feature modules under
`src/` as above. Replace sample ribbon/notice with todo-tree entry points.

## Complexity Tracking

> No violations requiring justification.
