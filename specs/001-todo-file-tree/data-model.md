# Data Model: Todo File Tree

## Entities

### NoteCompletion

Logical completion flag for one Markdown note.

| Field | Type | Rules |
|-------|------|-------|
| note | Markdown `TFile` | Must be `.md` in vault |
| completed | boolean | `true` iff frontmatter `todo-note-completed` is boolean `true` |
| storage | frontmatter key `todo-note-completed` | Write via `processFrontMatter`; incomplete preferred as key absent |

**Identity**: The note file itself. Rename/move keep completion because
metadata lives on the file. Copy creates a new file that inherits YAML if the
user copied content including frontmatter (acceptable).

**Transitions**:

```text
incomplete --(check)--> complete   (set todo-note-completed: true)
complete   --(uncheck)--> incomplete (delete key or set false)
missing/invalid key --> treat as incomplete
```

### TreeFolderNode

| Field | Type | Rules |
|-------|------|-------|
| path | string | Vault path of folder |
| name | string | Display name |
| children | (TreeFolderNode \| TreeNoteNode)[] | Folders + md notes only |
| expanded | boolean | UI state in view (default collapsed for nested; root may start expanded) |

Empty folders remain as nodes with empty `children` of notes (may still have
subfolders).

### TreeNoteNode

| Field | Type | Rules |
|-------|------|-------|
| path | string | Vault path |
| name | string | Basename without `.md` for display |
| file | TFile | Reference for open / frontmatter |
| completed | boolean | From NoteCompletion |

### TodoFileTreeViewState

| Field | Type | Rules |
|-------|------|-------|
| viewType | `todo-note-file-tree` | Stable view type id |
| expandMap | optional Record&lt;path, boolean&gt; | Optional later; v1 may rely on in-memory only |

## Validation

- Never write completion frontmatter to non-Markdown files.
- Ignore / do not display paths under `.obsidian` or other dot-folders.
- Orphan keys on deleted notes disappear with the file (no separate store).

## Relationships

```text
Vault
 └── TreeFolderNode (root)
      ├── TreeFolderNode*
      └── TreeNoteNode* ——has——> NoteCompletion (frontmatter)
```
