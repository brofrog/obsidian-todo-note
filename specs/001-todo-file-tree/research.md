# Research: Todo File Tree

**Feature**: `001-todo-file-tree` | **Date**: 2026-08-26  
**Docs source**: Context7 `/obsidianmd/obsidian-developer-docs`

## Decision: Custom `ItemView` in left sidebar

- **Decision**: Implement todo file tree as `ItemView` registered with
  `Plugin.registerView`; open via `Workspace.ensureSideLeaf` /
  `getLeftLeaf` + `revealLeaf` on the left side.
- **Rationale**: Spec forbids modifying the default file explorer; official
  Views docs support custom panes for explorer-like UIs.
- **Alternatives considered**: DOM-decorate core explorer (rejected — FR-002 /
  non-goals); replace file explorer leaf (rejected — too invasive).

## Decision: Completion in frontmatter via `processFrontMatter`

- **Decision**: Store completion as YAML boolean `todo-note-completed: true`;
  absent or `false` means incomplete. On uncheck, delete the key when possible
  to reduce YAML noise. Write only through
  `app.fileManager.processFrontMatter` (plugin guidelines).
- **Rationale**: Clarification session chose frontmatter for cross-device vault
  sync; guidelines require atomic frontmatter updates.
- **Alternatives considered**: Plugin `data.json` map (rejected — sync burden);
  dual-write (rejected — complexity); filename prefix (rejected — renames UX).

## Decision: Read completion from `MetadataCache`

- **Decision**: Read `metadataCache.getFileCache(file)?.frontmatter` for
  checkbox state; refresh rows on `metadataCache.on('changed')` (debounced)
  plus vault `create`/`delete`/`rename` (register inside `onLayoutReady` where
  appropriate so initial `create` flood is avoided).
- **Rationale**: Cache is the supported way to observe frontmatter without
  re-parsing files; rename is not emitted on metadata `changed` — must use
  vault rename.
- **Alternatives considered**: Re-read file on every paint (rejected —
  performance); watch only vault modify (weaker frontmatter consistency).

## Decision: Tree contents = folders + Markdown only; hide dot-folders

- **Decision**: Walk vault folders; include `TFolder` (including empty) and
  `TFile` with extension `md`. Omit non-Markdown files. Omit `.obsidian` and
  other folders whose names start with `.`.
- **Rationale**: Spec FR-003 / clarifications; `.obsidian` is system config,
  not user notes.
- **Alternatives considered**: Show attachments without checkbox (rejected —
  clarification A); show `.obsidian` (rejected — noise/risk).

## Decision: Minimize Properties-panel affordance

- **Decision**: Do not add settings UI or property-type registration that
  promotes the key in Properties. Accept that Obsidian may still list the key
  once present in YAML (source mode visibility OK per FR-015).
- **Rationale**: Clarification Option C.
- **Alternatives considered**: Native Properties checkbox sync (rejected by
  clarify).

## Decision: Entry points and leaf lifecycle

- **Decision**: Ribbon icon + command `todo-note:open-todo-file-tree` call
  ensure/reveal left leaf. Do not force-open on `onload`. Rely on Obsidian
  workspace layout persistence for “remember open” when the leaf was left open.
- **Rationale**: FR-014 / FR-016.
- **Alternatives considered**: Always open on load (rejected); command-only
  (rejected — weaker discoverability).

## Decision: Performance approach

- **Decision**: Keep `onload` to registration only; build/render tree in
  view `onOpen`; debounce vault/metadata-driven re-renders (~100–300ms).
- **Rationale**: Constitution Principle V; SC-006.
- **Alternatives considered**: Eager full index at load (rejected).
