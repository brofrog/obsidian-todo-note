<!--
Sync Impact Report
- Version change: (template placeholders) → 1.0.0
- Modified principles: N/A (initial ratification from template)
  - [PRINCIPLE_1_NAME] → I. Todo Note File Tree UX
  - [PRINCIPLE_2_NAME] → II. Vault-Local Privacy & Compliance
  - [PRINCIPLE_3_NAME] → III. Modular Plugin Architecture
  - [PRINCIPLE_4_NAME] → IV. Lifecycle Safety
  - [PRINCIPLE_5_NAME] → V. Simplicity & Startup Performance
- Added sections: Technology Stack; Development Workflow
- Removed sections: none
- Templates requiring updates:
  - .specify/templates/plan-template.md ✅ updated (Constitution Check gates + Obsidian src layout)
  - .specify/templates/spec-template.md ✅ updated (vault/plugin constraint guidance)
  - .specify/templates/tasks-template.md ✅ updated (Obsidian plugin path conventions)
  - .specify/templates/commands/*.md ⚠ pending (directory not present)
  - AGENTS.md ✅ aligned (no principle conflict; runtime guidance already covers stack)
  - README.md ⚠ pending (still Sample Plugin copy; product README deferred to feature work)
- Follow-up TODOs:
  - Rename manifest id/name from sample-plugin when product identity is finalized
  - Replace README sample content when shipping Todo Note
-->

# Todo Note Constitution

## Core Principles

### I. Todo Note File Tree UX

The plugin MUST present the vault file tree as a todo-note list: each note
entry shows a checkbox before its filename. Checking a note MUST mark it
completed and render its filename in a visually muted (gray) style;
unchecking MUST restore the normal style. Completion state MUST persist
across reloads (via plugin data and/or vault-local metadata—never via a
remote service). The tree MUST stay synchronized with vault file create,
rename, delete, and move events. Rationale: the product value is
checkbox-driven completion visibility on the file tree, not generic file
browsing.

### II. Vault-Local Privacy & Compliance

The plugin MUST operate fully offline by default. Network requests are
forbidden unless essential to a user-facing feature, explicitly opted in,
and documented in README and settings. The plugin MUST NOT collect vault
contents, filenames, or personal data; MUST NOT execute remote code or
auto-update outside normal releases; and MUST only read/write within the
vault and plugin data store. Follow Obsidian Developer Policies and Plugin
Guidelines. Rationale: community plugins are trusted with private notes;
local-first is non-negotiable.

### III. Modular Plugin Architecture

Source MUST live under `src/`. `main.ts` MUST stay limited to plugin
lifecycle (onload/onunload), settings load/save, and registration of
commands/views. Feature logic MUST be split into focused modules
(settings, commands, ui/views, utils, types). Prefer TypeScript with
`strict` enabled. Bundle all runtime code into `main.js` via the project
build; do not ship unbundled runtime dependencies. Keep the dependency
surface small and browser-compatible. Rationale: maintainability and
Obsidian community-plugin packaging requirements.

### IV. Lifecycle Safety

All DOM, workspace, vault, and interval listeners MUST be registered with
`this.register*` (or equivalent cleanup on unload) so disable/reload does
not leak. Command IDs and settings keys MUST remain stable after release.
Settings MUST have defaults and validation. Code paths MUST be idempotent
across load/unload cycles. Rationale: Obsidian users enable/disable
plugins frequently; leaks and unstable IDs break trust and upgrades.

### V. Simplicity & Startup Performance

Prefer the simplest design that delivers the todo-file-tree experience
(YAGNI). `onload` MUST stay light: defer heavy tree scans or indexing
until the view needs them. Debounce or throttle expensive reactions to
file-system events. Avoid large in-memory structures; remain mindful of
mobile memory limits unless `isDesktopOnly` is intentionally `true`.
Rationale: Obsidian startup and mobile constraints punish eager work.

## Technology Stack

- **Runtime target**: Obsidian Community Plugin (TypeScript → bundled JS)
- **Package manager**: npm
- **Bundler**: esbuild (`esbuild.config.mjs`); production artifacts at
  plugin root: `main.js`, `manifest.json`, optional `styles.css`
- **Types**: `obsidian` type definitions; Node 18+ LTS for tooling
- **Lint**: ESLint with `eslint-plugin-obsidianmd`; `npm run lint` MUST
  pass before merge
- **Manifest**: SemVer in `manifest.json`; never change `id` after release;
  keep `minAppVersion` accurate; sync `versions.json` on release
- **Base**: forked from [obsidian-sample-plugin](https://github.com/obsidianmd/obsidian-sample-plugin);
  product identity (id/name/README) MUST be updated before community release

## Development Workflow

- Spec → plan → tasks → implement via Speckit commands; Constitution Check
  gates in each plan MUST pass or be justified in Complexity Tracking
- Manual vault install for verification: copy `main.js`, `manifest.json`,
  `styles.css` to `<Vault>/.obsidian/plugins/<plugin-id>/`, reload, enable
- Prefer stable command IDs via `addCommand`; persist settings with
  `loadData`/`saveData`
- UI copy: sentence case; clear imperatives; Obsidian style-guide alignment
- Do not commit `node_modules/`, `main.js`, or other build artifacts

## Governance

This constitution supersedes conflicting ad-hoc practice for this
repository. Amendments MUST update `.specify/memory/constitution.md`, bump
**Version** per SemVer (MAJOR: remove/redefine principles; MINOR: add or
materially expand; PATCH: clarify wording), set **Last Amended** to the
amendment date (ISO `YYYY-MM-DD`), and propagate changes to Speckit
templates and agent guidance (`AGENTS.md` / CLAUDE.md) when gates or
constraints change. PRs and Speckit plans MUST verify Constitution Check
compliance; unjustified complexity is rejected. Use `AGENTS.md` as the
runtime Obsidian plugin development guide alongside this constitution.

**Version**: 1.0.0 | **Ratified**: 2026-08-26 | **Last Amended**: 2026-08-26
