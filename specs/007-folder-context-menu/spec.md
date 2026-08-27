# Feature Specification: Folder context menu

**Feature Branch**: `007-folder-context-menu`

**Created**: 2026-08-27

**Status**: Draft

**Input**: User description: "支持在文件夹上 鼠标右击弹出菜单, 要求 和 默认菜单树右击行为一致"

## Clarifications

### Session 2026-08-27

- Q: Menu action scope vs stock File explorer? → A: Full core File explorer folder context menu parity (items, order, labels); exclude third-party plugin-injected items.
- Q: Vault root row context menu? → A: If the Todo tree shows a vault-root row, right-click it with the same core File explorer vault-root menu (items may differ from nested folders).
- Q: Parent for New note / New folder from folder context menu? → A: Create under the right-clicked folder (stock folder-menu parity); toolbar may keep getNewFileParent.
- Q: Post-create UX for context-menu New note / New folder? → A: Same as stock / existing Todo toolbar — new note opens + inline rename; new folder selects + inline rename.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Right-click opens folder menu (Priority: P1)

A user right-clicks a folder row in the Todo file tree and sees a context menu that matches the stock File explorer folder menu for that same folder (items, order, and wording for the current UI language).

**Why this priority**: Core request—discoverable folder actions without leaving the Todo tree.

**Independent Test**: Right-click any non-root folder; compare menu side-by-side with File explorer on the same folder.

**Acceptance Scenarios**:

1. **Given** a folder row is visible in the Todo tree, **When** the user right-clicks that row, **Then** a context menu appears without navigating away or opening a note.
2. **Given** the same folder in stock File explorer, **When** the user compares both menus, **Then** Todo-tree folder menu items and order match the stock folder menu for that folder context.
3. **Given** Obsidian UI language is set, **When** the menu is shown, **Then** item labels match stock File explorer wording for that language.

---

### User Story 2 - Menu actions behave like stock (Priority: P1)

A user chooses a stock-equivalent folder action (for example rename, new note, new folder, delete/move to trash, or other actions present on the stock folder menu) and gets the same outcome as performing that action in File explorer on the same folder.

**Why this priority**: “行为一致” requires action parity, not only a lookalike menu.

**Independent Test**: For each listed stock folder action available in the agreed scope, run it from Todo tree and from File explorer on the same folder; outcomes match.

**Acceptance Scenarios**:

1. **Given** the folder context menu is open, **When** the user chooses an action that creates a child (new note / new folder where stock offers them), **Then** the child is created **under that right-clicked folder** with the same naming rules as stock for that action, and post-create UX matches stock / Todo toolbar (new note: open + inline rename; new folder: select + inline rename).
2. **Given** the user chooses rename from the menu, **When** rename starts, **Then** the Todo tree enters the existing inline folder rename experience.
3. **Given** the user chooses a destructive action, **When** confirmation is required by stock, **Then** the same confirmation pattern appears and cancel leaves the folder unchanged.
4. **Given** an action fails (permissions, name conflict, missing folder), **When** the user chose it from the Todo menu, **Then** they see a clear error and the tree does not show a phantom change.

---

### User Story 3 - Selection + gesture hygiene (Priority: P2)

A user right-clicks a folder and the row becomes the selected folder (like stock explorer), while left-click and toolbar behaviors remain unchanged. Right-click does not accidentally open notes or toggle expand solely from the context-menu gesture.

**Why this priority**: Prevents confusing selection/open side effects while matching stock interaction feel.

**Independent Test**: Right-click folder A then inspect selection; left-click note/folder and toolbar still work as before.

**Acceptance Scenarios**:

1. **Given** another folder was selected, **When** the user right-clicks folder B, **Then** folder B becomes the selected folder and the menu targets B.
2. **Given** the user right-clicks a folder, **When** the menu opens, **Then** the folder does not expand/collapse solely because of the right-click, and no note opens from that gesture alone.
3. **Given** the menu is dismissed without choosing an item, **When** the user continues using the tree, **Then** selection and expand state remain consistent with the right-click selection update only.

