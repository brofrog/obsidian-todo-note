# Idea Research: Todo Note Plugin (file-tree checkboxes)

- **Slug**: todo-note-plugin
- **Created**: 2026-08-26
- **Evidence confidence (overall)**: medium

## Users & Demand

- Stated need comes from the repository owner for this `todo-note` plugin
  project; no support tickets, interviews, or usage metrics were available in
  this assessment pass. — [source: `.specify/assessments/todo-note-plugin/intake.md`]
  (confidence: high for ownership; demand size unknown)
- Product intent is already encoded in the project constitution (custom
  file-tree-as-todo, checkbox + muted completed name, vault-local
  persistence). — [source: `.specify/memory/constitution.md` Principle I]
  (confidence: high that the idea is intentional for this repo)
- Broader Obsidian community demand for *file-as-todo* (vs inline `- [ ]`
  tasks) is not measured here. — [ASSUMPTION] (confidence: low)

## Prior Art

### Joplin reference UX (explicit inspiration)

- Joplin distinguishes **to-do notes** from inline Markdown checklists: a
  to-do is a note type shown in the note list with completion controls;
  incomplete to-dos default to the top of the list; completed to-dos can be
  reordered/hidden via View options. —
  [source: https://github.com/laurent22/joplin/blob/dev/readme/apps/to-dos.md]
  (confidence: high, cited)
- Joplin’s default note-list renderer styles completed to-dos with reduced
  title opacity (`.content.-completed > .title { opacity: 0.5 }`) and shows a
  list-row checkbox for todo notes. —
  [source: https://github.com/laurent22/joplin/blob/dev/packages/lib/services/noteList/defaultListRenderer.ts]
  (confidence: high, cited)
- Toggling the list checkbox persists `todo_completed` on the note and
  triggers list re-sort. —
  [source: https://github.com/laurent22/joplin/blob/4dbbf2c3/packages/app-desktop/gui/NoteListItem/NoteListItem.tsx]
  (confidence: high, cited)

### Obsidian ecosystem — close but not identical

- **Mark as Read / explorer-property-attributes**: exposes frontmatter on the
  **core file explorer** DOM and can gray out + show ✓ when a property (e.g.
  `read` / `done`) is true; footer toggle writes via `processFrontMatter`.
  Closest visual outcome on the *default* explorer — conflicts with the
  intake constraint “默认文件树不能改” if the approach is DOM-decorating
  core explorer rather than a new leaf. —
  [source: https://github.com/hemy301/explorer-property-attributes]
  (confidence: high, cited)
- **BeautyTasks**: treats **one Markdown note = one task** with YAML
  frontmatter and a dedicated native UI (not “checkbox on every file in a
  tree”). Demonstrates demand for note-as-task, but different interaction
  surface (dashboard vs file tree). —
  [source: https://github.com/avnibilgin/BeautyTasks]
  (confidence: high, cited)
- **Sidebar Task Hub / Todo Sidebar / Todo Dashboard**: vault or note-scoped
  panels of **inline checkbox tasks** inside note bodies — not per-file
  completion in a file tree. —
  [source: https://github.com/kamil-bartczak/obsidian-sidebar-task-hub],
  [source: https://github.com/andriyor/obsidian-todo-sidebar],
  [source: https://github.com/alexanderjacquot/todo-dashboard]
  (confidence: high, cited)
- **Task Project Tree / Wayfinder Explorer**: enhance the core explorer with
  task-count/progress badges derived from in-note checkboxes — again
  content-tasks, and they touch or decorate the default explorer. —
  [source: https://github.com/toustifer/obsidian-task-project-tree],
  [source: https://github.com/tomaszstaniak/wayfinder-explorer]
  (confidence: medium–high, cited)

### Platform prior art for a *custom* left tree

- Official docs support custom panes via `ItemView` + `Plugin.registerView`,
  and left-sidebar placement via `Workspace.getLeftLeaf` /
  `Workspace.ensureSideLeaf`. This is the documented path to add a sidebar
  view **without** replacing the core file explorer. —
  [source: Context7 `/obsidianmd/obsidian-developer-docs` → Views.md,
  Plugin.registerView, Workspace.getLeftLeaf, Workspace.ensureSideLeaf]
  (confidence: high, cited)
- Vault listing APIs (`getMarkdownFiles` / `getFiles`) exist for building a
  custom tree from vault state. —
  [source: Context7 `/obsidianmd/obsidian-developer-docs` → Vault.md]
  (confidence: high, cited)

## Market & Context

- Dominant Obsidian task pattern today is **tasks inside notes** (`- [ ]`)
  plus query plugins (e.g. community “Tasks”), not treating every file as a
  todo row. — [ASSUMPTION based on prior-art distribution above]
  (confidence: medium)
- Alternatives users can already use for “mark note done / gray in list”:
  frontmatter + Mark as Read; note-as-task apps like BeautyTasks; Dataview
  queries. Cost of doing nothing: continue default explorer + separate task
  systems. — [source: prior-art links above] (confidence: medium)
- Intake’s differentiator vs Mark as Read: **new custom left file tree**,
  leave default explorer untouched, Joplin-like checkbox-on-row interaction.
  — [source: intake.md] (confidence: high for intent; market uniqueness
  unproven)

## Data & Constraints

- Constitution requires offline/vault-local completion persistence (plugin
  data and/or vault metadata — never remote). —
  [source: `.specify/memory/constitution.md` Principles I–II]
  (confidence: high)
- Official persistence options documented: `Plugin.loadData` / `saveData`
  (`data.json` in plugin folder); frontmatter writes should use
  `FileManager.processFrontMatter` per plugin guidelines. —
  [source: Context7 `/obsidianmd/obsidian-developer-docs` → Plugin.saveData /
  loadData; Plugin guidelines]
  (confidence: high)
- Performance: constitution requires light `onload`, deferred tree work, and
  debounced vault-event reactions — relevant if the custom tree mirrors a
  large vault. —
  [source: constitution Principle V] (confidence: high)
- Local dig path already verified for this repo (`todo-note` symlink into Dev
  vault). —
  [source: constitution Local Development Environment]
  (confidence: high)
- Community catalog download/popularity numbers for overlapping plugins were
  **not** fetched (`community.obsidian.md` / `obsidian.md` hosts are outside
  the URL allowlist for this stage). —
  `[UNVERIFIED — fetch skipped: host not on safe list: community.obsidian.md / obsidian.md]`

## Evidence Against the Idea

- **Overlap / substitution risk**: Mark as Read already delivers “gray
  completed note in the file list” via frontmatter on the *default*
  explorer; some users may prefer that over a second tree. —
  [source: https://github.com/hemy301/explorer-property-attributes]
- **Ecosystem mismatch**: most Obsidian task tooling centers on in-note
  checkboxes; a file-tree-of-todos may feel foreign next to Tasks/Dataview
  workflows. — [ASSUMPTION] (confidence: medium)
- **Dual navigation cost**: maintaining a second file tree (create/rename/
  delete/move sync, expand state, mobile layout) is ongoing complexity vs
  decorating the core explorer. — [ASSUMPTION] (confidence: medium)
- **No independent demand signal** beyond the project owner in this pass —
  risk of building only for one workflow. —
  [source: intake.md; absence of tickets/metrics]
- **Persistence trade-offs** (not decided here): plugin `data.json` can drift
  from renames/sync across devices if keyed poorly; frontmatter couples
  completion into note content and may surprise users who sync/edit YAML
  elsewhere. — [ASSUMPTION] (confidence: medium)

## Gaps & Open Questions

- [NEEDS CLARIFICATION: Persistence store — `data.json`, frontmatter, both?]
- [NEEDS CLARIFICATION: Checkboxes on `.md` only vs all files vs folders?]
- [NEEDS CLARIFICATION: Joplin parity — incomplete-on-top, hide completed,
  strikethrough vs opacity gray only?]
- [NEEDS CLARIFICATION: Custom tree feature depth — open/rename/create/delete
  or view+toggle+open only for v1?]
- [NEEDS CLARIFICATION: Mobile v1 scope?]
- [NEEDS CLARIFICATION: Any public user interviews or competitor download
  counts to prioritize uniqueness vs Mark as Read / BeautyTasks?]

## Sources

- https://github.com/laurent22/joplin/blob/dev/readme/apps/to-dos.md (host: github.com, policy: allowlisted)
- https://github.com/laurent22/joplin/blob/dev/packages/lib/services/noteList/defaultListRenderer.ts (host: github.com, policy: allowlisted)
- https://github.com/laurent22/joplin/blob/4dbbf2c3/packages/app-desktop/gui/NoteListItem/NoteListItem.tsx (host: github.com, policy: allowlisted)
- https://github.com/hemy301/explorer-property-attributes (host: github.com, policy: allowlisted)
- https://github.com/avnibilgin/BeautyTasks (host: github.com, policy: allowlisted)
- https://github.com/kamil-bartczak/obsidian-sidebar-task-hub (host: github.com, policy: allowlisted)
- https://github.com/andriyor/obsidian-todo-sidebar (host: github.com, policy: allowlisted)
- https://github.com/alexanderjacquot/todo-dashboard (host: github.com, policy: allowlisted)
- https://github.com/toustifer/obsidian-task-project-tree (host: github.com, policy: allowlisted)
- https://github.com/tomaszstaniak/wayfinder-explorer (host: github.com, policy: allowlisted)
- Context7 library `/obsidianmd/obsidian-developer-docs` (Views, Vault, registerView, getLeftLeaf, ensureSideLeaf, loadData/saveData, Plugin guidelines) — MCP docs query, not an HTTP fetch under URL Trust Policy
- `.specify/assessments/todo-note-plugin/intake.md` (local)
- `.specify/memory/constitution.md` (local)
- community.obsidian.md / obsidian.md catalog pages: `[UNVERIFIED — fetch skipped: host not on safe list]`
