# Quickstart: Todo note tree rename & plugin i18n

## Build

```bash
npm run build
```

Symlink/copy `main.js`, `manifest.json`, `styles.css` into the Dev vault plugin
folder if needed, then reload Obsidian.

## Checks

### English UI

1. **Settings → General → Language** = English (reload if prompted).
2. Hover ribbon **list-todo** icon → **Open todo note tree**.
3. Command palette → **Open todo note tree**.
4. Open the pane → header **Todo note tree**.
5. Confirm no **file tree** wording on those three surfaces.

### Chinese UI

1. Language = 中文 (or any `zh*`); reload if prompted.
2. Ribbon / command → **打开待办笔记树**.
3. Pane title → **待办笔记树**.

### Fallback

1. Set language to Japanese (or other non-en/non-zh); reload if prompted.
2. Same three surfaces show English **todo note tree** strings.

## Non-goals

- Manifest Community plugins description text
- Changing command id or view type id
