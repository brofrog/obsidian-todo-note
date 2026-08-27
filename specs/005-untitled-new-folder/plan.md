# Implementation Plan: Untitled new folder (no modal)

**Branch**: `005-untitled-new-folder` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-untitled-new-folder/spec.md`

## Summary

Replace the New folder name modal with one-click creation at vault root using
the localized untitled-folder label (`plugins.file-explorer.label-untitled-folder`)
and unique names `Base`, `Base 1`, `Base 2`, … (stock spacing). Remove
`NewFolderModal` from the create path.

## Technical Context

**Language/Version**: TypeScript (strict), Node 18+  
**Primary Dependencies**: Obsidian API, esbuild, npm  
**Storage**: Vault filesystem only  
**Testing**: Manual quickstart; lint/build  
**Target Platform**: Obsidian desktop + mobile  
**Project Type**: Community plugin `todo-note`  
**Performance Goals**: Create + tree refresh feel instant for personal vaults  
**Constraints**: No undocumented Vault APIs required; implement unique-name helper equivalent to stock `getAvailablePath` (not in public typings)  
**Docs**: Context7 `Vault.createFolder`, `getAbstractFileByPath`

## Constitution Check

- Pass: vault-local create; logic outside `main.ts`; Notices on error; no network  
- Post-design: Pass

## Project Structure

```text
specs/005-untitled-new-folder/ …
src/constants.ts              # untitled folder label helper
src/ui/todo-file-tree-view.ts # one-click create
src/ui/create-untitled-folder.ts  # unique path + create (new)
src/ui/new-folder-modal.ts    # delete / stop using
```

## Complexity Tracking

> None
