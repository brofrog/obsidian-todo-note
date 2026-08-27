# Implementation Plan: GitHub Actions tag release

**Branch**: `011-github-action-release` | **Date**: 2026-08-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/011-github-action-release/spec.md`

## Summary

Replace `.github/workflows/release.yml` so a SemVer tag push runs `npm ci` +
`npm run build`, verifies tag === `manifest.json` version, then publishes a
GitHub Release (not draft) with `main.js`, `manifest.json`, `styles.css`.
GitHub auto-attaches Source code zip/tar.gz. Style inspired by Excalidraw’s
`softprops/action-gh-release` workflow; build outputs stay at repo root.

## Technical Context

**Language/Version**: GitHub Actions YAML · Node.js 22  
**Primary Dependencies**: `actions/checkout`, `actions/setup-node`, `softprops/action-gh-release`, optional `actions/attest-build-provenance`  
**Storage**: N/A (CI artifacts → GitHub Releases)  
**Testing**: Manual tag push / workflow_dispatch dry-run; validate asset list  
**Target Platform**: `ubuntu-latest`  
**Project Type**: Obsidian plugin CI  
**Performance Goals**: Single job under typical GH Actions limits  
**Constraints**: Tag must equal manifest version (no `v` prefix); published release  
**Scale/Scope**: One workflow file; update README publish section

## Constitution Check

Pass — no vault/network plugin behavior change; release automation only.
Stable plugin `id` untouched. Docs cite Obsidian submit/release expectations.

## Project Structure

```text
.github/workflows/release.yml          # replace sample draft workflow
specs/011-github-action-release/       # this feature
README.md                              # document tag === version + auto-release
```

**Structure Decision**: Keep artifacts at repo root (`main.js`) like current
esbuild config; do not introduce `dist/` solely for CI.

## Complexity Tracking

None.
