# Feature Specification: Todo File Tree

**Feature Branch**: `001-todo-file-tree`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "Assessment go handoff (slug=todo-note-plugin): Custom
todo file tree MVP — separate left browse surface with per-note checkbox,
muted completed title, open-on-click, vault-local persistence, stock explorer
untouched. Source: `.specify/assessments/todo-note-plugin/decision.md`."

## Clarifications

### Session 2026-08-26

- Q: Where is note completion state stored? → A: Note frontmatter / properties
  only (for cross-device display via normal vault sync; no separate plugin-data
  sync required)
- Q: Can users change completion from the note Properties panel? → A: Minimize
  Properties-panel exposure; completion is primarily toggled via the todo file
  tree (still stored in frontmatter; may remain visible in source/YAML)
- Q: How are non-Markdown files shown in the todo file tree? → A: Folders and
  Markdown notes only (other files omitted)
- Q: Does the todo file tree open automatically on enable/vault open? → A: Do
  not force-open; provide discoverable entry points and remember last open
  state when the platform allows
- Q: Should empty folders (no Markdown notes inside) appear in the todo file
  tree? → A: Yes — show empty folders

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse notes with completion checkboxes (Priority: P1)

As an Obsidian user who treats notes as units of work, I open a dedicated
todo file tree in the left sidebar (separate from the default file explorer)
and see my vault’s folders and notes. Each note shows a checkbox before its
name so I can tell incomplete from complete at a glance.

**Why this priority**: Without a visible completion-aware browse surface, the
core problem is unsolved; this is the minimum valuable slice.

**Independent Test**: Enable the feature, open the todo file tree, confirm the
default file explorer is unchanged, and confirm notes appear with unchecked
checkboxes and normal (non-muted) titles.

**Acceptance Scenarios**:

1. **Given** the plugin is enabled in a vault with notes and folders, **When**
   the user opens the todo file tree via the ribbon icon or command,
   **Then** a hierarchical list of folders and Markdown notes appears without
   modifying the default file explorer’s appearance or behavior.
2. **Given** the plugin is newly enabled, **When** the user has not opened the
   todo file tree, **Then** the default workspace is not forced to show the
   todo file tree solely because the plugin loaded.
3. **Given** the todo file tree is open, **When** the user views a note that
   has never been marked complete, **Then** its checkbox is unchecked and its
   title uses the normal (non-muted) style.
4. **Given** the todo file tree is open, **When** the user expands and
   collapses folders, **Then** child notes and folders show and hide
   accordingly.
5. **Given** a folder that currently contains no Markdown notes, **When** the
   user views the todo file tree, **Then** that empty folder is still listed.

---

### User Story 2 - Toggle note completion (Priority: P1)

As a user, I click a note’s checkbox to mark it complete or incomplete. When
complete, the note title appears muted (gray). The change persists after I
reload Obsidian or reopen the vault.

**Why this priority**: Toggle + persistence is the Joplin-like interaction that
delivers the product value; equal P1 with browse because both are required for
MVP.

**Independent Test**: Toggle a note complete, confirm muted title; reload the
app; confirm state remains; toggle back to incomplete and confirm normal title.

**Acceptance Scenarios**:

1. **Given** an incomplete note in the todo file tree, **When** the user
   checks its checkbox, **Then** the note is marked complete and its title
   appears visually muted (gray / reduced emphasis).
2. **Given** a completed note in the todo file tree, **When** the user
   unchecks its checkbox, **Then** the note is marked incomplete and its title
   returns to the normal style.
3. **Given** the user has toggled one or more notes, **When** they reload
   Obsidian or reopen the same vault (or open the vault on another device
   after vault sync), **Then** each note’s completion state matches what was
   last set, because state lives on the notes’ frontmatter / properties.
4. **Given** a note is completed, **When** the user views it only in the
   default file explorer (without using the todo tree), **Then** the default
   explorer still shows the stock appearance (no required checkbox or muted
   styling from this feature).

---

