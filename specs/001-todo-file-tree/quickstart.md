# Quickstart: Todo File Tree (local dig)

## Prerequisites

- Node 18+ (`nvm use v23.1.0` on this machine)
- Obsidian with vault `~/Documents/Obsidian/Dev`
- Symlink already set:
  `~/Documents/Obsidian/Dev/.obsidian/plugins/todo-note` → repo root

## Build & run

```bash
cd /Users/zy/Dev/works/todo-note
nvm use v23.1.0
npm install
npm run dev
```

Reload Obsidian (or Hot-Reload). Enable **todo-note** if needed.

## Manual acceptance smoke

1. Click ribbon / run command **Open todo file tree** — left pane shows folders + `.md` notes; default explorer unchanged.
2. Check a note — title mutes; YAML gains `todo-note-completed: true`.
3. Uncheck — title normal; key removed or false.
4. Click title — note opens; checkbox click does not open.
5. Reload Obsidian — completion states remain.
6. Rename/move a completed note in core explorer — still completed in todo tree.
7. Confirm `.obsidian` and non-md files are not listed; empty folders are.

## Lint / production build

```bash
npm run lint
npm run build
```
