# Quickstart: Todo tree nav toolbar

**Feature**: `003-tree-nav-toolbar` | **Date**: 2026-08-26

## Build & load

```bash
npm install
npm run build
```

Symlink or copy `main.js`, `manifest.json`, `styles.css` into
`~/Documents/Obsidian/Dev/.obsidian/plugins/todo-note/` (or your Dev vault),
then reload Obsidian and enable **Todo Note**.

## Manual checks

1. Open **Todo file tree**. Toolbar LTR: folder-plus, sort, gallery-vertical,
   chevrons-up-down.
2. **New folder**: enter a unique name → folder appears at vault root in the
   tree; duplicate name shows an error Notice.
3. **Auto-reveal**: starts off. Enable it → open a nested markdown note →
   ancestors expand and the note row scrolls into view. Reload Obsidian →
   toggle still on.
4. **Expand/collapse**: with some folders collapsed, click → all expand and
   icon/tooltip switch to collapse. Click again → collapse behavior; icon
   switches back.
5. Confirm stock **Files** pane toolbar is unchanged.
6. `npm run lint && npm run build` succeeds.
