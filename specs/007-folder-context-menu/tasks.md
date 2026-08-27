---
description: "Tasks for folder context menu"
---

# Tasks: Folder context menu

**Input**: Design documents from `/specs/007-folder-context-menu/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested — manual quickstart only.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel
- **[Story]**: US1 / US2 / US3

## Phase 1: Setup

**Purpose**: Align helpers and i18n for menu labels

- [x] T001 [P] Add core i18n label helpers for folder menu actions in `src/constants.ts`
- [x] T002 [P] Generalize untitled folder unique naming under any `TFolder` parent in `src/ui/create-untitled-folder.ts`

---

## Phase 2: Foundational

**Purpose**: Menu module shell + view gesture hook (blocking)

- [x] T003 Create `src/ui/folder-context-menu.ts` that builds an empty `Menu` and `showAtMouseEvent` for a `TFolder` + callbacks interface
- [x] T004 Wire `contextmenu` on folder `.tree-item-self` in `src/ui/todo-file-tree-view.ts` (select folder, preventDefault, call menu builder; no expand toggle / note open)

**Checkpoint**: Right-click shows a (possibly minimal) menu on folders

---

## Phase 3: User Story 1 - Right-click opens folder menu (P1) 🎯 MVP

**Goal**: Full core folder menu presentation (items, order, labels); vault-root variant

**Independent Test**: Side-by-side with File explorer on same folder / vault root

- [x] T005 [US1] Populate core non-root folder menu items + separators + localized titles/icons in `src/ui/folder-context-menu.ts`
- [x] T006 [US1] Populate vault-root menu variant (omit Rename/Delete/Move) in `src/ui/folder-context-menu.ts`
- [x] T007 [US1] Ensure Todo tree does not trigger `file-menu` (no third-party items) in `src/ui/folder-context-menu.ts`

**Checkpoint**: Menu looks like stock core explorer for folder and root

---

## Phase 4: User Story 2 - Menu actions behave like stock (P1)

**Goal**: Action outcomes match stock for create/rename/trash/move/copy/open/search

**Independent Test**: Run each core action from Todo menu vs File explorer

- [x] T008 [US2] Implement New note under target folder + open + inline rename from menu callbacks in `src/ui/todo-file-tree-view.ts`
- [x] T009 [US2] Implement New folder under target folder + select + inline rename in `src/ui/todo-file-tree-view.ts`
- [x] T010 [US2] Implement Rename → existing inline folder rename in `src/ui/todo-file-tree-view.ts`
- [x] T011 [US2] Implement Delete/trash via `fileManager.trashFile` in `src/ui/folder-context-menu.ts`
- [x] T012 [US2] Implement Move file to… (folder suggest + `fileManager.renameFile`) in `src/ui/folder-context-menu.ts`
- [x] T013 [P] [US2] Implement Copy path / Copy Obsidian URL clipboard actions in `src/ui/folder-context-menu.ts`
- [x] T014 [P] [US2] Implement Open in new window + Search in folder in `src/ui/folder-context-menu.ts`
- [x] T015 [US2] Surface action failures with `Notice`; no phantom rows in `src/ui/todo-file-tree-view.ts`

**Checkpoint**: Core actions work from Todo folder menu

---

## Phase 5: User Story 3 - Selection + gesture hygiene (P2)

**Goal**: Right-click selects target; no accidental open/expand; left-click/toolbar intact

**Independent Test**: Right-click B selects B; left-click note/toolbar still OK

- [x] T016 [US3] Confirm selection update + highlight on contextmenu before menu show in `src/ui/todo-file-tree-view.ts`
- [x] T017 [US3] Guard: contextmenu does not toggle expand or open notes; rename session not corrupted in `src/ui/todo-file-tree-view.ts`
- [x] T018 [US3] Smoke: toolbar New note/folder, checkbox, sort, auto-reveal still work after menu wiring in `src/ui/todo-file-tree-view.ts`

**Checkpoint**: Gesture hygiene + no regressions

---

## Phase 6: Polish

- [x] T019 Run `npm run lint && npm run build`
- [x] T020 Mark tasks complete; validate `specs/007-folder-context-menu/quickstart.md` checklist mentally / manually

---

## Dependencies

- Phase 1 → Phase 2 → US1 → US2 → US3 → Polish
- T008–T011 depend on T005 + create helpers (T002)
- T013/T014 parallel after menu shell

## MVP

T001–T007 + T008–T011 (menu + create/rename/delete) before Move/Copy/Open polish items.
