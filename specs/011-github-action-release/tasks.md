---
description: "Tasks for GitHub Actions tag release"
---

# Tasks: GitHub Actions tag release

**Input**: `/specs/011-github-action-release/`

## Phase 1: Setup

- [x] T001 Confirm existing `.github/workflows/release.yml` and build outputs at repo root (`main.js`)

## Phase 2: Foundational

- [x] T002 Replace `.github/workflows/release.yml`: trigger on tags `*.*.*`; Node 22; `npm ci` + `npm run build`; permissions `contents: write` (+ attest if used)

## Phase 3: User Story 1 — Tag creates release with assets (P1)

- [x] T003 [US1] Add softprops `action-gh-release` step attaching `main.js`, `manifest.json`, `styles.css`; `draft: false`; rely on GitHub Source code archives
- [x] T004 [US1] Optional: attest build provenance for `main.js` / `styles.css` (Excalidraw-style)

## Phase 4: User Story 2 — Obsidian-compatible published release (P1)

- [x] T005 [US2] Add step: fail if `${{ github.ref_name }}` ≠ `manifest.json` `.version`
- [x] T006 [US2] Ensure release is published (not draft); document no `v` prefix in `README.md` Publishing section

## Phase 5: Polish

- [x] T007 Align `specs/011-github-action-release/quickstart.md` with final workflow
- [x] T008 [P] Update agent plan refs already pointing at this feature
