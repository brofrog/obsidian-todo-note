# Contract: Plugin-owned tree labels

**Surface**: Ribbon icon tooltip, command palette entry, left pane title

| Role | English | Chinese (`zh*`) | Other languages |
|------|---------|-----------------|-----------------|
| Open action (ribbon + command) | Open todo note tree | 打开待办笔记树 | English |
| Pane title (`getDisplayText`) | Todo note tree | 待办笔记树 | English |

## Stable technical IDs (unchanged)

| Kind | Value |
|------|--------|
| Command id | `open-todo-file-tree` (plugin-prefixed: `todo-note:open-todo-file-tree`) |
| View type | `todo-note-file-tree` |

## i18n policy (plugin default)

1. Supported locales: `en`, `zh` (all `zh*` → Simplified table).
2. Fallback: English.
3. Core Obsidian strings continue via `coreT` / `coreTKeys` (out of scope here).

## Out of scope

- `manifest.json` description
- Historical specs `001`–`009` wording
- Live label refresh without Obsidian reload after language change
