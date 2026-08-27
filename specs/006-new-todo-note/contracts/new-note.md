# Contract: New note toolbar

Order LTR: **New note** → New folder → Sort → Auto-reveal → Expand/collapse

1. parent = `getNewFileParent(active?.path ?? '')`
2. path = unique `Untitled.md` / `Untitled 1.md` under parent
3. `vault.create(path, '')`
4. expand ancestors; open file; inline rename on note row
