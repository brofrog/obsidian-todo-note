# Contract: Frontmatter completion

## Key

| Key | Type | Meaning |
|-----|------|---------|
| `todo-note-completed` | boolean | `true` = complete; absent or not `true` = incomplete |

## Write API (plugin-internal)

- **Must use**: `app.fileManager.processFrontMatter(file, fm => { ... })`
- **Complete**: `fm['todo-note-completed'] = true`
- **Incomplete**: `delete fm['todo-note-completed']` (preferred) or set `false`
- **Must not**: use ad-hoc full-file rewrite for frontmatter-only updates

## Read API (plugin-internal)

- Prefer `app.metadataCache.getFileCache(file)?.frontmatter?.['todo-note-completed'] === true`
- After external edits, rely on `metadataCache.on('changed')` to refresh UI

## Compatibility

- Key name is stable after first release (constitution: stable settings/ids).
- Not a public HTTP API; contract is for vault portability and tests.
