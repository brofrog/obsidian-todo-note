# Data Model: Release automation

## Entities

### ReleaseTrigger

| Field | Rule |
|-------|------|
| tag | SemVer `x.y.z`, equals `manifest.version` |
| event | `push` tags |

### PluginAssets

| File | Required |
|------|----------|
| main.js | yes (build output) |
| manifest.json | yes (repo root) |
| styles.css | yes for this plugin (exists) |

### ReleaseRecord

| Field | Rule |
|-------|------|
| draft | false |
| prerelease | false (no beta pipeline) |
| source | GitHub auto zip/tar.gz |

## Validation

- `tag == JSON.parse(manifest).version`
- Build must produce `main.js` before attach
