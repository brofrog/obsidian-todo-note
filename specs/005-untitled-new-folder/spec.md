# Feature Specification: Untitled new folder (no modal)

**Feature Branch**: `005-untitled-new-folder`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "新建文件夹点击时，不是弹出填写框，而是直接在根目录创建一个「未命名」的目录，如果连续点击，则依次「未命名+1, 2,3..后缀」的模式新增。另外，这个「未命名」也要走国际本地化"

## Clarifications

### Session 2026-08-26

- Q: Numeric suffix format when base name is taken? → A: Stock File explorer style: `Base`, then `Base 1`, `Base 2`, … (space before the number).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - One-click new folder at vault root (Priority: P1)

A user clicks **New folder** on the Todo tree toolbar and immediately gets a new folder at the vault root named with the localized “Untitled” folder label—no name dialog appears.

**Why this priority**: Replaces the current modal flow with the requested stock-like create behavior.

**Independent Test**: Click New folder once; a new root folder appears with the localized untitled name; no modal.

**Acceptance Scenarios**:

1. **Given** the Todo file tree is open, **When** the user clicks **New folder**, **Then** no text prompt/modal appears and a new folder is created under the vault root.
2. **Given** no folder with the localized untitled base name exists at the root, **When** the user clicks **New folder**, **Then** the new folder’s name equals that localized base name (e.g. English “Untitled”, Chinese equivalent from Obsidian locale).
3. **Given** creation fails (permissions / disk), **When** the user clicks **New folder**, **Then** they see a clear error Notice and the tree does not show a phantom folder.

---

### User Story 2 - Sequential unique names (Priority: P1)

A user clicks **New folder** repeatedly and each click creates another uniquely named untitled folder at the root using an incrementing suffix pattern so names never collide.

**Why this priority**: Explicitly required for consecutive creates.

**Independent Test**: Click New folder three times without renaming; three distinct untitled-pattern folders exist at root.

**Acceptance Scenarios**:

1. **Given** a root folder already named with the localized untitled base, **When** the user clicks **New folder**, **Then** a new folder is created whose name is the base plus the next available numeric suffix per the agreed pattern.
2. **Given** several untitled-pattern folders already exist (including gaps), **When** the user clicks **New folder**, **Then** the new name is the first available name in the sequence (does not overwrite or reuse an existing folder name).

---

### User Story 3 - Localized untitled label (Priority: P2)

A user running Obsidian in Chinese (or another UI language) sees new folders named with the same localized “untitled folder” string Obsidian’s File explorer uses, not a hard-coded English or hard-coded Chinese string from the plugin.

**Why this priority**: Explicit localization requirement; avoids bilingual inconsistency next to stock explorer.

**Independent Test**: Switch Obsidian language; create a folder; name matches File explorer’s untitled folder label for that language.

**Acceptance Scenarios**:

1. **Given** Obsidian UI language is set, **When** the user creates an untitled folder from the Todo tree, **Then** the base name matches Obsidian core’s untitled-folder label for that language (via the same localization source as other File explorer strings).
2. **Given** the core string is unavailable, **When** the plugin falls back, **Then** it uses a sensible English default (“Untitled”) consistent with core English.

---

### Edge Cases

- Existing user-renamed folders that happen to match the untitled pattern still block that exact name; the next available suffix is used.
- Case-insensitive vaults: do not create a folder that collides under case-insensitive path rules.
- Empty vault: first click creates the base untitled name.
- Modal for naming is removed from this flow (out of scope to keep a prompt option).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Activating **New folder** MUST create a folder at the vault root **without** showing a name-entry modal or prompt.
- **FR-002**: The first available name MUST use the localized untitled-folder base label from Obsidian core File explorer i18n when available.
- **FR-003**: If the base name is taken, the plugin MUST create the next unique name as `Base N` with a **space** before the integer `N` starting at 1 (`Base`, `Base 1`, `Base 2`, …), choosing the smallest N whose full name is free at vault root (clarified 2026-08-26; match stock File explorer).
- **FR-004**: Creation MUST remain at vault root only (unchanged from prior clarify on parent location).
- **FR-005**: On failure, the plugin MUST show a user-visible error and MUST NOT leave a fake tree entry.
- **FR-006**: After successful create, the Todo tree MUST refresh so the new folder is visible.
- **FR-007**: The previous name-prompt modal MUST no longer be used for this toolbar action.

### Key Entities

- **Untitled folder base label**: Localized string for the default new folder name (core File explorer untitled-folder label).
- **Available folder path**: Unique vault-root folder path derived from the base label plus optional numeric suffix.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From click to visible new folder (happy path) completes without any modal in 100% of manual trials (≥5 clicks).
- **SC-002**: Three consecutive New folder clicks produce three uniquely named root folders following the untitled + suffix rule.
- **SC-003**: With Obsidian UI set to a non-English language that provides the untitled-folder string, the created base name matches that locale string in side-by-side comparison with stock File explorer behavior.
- **SC-004**: Creating when the base name exists never overwrites an existing folder in test trials.

## Assumptions

- Suffix pattern is stock Obsidian style: `Base`, then `Base 1`, `Base 2`, … (clarified 2026-08-26).
- Vault root parent remains as decided in `003-tree-nav-toolbar`.
- Prefer reusing Obsidian’s path-availability helper when exposed; otherwise implement equivalent unique-name logic.
- Inline rename after create (stock explorer) is out of scope unless added later.
