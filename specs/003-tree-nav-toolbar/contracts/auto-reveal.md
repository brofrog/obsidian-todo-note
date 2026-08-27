# Contract: Auto-reveal

**Feature**: `003-tree-nav-toolbar`  
**Surface**: Todo file tree + plugin settings

## Settings

```json
{
  "secondarySort": "name-asc",
  "autoReveal": false
}
```

- `autoReveal` default: `false`
- Persisted with existing `saveData` / `loadData`

## Behavior

When `autoReveal === true`:

1. Listen to `workspace.on('file-open', (file) => …)` (registered safely).
2. If `file` is null or not shown in the Todo tree → no-op.
3. Else expand all ancestor folder keys into `expanded`, rebuild tree, scroll
   the note row (`[data-path="<path>"]`) into view within the tree scroller.

When toggled from off → on: immediately attempt reveal of the current active
file.

When `autoReveal === false`: ignore file-open for reveal (listener may stay
registered but must early-return).
