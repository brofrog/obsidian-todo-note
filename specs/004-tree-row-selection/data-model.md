# Data Model: Todo tree row selection

## View-local state

| Field | Type | Notes |
|-------|------|-------|
| `activeFilePath` | `string \| null` | Path of workspace active markdown file when present in tree intent; cleared when active file is null/non-md |

No plugin settings changes.

## Transitions

```text
file-open(file) → activeFilePath = file?.path ?? null → syncActiveHighlight()
note row click → openFile(note) → file-open → highlight
folder row click → toggle expanded → renderTree (highlight reapplied)
renderTree → apply is-active from activeFilePath on note selves
```