---

### Edge Cases

- Vault root / “vault” row: if present in the Todo tree, right-click MUST open the core File explorer **vault-root** menu (which may differ from nested-folder menus); omit only if the tree has no root row.
- Empty folder vs folder with children: delete/trash confirmation and outcomes match stock.
- Rapid right-clicks: only one menu; no duplicated creates.
- Menu while inline rename is active: stock-like dismissal or blocked open; tree does not corrupt rename state.
- Folder deleted externally while menu is open: action fails gracefully with a clear message.
- Notes: right-click on notes is out of scope unless clarified otherwise.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Right-clicking a folder row in the Todo file tree MUST open a context menu for that folder.
- **FR-001a**: Right-clicking the vault-root row (when shown) MUST open the core File explorer vault-root context menu for that context.
- **FR-002**: The folder context menu MUST match the **full core** File explorer folder context menu for the same folder context in items, order, and localized labels (every core item stock shows for that folder).
- **FR-003**: Choosing a menu action MUST produce the same vault/workspace outcome as the corresponding stock File explorer action on that folder.
- **FR-003a**: Context-menu **New note** / **New folder** MUST create the child under the **right-clicked folder** (not via the toolbar’s default new-file parent), matching stock folder-menu parent selection.
- **FR-003b**: After context-menu **New note**, the note MUST open and enter Todo-tree inline rename. After context-menu **New folder**, the folder MUST be selected and enter Todo-tree inline rename.
- **FR-003c**: Context-menu **Rename** MUST start the existing Todo-tree inline folder rename for that folder.
- **FR-002a**: Third-party community-plugin items injected into File explorer menus are **out of scope** and MUST NOT be required for parity.
- **FR-004**: Destructive actions MUST use the same confirmation expectations as stock before permanently removing or trashing content.
- **FR-005**: Right-click MUST select the target folder (stock-like) and MUST NOT open a note or toggle expand solely from the right-click gesture.
- **FR-006**: Left-click selection, toolbar create/sort/reveal/expand, checkbox completion, and existing inline rename MUST remain available and must not regress.
- **FR-007**: Failures MUST surface a clear user-visible error without phantom tree rows.
- **FR-008**: Note-row context menus are out of scope for this feature unless explicitly expanded later.

### Key Entities

- **Folder row**: A folder entry in the Todo tree that can be the context-menu target.
- **Folder context menu**: The set of actions presented on right-click, aligned with stock File explorer for folders.
- **Stock File explorer**: Obsidian’s built-in file tree; the behavioral and labeling reference for this feature.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In side-by-side comparison on the same folder, 100% of **core** stock folder menu items appear in the Todo tree menu in the same order with matching labels for the active UI language.
- **SC-002**: For each **core** stock folder menu action, a tester can complete the action from the Todo tree and observe the same end state as stock File explorer on that folder.
- **SC-003**: Right-click selects the folder and opens the menu in under 1 second on a typical desktop vault; no accidental note open from that gesture alone.
- **SC-004**: After this feature, existing Todo-tree flows (open note, complete checkbox, toolbar new note/folder, sort, auto-reveal, expand/collapse) still pass their prior smoke checks.

## Assumptions

- “默认菜单树” means Obsidian’s stock File explorer.
- Scope is **folders and vault root** (when shown); note-row menus remain out of scope.
- “行为一致” means both menu presentation and action outcomes for the **full core** stock folder menu on that folder (and vault-root menu on the root row).
- Context-menu create actions use the right-clicked folder as parent; toolbar New note/folder keep their existing parent rules.
- Post-create for menu New note/folder matches existing Todo toolbar: open+rename (note), select+rename (folder).
- Context-menu Rename reuses existing inline folder rename.
- Other community plugins’ File explorer menu injections are explicitly excluded from parity.
