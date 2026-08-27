---
description: "Tasks for todo note tree rename & plugin i18n"
---

# Tasks: Todo note tree rename & plugin i18n

**Input**: Design documents from `/specs/010-todo-note-tree-i18n/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Manual only (quickstart) — no automated test tasks.

**Organization**: By user story; foundational plugin i18n helper first.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1 / US2 / US3
- Include exact file paths

## Phase 1: Setup

**Purpose**: Confirm feature artifacts and touch points

- [x] T001 Confirm feature dir `specs/010-todo-note-tree-i18n/` and agent plan refs point at `plan.md`
- [x] T002 [P] Inventory hardcoded labels in `src/main.ts` and `src/ui/todo-file-tree-view.ts` (`Open todo file tree`, `Todo file tree`)

---

## Phase 2: Foundational — plugin i18n helper

**Purpose**: Default plugin-owned locale policy (en + zh; else English)

**⚠️ CRITICAL**: Label call sites depend on this

- [x] T003 Add `pluginT(en, zh)` (or equivalent) + `getPluginLocale(): 'en' | 'zh'` in `src/i18n.ts` using `getUiLanguage()` (`zh*` → zh, else en)
- [x] T004 [P] Add `getOpenTodoNoteTreeLabel()` and `getTodoNoteTreeTitleLabel()` in `src/constants.ts` using `pluginT` with contract strings

**Checkpoint**: Helpers ready for US1–US3

---

## Phase 3: User Story 1 — Rename visible “file tree” to “note tree” (P1) 🎯 MVP

**Goal**: English surfaces say **todo note tree** / **Open todo note tree**

**Independent Test**: English UI — ribbon, command, pane title use note-tree wording

- [x] T005 [US1] Wire command `name` and ribbon tooltip in `src/main.ts` via `getOpenTodoNoteTreeLabel()` (keep command id stable)
- [x] T006 [US1] Wire `getDisplayText()` in `src/ui/todo-file-tree-view.ts` via `getTodoNoteTreeTitleLabel()`

---

## Phase 4: User Story 2 — Chinese labels (P1)

**Goal**: `zh*` shows **打开待办笔记树** / **待办笔记树**

**Independent Test**: Chinese UI — same three surfaces show confirmed Chinese copy

- [x] T007 [US2] Verify `pluginT` / locale mapping covers `zh`, `zh-cn`, `zh-tw`, `zh_CN` in `src/i18n.ts` (adjust if needed)
- [x] T008 [US2] Confirm Chinese literals in `src/constants.ts` match clarify: `打开待办笔记树`, `待办笔记树`

---

## Phase 5: User Story 3 — Fallback to English (P2)

**Goal**: Non-en/non-zh UI languages show English plugin strings

**Independent Test**: e.g. Japanese UI — three surfaces English

- [x] T009 [US3] Confirm non-zh locale path returns English in `src/i18n.ts` (`pluginT` / `getPluginLocale`)
- [x] T010 [US3] Spot-check no blank/key placeholders from helpers used by `src/main.ts` and `src/ui/todo-file-tree-view.ts`

---

## Phase 6: Polish

- [x] T011 Run `npm run lint && npm run build`
- [ ] T012 [P] Manual pass per `specs/010-todo-note-tree-i18n/quickstart.md` (en / zh / fallback)

## Dependencies

- Phase 2 before Phase 3–5
- US1 (T005–T006) delivers MVP rename; US2/US3 validate locale policy on same wires
- T011 after implementation tasks

## Parallel opportunities

- T002 ∥ T001
- T004 after T003 (or same PR sequentially)
- T007 ∥ T008 after helpers exist
- T012 ∥ documentation review

## Implementation strategy

1. MVP: T003–T006 (helper + English note-tree labels)
2. Validate zh + fallback (T007–T010)
3. Lint/build + quickstart (T011–T012)
