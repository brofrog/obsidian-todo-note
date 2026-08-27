# Data Model: Plugin-owned labels

## Entities

### PluginLocale

| Field | Description |
|-------|-------------|
| code | Resolved bucket: `en` or `zh` |
| rule | If UI language primary tag is `zh` → `zh`; else `en` |

### PluginString

| Field | Description |
|-------|-------------|
| id | Stable key, e.g. `open-todo-note-tree`, `todo-note-tree-title` |
| en | English baseline |
| zh | Simplified Chinese (used for all `zh*`) |

## Validation

- Every plugin-owned string used in UI MUST have non-empty `en`.
- Missing `zh` MAY fall back to `en` (defensive); this feature supplies both.
- Unsupported UI languages MUST resolve to `en` values.

## Relationships

- Ribbon tooltip and command `name` share the same `open-todo-note-tree` string.
- Pane title uses `todo-note-tree-title` only.

## State

Stateless — no persistence; computed from current Obsidian UI language at read time.
