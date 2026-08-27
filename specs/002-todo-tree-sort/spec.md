# Feature Specification: Todo Tree Sort

**Feature Branch**: `002-todo-tree-sort`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "将默认文件树顶部的排序小菜单挪到 todo note tree, 可以控制按既有规则同目录内文件排序, 但有个特别的要求, 优先按是否完成划分排序, 即 1. 先按是否完成排序, 未完成在上, 已完成在下 2. 再按排序菜单要求排序"

## Clarifications

### Session 2026-08-26

- Q: Does “挪到” mean remove/hide the stock explorer sort UI? → A: No — only
  add a sort control on the todo file tree; leave the default file explorer
  sort menu unchanged
- Q: How are folders vs notes ordered in the same directory? → A: Folders
  first (name A–Z among folders); then notes with incomplete above completed,
  then secondary menu sort within each completion group
- Q: Which secondary sort menu options are in scope? → A: File name A–Z /
  Z–A; modified time newest→oldest / oldest→newest; created time
  newest→oldest / oldest→newest (six options total)
- Q: What is the default secondary sort when no preference is saved yet? → A:
  File name A–Z

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sort menu on todo file tree (Priority: P1)

As a user of the todo file tree, I see a sort control at the top of the todo
tree (similar in role to the default file explorer’s sort menu). I can pick a
secondary sort rule that applies to notes within the same folder.

**Why this priority**: Without a sort control on the todo tree, users cannot
manage order the way they do in the stock explorer.

**Independent Test**: Open todo file tree; confirm a sort menu is present at
the top; change the selected rule; notes within a folder reorder accordingly
(still after completion grouping — see US2).

**Acceptance Scenarios**:

1. **Given** the todo file tree is open, **When** the user looks at the top of
   the pane, **Then** a sort control is available (without requiring the
   default file explorer).
2. **Given** a folder contains multiple incomplete notes, **When** the user
   selects a secondary sort option (e.g. name A–Z vs Z–A), **Then** those
   notes reorder by that option within their completion group.
3. **Given** the user changes the sort option, **When** they reload Obsidian
   or reopen the vault, **Then** the last selected secondary sort option is
   restored.

---

### User Story 2 - Completion-first ordering (Priority: P1)

As a user, incomplete notes always appear above completed notes within the
same folder. The sort menu only orders notes *within* each of those two
groups.

**Why this priority**: This is the stated special requirement and the main
product differentiator from stock explorer sort.

**Independent Test**: Mark some notes complete in a folder with mixed status;
confirm all incomplete notes sit above all completed notes; change sort menu;
confirm grouping still holds and only within-group order changes.

**Acceptance Scenarios**:

1. **Given** a folder has both incomplete and completed notes, **When** the
   tree is shown, **Then** every incomplete note in that folder appears above
   every completed note in that folder.
2. **Given** mixed completion in a folder, **When** the user changes the sort
   menu option, **Then** incomplete notes remain above completed notes, and
   only the order within each group follows the selected rule.
3. **Given** a note is toggled from incomplete to complete (or reverse),
   **When** the tree refreshes, **Then** the note moves to the correct
   completion group while respecting the secondary sort within that group.

---

### User Story 3 - Folders stay navigational (Priority: P2)

As a user, folders remain expand/collapse containers. Sort rules apply to
**notes** within a folder. Under the same parent, **all folders appear above
all notes**; sibling folders sort by name A–Z and are not mixed into
completion grouping.

**Why this priority**: Needed for a predictable tree; secondary to note
ordering.

**Independent Test**: Nested folders with notes; confirm every folder sibling
appears above every note sibling; notes inside still use completion-first +
menu sort.

**Acceptance Scenarios**:

1. **Given** a parent folder contains subfolders and notes, **When** the tree
   renders, **Then** all subfolders appear above all notes; subfolders are
   ordered by name A–Z; notes follow completion-first then the menu rule.
2. **Given** only folders (no notes) under a parent, **When** viewing that
   parent, **Then** folders appear by name A–Z with no completion grouping
   applied to folders.

---

### Edge Cases

- Folder with only incomplete or only completed notes: secondary sort alone
  applies.
- Empty folder: unchanged empty expand behavior.
- Rapid toggle completion: note settles in the correct group without stuck
  ordering.
- Unknown/corrupt completion metadata: treat as incomplete for sorting.
- Default file explorer sort menu is not removed or replaced by this feature
  (todo tree gets its own control; stock explorer remains as Obsidian ships
  it).
- Parent with mixed folders and notes: every folder sibling appears above
  every note sibling; notes then use completion-first + secondary sort.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The todo file tree MUST show a sort control at the top of its
  pane.
- **FR-002**: Users MUST be able to choose a secondary sort rule for notes
  within the same folder from exactly these six options: file name A–Z, file
  name Z–A, modified time newest-first, modified time oldest-first, created
  time newest-first, created time oldest-first.
- **FR-003**: Within each folder, notes MUST be sorted first by completion
  (incomplete before completed), then by the selected secondary rule.
- **FR-004**: Changing the secondary sort MUST immediately update the visible
  note order in the todo tree.
- **FR-005**: The selected secondary sort MUST persist across reloads
  (vault-local plugin settings). When no preference is saved yet, the default
  MUST be file name A–Z.
- **FR-006**: Under the same parent, all folders MUST appear above all notes.
  Folders MUST NOT participate in completion-based grouping; sibling folders
  sort by name A–Z.
- **FR-007**: Completion-first ordering MUST re-apply when a note’s
  completion state changes.
- **FR-008**: This feature MUST NOT modify, hide, or disable the default file
  explorer’s sort menu or sorting behavior. The todo tree sort control is
  additive only.
- **FR-009**: Sort applies per folder (among direct note children), not as a
  single flat list of the whole vault.

### Key Entities

- **SecondarySortRule**: One of six menu options — name asc/desc, mtime
  newest/oldest, created time newest/oldest.
- **NoteSortKey**: Derived from completion flag + secondary rule fields
  (name, mtime, created time).
- **TodoTreeSortSettings**: Persisted preference for SecondarySortRule.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a folder with ≥3 incomplete and ≥3 completed notes, 100% of
  incomplete notes appear above 100% of completed notes after any secondary
  sort change (10 trials).
- **SC-002**: Switching secondary sort from name A–Z to Z–A visibly reorders
  notes within each completion group within 1 second.
- **SC-003**: After reload, the previously selected secondary sort is still
  selected and applied in 100% of trials (5 trials).
- **SC-004**: Toggling one note complete moves it below all incomplete peers
  in that folder within 1 second of the tree refresh.

## Assumptions

- “挪到” means **add an equivalent sort control on the todo note tree only**;
  Obsidian’s built-in file explorer sort UI stays as shipped (confirmed
  2026-08-26 clarify).
- Secondary sort menu options for v1 are the six rules in FR-002 (name,
  modified time, created time — each both directions); manual drag order is
  out of scope.
- Under the same parent: folders first (name A–Z), then notes
  (completion-first + secondary sort) — confirmed 2026-08-26 clarify.
- Completion uses existing `todo-note-completed` frontmatter semantics from
  `001-todo-file-tree`.
- Plugin settings (`loadData`/`saveData`) store the secondary sort choice;
  default when unset is file name A–Z (confirmed 2026-08-26 clarify).
