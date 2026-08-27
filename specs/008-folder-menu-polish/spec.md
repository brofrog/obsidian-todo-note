# Feature Specification: Folder context menu polish

**Feature Branch**: `008-folder-menu-polish`

**Created**: 2026-08-27

**Status**: Draft

**Input**: User description: "目录右键菜单优化: (1) 去掉新建白板/数据库 (2) 除新建外文案走 i18n (3) 复制路径子菜单向右弹出 (4) 目录中查找打开顶部查找并填入 path: (5) 收藏/编辑书签走软件自带弹窗"

## Clarifications

### Session 2026-08-27

- Q: What does “没有标签” mean for bookmark item? → A: Not bookmarked → show Bookmark + Add bookmark UI; already bookmarked → show Edit bookmark + Edit bookmark UI (not note tags).
- Q: How should Copy path submenu open to the right? → A: Use native OS menu on desktop (`setUseNativeMenu(true)`) so submenu flies out to the side like stock.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Menu content matches stock folder menu (Priority: P1)

A user right-clicks a folder and sees New note / New folder plus the other stock folder actions—without New canvas or New database. Non-create labels match the Obsidian UI language via core localization.

**Why this priority**: Fixes wrong items and English-only labels reported against the live stock menu.

**Independent Test**: Side-by-side with File explorer on the same folder in a non-English UI language.

**Acceptance Scenarios**:

1. **Given** the Todo folder menu is open, **When** the user inspects create actions, **Then** only New note and New folder appear (no New canvas / New database).
2. **Given** Obsidian UI language is Chinese (or another non-English locale), **When** the menu is shown, **Then** every item label (not only the two create actions) matches stock File explorer wording for that language.
3. **Given** a label cannot be resolved from core i18n, **When** the menu renders, **Then** a correct English stock fallback is used (never a wrong/invented key string).

---

### User Story 2 - Copy path submenu opens to the side (Priority: P1)

A user chooses **Copy path** and a submenu opens to the **right** of the parent item (stock behavior), listing vault-relative and absolute path options—not stacked as replacements on top of the current menu.

**Why this priority**: Current submenu presentation is wrong versus stock.

**Independent Test**: Open Copy path; confirm side flyout with both path options.

**Acceptance Scenarios**:

1. **Given** the folder menu is open, **When** the user activates Copy path, **Then** a submenu appears beside (to the right of) the item.
2. **Given** the submenu is open, **When** the user picks vault-relative or absolute path, **Then** that path is copied to the clipboard.

---

### User Story 3 - Search in folder uses global Search (Priority: P1)

A user chooses **Search in folder** and Obsidian’s top-level **Search** view opens with a query like `path:"<folder>"` already filled so results are scoped to that folder.

**Why this priority**: Current search action does nothing useful.

**Independent Test**: Click Search in folder; Search pane opens with `path:` query for that folder.

**Acceptance Scenarios**:

1. **Given** a nested folder path `A/B`, **When** Search in folder is chosen, **Then** Search opens with a path-scoped query for `A/B` (stock-equivalent `path:"…"` form).
2. **Given** vault root, **When** Search in folder is chosen, **Then** Search still opens with a sensible root/empty path query without error.
3. **Given** Search core plugin is disabled, **When** the action is chosen, **Then** the user gets a clear error Notice.

---

### User Story 4 - Bookmark / Edit bookmark via stock modals (Priority: P1)

A user sees **Bookmark** when the folder is not bookmarked, and **Edit bookmark** when it already is. Choosing the item opens Obsidian’s built-in Add bookmark or Edit bookmark UI—not a custom stub.

**Why this priority**: Current bookmark action is ineffective.

**Independent Test**: Unbookmarked folder → Bookmark → Add bookmark modal; after saving → Edit bookmark → Edit bookmark modal.

**Acceptance Scenarios**:

1. **Given** the folder has no bookmark entry, **When** the menu opens, **Then** the item label is stock **Bookmark** (localized).
2. **Given** the user chooses Bookmark, **When** the Add bookmark UI appears, **Then** it is Obsidian’s built-in add-bookmark flow pre-targeted at that folder.
3. **Given** the folder is already bookmarked, **When** the menu opens, **Then** the item label is stock **Edit bookmark** (localized).
4. **Given** the user chooses Edit bookmark, **When** the UI appears, **Then** it is Obsidian’s built-in edit-bookmark flow for that bookmark.
5. **Given** Bookmarks core plugin is disabled, **When** the menu opens, **Then** the bookmark item is omitted (or disabled with a clear failure if activated).

---

### Edge Cases

- Copy path absolute option when absolute path cannot be resolved (mobile / non-FS adapter): omit absolute or show unavailable Notice.
- Folder renamed/deleted while menu is open: actions fail with Notice; no crash.
- Search query escaping for folder names with quotes/spaces matches stock path-search behavior as closely as public APIs allow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Folder context menu MUST NOT include New canvas or New database.
- **FR-002**: All menu labels MUST resolve via Obsidian core i18n (same catalog as File explorer), including non-create items; English stock fallbacks only when a key is missing.
- **FR-003**: Copy path MUST open a **side** submenu (right) with vault-relative and absolute path actions.
- **FR-003a**: On desktop, the folder context menu MUST use the native OS menu so Copy path submenu opens beside the parent item (stock-like), not stacked over the main menu.
- **FR-004**: Search in folder MUST open Obsidian’s Search view/pane and prefill a `path:`-scoped query for the target folder.
- **FR-005**: If the folder is not bookmarked, show localized **Bookmark** and open the stock **Add bookmark** UI for that folder.
- **FR-006**: If the folder is bookmarked, show localized **Edit bookmark** and open the stock **Edit bookmark** UI for that bookmark.
- **FR-006a**: Bookmark vs Edit bookmark is determined by whether a Bookmarks entry exists for that folder path (not by note tags).
- **FR-007**: Existing create-under-folder, make copy, move, show-in-system-explorer, rename, and delete behaviors remain available unless they conflict with the above.
- **FR-008**: Note-row menus remain out of scope.

### Key Entities

- **Folder context menu**: Right-click menu on Todo-tree folder / vault-root rows.
- **Folder bookmark state**: Whether a Bookmarks-plugin entry exists for the folder path.
- **Search path query**: Query string that scopes Search to the folder (e.g. `path:"Folder/Sub"`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Side-by-side with stock File explorer in Chinese UI, every Todo folder-menu label matches stock for the same folder context (excluding intentionally removed canvas/base items).
- **SC-002**: Copy path submenu opens to the side; both path options copy correctly in one attempt each.
- **SC-003**: Search in folder opens Search with a path query that returns only notes under that folder in a sample vault.
- **SC-004**: Bookmark ↔ Edit bookmark label toggles correctly after adding/removing a bookmark via the stock modals.
- **SC-005**: New canvas / New database never appear in the Todo folder menu.

## Assumptions

- “没有标签” means the folder is **not bookmarked** (no bookmark entry), not Obsidian note tags.
- Bookmark label/action toggles by bookmark existence for that folder path.
- Stock Add/Edit bookmark UIs are those provided by the core Bookmarks plugin.
- Search means the core Global Search view accessible from Obsidian’s primary search UI.
- Absolute path remains desktop-oriented when the vault adapter can resolve a filesystem path.
- Desktop folder menus use native OS menus so submenus open to the side.
