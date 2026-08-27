# Research: Todo tree nav toolbar

**Feature**: `003-tree-nav-toolbar` | **Date**: 2026-08-26  
**Docs source**: Context7 `/obsidianmd/obsidian-developer-docs`

## Decision: Scope = three stock actions + existing sort

- **Decision**: Toolbar order LTR: New folder → Sort → Auto-reveal →
  Expand/collapse all. No New note.
- **Rationale**: Clarify Q1–Q2; FR-001 / FR-007.
- **Alternatives considered**: Full stock toolbar including New note (rejected).

## Decision: Match stock icons and i18n keys

- **Decision**: Use core keys
  `plugins.file-explorer.action-new-folder`,
  `plugins.file-explorer.action-auto-reveal`,
  `plugins.file-explorer.action-expand-all` /
  `plugins.file-explorer.action-collapse-all` via existing `coreT`.
  Icons: `lucide-folder-plus`, `lucide-gallery-vertical`,
  `lucide-chevrons-up-down` / `lucide-chevrons-down-up` (swap with toggle state).
- **Rationale**: Stock FileExplorer `addNavButton` sequence and labels;
  FR-006; Clarifications Q2–Q3.
- **Alternatives considered**: Custom English-only strings (rejected).

## Decision: New folder at vault root via Modal + createFolder

- **Decision**: Prompt with a `Modal` + `Setting` text field (Context7 pattern);
  on submit call `app.vault.createFolder(name)` at vault root (path = trimmed
  name, no parent prefix). Show `Notice` on failure (exists / invalid).
- **Rationale**: Clarify Q5; Context7 `Vault.createFolder`; FR-002 / FR-009.
  Stock explorer uses inline rename after create; a modal is the supported
  public-API equivalent without undocumented tree APIs.
- **Alternatives considered**: Always create `Untitled` then rename via
  undocumented FileExplorer APIs (rejected); parent = active note folder
  (rejected by Q5).

## Decision: Persist autoReveal in plugin settings (default false)

- **Decision**: Add `autoReveal: boolean` to `TodoNoteSettings`, default
  `false`. Toggle button updates setting + `saveSettings`; visual
  pressed/active class when on.
- **Rationale**: Clarify Q4; stock `autoRevealFile` also defaults false; FR-004.
- **Alternatives considered**: Mirror core File explorer layout flag (rejected —
  couples plugins); default on (rejected by Q4).

## Decision: Reveal via workspace file-open

- **Decision**: When `autoReveal` is true, on `workspace.on('file-open')`
  (and once on enable/open): if file is a `TFile` present in the Todo tree,
  expand ancestor folder paths in `expanded` set, `renderTree()`, then
  `scrollIntoView` on the note row (`data-path`).
- **Rationale**: Context7 `Workspace.on('file-open')`; FR-003; SC-003.
- **Alternatives considered**: Only `active-leaf-change` (less precise for
  file identity).

## Decision: Single expand/collapse toggle

- **Decision**: One button. If any folder path in the current tree model is
  not in `expanded`, expand all folder paths; else clear `expanded` except
  keep root `/` expanded (or collapse all including root — match stock
  `toggleCollapseAll` feel: prefer collapse all children while keeping vault
  root row usable). Update icon/tooltip between expand-all and collapse-all
  labels.
- **Rationale**: Clarify Q3; FR-005; stock `tree.toggleCollapseAll()` +
  icon swap.
- **Alternatives considered**: Menu with two items (rejected); two buttons
  (rejected).

## Decision: Keep in-pane nav-header (not ItemView.addAction)

- **Decision**: Continue rendering controls in `.todo-note-tree-toolbar.nav-header`
  / `.nav-buttons-container` like today’s sort button.
- **Rationale**: Already chosen for 002 visibility; stock also uses nav header
  buttons.
- **Alternatives considered**: Leaf header `addAction` only (harder to see).
