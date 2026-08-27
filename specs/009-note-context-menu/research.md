# Research

## Decision: Mirror folder-menu polish patterns

- Native `setUseNativeMenu(true)` on desktop for Copy path side submenu.
- coreTKeys + zh/en fallbacks.
- Bookmarks: trigger `file-menu` and invoke Bookmarks item click.
- Omit Merge + Version history (clarify / user).

## Decision: Open targets

- New tab → `getLeaf('tab')`
- New tab group → `getLeaf('split')` (clarify A)
- New window → `getLeaf('window')`

## Decision: Copy path submenu for notes

- Obsidian URL + vault-relative + absolute (screenshot; folders had two; notes have three).
