# Implementation Plan: Folder context menu polish

**Branch**: `008-folder-menu-polish` | **Date**: 2026-08-27 | **Spec**: [spec.md](./spec.md)

## Summary

Polish Todo-tree folder context menu: drop canvas/base items; fix i18n for all
labels; use native desktop menus so Copy path submenu opens to the right; wire
Search-in-folder to Global Search with `path:"…"`; Bookmark / Edit bookmark via
core Bookmarks add/edit UI based on existing bookmark state.

## Technical Context

**Language/Version**: TypeScript strict · Obsidian ≥ 1.8.7  
**Primary Dependencies**: Menu (native), Bookmarks/Search internal plugins  
**Storage**: None new  
**Testing**: Manual quickstart; lint/build  
**Docs**: Context7 Menu.setUseNativeMenu; FileSystemAdapter paths

## Constitution Check

Pass — vault-local; view/menu modules; best-effort internal plugin calls for
stock Search/Bookmarks UIs (documented in research); no third-party network.

## Project Structure

```text
src/i18n.ts                      # stronger coreT / multi-key / locale fallbacks
src/constants.ts                 # correct label helpers; edit-bookmark label
src/ui/folder-context-menu.ts    # menu layout + search + bookmark flows
```

## Complexity Tracking

| Violation | Why needed | Alternative rejected |
|-----------|------------|----------------------|
| Bookmarks/Search internal plugin methods | Stock modals/query not in public API | Custom modal (not “软件自带”) |
