<!--
Sync Impact Report
- Version change: 1.1.0 → 1.2.0
- Modified principles: none (titles unchanged; no redefinition)
- Added sections: none (Official API docs guidance folded into Technology
  Stack + Development Workflow)
- Removed sections: none
- Material updates:
  - Mandate Context7 MCP library `/obsidianmd/obsidian-developer-docs` as
    primary Obsidian plugin API/docs source for agents and implementers
- Templates requiring updates:
  - .specify/templates/plan-template.md ✅ updated (docs gate)
  - .specify/templates/spec-template.md ✅ unchanged
  - .specify/templates/tasks-template.md ✅ unchanged
  - .specify/templates/commands/*.md ⚠ pending (directory not present)
  - AGENTS.md ✅ updated (References → Context7)
  - README.md ⚠ pending (still Sample Plugin copy)
- Follow-up TODOs:
  - Align package.json name with todo-note when convenient
  - Replace README sample content when shipping Todo Note
  - Replace sample ribbon/notice demo with Todo Note UI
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

- **Plugin identity**: `manifest.json` `id` and `name` are `todo-note`.
  After release, `id` MUST NOT change. Plugin folder name under
  `.obsidian/plugins/` MUST match `id`.
- **Runtime target**: Obsidian Community Plugin (TypeScript → bundled JS)
- **Package manager**: npm
- **Bundler**: esbuild (`esbuild.config.mjs`); production artifacts at
  plugin root: `main.js`, `manifest.json`, optional `styles.css`
- **Node**: tooling requires Node 18+; this machine uses nvm
  (`nvm use v23.1.0`) for install/build/dev
- **Lint**: ESLint with `eslint-plugin-obsidianmd`; `npm run lint` MUST
  pass before merge
- **Manifest**: SemVer in `manifest.json`; keep `minAppVersion` accurate;
  sync `versions.json` on release
- **Official docs (Context7)**: Plugin API, views, vault events, settings,
  release guidelines, and related Obsidian platform behavior MUST be looked
  up via Context7 MCP using library ID
  `/obsidianmd/obsidian-developer-docs` (Obsidian Developer Docs vault).
  Prefer this over training-data recall or generic web search when choosing
  APIs or verifying behavior. Canonical site mirror:
  https://docs.obsidian.md
- **Base**: forked from [obsidian-sample-plugin](https://github.com/obsidianmd/obsidian-sample-plugin);
  sample demo UI (ribbon/notice) is temporary scaffolding until Todo Note
  features replace it

## Local Development Environment

Local sample-plugin scaffolding is initialized and verified:

- **Dev vault**: `~/Documents/Obsidian/Dev`
- **Install path**: symlink
  `~/Documents/Obsidian/Dev/.obsidian/plugins/todo-note` → this repository
- **Smoke test (passed)**: Obsidian Dev vault shows the left ribbon control
  from the sample scaffold; activating it shows the notice
  `This is a notice!`
- **Dev loop**: `nvm use v23.1.0` → `npm run dev` (esbuild watch) → edit
  `src/` → Reload Obsidian (or Hot-Reload) → verify in Dev vault
- Other vaults MUST install/enable separately (copy artifacts or additional
  symlinks); plugins are per-vault

## Development Workflow

- Spec → plan → tasks → implement via Speckit commands; Constitution Check
  gates in each plan MUST pass or be justified in Complexity Tracking
- When researching or implementing Obsidian APIs, agents MUST query
  Context7 (`/obsidianmd/obsidian-developer-docs`) before inventing
  APIs, view types, or lifecycle patterns
- Prefer the Local Development Environment symlink for day-to-day
  verification; do not rely on manual file copies unless installing into
  a non-Dev vault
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
runtime Obsidian plugin development guide alongside this constitution;
for live API truth, prefer Context7 `/obsidianmd/obsidian-developer-docs`.

**Version**: 1.2.0 | **Ratified**: 2026-08-26 | **Last Amended**: 2026-08-26