### User Story 3 - Open a note from the todo tree (Priority: P2)

As a user, I click a note’s name (not the checkbox) in the todo file tree and
the note opens in the editor so I can read or edit it.

**Why this priority**: Opening notes makes the tree a real navigation surface;
valuable after browse + toggle work.

**Independent Test**: Click a note title in the todo tree and confirm the note
opens in an editor pane.

**Acceptance Scenarios**:

1. **Given** the todo file tree lists a note, **When** the user clicks the
   note’s title (outside the checkbox), **Then** that note opens for viewing
   or editing.
2. **Given** the user intends only to toggle completion, **When** they click
   the checkbox, **Then** completion toggles and the note does not
   unnecessarily open solely because of the checkbox click.

---

### User Story 4 - Stay in sync with vault file changes (Priority: P2)

As a user, when I create, rename, move, or delete notes or folders elsewhere
in Obsidian, the todo file tree updates so I am not looking at a stale list,
and completion state follows renames/moves of the same note.

**Why this priority**: Stale trees break trust; needed for daily use but can
follow P1 stories.

**Independent Test**: With the todo tree open, rename and move a completed
note via normal Obsidian actions; confirm the tree updates and the note stays
completed under the new location/name.

**Acceptance Scenarios**:

1. **Given** the todo file tree is open, **When** a new note is created in the
   vault, **Then** it appears in the tree (unchecked) without requiring a
   manual refresh command.
2. **Given** a completed note exists, **When** the user renames or moves that
   note, **Then** the tree shows it at the new path/name and it remains
   completed.
3. **Given** a note exists in the tree, **When** the user deletes that note,
   **Then** it disappears from the tree and its completion record does not
   incorrectly apply to a different note later created with the same name at a
   different time without clear association (orphan state is cleaned up or
   ignored safely).

---

### Edge Cases

- Empty vault: todo tree opens and shows an empty or “no notes” state without
  errors.
- Empty folders: folders with no Markdown notes still appear in the tree so
  vault structure remains recognizable.
- Very large vaults: tree remains usable (open, expand a folder, toggle one
  note) without requiring the user to wait unreasonably on first open
  (see Success Criteria).
- Attachment or non-Markdown files: omitted from the todo file tree (not
  listed); folders remain containers for Markdown notes only.
- Rapid double-clicks on checkbox: end state is consistent (complete or
  incomplete), not stuck mid-toggle.
- Plugin disabled then re-enabled: completion metadata already written into
  note frontmatter remains; the todo tree restores checkboxes from that
  metadata when available again.
- User manually removes or corrupts the completion frontmatter key: the note
  appears incomplete in the todo tree until toggled again.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to open a dedicated todo file tree in the
  left sidebar that is separate from Obsidian’s default file explorer.
- **FR-002**: The feature MUST NOT change the appearance or behavior of the
  default file explorer for completion marking.
- **FR-003**: The todo file tree MUST list the vault’s folder hierarchy and
  Markdown notes only. Non-Markdown files MUST NOT appear in the tree.
  Folders MUST appear even when they currently contain no Markdown notes
  (empty folders remain visible).
- **FR-017**: An empty vault (no folders and no Markdown notes) MUST show a
  clear empty state without errors.
- **FR-004**: Each Markdown note row MUST show a checkbox indicating
  incomplete or complete.
- **FR-005**: Users MUST be able to check and uncheck a note’s checkbox to
  toggle completion.
- **FR-006**: Completed notes MUST display their titles in a muted (gray /
  reduced-emphasis) style; incomplete notes MUST use the normal title style.
- **FR-007**: Completion state MUST persist across Obsidian reloads and vault
  reopenings by writing dedicated metadata in each note’s frontmatter
  (vault-local note metadata only; no network required by this feature). The
  todo file tree MUST read that metadata for checkbox and muted-title state.
- **FR-015**: The primary way to toggle completion MUST be the todo file tree
  checkbox. The feature MUST NOT add or promote a Properties-panel control for
  completion. Accidental visibility of the raw frontmatter key in source mode
  or YAML is acceptable; the feature SHOULD avoid registering the key as a
  prominent, user-facing Properties UI affordance when the platform allows.
