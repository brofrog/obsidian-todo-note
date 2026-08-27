---
description: "Task list for Todo tree row selection"
---

# Tasks: Todo tree row selection

**Input**: Design documents from `/specs/004-tree-row-selection/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Manual via quickstart only

## Phase 1: Setup

- [x] T001 Confirm active feature points at `specs/004-tree-row-selection` in `.specify/feature.json`

## Phase 2: Foundational

- [x] T002 Add `activeFilePath` field and `syncActiveHighlight()` helper skeleton in `src/ui/todo-file-tree-view.ts`

## Phase 3: User Story 1 - Row click opens note (P1) 🎯 MVP

**Independent Test**: Click row padding opens note

- [x] T003 [US1] Move note open handler from title-only to `.tree-item-self` click in `src/ui/todo-file-tree-view.ts`
- [x] T004 [US1] Keep checkbox `stopPropagation` so checkbox clicks do not open files in `src/ui/todo-file-tree-view.ts`

## Phase 4: User Story 2 - Visible active highlight (P1)

**Independent Test**: Active note row shows `is-active`

- [x] T005 [US2] Apply `is-active` on note `.tree-item-self` when path matches `activeFilePath` during render in `src/ui/todo-file-tree-view.ts`
- [x] T006 [US2] On `file-open` / view open, update `activeFilePath` and call `syncActiveHighlight()` in `src/ui/todo-file-tree-view.ts`
- [x] T007 [P] [US2] Add CSS only if core `is-active` needs a pane-local assist in `styles.css`

## Phase 5: User Story 3 - Folder row toggles (P2)

- [x] T008 [US3] Bind folder `.tree-item-self` click to expand/collapse toggle in `src/ui/todo-file-tree-view.ts`
- [x] T009 [US3] Ensure chevron click still toggles without opening notes in `src/ui/todo-file-tree-view.ts`

## Phase 6: Polish

- [x] T010 Run `specs/004-tree-row-selection/quickstart.md` checks
- [x] T011 Confirm `npm run lint` and `npm run build`

## Notes

- Highlight tracks active editor file only
- Folder row = expand toggle only
