# Data Model: Todo Tree Sort

**Feature**: `002-todo-tree-sort` | **Date**: 2026-08-26

## SecondarySortRule

Stable string enum persisted in settings:

| Value | Meaning |
|-------|---------|
| `name-asc` | File name A–Z (default) |
| `name-desc` | File name Z–A |
| `mtime-new` | Modified time newest first |
| `mtime-old` | Modified time oldest first |
| `ctime-new` | Created time newest first |
| `ctime-old` | Created time oldest first |

**Validation**: Unknown / missing → coerce to `name-asc`.

## TodoNoteSettings

| Field | Type | Default | Persistence |
|-------|------|---------|-------------|
| `secondarySort` | `SecondarySortRule` | `name-asc` | plugin `data.json` via loadData/saveData |

No other settings keys introduced by this feature.

## NoteSortKey (derived, not stored)

For a note sibling, ordering uses:

1. `completed: boolean` (incomplete before completed)
2. Secondary fields from `TFile`: `basename` / `stat.mtime` / `stat.ctime`
   according to `SecondarySortRule`
3. Tie-break: `path` localeCompare for stability

Folders use only name A–Z among folder siblings (no completion / no
secondary menu).

## TreeNode (unchanged shape from `001`)

`TreeFolderNode` / `TreeNoteNode` as in `src/types.ts`. Sort does not add
fields; it only changes `children` array order when building the tree.

## Relationships

```text
TodoNoteSettings.secondarySort
        │
        ▼
buildVaultTodoTree(app, rule) → TreeFolderNode
        │
        └── each folder.children sorted by compareSiblings(..., rule)
```
