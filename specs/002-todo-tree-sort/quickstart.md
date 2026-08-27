# Quickstart: Todo Tree Sort

## Build

```bash
npm install
npm run build
```

## Local Obsidian

Symlink (if not already):

```bash
ln -sfn "$(pwd)" ~/Documents/Obsidian/Dev/.obsidian/plugins/todo-note
```

Reload Obsidian → enable **Todo Note** → open todo file tree.

## Verify sort

1. Open a folder with mixed incomplete/completed notes and subfolders.
2. Confirm: folders on top (A–Z), then incomplete notes, then completed.
3. Click the sort action in the todo tree header; switch name A–Z ↔ Z–A;
   only within-group note order changes; incomplete stay above completed.
4. Try modified / created time options; order updates within 1s.
5. Reload Obsidian; last secondary sort remains selected and applied.
6. Open default file explorer; its sort menu still works independently.
