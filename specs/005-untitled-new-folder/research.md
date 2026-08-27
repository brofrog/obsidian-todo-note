# Research: Untitled new folder

**Feature**: `005-untitled-new-folder` | **Date**: 2026-08-26

## Decision: No modal; create immediately

- **Decision**: Toolbar New folder calls create helper directly.
- **Rationale**: User request; FR-001 / FR-007.
- **Alternatives**: Keep modal (rejected).

## Decision: Localize via core `label-untitled-folder`

- **Decision**: `coreT('plugins.file-explorer.label-untitled-folder', 'Untitled')`.
- **Rationale**: Stock File explorer `labelUntitledFolder`; FR-002 / US3.
- **Alternatives**: Hard-coded 未命名 (rejected).

## Decision: Unique names `Base`, `Base 1`, `Base 2`, …

- **Decision**: Match stock `getAvailablePath` spacing; implement ourselves because
  `Vault.getAvailablePath` is not in public `obsidian.d.ts`.
- **Rationale**: Clarify Q1; avoid undocumented API dependence.
- **Alternatives**: Call undocumented `getAvailablePath` (rejected for typing/stability);
  no-space `Base1` (rejected by Q1).

## Decision: Case-insensitive collision check at vault root

- **Decision**: Treat a name as taken if any root child matches case-insensitively.
- **Rationale**: Align with stock insensitive path checks on some platforms.
- **Alternatives**: Exact `getAbstractFileByPath` only (weaker on case-insensitive FS).
