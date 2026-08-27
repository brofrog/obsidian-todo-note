# Feature Specification: Note context menu

**Feature Branch**: `009-note-context-menu`

**Created**: 2026-08-27

**Status**: Draft

**Input**: User description: "目录右键菜单已经处理完成, 参考该实现以及默认文件右击菜单, 在 todo note tree 的文件也补充上右键菜单, 不需要合并笔记菜单"

## Clarifications

### Session 2026-08-27

- Q: Open version history when unavailable? → A: Omit version history entirely from the Todo note context menu (do not implement that item).
- Q: How to implement “Open in new tab group”? → A: Open via `workspace.getLeaf('split')`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Right-click opens note menu (Priority: P1)

A user right-clicks a note row in the Todo file tree and sees a context menu aligned with the stock File explorer **file** menu for that note (items, order, localized labels), except **Merge this note into…** which is intentionally omitted.

**Why this priority**: Core request—file-row parity with stock after folder menu is done.

**Independent Test**: Side-by-side with File explorer on the same `.md` file; Todo menu matches minus merge.

**Acceptance Scenarios**:

1. **Given** a note row is visible, **When** the user right-clicks it, **Then** a context menu appears without leaving the Todo tree.
2. **Given** the same note in stock File explorer, **When** comparing menus, **Then** Todo note-menu items/order/labels match stock file menu for core actions, and **Merge this note into…** is absent.
3. **Given** Obsidian UI language is set, **When** the menu is shown, **Then** labels follow core i18n (same approach as the folder menu).

---

### User Story 2 - Open / copy / manage actions work like stock (Priority: P1)

A user can open the note in a new tab / tab group / window, make a copy, move, bookmark/edit bookmark, copy path (Obsidian URL / vault-relative / absolute), open version history when available, open with default app, show in system explorer, rename inline, and delete/trash—matching stock outcomes where applicable.

**Why this priority**: Menu must be actionable, not decorative.

**Independent Test**: Exercise each listed action from Todo note menu vs File explorer.

**Acceptance Scenarios**:

1. **Given** Open in new tab / new tab group / new window, **When** chosen, **Then** the note opens in that target pane type.
2. **Given** Make a copy / Move file to…, **When** chosen, **Then** outcomes match stock naming/move patterns for files.
3. **Given** Bookmark state, **When** the menu opens, **Then** label is Bookmark or Edit bookmark; choosing it opens the stock Add/Edit bookmark UI (same technique as folder menu).
4. **Given** Copy path, **When** activated on desktop, **Then** a **side** submenu lists Obsidian URL, vault-relative path, and absolute path; each copies correctly.
5. **Given** Rename, **When** chosen, **Then** Todo-tree inline note rename starts (existing note-rename UX).
6. **Given** Delete, **When** chosen, **Then** trash/delete follows stock-equivalent FileManager behavior.
7. **Given** Show in system explorer / Open with default app (desktop), **When** chosen, **Then** the OS reveals/opens the file appropriately.

---

### User Story 3 - Gesture hygiene (Priority: P2)

Right-click selects/highlights the note as active for the menu target without treating the gesture as a normal left-click open-only path conflict; checkbox and left-click open remain intact; folder menu unchanged.

**Why this priority**: Prevents accidental opens and regressions.

**Independent Test**: Right-click note → menu; left-click still opens; checkbox still toggles; folder right-click still works.

**Acceptance Scenarios**:

1. **Given** right-click on a note, **When** the menu opens, **Then** that note is the menu target (active highlight updated) and expand/folder selection is not wrongly toggled.
2. **Given** the menu is dismissed, **When** the user left-clicks a note or checkbox, **Then** prior open/complete behaviors still work.
3. **Given** folder rows, **When** right-clicked, **Then** the existing folder menu is unchanged.

---

### Edge Cases

- Non-markdown attachments are out of scope (Todo tree shows notes).
- Absolute path / default app / Finder when not on desktop: omit or Notice.
- Rapid right-clicks: one menu; no duplicate creates.
- Rename while menu open: dismiss cleanly.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Right-clicking a note row MUST open a note context menu for that file.
- **FR-002**: Menu MUST align with stock File explorer **file** menu items, order, and labels, **excluding** “Merge this note into…” / equivalent.
- **FR-003**: Desktop MUST use native menus so Copy path submenu opens to the **right**.
- **FR-004**: Copy path submenu MUST include Obsidian URL, vault-relative path, and absolute path (when resolvable).
- **FR-005**: Bookmark / Edit bookmark MUST follow bookmark existence and open stock Add/Edit bookmark UI (reuse folder-menu approach).
- **FR-006**: Open in new tab / new tab group / new window MUST open the note in the corresponding workspace target (`tab` / `split` / `window`).
- **FR-007**: Make a copy, Move file to…, Rename (inline), Delete/trash, Show in system explorer, Open with default app MUST behave like stock for files where public/stock-equivalent APIs allow.
- **FR-008**: **Open version history** MUST NOT appear in the Todo note context menu (explicitly out of scope).
- **FR-009**: Labels MUST use core i18n with locale fallbacks (same strategy as folder menu polish).
- **FR-010**: Folder context menu and toolbar/checkbox/left-click open MUST not regress.
- **FR-011**: **Merge this note into…** MUST NOT appear.

### Key Entities

- **Note row**: Markdown note entry in the Todo tree.
- **Note context menu**: Right-click menu for a note, stock-aligned minus merge.
- **File bookmark state**: Bookmarks entry for `type: file` and matching path.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Side-by-side with stock on the same note, Todo menu matches core file-menu items/order/labels except merge and version history are absent.
- **SC-002**: Copy path submenu opens to the right; all three path options copy correctly when available.
- **SC-003**: Bookmark ↔ Edit bookmark toggles after using stock modals.
- **SC-004**: Open-in-new-tab/group/window each place the note in the expected leaf type in one action.
- **SC-005**: Prior folder menu + note open/checkbox smoke tests still pass.

## Assumptions

- Reference is Obsidian stock File explorer file context menu (screenshot provided).
- Implementation should reuse patterns from `008-folder-menu-polish` / folder context menu.
- “不需要合并笔记菜单” means permanently omit merge—not hide behind a setting.
- “打开版本历史” is also permanently omitted from the Todo note menu.
- “在新标签组中打开” uses `getLeaf('split')`.
- Third-party `file-menu` injections remain out of scope for parity (same as folder menu), except invoking Bookmarks via `file-menu` for the stock modal.
