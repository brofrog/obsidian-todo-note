# Contract: Untitled folder create

## Input

- Toolbar **New folder** click

## Algorithm

1. `base = coreT('plugins.file-explorer.label-untitled-folder', 'Untitled')`
2. If no vault-root child name equals `base` (case-insensitive) → use `base`
3. Else for `n = 1, 2, …` try `base + ' ' + n` until free
4. `await vault.createFolder(name)`
5. On error → `Notice`; on success → tree refresh

## Non-goals

- Name modal
- Inline rename after create
- Non-root parent
