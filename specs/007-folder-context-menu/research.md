# Research: Folder context menu

## Decision: Own `Menu` + core items (do not trigger `file-menu`)

- **Decision**: Build `Menu` with core File explorer folder/vault items; **do not**
  `workspace.trigger('file-menu', …)` so third-party injections stay out of scope.
- **Rationale**: Clarify Q1 A; Context7 documents `file-menu` only as an extension hook.
- **Alternatives**: Trigger `file-menu` for automatic plugin items (rejected); call private FileExplorer methods (rejected).

## Decision: Gesture = select folder + `preventDefault` + `showAtMouseEvent`

- **Decision**: On `contextmenu` on folder `.tree-item-self`: select folder, prevent
  browser menu, show Menu at event; do not toggle expand or open notes.
- **Rationale**: FR-005; Context7 `Menu.showAtMouseEvent`.

## Decision: Creates under right-clicked folder

- **Decision**: New note / New folder use that `TFolder` as parent; reuse untitled
  unique naming; post-create open+rename (note) / select+rename (folder).
- **Rationale**: Clarify Q3–Q4 A.
- **Alternatives**: `getNewFileParent` (toolbar only).

## Decision: Destructive = `fileManager.trashFile` (+ confirm when stock does)

- **Decision**: Prefer `app.fileManager.trashFile(folder)` so user trash settings
  apply; use `promptForDeletion` when a permanent-delete path is required by
  stock wording/settings.
- **Rationale**: Context7 FileManager; matches help “Delete” / trash behavior.
- **Alternatives**: Raw `vault.delete` (skips user trash prefs).

## Decision: Rename = existing inline folder rename

- **Decision**: Menu Rename → `beginFolderRename` / `pendingRenamePath` path.
- **Rationale**: Clarify Q4 / FR-003c.

## Decision: Remaining core items via public APIs / commands

- **Decision**: Implement Move (folder suggest + `renameFile`), Copy path / Obsidian
  URL (clipboard), Open in new window (`workspace.getLeaf('window')` / openFile
  patterns), Search-in-folder via documented command id when available; omit or
  gate Canvas/etc. when core plugin disabled. Vault root omits Rename/Delete/Move
  like stock.
- **Rationale**: Full-core intent within public API; document any gap in contracts.
- **Alternatives**: Ship only New/Rename/Delete subset (rejected by clarify A).

## Decision: Generalize untitled folder helper for non-root parents

- **Decision**: `nextUntitledFolderName(parent: TFolder)` (and path) alongside root helper.
- **Rationale**: Context-menu create under arbitrary folder.
