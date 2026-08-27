# Research: Todo note tree rename & plugin i18n

## 1. Plugin-owned vs core Obsidian i18n

- **Decision**: Keep `coreT` / `coreTKeys` for Obsidian catalog strings; add
  `pluginT(en, zh)` (or keyed table) for plugin-authored copy with en/zh and
  English fallback.
- **Rationale**: Core keys (File explorer menus) must not go through a custom
  zh table. Plugin product names are not in Obsidian’s catalog.
- **Alternatives considered**: Ship full i18next resources for the plugin —
  overkill for two strings; reuse `coreTKeys` reverse-lookup — cannot find
  plugin-specific English that is not in the catalog.

## 2. Locale detection

- **Decision**: Reuse `getUiLanguage()` (Obsidian `getLanguage()` then
  i18next). Treat primary tag `zh` (any region, `_` or `-`) as Chinese;
  everything else → English strings.
- **Rationale**: Matches clarify answers; consistent with existing helpers.
- **Alternatives considered**: Separate `zh-tw` Traditional table — rejected
  (clarify A); detect only exact `zh` / `zh-cn` — rejected (clarify A).

## 3. Stable IDs vs display names

- **Decision**: Leave `open-todo-file-tree` command id and
  `todo-note-file-tree` view type unchanged; only `name` / tooltip /
  `getDisplayText()` change.
- **Rationale**: Constitution + FR-008 — stable IDs after registration;
  workspace layout restores by view type.
- **Alternatives considered**: Rename ids to `*-note-tree` — breaks existing
  layouts/commands for no user-visible gain.

## 4. When labels are read

- **Decision**: Resolve strings at registration (`addCommand` / `addRibbonIcon`)
  and in `getDisplayText()` when Obsidian asks. No live re-bind on language
  change without reload (Obsidian typically reloads plugins after language
  switch).
- **Rationale**: Simplest; matches Obsidian UX.
- **Alternatives considered**: Listen for language changes and mutate ribbon —
  undocumented / fragile; deferred.

## 5. Chinese copy

- **Decision**: Title `待办笔记树`; open `打开待办笔记树` (clarify Q1).
- **Rationale**: User-confirmed.
- **Alternatives considered**: “Todo 笔记树” / “待办笔记列表” — rejected.
