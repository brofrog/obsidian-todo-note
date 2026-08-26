# Contract: Todo file tree view (UI)

## View type

| Constant | Value |
|----------|-------|
| View type id | `todo-note-file-tree` |
| Display text | Todo file tree |

## Layout

- Left sidebar leaf (`ensureSideLeaf(..., 'left', ...)` or equivalent).
- Does not replace or patch the core file explorer view.

## Row behaviors

| Target | Action | Result |
|--------|--------|--------|
| Folder chevron / row | click | Expand/collapse children |
| Note checkbox | click | Toggle `todo-note-completed`; update muted title; do not open note |
| Note title | click | Open note in editor (`openLinkText` / `getLeaf().openFile`) |

## Visual

- Completed note title: muted/gray (CSS class e.g. `.todo-note-completed`).
- Incomplete: default text color.
- Empty vault: empty-state message, no error throw.

## Contents

- Show: folders (including empty) + `.md` notes.
- Hide: non-Markdown files; `.obsidian` and other dot-prefixed folders.

## Sync

- Reflect create/delete/rename of folders/notes without manual refresh.
- Reflect frontmatter completion changes (including other device sync after cache update).
