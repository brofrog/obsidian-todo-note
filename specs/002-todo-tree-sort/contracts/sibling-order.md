# Contract: Per-folder sibling order

## Scope

Ordering applies to **direct children** of each folder (including vault root),
not a vault-wide flat list.

## Priority (highest first)

1. **Kind**: folders before notes
2. **Folders**: name A–Z (`localeCompare`, base sensitivity)
3. **Notes — completion**: incomplete before completed
4. **Notes — secondary**: active `SecondarySortRule`
5. **Tie-break**: note `path` string compare for stability

## Secondary rules

| Rule | Compare |
|------|---------|
| `name-asc` | `basename` localeCompare ascending |
| `name-desc` | `basename` localeCompare descending |
| `mtime-new` | `stat.mtime` descending |
| `mtime-old` | `stat.mtime` ascending |
| `ctime-new` | `stat.ctime` descending |
| `ctime-old` | `stat.ctime` ascending |

## Non-goals

- Manual drag reorder
- Changing stock explorer sort
- Sorting non-Markdown attachments (still omitted from tree)
