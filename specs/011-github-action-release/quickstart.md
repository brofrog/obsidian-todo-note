# Quickstart: GitHub Actions tag release

## One-time

1. Ensure workflow file is on the default branch (`main`).
2. Repo **Settings → Actions → General**: allow GitHub Actions to create
   releases (default `GITHUB_TOKEN` permissions / workflow `contents: write`).

## Cut a release

1. Set `version` in `manifest.json` (and `package.json` / `versions.json` as usual).
2. Commit and push to `main`.
3. Tag **exactly** that version (no `v`):

```bash
git tag 1.0.1
git push origin 1.0.1
```

4. Open **Actions** → workflow run → confirm success.
5. Open **Releases** → verify assets: `main.js`, `manifest.json`, `styles.css`,
   plus Source code zip/tar.gz.

## Mismatch test

```bash
# If manifest is 1.0.1 but you tag 9.9.9, CI must fail and create no Release
git tag 9.9.9
git push origin 9.9.9
```
