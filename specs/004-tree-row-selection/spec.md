# Feature Specification: Todo tree row selection

**Feature Branch**: `004-tree-row-selection`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "我们的文件树有两个问题：1. 没有选中效果展示；2. 目前必须鼠标放在文件名上点击才能切换文件，应该是选中该行即作为选中切换"

## Clarifications

### Session 2026-08-26

- Q: Folder row click behavior? → A: Whole folder row toggles expand/collapse (same as chevron); only note rows use highlight + open. No note open from folder clicks.
- Q: What drives note row highlight? → A: Highlight always tracks the active editor file; row click opens the note (updating active file); external active-file changes sync the tree highlight.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Row click opens and selects note (Priority: P1)

A user browsing the Todo file tree clicks anywhere on a note’s row (not only the title text) and expects that note to become the selected row and open in the editor, matching stock File explorer row behavior.

**Why this priority**: Fixes the broken interaction the user reported; primary daily action.

**Independent Test**: Click empty padding on a note row (not the title glyphs); the note opens and the row shows selection styling.

**Acceptance Scenarios**:

1. **Given** the Todo file tree shows several notes, **When** the user clicks the note row outside the checkbox (including padding / empty area of the row), **Then** that note opens in the editor and the row shows the selected/active appearance.
2. **Given** a note is open, **When** the user clicks another note’s row, **Then** the previous row loses the selected appearance and the new row gains it while the editor switches to the new note.
3. **Given** a note row is shown, **When** the user clicks the completion checkbox, **Then** completion toggles and the editor does **not** switch solely because of the checkbox click (checkbox remains a dedicated control).

---

### User Story 2 - Visible selection styling (Priority: P1)

A user looking at the Todo file tree can tell which note is currently selected because the row uses the same kind of highlight Obsidian’s File explorer uses for the active/selected item.

**Why this priority**: Without visual feedback, “selection” is invisible even if open works.

**Independent Test**: Open a note from the Todo tree; confirm the matching row is highlighted; open a different note from elsewhere; highlight moves when the tree tracks the active file.

**Acceptance Scenarios**:

1. **Given** the user opens a markdown note via the Todo tree, **When** the note is active in the editor, **Then** the corresponding Todo tree note row shows an active/selected visual state consistent with stock tree styling (e.g. background/weight change on the row self).
2. **Given** auto-reveal or normal navigation changes the active file to another vault note present in the Todo tree, **When** that file becomes active, **Then** the Todo tree updates which row is highlighted (without requiring a click in the tree).
3. **Given** the active file is not represented in the Todo tree (non-markdown or missing), **When** the user views the tree, **Then** no note row incorrectly remains highlighted as active.

---

### User Story 3 - Folder rows remain navigational (Priority: P2)

A user clicking a folder row expands/collapses or focuses the folder without treating it as “open a note,” while folder rows may still show a selected appearance when selected for navigation consistency.

**Why this priority**: Prevents accidental editor switches; keeps folder UX predictable.

**Independent Test**: Click folder row body (not only the chevron); folder expands/collapses or selects without opening a note; chevron still works.

**Acceptance Scenarios**:

1. **Given** a collapsed folder row, **When** the user clicks anywhere on the folder row (including the title area, not only the chevron), **Then** the folder expands or collapses and no note file is opened.
2. **Given** a folder is selected, **When** the active editor file is a note elsewhere, **Then** note active highlight and folder selection do not leave contradictory “two active notes” states (at most one note row shows note-active highlight).

---

### Edge Cases

- Clicking the checkbox must not open the file or steal selection in a confusing way; after checkbox use, selection may stay on that note if it was already selected, or follow the last note-open selection policy.
- Rapid clicks between rows must leave a single highlighted note matching the last opened file.
- Tree remount (sort change, vault refresh) must restore highlight for the currently active file when it still exists in the tree.
- Empty tree: no selection UI required.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Clicking a note’s row (the interactive row surface, not only the title text) MUST select that note and open it in the editor.
- **FR-002**: The Todo tree MUST show a visible active style on the note row that matches the **workspace active file** when that file appears in the tree, using Obsidian tree item active affordances (e.g. `.tree-item-self.is-active`) (clarified 2026-08-26).
- **FR-003**: Clicking the completion checkbox MUST toggle completion and MUST NOT open the note as a side effect of that click.
- **FR-004**: When the active editor file changes (from the Todo tree or elsewhere), the Todo tree MUST update which note row is highlighted to match, or clear note highlight if the file is not in the tree (clarified 2026-08-26: highlight tracks active file only).
- **FR-005**: Clicking a folder row (including the title area) MUST toggle expand/collapse and MUST NOT open a note (clarified 2026-08-26). Folder rows do not use the note-active open path.
- **FR-006**: Collapse chevron clicks MUST continue to expand/collapse without opening notes (redundant with FR-005 but remains valid if the event originates on the icon).
- **FR-007**: Selection/highlight behavior MUST survive routine tree remounts (sort change, vault events) for the current active file.

### Key Entities

- **Tree selection**: Which tree row is visually selected (note path and/or folder path).
- **Active note highlight**: The note row matching the workspace active file, styled with stock active appearance.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In manual testing, clicking any non-checkbox area of a note row opens that note on the first attempt in ≥95% of tries across at least 10 clicks on different row regions (title, padding, trailing empty space).
- **SC-002**: When a note from the Todo tree is active, users can identify the highlighted row within 2 seconds without reading the filename from the editor tab alone.
- **SC-003**: Checkbox clicks never open a different file or unexpectedly navigate away in a 10-click checkbox-only test.
- **SC-004**: After switching the active file from another pane, the Todo tree highlight matches the active note (when present) within 1 second.

## Assumptions

- Visual style reuses Obsidian core `.tree-item-self.is-active` for the note matching the active editor file (clarified 2026-08-26); no separate click-only selection state for notes.
- Single selection only (no multi-select) in this feature.
- Opening a note uses the same leaf behavior as today (`getLeaf(false)` / existing open path).
- Folder click toggles expand/collapse on the whole row (clarified 2026-08-26); no separate folder-only selection mode in this feature.
- Checkbox remains on the row but is excluded from the “open file” hit target via stopPropagation (current pattern, extended to row-level open).
