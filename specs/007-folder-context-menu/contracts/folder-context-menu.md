# Contract: Folder context menu

## Gesture

1. `contextmenu` on folder (or vault-root) row self.
2. Select that folder; `preventDefault` / `stopPropagation`.
3. Show core Menu at mouse (no browser menu; no expand toggle; no note open).

## Core items (folder, non-root) — order matches stock File explorer

Exact labels via core i18n (`plugins.file-explorer.*` / related) with English fallbacks.

Typical set (verify against current Obsidian UI when implementing):

1. New note → create `.md` under folder → open + inline rename  
2. New folder → create child folder → select + inline rename  
3. Rename → inline rename  
4. Move file to… → pick destination folder → `fileManager.renameFile`  
5. Search in folder → stock-equivalent command/API when available  
6. Copy Obsidian URL / Copy path (as stock shows)  
7. Open in new window (as stock shows)  
8. Delete / Move to trash → `trashFile` / `promptForDeletion` per stock  

Separators match stock grouping.

## Vault root

Same builder with root-specific omissions (no Rename / Delete / Move) matching stock vault menu.

## Explicit non-goals

- Note-row menus  
- Third-party `file-menu` injections  
- Changing toolbar New note/folder parent rules  
