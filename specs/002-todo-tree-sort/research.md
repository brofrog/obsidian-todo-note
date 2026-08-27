# Research: Todo Tree Sort

**Feature**: `002-todo-tree-sort` | **Date**: 2026-08-26  
**Docs source**: Context7 `/obsidianmd/obsidian-developer-docs`

## Decision: Additive sort control only (leave stock explorer alone)

- **Decision**: Add a sort action on the todo tree view header; never hide,
  move, or patch the default file explorer sort UI.
- **Rationale**: Clarify Q1; FR-008.
- **Alternatives considered**: Replace/hide stock explorer sort (rejected).

## Decision: Sibling order = folders → incomplete notes → completed notes

- **Decision**: Among direct children of a folder: (1) all folders, name A–Z;
  (2) incomplete notes; (3) completed notes. Within each note group apply the
  selected secondary rule.
- **Rationale**: Clarify Q2; FR-003 / FR-006.
- **Alternatives considered**: Interleave folders with notes by secondary
  rule (rejected); sort folders by the selected menu rule (rejected); apply
  completion grouping to folders (rejected).

## Decision: Six secondary rules; default name A–Z

- **Decision**: Menu options: `name-asc`, `name-desc`, `mtime-new`,
  `mtime-old`, `ctime-new`, `ctime-old`. Default when unset: `name-asc`.
- **Rationale**: Clarify Q3 / Q4; FR-002 / FR-005.
- **Alternatives considered**: Name+mtime only (rejected by Q3); created-only
  default (rejected by Q4).

## Decision: Use `TFile.stat.mtime` / `TFile.stat.ctime`

- **Decision**: Secondary time sorts read `file.stat.mtime` and
  `file.stat.ctime` (milliseconds). Treat Obsidian’s documented `ctime` as
  “created time” for the menu label.
- **Rationale**: Context7 `TFile.stat` / `FileStats` / `Stat.ctime` describe
  creation and modification timestamps on the file object without extra I/O.
- **Alternatives considered**: `vault.adapter.stat` per compare (rejected —
  extra async I/O); frontmatter dates (rejected — out of scope).

## Decision: Persist via `loadData` / `saveData`; no settings tab in v1

- **Decision**: Store `{ secondarySort: SecondarySortRule }` in plugin
  `data.json`. Expose change only through the tree sort menu. Load in
  `onload`; save on each menu selection.
- **Rationale**: Context7 Plugin settings pattern; FR-005; YAGNI for a
  settings tab when the control is on the tree.
- **Alternatives considered**: Settings tab duplicate control (deferred);
  workspace leaf state only (rejected — weaker persistence).

## Decision: Header `addAction` + `Menu`

- **Decision**: Use an in-pane toolbar button at the top of the todo tree to
  open an Obsidian `Menu` with the six options; checkmark or equivalent on the
  active rule; on choose → update settings → rebuild tree.
- **Rationale**: The in-pane control is more visible in narrow sidebars while
  still using official `Menu` behavior and keeping the stock explorer
  untouched.
- **Alternatives considered**: `ItemView.addAction` header button (less
  visible in the sidebar); command-only sort (weaker discoverability).

## Decision: Comparator module at tree build time

- **Decision**: Replace fixed `compareNodes` in `vault-tree.ts` with
  `compareSiblings(a, b, rule)` from `src/tree/sort.ts`, applied when building
  each folder’s children.
- **Rationale**: Sort is pure and testable; keeps view free of ordering
  logic; completion already available on `TreeNoteNode`.
- **Alternatives considered**: Sort only in the DOM layer (rejected —
  duplicates tree model).
