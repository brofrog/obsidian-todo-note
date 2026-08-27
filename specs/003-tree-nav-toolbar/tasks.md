---
description: "Task list for Todo tree nav toolbar parity"
---

# Tasks: Todo tree nav toolbar parity

**Input**: Design documents from `/specs/003-tree-nav-toolbar/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested — manual verification via `quickstart.md` only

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

**Purpose**: Settings + i18n stubs for nav actions

- [x] T001 [P] Extend `TodoNoteSettings` / `DEFAULT_SETTINGS` with `autoReveal: false` and coerce helper in `src/settings.ts`
- [x] T002 [P] Add core i18n label helpers for new-folder / auto-reveal / expand-all / collapse-all in `src/constants.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared create-folder modal and confirm build before UI wiring

**⚠️ CRITICAL**: No user story work until this phase completes

- [x] T003 Create `NewFolderModal` (`Modal` + `Setting` text + submit) in `src/ui/new-folder-modal.ts`
- [x] T004 Confirm `npm run lint` and `npm run build` succeed from repo root

**Checkpoint**: Modal + settings types ready; toolbar wiring can begin

---

## Phase 3: User Story 1 - Familiar nav toolbar actions (Priority: P1) 🎯 MVP

**Goal**: Toolbar shows New folder → Sort → Auto-reveal → Expand/collapse; New folder creates at vault root; expand/collapse toggles all folders; auto-reveal control present (behavior may land fully in US2)

**Independent Test**: Open Todo tree; verify button order/icons; create a root folder; expand/collapse all works; stock Files pane unchanged

### Implementation for User Story 1

- [x] T005 [US1] Rebuild `renderToolbar` in LTR order (new folder, sort, auto-reveal, expand/collapse) with stock icons in `src/ui/todo-file-tree-view.ts`
- [x] T006 [US1] Wire New folder → `NewFolderModal` → `vault.createFolder` + `Notice` on error; refresh tree in `src/ui/todo-file-tree-view.ts`
- [x] T007 [US1] Implement expand/collapse-all toggle (expand if any collapsed; else collapse; swap icon/tooltip) in `src/ui/todo-file-tree-view.ts`
- [x] T008 [US1] Wire auto-reveal button toggle UI (pressed state) + persist `autoReveal` via `saveSettings` in `src/ui/todo-file-tree-view.ts` (reveal logic can be stubbed until US2)

**Checkpoint**: US1 delivers discoverable stock-parity chrome + create + expand/collapse

---

## Phase 4: User Story 2 - Auto-reveal preference (Priority: P2)

**Goal**: When auto-reveal is on, active file expands ancestors and scrolls into view; preference survives reload

**Independent Test**: Enable auto-reveal; switch active notes; reload; toggle state and behavior persist

### Implementation for User Story 2

- [x] T009 [US2] Register `workspace.on('file-open')` via `registerEvent` and implement reveal (expand ancestors + `scrollIntoView`) in `src/ui/todo-file-tree-view.ts`
- [x] T010 [US2] On toggle off→on and view open, immediately reveal current active file when `autoReveal` is true in `src/ui/todo-file-tree-view.ts`
- [x] T011 [P] [US2] Add CSS for auto-reveal pressed/active affordance in `styles.css` if stock-like feedback needs it

**Checkpoint**: US1 + US2 meet auto-reveal persistence and behavior

---

## Phase 5: User Story 3 - Labels match stock (Priority: P3)

**Goal**: Tooltips/aria-labels use core file-explorer i18n strings

**Independent Test**: Compare Todo tree toolbar tooltips with File explorer in the same UI language

### Implementation for User Story 3

- [x] T012 [US3] Ensure all four toolbar controls set `aria-label` / tooltip from `src/constants.ts` helpers (including expand↔collapse swap) in `src/ui/todo-file-tree-view.ts`
- [x] T013 [US3] Spot-check Chinese/English fallbacks via `coreT` in `src/i18n.ts` / `src/constants.ts` (fix gaps only)

**Checkpoint**: Labels align with stock explorer

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verify end-to-end and keep build clean

- [x] T014 Run full `specs/003-tree-nav-toolbar/quickstart.md` checklist in Dev vault
- [x] T015 Confirm `npm run lint` and `npm run build` succeed from repo root

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup** → **Foundational** → **US1 (MVP)** → **US2** → **US3** → **Polish**
- US2 depends on US1 toolbar toggle existing
- US3 can overlap late US1/US2 but easiest after buttons exist

### Parallel Opportunities

- T001 / T002 in parallel
- T011 CSS can parallel T009–T010 once toggle class name is known

### MVP

- Phases 1–3 (US1) deliver usable create + expand/collapse + toolbar layout

---

## Notes

- Do not modify stock File explorer
- New folder parent is always vault root
- Auto-reveal defaults off
