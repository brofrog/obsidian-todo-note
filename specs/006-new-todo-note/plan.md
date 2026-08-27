# Implementation Plan: New TODO note toolbar action

**Branch**: `006-new-todo-note` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

## Summary

Add stock-parity **New note** toolbar button left of **New folder**. Create via
`fileManager.getNewFileParent` + localized untitled basename + unique
`Base` / `Base 1.md` paths, open the file, and start Todo-tree inline rename
(same suppress/remount guards as new folder).

## Technical Context

**Language/Version**: TypeScript strict · Obsidian API · esbuild  
**Storage**: Vault filesystem  
**Testing**: Manual quickstart; lint/build  
**Docs**: Context7 `Vault.create`, `FileManager.getNewFileParent`

## Constitution Check

Pass — vault-local; view/helpers only; `register*` unchanged pattern.

## Project Structure

```text
src/constants.ts                 # new-note + untitled-file labels
src/ui/create-untitled-note.ts   # parent + unique path + create
src/ui/todo-file-tree-view.ts    # toolbar + open + note rename
```

## Complexity Tracking

None
