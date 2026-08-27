# Feature Specification: Todo tree nav toolbar parity

**Feature Branch**: `003-tree-nav-toolbar`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "将默认文件树顶部的「新建文件夹」「自动显示当前文件」「全部展开/折叠」的菜单和功能复制到我们的文件树上方，位置和默认的一致"

## Clarifications

### Session 2026-08-26

- Q: Which toolbar buttons are in scope? → A: Only New folder, Auto-reveal current file, and Expand/collapse all, plus the existing sort control; do not add New note. Relative placement of the three stock actions matches File explorer.
- Q: Left-to-right toolbar order? → A: New folder → Sort → Auto-reveal current file → Expand/collapse all (stock order without New note).
- Q: Expand/collapse all interaction? → A: Single toggle button: if any folder is collapsed, expand all; otherwise collapse all (match stock File explorer).
- Q: Default for Auto-reveal current file on first install? → A: Off (user enables manually; preference then persists).
- Q: Where does New folder create when nothing is selected? → A: Always at vault root (no folder-selection model in this feature).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Familiar nav toolbar actions (Priority: P1)

A user who already knows Obsidian’s File explorer opens the Todo file tree and finds the same top-bar actions for **New folder**, **Auto-reveal current file**, and **Expand/collapse all**, in the same relative placement as the stock explorer. They can create a folder, keep the active note visible in the tree, and expand or collapse the whole tree without leaving the pane.

**Why this priority**: Matches daily File explorer muscle memory and is the core request.

**Independent Test**: Open Todo file tree; confirm the three controls appear in stock-relative order; exercise each once and verify the tree/vault behavior.

**Acceptance Scenarios**:

1. **Given** the Todo file tree pane is open, **When** the user looks at the top toolbar, **Then** controls appear left-to-right as **New folder**, **Sort**, **Auto-reveal current file**, **Expand/collapse all**.
2. **Given** the Todo file tree is open, **When** the user activates **New folder** and confirms a name, **Then** a new folder appears in the vault and becomes visible in the Todo tree after refresh.
3. **Given** auto-reveal is on and a markdown note in the vault is active in the editor, **When** the active file changes (or the tree opens), **Then** the Todo tree expands ancestors as needed and scrolls so that note’s row is visible.
4. **Given** some folders are collapsed and some expanded, **When** the user activates the single **Expand/collapse all** control, **Then** every folder in the Todo tree becomes expanded; **Given** every folder is already expanded, **When** the user activates the same control, **Then** folders collapse (stock toggle: expand-if-any-collapsed, otherwise collapse-all).

---

### User Story 2 - Auto-reveal preference (Priority: P2)

A user turns **Auto-reveal current file** on or off from the Todo tree toolbar and expects that preference to stick across Obsidian reloads, similar to relying on File explorer’s reveal behavior.

**Why this priority**: Without persistence, the control feels broken compared to stock habits.

**Independent Test**: Toggle auto-reveal, reload the plugin/app, confirm the toggle state and behavior match the saved preference.

**Acceptance Scenarios**:

1. **Given** a fresh install (auto-reveal defaults off), **When** the user enables it from the Todo tree toolbar, **Then** subsequent active-file changes reveal the note in the Todo tree.
2. **Given** the user has set auto-reveal on or off, **When** they reload Obsidian (or disable/enable the plugin), **Then** the toolbar control and reveal behavior restore to the saved preference.

---

### User Story 3 - Labels and affordances match stock (Priority: P3)

A user running Obsidian in their preferred language sees toolbar tooltips/labels for these three actions that match the stock File explorer wording (or the same localization source), so the Todo tree does not invent alternate names.

**Why this priority**: Reduces confusion when both panes are open side by side.

**Independent Test**: Compare Todo tree toolbar labels/tooltips for the three actions with File explorer in the same language.

**Acceptance Scenarios**:

1. **Given** Obsidian UI language is set (e.g. English or Chinese), **When** the user inspects the three Todo tree toolbar controls, **Then** their accessible names/tooltips match the stock File explorer equivalents for those actions.

---

### Edge Cases

