# Contract: Todo tree sort menu

## Surface

- **Location**: In-pane toolbar at top of todo tree content (nav-header style), not stock explorer.
- **Icon**: Lucide `arrow-up-narrow-wide` (same family as file explorer sort).
- **Tooltip**: Same as stock File Explorer — core i18n key
  `plugins.file-explorer.action-change-sort` (EN fallback: `Change sort order`).

## Behavior

1. Click opens an Obsidian `Menu` listing exactly six rules, using the same
   core i18n keys / order as the stock File Explorer sort menu:
   - `plugins.file-explorer.label-sort-a-to-z`
   - `plugins.file-explorer.label-sort-z-to-a`
   - `plugins.file-explorer.label-sort-new-to-old`
   - `plugins.file-explorer.label-sort-old-to-new`
   - `plugins.file-explorer.label-sort-created-old-to-new`
   - `plugins.file-explorer.label-sort-created-new-to-old`
2. Selecting a rule:
   - Persists via plugin `saveData`
   - Immediately reorders the visible tree
   - Marks the active option in the menu on subsequent opens
3. Does not affect the default file explorer sort UI.

## Persistence

- Key: `secondarySort` in plugin data
- Default: `name-asc` when absent or invalid
