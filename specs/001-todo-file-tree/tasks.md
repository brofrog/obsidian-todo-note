---
description: "Task list for Todo File Tree implementation"
---

# Tasks: Todo File Tree

**Input**: Design documents from `/specs/001-todo-file-tree/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested in spec — manual verification via `quickstart.md` only

**Organization**: Tasks grouped by user story for independent implementation and testing

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete dependencies)
- **[Story]**: [US1]–[US4] for user-story phases only
- Include exact file paths in descriptions

## Path Conventions

- Plugin source: `src/` at repo root; artifacts `manifest.json`, `styles.css`, `main.js`
- Local dig: `~/Documents/Obsidian/Dev/.obsidian/plugins/todo-note` → repo root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Align repo layout with the implementation plan

- [x] T001 Create directories `src/completion/`, `src/tree/`, `src/ui/`, `src/commands/` per `specs/001-todo-file-tree/plan.md`
- [x] T002 [P] Add stable constants (`VIEW_TYPE`, frontmatter key `todo-note-completed`, command id) in `src/constants.ts`
- [x] T003 [P] Add tree/completion TypeScript types in `src/types.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared modules and plugin registration required before any user story UI

**⚠️ CRITICAL**: No user story work until this phase completes

- [x] T004 Implement vault tree builder (folders + `.md` only; skip dot-folders; keep empty folders) in `src/tree/vault-tree.ts`
- [x] T005 [P] Implement frontmatter completion read/write via `FileManager.processFrontMatter` / `MetadataCache` in `src/completion/frontmatter.ts`
- [x] T006 Create `TodoFileTreeView` `ItemView` skeleton (`getViewType`, `getDisplayText`, empty `onOpen`) in `src/ui/todo-file-tree-view.ts`
- [x] T007 [P] Implement open/reveal left leaf helper in `src/commands/open-todo-tree.ts`
- [x] T008 Register view, command `todo-note:open-todo-file-tree`, and ribbon in `src/main.ts` (replace sample notice ribbon; keep `onload` light)
- [x] T009 Confirm `npm run lint` and `npm run build` succeed from repo root

**Checkpoint**: Foundation ready — user stories can proceed

---

## Phase 3: User Story 1 - Browse notes with completion checkboxes (Priority: P1) 🎯 MVP

**Goal**: Left todo file tree lists folders + Markdown notes with checkboxes reflecting current completion (read-only display); default explorer unchanged

**Independent Test**: Open tree via ribbon/command; see hierarchy; unchecked notes look normal; empty folders visible; `.obsidian`/non-md hidden; enabling plugin does not force-open the tree

### Implementation for User Story 1

- [x] T010 [US1] Render folder expand/collapse and note rows with checkboxes from `vault-tree` + frontmatter read in `src/ui/todo-file-tree-view.ts`
- [x] T011 [US1] Apply empty-vault empty state and list empty folders in `src/ui/todo-file-tree-view.ts`
- [x] T012 [P] [US1] Add base tree layout CSS (rows, indent, checkbox spacing) in `styles.css`

**Checkpoint**: US1 browsable independently (toggle write can still be stubbed/no-op until US2)

---

## Phase 4: User Story 2 - Toggle note completion (Priority: P1)

**Goal**: Checkbox toggles completion; muted title when complete; persists via frontmatter across reload

**Independent Test**: Check/uncheck → muted/normal; reload Obsidian → state remains; Properties panel not promoted; default explorer still stock

### Implementation for User Story 2

- [x] T013 [US2] Wire checkbox click to set/delete `todo-note-completed` through `src/completion/frontmatter.ts` in `src/ui/todo-file-tree-view.ts`
- [x] T014 [US2] Apply/remove muted completed title class on toggle and initial render in `src/ui/todo-file-tree-view.ts`
- [x] T015 [P] [US2] Add `.todo-note-completed` muted/gray title styles in `styles.css`

**Checkpoint**: US1 + US2 deliver core MVP value

---

