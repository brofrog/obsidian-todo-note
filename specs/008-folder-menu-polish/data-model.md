# Data Model

Ephemeral only:

| Concept | Source |
|---------|--------|
| Folder bookmark | Bookmarks plugin items where `type === 'folder'` and `path` matches |
| Search query | `path:"{folder.path}"` (root: `path:""` or empty path form) |
