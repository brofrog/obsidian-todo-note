# Contract: Tag → GitHub Release

**Workflow**: `.github/workflows/release.yml`

| Input | Constraint |
|-------|------------|
| Git tag | `x.y.z` matching `manifest.json` `version` |
| Trigger | `push` tags: `'*.*.*'` |

| Step | Output |
|------|--------|
| `npm ci` + `npm run build` | `main.js` at repo root |
| Version check | fail if tag ≠ manifest version |
| Create Release | published; assets: `main.js`, `manifest.json`, `styles.css` |
| Source | GitHub Source code zip + tar.gz |

## Non-goals

- `v`-prefixed tags
- Draft releases
- Beta `manifest-beta.json` / `dist/` layout
- Changing lint workflow
