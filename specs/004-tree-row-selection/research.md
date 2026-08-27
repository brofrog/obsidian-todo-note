# Research: Todo tree row selection

**Feature**: `004-tree-row-selection` | **Date**: 2026-08-26  
**Docs**: Context7 `/obsidianmd/obsidian-developer-docs`

## Decision: Active highlight = workspace active file

- **Decision**: Track `activeFilePath` from `getActiveFile()` / `file-open`; apply
  `is-active` on the note’s `.tree-item-self` when paths match.
- **Rationale**: Clarify Q2; core CSS `.tree-item-self.is-active`.
- **Alternatives**: Click-only selection (rejected); dual selected+active (rejected).

## Decision: Note open on whole `.tree-item-self` click

- **Decision**: Bind open handler to note `tree-item-self`; keep checkbox
  `stopPropagation`; remove title-only open handler.
- **Rationale**: FR-001 / user bug report.
- **Alternatives**: Invisible hit target over title only (rejected).

## Decision: Folder row click toggles expand

- **Decision**: Click on folder `tree-item-self` toggles `expanded` (same as
  chevron). Chevron may `stopPropagation` or share the same toggle (idempotent).
- **Rationale**: Clarify Q1.
- **Alternatives**: Select-only folders (rejected).

## Decision: Highlight sync without always remounting

- **Decision**: On `file-open`, update `activeFilePath` and run a lightweight
  `syncActiveHighlight()` (query `[data-path]` / folder rows, toggle
  `is-active`). Full `renderTree` still reapplies class from `activeFilePath`.
- **Rationale**: SC-004; avoid scroll jumps when only highlight changes.
- **Alternatives**: Always `renderTree` on file-open (heavier; conflicts with
  auto-reveal which may already remount).
