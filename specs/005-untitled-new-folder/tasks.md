---
description: "Tasks for untitled new folder"
---

# Tasks: Untitled new folder

**Input**: `/specs/005-untitled-new-folder/`

## Phase 1: Setup

- [x] T001 [P] Add `getUntitledFolderLabel()` in `src/constants.ts`
- [x] T002 Point `.specify/feature.json` / agent plan refs at `specs/005-untitled-new-folder`

## Phase 2: Foundational

- [x] T003 Implement `createUntitledRootFolder(app)` unique-name + `createFolder` in `src/ui/create-untitled-folder.ts`

## Phase 3: US1 One-click create (P1)

- [x] T004 [US1] Wire toolbar New folder to `createUntitledRootFolder` (no modal) in `src/ui/todo-file-tree-view.ts`
- [x] T005 [US1] Delete unused `src/ui/new-folder-modal.ts` and clean imports

## Phase 4: US2 Sequential names (P1)

- [x] T006 [US2] Ensure helper yields `Base`, `Base 1`, `Base 2` with case-insensitive root checks in `src/ui/create-untitled-folder.ts`

## Phase 5: US3 Localization (P2)

- [x] T007 [US3] Confirm label uses core i18n key via `coreT` in `src/constants.ts`

## Phase 6: Polish

- [x] T008 Run quickstart checks
- [x] T009 `npm run lint && npm run build`
