# Feature Specification: New TODO note toolbar action

**Feature Branch**: `006-new-todo-note`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "在 todo note 树的新建文件夹左边加上「新建TODO note」菜单，点击即根目录下创建一个 note，这个创建和默认文件树里的创建没有区别"

## Clarifications

### Session 2026-08-26

- Q: Where is the new note created? → A: Same as stock File explorer — use Obsidian’s default new-note parent (`getNewFileParent`), not forced vault root.
- Q: After successful create? → A: Open the note and enter inline rename in the Todo tree (match stock File explorer / same pattern as new folder).
- Q: Toolbar button label? → A: Stock File explorer “New note” i18n (`plugins.file-explorer.action-new-note`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - New note control left of New folder (Priority: P1)

A user opens the Todo file tree and sees a **New TODO note** (or equivalent) control immediately to the left of **New folder**. Clicking it creates a new markdown note without a name modal, matching the stock File explorer new-note creation experience.

**Why this priority**: Core request—discoverable create parity with stock explorer.

**Independent Test**: Toolbar shows the new control left of New folder; one click creates a markdown note; no name modal.

**Acceptance Scenarios**:

1. **Given** the Todo file tree is open, **When** the user looks at the toolbar, **Then** a new-note action appears immediately to the left of **New folder**.
2. **Given** the user clicks the new-note action, **When** creation succeeds, **Then** a new `.md` note exists and no name-entry modal was shown.
3. **Given** creation fails, **When** the user clicked new-note, **Then** they see a clear error and the tree does not show a phantom note.

---

### User Story 2 - Stock-equivalent create behavior (Priority: P1)

A user who knows File explorer’s **New note** expects the same outcome from the Todo tree control: localized untitled basename, unique suffix if needed, and the same post-create interaction pattern as stock (open / rename as stock does).

**Why this priority**: Explicit “no difference from default file tree create.”

**Independent Test**: Side-by-side with File explorer new note: naming pattern and post-create UX match for the agreed parent location.

**Acceptance Scenarios**:

1. **Given** no colliding untitled note exists in the create target folder, **When** the user creates via Todo tree, **Then** the note’s basename uses Obsidian’s localized untitled-file label.
2. **Given** untitled notes already exist, **When** the user creates again, **Then** the new name follows the stock unique pattern (`Base`, `Base 1`, `Base 2`, …) for files.
3. **Given** a note was just created from the Todo tree, **When** creation completes, **Then** post-create behavior matches stock File explorer new-note for open-and-rename (or the clarified subset of that behavior).

---

### User Story 3 - Labels follow locale (Priority: P2)

A user in Chinese (or another UI language) sees toolbar tooltip/label consistent with stock **New note** wording (or an agreed Todo-specific label that still localizes), and the created file basename uses the core untitled-file string.

**Why this priority**: Avoids bilingual inconsistency with File explorer.

**Independent Test**: Compare Todo tree new-note tooltip and created basename with File explorer in the same language.

**Acceptance Scenarios**:

1. **Given** Obsidian UI language is set, **When** the user inspects the new-note control, **Then** its accessible name/tooltip matches the agreed localization source.
2. **Given** the same language, **When** a note is created, **Then** the untitled basename matches core File explorer untitled-file localization.

---

### Edge Cases

- Rapid consecutive creates yield unique names without overwrite.
- Empty vault: first create succeeds with base untitled name.
- Target folder missing/unavailable: user-visible error; no phantom row.
- Checkbox / sort / folder-create controls remain unaffected.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Todo tree toolbar MUST show a new-note action immediately to the **left** of **New folder**.
- **FR-002**: Activating the control MUST create a markdown note **without** a name modal.
- **FR-003**: Create location MUST follow Obsidian’s default location for new notes (same parent resolution as stock File explorer / `getNewFileParent`) (clarified 2026-08-26; not forced vault root).
- **FR-004**: Untitled basename MUST use Obsidian core File explorer untitled-file localization when available, with English “Untitled” fallback.
- **FR-005**: Unique naming MUST follow stock-style `Base`, `Base 1`, `Base 2`, … for the `.md` file in the target folder.
- **FR-006**: After create, the plugin MUST open the new note in the editor and MUST enter inline rename on that note’s row in the Todo tree (clarified 2026-08-26; match stock new-note post-create).
- **FR-007**: Failures MUST surface a Notice; no phantom tree entry.
- **FR-008**: Existing toolbar actions and order among other controls remain: New note → New folder → Sort → Auto-reveal → Expand/collapse.
- **FR-009**: Stock File explorer pane MUST NOT be modified.

### Key Entities

- **New note toolbar action**: Header control left of New folder.
- **Untitled note basename**: Localized default note name (core untitled-file label).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can find the new-note control left of New folder within 5 seconds in a side-by-side toolbar check.
- **SC-002**: One click creates a visible markdown note with no modal in 100% of ≥5 happy-path trials.
- **SC-003**: Three consecutive creates produce three uniquely named notes under the agreed parent.
- **SC-004**: In a non-English UI with core untitled-file strings, the created basename matches that locale string.

## Assumptions

- Parent uses stock **default location for new notes** via `getNewFileParent` (clarified 2026-08-26), not forced vault root.
- Button label/tooltip uses stock **New note** i18n (`plugins.file-explorer.action-new-note`) (clarified 2026-08-26).
- Icon matches stock (`lucide-edit`).
- Empty file body `""` like stock create.
- After create: open the note and start Todo-tree inline rename (clarified 2026-08-26).
- Parent uses stock **default location for new notes** via `getNewFileParent` (clarified 2026-08-26).
