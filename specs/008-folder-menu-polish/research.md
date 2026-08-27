# Research

## Decision: Remove New canvas / New database

- **Decision**: Omit those items entirely from Todo folder menu.
- **Rationale**: User request #1 / FR-001.

## Decision: Native menu on desktop for side submenu

- **Decision**: `menu.setUseNativeMenu(true)` on desktop; keep DOM on mobile.
- **Rationale**: Clarify Q2 A; Context7 `setUseNativeMenu`; stock side flyout.
- **Alternatives**: Custom DOM positioning (fragile).

## Decision: Multi-key i18n + locale fallbacks

- **Decision**: Resolve labels via `coreT` trying known core keys; if unresolved and UI language is `zh*`, use stock Chinese strings from File explorer; else English stock fallbacks.
- **Rationale**: User #2 — only create items were localized because keys were wrong.

## Decision: Search via global-search.openGlobalSearch

- **Decision**: Prefer `internalPlugins.getEnabledPluginById('global-search').openGlobalSearch(query)` with `path:"<folder>"`; fallback: open search leaf + setQuery if present.
- **Rationale**: User #4 — top Search with path scope.

## Decision: Bookmark state + stock add/edit UI

- **Decision**: Detect folder bookmark via `getBookmarks()` / `items` tree (`type==='folder' && path===folder.path`). Not bookmarked → localized Bookmark → call Bookmarks create/add modal API. Bookmarked → Edit bookmark → edit modal for that item. Probe instance methods (`createBookmark`, `editBookmark`, `openBookmarkModal`, …) with safe fallbacks.
- **Rationale**: Clarify Q1 A; user #5.
