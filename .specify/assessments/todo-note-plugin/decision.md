# Decision: Proceed with custom todo file tree MVP

- **Slug**: todo-note-plugin
- **Decided**: 2026-08-26
- **Verdict**: go
- **Artifacts reviewed**: intake.md | research.md | problem.md | concept.md

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | adequate | Note-level “done” is hard to scan/toggle in Obsidian without opening notes or decorating the stock explorer; Joplin contrast is real and owner-stated (`problem.md`, `research.md`). |
| Evidence strength | adequate | Joplin UX, platform custom-view path, and adjacent plugins are well cited; community demand size remains thin (owner-only) — overall research confidence medium, not weak/unknown. |
| Value vs. inaction | adequate | Inaction leaves split workflows or explorer-decorating alternatives that violate the hard boundary; building Option B uniquely satisfies the stated goals. |
| Feasibility / appetite | adequate | Option B is a credible medium appetite MVP; APIs for custom left views and vault listing are documented (`concept.md`, `research.md`). |
| Strategic fit | strong | Matches constitution Principle I (todo file-tree UX), II (vault-local), and local dig identity `todo-note`. |
| Risk posture | adequate | Dual-pane and overlap risks identified; MVP scope + non-goals mitigate rabbit holes; persistence/rename details deferred to specify, not ignored. |

## Verdict & Rationale

**go.** The problem is valid for this product’s intended user (starting with the
author), Option B fits appetite and constitution, and evidence of *how* peers
and the platform work is adequate even though *market demand size* is unknown.
Option A fails the hard “don’t change the default explorer” boundary; Option C
is deferred. Remaining open questions are specification choices, not blockers
to starting `/speckit-specify`.

## If needs-clarification

N/A

## If go — Handoff to `/speckit-specify`

- **Problem**: Obsidian users who treat notes as work units cannot scan/toggle
  completion while browsing without altering the default file explorer.
- **Chosen approach**: Option B — Custom todo file tree (MVP): separate left
  browse surface with per-note checkbox, muted completed title, open-on-click,
  vault-local persistence, stock explorer untouched.
- **In scope / out of scope**:
  - **In**: custom left tree/list of notes; checkbox toggle; gray/muted
    completed names; open note; stay consistent with vault
    create/rename/delete/move; offline persistence.
  - **Out**: decorate/patch default explorer; replace in-note Tasks workflows;
    Joplin alarms / full sort-hide suite; full file-manager ops in the custom
    pane for v1; cloud accounts / multi-user; BeautyTasks feature parity.
- **Success metrics**: identify done vs not while browsing; toggle/reverse in
  place; default explorer unchanged; completion survives reload.
- **Carried-forward open questions**:
  - Persistence store — plugin `data.json`, frontmatter, or both?
  - Checkboxes on `.md` only vs other files; folders as containers only?
  - Exact Joplin visual parity for v1 (gray/opacity enough?)
  - Mobile vs desktop-first for v1?
  - Rename-aware persistence rules when notes move/rename?
