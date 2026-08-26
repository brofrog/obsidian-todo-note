# Contract: Commands & entry points

## Command

| ID | Name (UI) | Behavior |
|----|-----------|----------|
| `todo-note:open-todo-file-tree` | Open todo file tree | Ensure/reveal left sidebar leaf of view type `todo-note-file-tree` |

IDs MUST remain stable after release.

## Ribbon

- One ribbon icon that invokes the same open/reveal behavior as the command.
- Replaces sample-plugin “dice / notice” ribbon.

## Non-goals

- No command to bulk-complete notes in v1.
- No command that modifies the default file explorer.
