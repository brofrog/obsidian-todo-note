# Feature Specification: GitHub Actions tag release

**Feature Branch**: `011-github-action-release`

**Created**: 2026-08-27

**Status**: Draft

**Input**: User description: "构建一个 github action, 每次有 git tag 提交, npm install + build + 创建 release, 并将三个文件 + 源码放到 release 中, 参考 zsviczian/obsidian-excalidraw-plugin release.yml"

## Clarifications

### Session 2026-08-27

- Q: Should the GitHub Release be published immediately or left as draft? → A: Published immediately (not draft)
- Q: Must the git tag equal `manifest.json` version? → A: Yes; CI fails and skips Release creation if they differ

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tag push creates a plugin release (Priority: P1)

A maintainer bumps the plugin version, pushes a matching git tag, and GitHub Actions builds the plugin and publishes a GitHub Release with the installable Obsidian assets so Community plugins / manual install can use them.

**Why this priority**: Without automated attach of `main.js` / `manifest.json` / `styles.css`, the Obsidian directory reports “No release matches your manifest version” or installs fail.

**Independent Test**: Push a semver tag equal to `manifest.json` version; confirm a Release appears with the three assets (and GitHub’s source archives).

**Acceptance Scenarios**:

1. **Given** the default branch has a valid workflow and `manifest.json` version `X.Y.Z`, **When** the maintainer pushes git tag `X.Y.Z`, **Then** CI runs install + production build and creates a GitHub Release for that tag.
2. **Given** the build succeeds, **When** the Release is created, **Then** it includes assets `main.js`, `manifest.json`, and `styles.css`.
3. **Given** the Release is created, **When** a user opens the Release page, **Then** GitHub’s standard source archives (zip/tar.gz) are also available (源码).

---

### User Story 2 - Release is usable by Obsidian (Priority: P1)

The Release tag and assets match what Obsidian Community plugins expect: tag equals `manifest.json` `version` with no leading `v`, and the Release is not left as an unpublished draft that the directory cannot scan.

**Why this priority**: Tag/`v` mismatch and draft releases are the usual blockers after first submission.

**Independent Test**: Compare Release tag string to `manifest.json` → `version`; confirm directory/install can see assets.

**Acceptance Scenarios**:

1. **Given** `manifest.json` has `"version": "1.0.0"`, **When** CI runs for that release, **Then** the git tag used is `1.0.0` (not `v1.0.0`), and it equals the manifest version.
2. **Given** CI finishes successfully, **When** the Release is created, **Then** it is a **published** Release (not draft).
3. **Given** a tag is pushed that does not equal `manifest.json` → `version`, **When** CI runs, **Then** the workflow fails before creating a Release.

---

### User Story 3 - Maintainer can trust build provenance (Priority: P2)

The workflow follows community practice (similar to Excalidraw’s release workflow): checkout, Node setup, clean install, build, optional attestations, then attach artifacts.

**Why this priority**: Improves supply-chain trust and matches the referenced workflow style; secondary to shipping assets.

**Independent Test**: Open the workflow run and confirm install/build/release steps; attestations present if enabled.

**Acceptance Scenarios**:

1. **Given** a tag push, **When** the workflow runs, **Then** it uses a lockfile-based install (`npm ci`) and `npm run build`.
2. **Given** build outputs exist at repo root (`main.js`, and `styles.css` if present), **When** release is created, **Then** those files are attached as Release assets.

---

### Edge Cases

- Tag does not match SemVer `x.y.z`: workflow may still run if pattern is broad; maintainer is responsible for aligning tag with `manifest.json`.
- Build fails: no Release is created (or create fails); no partial publish of broken assets.
- `styles.css` missing: Release still publishes `main.js` + `manifest.json` (styles optional for Obsidian).
- Re-pushing the same tag: GitHub may reject duplicate Release; maintainer deletes/recreates or bumps version.
- Tags with a leading `v` (e.g. `v1.0.0`): **out of scope / unsupported** for Obsidian install matching unless clarify expands support.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A GitHub Actions workflow MUST trigger on push of SemVer tags matching `x.y.z` (e.g. `1.0.0`).
- **FR-002**: On trigger, the workflow MUST check out the repository, set up Node.js, run `npm ci`, and run `npm run build`.
- **FR-003**: The workflow MUST create a GitHub Release for the pushed tag.
- **FR-004**: The Release MUST attach `main.js` and `manifest.json` as assets; MUST attach `styles.css` when that file exists after build.
- **FR-005**: The Release MUST include source code archives available to users (GitHub default Source code zip/tar.gz is sufficient).
- **FR-006**: The Release MUST be published immediately (not draft) so Obsidian Community directory can scan it.
- **FR-007**: The workflow MUST use permissions sufficient to create releases (`contents: write`); MAY include attestation permissions if attestations are enabled.
- **FR-008**: Replace or update the existing `.github/workflows/release.yml` so behavior matches this spec (current sample creates a **draft** release and uses overly broad `*` tags).
- **FR-009**: Tag pattern MUST NOT require a leading `v` for Obsidian compatibility; document that tag string must equal `manifest.json` `version`.
- **FR-010**: Before creating a Release, the workflow MUST verify that the pushed tag equals `manifest.json` → `version`; on mismatch it MUST fail and MUST NOT create a Release.

### Key Entities

- **Release tag**: Git tag string identical to plugin SemVer version.
- **Plugin assets**: `main.js`, `manifest.json`, optional `styles.css`.
- **Source archives**: GitHub-generated zip/tar.gz for the tagged commit.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a successful tag push, a GitHub Release for that tag exists within one CI run (typically under 10 minutes on ubuntu-latest).
- **SC-002**: That Release lists at least `main.js` and `manifest.json` as downloadable assets 100% of successful runs.
- **SC-003**: A reviewer can install the plugin from the Release assets without rebuilding from source.
- **SC-004**: When `manifest.json` version equals the tag, Obsidian’s “No release matches your manifest version” error does not apply due to missing assets or draft-only release.

## Assumptions

- Build outputs remain at repository root (`main.js`), not `dist/` (unlike Excalidraw).
- `npm ci` is preferred over `npm install` when `package-lock.json` is present.
- Node LTS (22.x) is enough unless the repo’s lint workflow requires otherwise.
- Softprops `action-gh-release` or `gh release create` are both acceptable; Excalidraw-style softprops is preferred for clarity.
- No beta/`manifest-beta.json` pipeline in this feature (YAGNI vs Excalidraw).
- Existing lint workflow is unchanged.
