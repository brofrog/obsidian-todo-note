# Concept: Note-level completion beside the stock file explorer

- **Slug**: todo-note-plugin
- **Created**: 2026-08-26
- **Recommended option**: Option B — Custom todo file tree (MVP)

## Options

### Option A — Do nothing / adopt existing tools
- **Sketch**: Skip building. Use Mark as Read (or similar) to gray “done”
  notes in the *default* file explorer via frontmatter, and/or BeautyTasks for
  note-as-task dashboards. Stock explorer stays the only tree; completion UX
  comes from those plugins.
- **Appetite**: small (hours to try; ongoing cost is learning/config, not
  engineering this repo)
- **Trade-offs**: Wins speed and avoids maintenance. Sacrifices the stated
  non-goal/boundary of *not* changing or decorating the default explorer, and
  does not deliver Joplin-like “checkbox on every file row in a dedicated
  browse surface.” Overlap risk becomes “just use theirs.”
- **Rabbit holes**: Fighting CSS/DOM fragility of explorer decoration; fighting
  BeautyTasks’ different mental model (dashboard vs tree).

### Option B — Custom todo file tree (MVP)
- **Sketch**: Add a separate left-sidebar browse surface that mirrors vault
  notes as a tree/list. Each note row shows a checkbox; toggle marks the note
  complete/incomplete with a muted (gray) title; click the name opens the
  note. Default Obsidian file explorer is left alone. Completion persists
  vault-locally across reloads. v1 stays narrow: browse + toggle + open +
  stay in sync with vault create/rename/delete/move — not a full file manager.
- **Appetite**: medium (weeks for a usable MVP in this repo; uncertainty if
  vault-sync edge cases expand)
- **Trade-offs**: Wins all four problem goals (visible completion, toggle in
  context, stock explorer untouched, offline). Sacrifices Joplin extras
  (alarms, incomplete-always-on-top, rich filters) and deep tree editing.
  Users must learn a second sidebar pane.
- **Rabbit holes**: How completion is stored (plugin data vs frontmatter) and
  rename/sync drift; how much of a “real” file tree (folders, expand state,
  drag-drop) is “MVP”; mobile layout; performance on large vaults.

### Option C — Joplin-parity todo navigation
- **Sketch**: Same dedicated browse surface as B, plus Joplin-like behaviors:
  incomplete notes pinned/sorted above completed, hide-completed toggle,
  stronger visual parity, optional note↔todo conversion concepts, and richer
  tree management (create/rename/delete from the pane). Aims at “Obsidian
  feels like Joplin’s note list for todos.”
- **Appetite**: large (months if parity and polish are real, not slogans)
- **Trade-offs**: Wins strongest Joplin familiarity and differentiation from
  Mark as Read. Sacrifices time-to-value; higher chance of competing with
  BeautyTasks’ breadth; more product decisions before shipping.
- **Rabbit holes**: Sort/filter UX wars; folder vs notebook metaphors; alarms/
  notifications (called out as non-goals); becoming a second Obsidian.

## Recommendation

**Option B — Custom todo file tree (MVP).**

It is the smallest build that still hits the problem’s goals and non-goals:
note-level completion while browsing, Joplin-like toggle-in-list feel, default
explorer unchanged, vault-local persistence. Option A fails the “don’t use the
stock explorer as the completion UI” boundary that intake and the problem
definition treat as hard. Option C can wait until B proves the habit is worth
deeper parity.

## Out of Scope (for the recommended option)

- Decorating, patching, or restyling the built-in file explorer
- Replacing in-note `- [ ]` / Tasks-plugin workflows
- Joplin alarms, full incomplete-on-top/hide-completed suite (defer unless
  pulled into a later appetite)
- Full file-manager operations in the custom pane for v1 (beyond open +
  staying consistent with vault changes)
- Cloud accounts, multi-user completion, marketplace growth metrics
- Competing feature-for-feature with BeautyTasks dashboards

## Assumptions to Validate

- Users (starting with the author) will accept a **second** left pane instead
  of completion markers on the default explorer
- v1 can limit checkboxes to **Markdown notes** (folders as containers only)
  without blocking the core job
- **Muted/gray title** on complete is enough Joplin-like signal for v1 (opacity
  ~0.5 class of treatment); incomplete-on-top / hide-completed can wait
- Vault-local persistence (exact store TBD in specify) is acceptable if
  reload-safe and rename-aware enough for personal use
- Desktop-first v1 is acceptable; mobile can follow
- Building B is still worthwhile despite Mark as Read / BeautyTasks existing
  for adjacent jobs