## Phase 5: User Story 3 - Open a note from the todo tree (Priority: P2)

**Goal**: Click note title opens note; checkbox click does not open note

**Independent Test**: Title click opens editor; checkbox only toggles completion

### Implementation for User Story 3

- [x] T016 [US3] Open note on title click (`openFile` / equivalent) in `src/ui/todo-file-tree-view.ts`
- [x] T017 [US3] Stop checkbox click from bubbling to open-note handlers in `src/ui/todo-file-tree-view.ts`

**Checkpoint**: Tree is a usable navigation surface

---

## Phase 6: User Story 4 - Stay in sync with vault file changes (Priority: P2)

**Goal**: Tree updates on create/rename/move/delete; completion follows the note; metadata changes refresh rows

**Independent Test**: Create/rename/move/delete notes with tree open; completed note stays completed after rename; no manual refresh

### Implementation for User Story 4

- [x] T018 [US4] Register debounced vault `create`/`delete`/`rename` listeners via `this.registerEvent` (prefer `onLayoutReady` for create) in `src/ui/todo-file-tree-view.ts` or `src/main.ts` as designed
- [x] T019 [US4] Register debounced `metadataCache.on('changed')` to refresh completion display in `src/ui/todo-file-tree-view.ts`
- [x] T020 [US4] Rebuild or patch tree safely on events without leaking listeners on view close in `src/ui/todo-file-tree-view.ts`

**Checkpoint**: All four user stories independently demonstrable

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Cleanup and dig-vault validation

- [x] T021 Remove obsolete sample-plugin modal/notice/settings demo code unused by todo tree from `src/main.ts` and `src/settings.ts` (keep only what remains needed)
- [x] T022 [P] Align `styles.css` with final tree/checkbox/muted visuals (mobile-safe spacing)
- [x] T023 Run `npm run lint` and `npm run build` at repo root
- [ ] T024 Execute manual smoke checklist in `specs/001-todo-file-tree/quickstart.md` against Dev vault (still required after review fixes: scroll-preserving refresh, gutter alignment, single completed source)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Start immediately
- **Foundational (Phase 2)**: After Setup — **blocks** all user stories
- **US1 (Phase 3)**: After Foundational — MVP browse
- **US2 (Phase 4)**: After US1 view render (shares `todo-file-tree-view.ts`)
- **US3 (Phase 5)**: After US1 (ideally after US2 so checkbox vs title click both exist)
- **US4 (Phase 6)**: After US1 (needs live tree); best after US2 for completion refresh
- **Polish (Phase 7)**: After desired stories complete

### User Story Dependencies

- **US1 (P1)**: After Foundational only
- **US2 (P1)**: After US1 render path
- **US3 (P2)**: After US1; coordinate click handlers with US2
- **US4 (P2)**: After US1; pairs with US2 for metadata refresh of completion

### Parallel Opportunities

- T002/T003 in parallel during Setup
- T005/T007 in parallel during Foundational (after T004/T006 as needed)
- T012 and T015 CSS tasks parallel to their story JS when files don’t conflict
- US3 title-open can start once US1 rows exist; finish click isolation with US2

---

## Parallel Example: Foundational

```bash
Task: "Implement frontmatter completion read/write in src/completion/frontmatter.ts"
Task: "Implement open/reveal left leaf helper in src/commands/open-todo-tree.ts"
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Phase 1 Setup → Phase 2 Foundational
2. Phase 3 US1 browse → validate in Dev vault
3. Phase 4 US2 toggle + persist → **MVP demo**
4. Then US3 open + US4 sync → Polish

### Incremental Delivery

1. Setup + Foundational
2. US1 → browse demo
3. US2 → completion MVP
4. US3 → navigation
5. US4 → live sync
6. Polish + quickstart.md

---

## Notes

- No automated test tasks (not requested in spec)
- Manual acceptance: `specs/001-todo-file-tree/quickstart.md`
- Context7 `/obsidianmd/obsidian-developer-docs` for API details during implement
- Suggested next command: `/speckit-implement`
