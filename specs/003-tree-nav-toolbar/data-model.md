# Data Model: Todo tree nav toolbar

**Feature**: `003-tree-nav-toolbar` | **Date**: 2026-08-26

## Entities

### TodoNoteSettings (extended)

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `secondarySort` | `SecondarySortRule` | `'name-asc'` | Existing (002) |
| `autoReveal` | `boolean` | `false` | New; FR-004 / Q4 |

**Validation**: Coerce unknown `autoReveal` with `Boolean(value)` only when
`typeof value === 'boolean'`; otherwise default `false`.

### Folder expand state (view-local)

| Field | Type | Notes |
|-------|------|-------|
| `expanded` | `Set<string>` | Existing; path keys (`'/'` for vault root). Updated by per-folder chevron, expand/collapse all, and auto-reveal. |

### New folder request (ephemeral)

| Field | Type | Notes |
|-------|------|-------|
| `name` | `string` | Trimmed; non-empty; must be a single path segment (reject `/` and `..`) |
| `parent` | always vault root | Clarified Q5 |

## State transitions

### Auto-reveal

```text
[off] --toolbar toggle--> [on]  → save settings; reveal active file if any
[on]  --toolbar toggle--> [off] → save settings; stop reacting to file-open
```

### Expand/collapse all

```text
if ∃ folder in tree with path ∉ expanded (except decide root policy):
  → add all folder paths to expanded; icon = collapse-all
else:
  → collapse per research (keep `/` expanded or clear all); icon = expand-all
```

### New folder

```text
idle → modal open → submit valid name → vault.createFolder → tree refresh
                  → cancel / invalid → idle (Notice on error)
```

## Relationships

- Settings `autoReveal` gates reveal behavior in `TodoFileTreeView`.
- Expand set is not persisted (same as today); only `autoReveal` and sort persist.