- How does **New folder** choose the parent? Always the vault root (no Todo-tree folder selection in this feature).
- What happens when **New folder** fails (invalid name, permission, duplicate)? User sees a clear failure and the tree stays consistent (no phantom folder).
- What happens when auto-reveal is on but the active file is not a vault markdown note shown in the Todo tree (e.g. non-markdown, outside vault, or filtered out)? Tree does not jump or error; reveal is a no-op.
- What happens when the tree is empty (no notes/folders)? Expand/collapse is a no-op; New folder still works; auto-reveal remains a no-op until a matching note exists.
- What happens when expand/collapse is used on a large vault? UI remains usable; expand/collapse completes without freezing the app for typical personal vault sizes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Todo file tree MUST show a header toolbar with controls in this left-to-right order: **New folder**, **Sort**, **Auto-reveal current file**, **Expand/collapse all**.
- **FR-002**: Activating **New folder** MUST create a new folder at the **vault root** and MUST prompt for the folder name using the same kind of interaction users expect from File explorer (name entry before/as part of creation) (clarified 2026-08-26: always vault root; no selection-based parent).
- **FR-003**: **Auto-reveal current file** MUST be a toggle; when enabled, changing the active editor file MUST expand ancestor folders in the Todo tree and scroll the matching note row into view when that note is present in the tree.
- **FR-004**: The auto-reveal preference MUST persist in plugin settings across reloads. Fresh installs MUST default auto-reveal to **off** (clarified 2026-08-26).
- **FR-005**: **Expand/collapse all** MUST be a **single toggle** control: if any Todo-tree folder is collapsed, activating it expands all folders; if all are expanded, activating it collapses all (clarified 2026-08-26; match stock File explorer).
- **FR-006**: Toolbar labels/tooltips for these three actions MUST reuse Obsidian core File explorer localization strings when available (same approach as existing sort labels).
- **FR-007**: Existing Todo tree **sort** control MUST remain available and MUST sit between **New folder** and **Auto-reveal** (clarified 2026-08-26). **New note** and other stock File explorer toolbar buttons beyond the three named actions are out of scope.
- **FR-008**: These actions MUST operate only on the Todo file tree view and vault filesystem; they MUST NOT modify or replace the stock File explorer pane.
- **FR-009**: Failures creating a folder MUST surface a user-visible error and MUST NOT leave the Todo tree showing a folder that does not exist on disk.

### Key Entities

- **Nav toolbar action**: A header control on the Todo file tree (new folder, auto-reveal toggle, expand/collapse all), mirroring stock File explorer affordances.
- **Auto-reveal preference**: Persisted on/off setting controlling whether the active file is revealed in the Todo tree.
- **Folder expand state**: Which folders are expanded in the Todo tree; updated by expand/collapse all and by auto-reveal.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a side-by-side comparison with File explorer, users can identify the three requested controls on the Todo tree toolbar within 5 seconds and recognize their purpose without reading plugin docs.
- **SC-002**: Creating a folder via the Todo tree toolbar succeeds for a valid name in under 10 seconds and the new folder appears in the Todo tree without a manual vault reload.
- **SC-003**: With auto-reveal on, switching the active note among notes already present in the Todo tree reveals the matching row (ancestors expanded, row in view) within 1 second of the file becoming active.
- **SC-004**: Expand all / collapse all changes the visible expand state of all Todo-tree folders in one activation for vaults with at least 3 nested folders.
- **SC-005**: After reload, auto-reveal remains in the last chosen on/off state in 100% of manual reload checks in the test plan.

## Assumptions

- Only the three named File explorer actions are in scope (**New folder**, **Auto-reveal**, **Expand/collapse all**), plus existing **sort**; **New note** and other stock toolbar buttons are out of scope (clarified 2026-08-26).
- Toolbar left-to-right order is **New folder → Sort → Auto-reveal → Expand/collapse all** (clarified 2026-08-26).
- **Expand/collapse all** is a single toggle: expand-all if any folder collapsed, else collapse-all (clarified 2026-08-26).
- Parent for **New folder** is always the **vault root** in this feature (clarified 2026-08-26); folder selection is out of scope.
- Auto-reveal preference is stored in this plugin’s settings (not Obsidian core File explorer settings); **default off** on first install (clarified 2026-08-26).
- Expand/collapse all affects only folders currently represented in the Todo tree model (same vault scope as today’s tree).
- Localization reuses core File explorer i18n keys where present; if a key is missing, English sentence-case fallbacks are acceptable.
- Feature remains vault-local and offline-first; no network.
