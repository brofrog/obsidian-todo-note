# Data Model

No new persisted settings.

## Ephemeral

| Field | Meaning |
|-------|---------|
| Context target | `TFolder` under the right-clicked row (vault root = `vault.getRoot()`) |
| Selection | `selectedFolderPath` updated to target before menu shows |
| Pending rename | Existing `pendingRenamePath` / `renameSession` after New/Rename |

## Validation

- Target folder must still exist when an action runs; else Notice + no-op.
- Unique untitled names case-insensitive among parent children.
