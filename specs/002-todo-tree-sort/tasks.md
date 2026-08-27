---
description: "Task list for Todo Tree Sort implementation"
---

# Tasks: Todo Tree Sort

**Input**: Design documents from `/specs/002-todo-tree-sort/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested in spec — manual verification via `quickstart.md` only

**Organization**: Tasks grouped by user story for independent implementation and testing

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete dependencies)
- **[Story]**: [US1]–[US3] for user-story phases only
- Include exact file paths in descriptions

## Path Conventions

- Plugin source: `src/` at repo root; artifacts `manifest.json`, `styles.css`, `main.js`
- Local dig: `~/Documents/Obsidian/Dev/.obsidian/plugins/todo-note` → repo root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Align types/settings stubs with the plan

- [x] T001 [P] Add `SecondarySortRule` union and related exports in `src/types.ts`
- [x] T002 [P] Add sort rule id/label constants (six options) in `src/constants.ts`
- [x] T003 Create `src/settings.ts` with `TodoNoteSettings`, `DEFAULT_SETTINGS` (`secondarySort: 'name-asc'`), and coerce/validate helper

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Settings persistence and pure sort comparator before UI stories

**⚠️ CRITICAL**: No user story work until this phase completes

- [x] T004 Wire `loadData`/`saveData` on `TodoNotePlugin` (`settings` field + `loadSettings`/`saveSettings`) in `src/main.ts`
- [x] T005 Pass plugin instance into `TodoFileTreeView` factory in `src/main.ts` so the view can read/write sort preference
- [x] T006 Implement `compareSiblings` / note secondary compare (folders first, completion groups, six rules, path tie-break) in `src/tree/sort.ts`
- [x] T007 Parameterize `buildVaultTodoTree(app, rule)` to sort children via `src/tree/sort.ts` in `src/tree/vault-tree.ts`
- [x] T008 Confirm `npm run lint` and `npm run build` succeed from repo root

**Checkpoint**: Foundation ready — sort can be driven by a hardcoded rule until US1 menu lands

---

## Phase 3: User Story 1 - Sort menu on todo file tree (Priority: P1) 🎯 MVP

**Goal**: Header sort control lists six secondary rules; selection persists and reorders notes within folders (completion grouping may still be incomplete until US2)

**Independent Test**: Open todo tree; sort action visible; change name A–Z ↔ Z–A; reload restores last choice; stock explorer sort unchanged

### Implementation for User Story 1

- [x] T009 [US1] Add header `addAction` + `Menu` with six sort options and active-state indicator in `src/ui/todo-file-tree-view.ts`
- [x] T010 [US1] On menu select: update `secondarySort`, `saveSettings`, rebuild tree with scroll preserve in `src/ui/todo-file-tree-view.ts`
- [x] T011 [US1] Call `buildVaultTodoTree` with current `plugin.settings.secondarySort` on every render in `src/ui/todo-file-tree-view.ts`

**Checkpoint**: US1 delivers discoverable, persisted secondary sort

---

## Phase 4: User Story 2 - Completion-first ordering (Priority: P1)

**Goal**: Incomplete notes always above completed within a folder; menu only orders within each group

**Independent Test**: Mixed folder shows all incomplete above all completed; changing menu keeps grouping; toggle completion moves note to correct group

### Implementation for User Story 2

- [x] T012 [US2] Ensure `compareSiblings` applies completion before secondary rule for notes in `src/tree/sort.ts`
- [x] T013 [US2] Verify remount after checkbox toggle / metadata change re-applies completion-first order in `src/ui/todo-file-tree-view.ts` (adjust only if current refresh path skips rebuild)

**Checkpoint**: US1 + US2 meet primary product differentiator

---

## Phase 5: User Story 3 - Folders stay navigational (Priority: P2)

**Goal**: Under same parent, all folders above all notes; folders name A–Z; no completion grouping on folders

**Independent Test**: Parent with subfolders + notes shows folders first A–Z; notes below use completion + menu

### Implementation for User Story 3

- [x] T014 [US3] Confirm folder-before-note and folder name A–Z in `src/tree/sort.ts` (tighten tests/comments if needed)
- [x] T015 [P] [US3] Optional minimal CSS for sort action affordance only if needed in `styles.css`

**Checkpoint**: Tree navigation remains predictable

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Quality gate and manual acceptance

- [x] T016 Run `npm run lint` and `npm run build`; fix any issues
- [x] T017 Manual pass of `specs/002-todo-tree-sort/quickstart.md` in Dev vault (incl. stock explorer unchanged)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** → **Phase 2** → **US1 (Phase 3)** → **US2 (Phase 4)** → **US3 (Phase 5)** → **Polish**
- US2 depends on comparator from Phase 2; US1 menu can land before US2 polish but tree must already call `buildVaultTodoTree(app, rule)`

### User Story Dependencies

- **US1**: Needs Phase 2 (settings + parameterized tree)
- **US2**: Needs Phase 2 comparator; validated after US1 menu drives rule changes
- **US3**: Mostly satisfied by Phase 2 comparator; verify after US1/US2

### Parallel Opportunities

- T001 ∥ T002
- T014 verification ∥ T015 CSS

### Implementation Strategy

1. Complete Phase 1–2 (settings + `sort.ts` + vault-tree param)
2. Ship US1 menu (MVP: secondary sort visible + persisted)
3. Lock US2 completion-first behavior
4. Confirm US3 folders-first; polish + quickstart

**MVP scope**: Phase 1–3 (US1) with completion-first already in comparator from T006/T012
