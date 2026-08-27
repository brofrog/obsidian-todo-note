# Contract: Row selection

## Note row

- Element: `.tree-item.is-note > .tree-item-self`
- Click (except checkbox): `openFile` in current leaf policy (`getLeaf(false)`)
- When `node.path === activeFilePath`: add class `is-active` on `.tree-item-self`
- Checkbox: `click`/`change` stopPropagation; no open

## Folder row

- Element: `.tree-item.is-folder > .tree-item-self`
- Click: toggle expand/collapse for that folder path; no `openFile`
- No note `is-active` on folders

## Active sync

- Source: `workspace.getActiveFile()` + `workspace.on('file-open')`
- Non-md / missing from tree: no note row has `is-active`
