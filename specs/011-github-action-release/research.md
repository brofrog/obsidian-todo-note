# Research: GitHub Actions tag release

## 1. Release action

- **Decision**: Use `softprops/action-gh-release@v2` (Excalidraw-style) with
  `generate_release_notes: true`, `draft: false`, file globs for root assets.
- **Rationale**: Clearer than hand-rolled `gh release create`; auto notes;
  attaches files; published by default when `draft` omitted/false.
- **Alternatives considered**: Sample-plugin `gh release create --draft` —
  rejected (Obsidian cannot scan drafts).

## 2. Tag pattern

- **Decision**: Trigger on `*.*.*` only (e.g. `1.0.0`). Do not trigger on
  `v*.*.*` for Obsidian install matching.
- **Rationale**: Community directory matches tag to `manifest.json` version
  without a `v` prefix.
- **Alternatives considered**: Excalidraw dual `*.*.*` + `v*.*.*` — rejected
  for this plugin’s store requirements.

## 3. Version gate

- **Decision**: Before release, `node`/`jq` compare `${{ github.ref_name }}`
  to `manifest.json` `.version`; exit non-zero on mismatch.
- **Rationale**: Clarify A; prevents mismatched store errors.
- **Alternatives considered**: Trust maintainer only — rejected.

## 4. Source code assets

- **Decision**: Rely on GitHub’s automatic Source code (zip/tar.gz) on Release
  create; do not upload a custom source zip unless needed later.
- **Rationale**: Satisfies “三个文件 + 源码”; matches normal GH Releases UX.
- **Alternatives considered**: Extra `zip -r` step — unnecessary.

## 5. Install command

- **Decision**: `npm ci` then `npm run build` (lockfile present).
- **Rationale**: Reproducible CI; Excalidraw uses `npm ci`.
- **Alternatives considered**: `npm install` — looser; rejected.

## 6. Attestations

- **Decision**: Optional attest of `main.js` (+ `styles.css` if present) with
  `actions/attest-build-provenance` or sample `actions/attest@v4`; keep if
  permissions already present.
- **Rationale**: Aligns with Excalidraw/sample trust practices; non-blocking
  for Obsidian install.
- **Alternatives considered**: Skip attestations — acceptable but weaker.
