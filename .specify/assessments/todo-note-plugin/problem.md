# Problem Definition: Note completion invisible in Obsidian file navigation

- **Slug**: todo-note-plugin
- **Created**: 2026-08-26
- **Inputs used**: intake.md | research.md

## Problem Statement

Obsidian users who treat whole notes as units of work cannot scan and toggle
“done / not done” while browsing the vault the way Joplin’s to-do note list
allows. Today’s Obsidian workflows either track tasks *inside* note bodies or
require altering/decorating the default file explorer — so people who need
Joplin-like note-level completion without changing core navigation lack a
clear, local-first way to do it.

## Affected Users & Stakeholders

- **Users**: Obsidian note-takers who manage work as notes (files) rather than
  (or in addition to) inline checkbox lists — including the project author —
  struggle to see completion status at a glance while navigating files.
  ([intake.md](intake.md); [research.md](research.md) Users & Demand)
- **Users (adjacent)**: People already using in-note task plugins face a
  different problem (task lines, not note completion); they are not the
  primary affected group unless they also need note-level done state.
  ([research.md](research.md) Prior Art)
- **Stakeholders**: Repository owner / plugin author — decides scope and ships
  the work. ([intake.md](intake.md) Origin)
- **Stakeholders**: Future vault users who install the plugin — impacted by
  how completion is stored and whether the default explorer stays intact.
  [NEEDS CLARIFICATION: any co-maintainers or target user segments beyond the
  author?]

## Goals

- Make note-level completion status visible while browsing vault files,
  without requiring users to open each note.
- Allow users to mark a note complete or incomplete in the same browsing
  context (Joplin-like interaction feel), with status surviving reloads in a
  vault-local way.
- Preserve Obsidian’s default file navigation unchanged for users who still
  need the stock explorer.
- Keep completion handling offline and privacy-preserving (no remote service
  required).

## Non-Goals

- Replacing or competing with in-note Markdown task / “Tasks plugin” workflows
  as the primary job-to-be-done.
- Changing, patching, or restyling Obsidian’s built-in file explorer as the
  delivery vehicle for completion UI.
- Multi-user collaboration, cloud sync of completion beyond normal vault sync,
  or account-based features.
- Full Joplin feature parity (alarms, notebook-specific todo filters, etc.)
  unless later scoped.
- Measuring or optimizing community marketplace ranking in this assessment.

## Success Metrics

- **Qualitative**: A user can identify completed vs incomplete notes while
  browsing without opening files, and can reverse a mistaken completion in the
  same place. (baseline: not possible in stock explorer without opening notes
  or adopting a different plugin’s model — [research.md](research.md))
- **Qualitative**: Default file explorer behavior and appearance remain
  unchanged when the capability is in use. (baseline: stock explorer)
- **Persistence**: After reload (and typical vault reopen), previously marked
  completion states still match user intent. (baseline: N/A — feature absent)
- **Quantitative community demand** (installs, issues): unknown this pass.
  [NEEDS CLARIFICATION: any target adoption metric for v1?]

## Cost of Inaction

Users keep splitting workflows: stock file explorer for navigation, separate
task dashboards or frontmatter-based “mark done” tools that either decorate the
core explorer or live outside the file tree. Note-level completion stays harder
to scan than in Joplin; the author either adopts an overlapping existing
approach that violates “don’t change the default tree,” or continues without
note-level done visibility. ([research.md](research.md) Market & Context;
Evidence Against)

## Open Questions

- [NEEDS CLARIFICATION: Persistence store — plugin data, frontmatter, both?]
- [NEEDS CLARIFICATION: Which entries need completion — `.md` only, all files,
  folders?]
- [NEEDS CLARIFICATION: How closely must Joplin parity go (incomplete-on-top,
  hide completed, opacity vs strikethrough)?]
- [NEEDS CLARIFICATION: Browsing interaction depth for v1 — open only vs also
  rename/create/delete in the completion-aware browse surface?]
- [NEEDS CLARIFICATION: Mobile vs desktop scope for v1?]
- [NEEDS CLARIFICATION: Target users beyond the author; any adoption metric?]
- [NEEDS CLARIFICATION: Acceptable overlap with Mark as Read / BeautyTasks for
  users who already solved “gray done notes” another way?]
