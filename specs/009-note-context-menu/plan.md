# Implementation Plan: Note context menu

**Branch**: `009-note-context-menu` | **Date**: 2026-08-27 | **Spec**: [spec.md](./spec.md)

## Summary

Add stock-parity **note** right-click menu on Todo tree rows (minus Merge and
Version history). Reuse folder-menu patterns: native desktop menus, coreTKeys
i18n, Bookmarks via `file-menu` click capture, FileManager trash/rename/move,
inline note rename.

## Technical Context

**Language/Version**: TypeScript · Obsidian ≥ 1.8.7  
**Primary Dependencies**: Menu, Workspace.getLeaf, FileManager, Vault.copy  
**Testing**: Manual quickstart; lint/build  

## Constitution Check

Pass — vault-local; `src/ui/note-context-menu.ts` + view wiring.

## Project Structure

```text
src/constants.ts              # note-menu i18n labels
src/ui/note-context-menu.ts   # note menu builder + actions
src/ui/todo-file-tree-view.ts # contextmenu on note rows
```

## Complexity Tracking

None beyond existing Bookmarks `file-menu` invoke pattern.