- **FR-008**: Clicking a note’s title MUST open that note; clicking the
  checkbox MUST toggle completion without relying on opening the note.
- **FR-009**: The todo file tree MUST update when notes or folders are
  created, renamed, moved, or deleted in the vault.
- **FR-010**: When a note is renamed or moved, its completion state MUST
  remain associated with that same note.
- **FR-011**: Users MUST be able to expand and collapse folders in the todo
  file tree.
- **FR-012**: Folders MUST NOT have completion checkboxes in v1.
- **FR-013**: The feature MUST operate fully offline by default with no
  required external service.
- **FR-014**: Users MUST be able to open the todo file tree via a ribbon icon
  and a command palette command.
- **FR-016**: The feature MUST NOT force-open the todo file tree on every
  vault open or plugin enable. When the platform supports it, the feature
  SHOULD restore whether the todo file tree was open in the previous session.

### Key Entities

- **Note (Markdown file)**: A vault note that can appear in the todo tree and
  hold a completion state (incomplete or complete).
- **Folder**: A vault folder that groups notes in the tree; expand/collapse
  only (no completion) in v1.
- **Completion state**: Per-note incomplete/complete flag stored in that
  note’s frontmatter metadata; survives reload and travels with the note on
  rename/move/sync; toggled primarily from the todo file tree (not via a
  promoted Properties-panel control).
- **Todo file tree**: The dedicated browse surface showing folders, notes,
  checkboxes, and muted titles for completed notes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can open the todo file tree and see checkboxes on
  notes within 1 minute of enabling the feature (without reading developer
  docs).
- **SC-002**: In a vault with at least 20 notes, a user can mark a note
  complete and see the muted title update within 1 second of the toggle
  action.
- **SC-003**: After marking 5 notes complete and reloading Obsidian, 100% of
  those completion states are still correct.
- **SC-004**: After renaming or moving a completed note through normal
  Obsidian file actions, the note remains marked complete in the todo tree in
  100% of test trials (minimum 5 trials).
- **SC-005**: With the feature enabled, the default file explorer shows no
  completion checkboxes or muted-title styling introduced by this feature
  (verified by side-by-side comparison).
- **SC-006**: In a vault with at least 200 Markdown notes, opening the todo
  file tree and expanding one folder remains interactive (user can toggle a
  visible note within 3 seconds of opening the tree).

## Assumptions

- Target users already use Obsidian and understand folders/notes; they accept
  a second left-sidebar surface beside the default explorer.
- v1 applies completion only to Markdown notes; folders are structural only
  and remain visible even when empty of Markdown notes. Non-Markdown files are
  omitted from the todo file tree entirely.
- Muted/gray title styling is sufficient Joplin-like feedback for v1;
  incomplete-on-top sorting and hide-completed filters are out of scope for
  this feature.
- Completion is stored in each note’s frontmatter so normal vault sync carries
  state across devices; rename/move keep state because it lives on the note.
- A single, documented frontmatter key is used for completion (exact key
  chosen in planning; must be stable after release). Users are not expected to
  edit it in the Properties panel; the todo tree is the supported control.
- If a user manually edits or deletes the frontmatter key in source mode, the
  todo tree MUST treat missing/invalid values as incomplete and MUST reflect
  the corrected state after the next toggle or metadata refresh.
- v1 does not support creating, renaming, deleting, or dragging files from
  inside the todo tree; users use Obsidian’s normal tools for those actions.
- Desktop and mobile are both in scope where Obsidian loads community
  plugins; layout may be simpler on small screens but core toggle/open must
  work.
- In-note Markdown task lists (`- [ ]`) and third-party task plugins are
  unaffected and out of scope.
- Sample ribbon/notice demo from the template scaffold will be replaced by
  this feature’s entry points (ribbon + command) as the product ships; the
  tree is not force-opened on every load.
