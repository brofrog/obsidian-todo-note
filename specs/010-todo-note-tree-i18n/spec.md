# Feature Specification: Todo note tree rename & plugin i18n

**Feature Branch**: `010-todo-note-tree-i18n`

**Created**: 2026-08-27

**Status**: Draft

**Input**: User description: "左侧显示的是 Open todo file tree, 顶部是 Todo file tree, 需要: 1. todo file tree 都改为 todo note tree 2. 支持中英文两个 i18n 展示, 其他不支持的语言 fallback 为英文 (本插件的 i18n 默认行为都应该是这样 fallback)"

## Clarifications

### Session 2026-08-27

- Q: Chinese copy for pane title and open action → A: Title「待办笔记树」; open「打开待办笔记树」
- Q: Traditional Chinese (`zh-tw`) handling → A: All `zh*` locales (including `zh-tw`) use the same Simplified Chinese strings
- Q: Scope of strings in this feature → A: Only ribbon tooltip, command name, and pane title, plus establish plugin-owned i18n default (en/zh; else English)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Rename visible “file tree” to “note tree” (Priority: P1)

A user opens the plugin’s left pane and looks for the product by name. Ribbon tooltip, command palette entry, and the pane header no longer say **file tree**; they say **note tree**, matching the plugin’s “Todo Note” identity.

**Why this priority**: Incorrect naming is visible on every open and confuses the product with Obsidian’s File explorer.

**Independent Test**: With English UI, open the ribbon hover, command palette, and pane title; confirm all three use **todo note tree** wording (not **file tree**).

**Acceptance Scenarios**:

1. **Given** the plugin is enabled and Obsidian UI language is English, **When** the user hovers the plugin ribbon icon, **Then** the tooltip is **Open todo note tree** (not **Open todo file tree**).
2. **Given** English UI, **When** the user searches the command palette for the open action, **Then** the command name is **Open todo note tree**.
3. **Given** the todo note tree pane is open and English UI, **When** the user reads the pane header/title, **Then** it shows **Todo note tree** (not **Todo file tree**).

---

### User Story 2 - Chinese and English plugin-owned labels (Priority: P1)

A Chinese-speaking user sees the same controls in Chinese; an English-speaking user sees English. Switching Obsidian’s interface language between Chinese and English updates these plugin-owned labels accordingly.

**Why this priority**: Explicit requirement; bilingual support is the core of this feature’s i18n work.

**Independent Test**: Switch Obsidian language to Chinese, then English; reopen or re-check ribbon, command, and pane title each time.

**Acceptance Scenarios**:

1. **Given** Obsidian UI language is Chinese (`zh` / `zh-cn` / `zh-tw` family), **When** the user views ribbon tooltip, command name, and pane title, **Then** the open surfaces show **打开待办笔记树** and the pane title shows **待办笔记树** (not leftover English **file tree** wording).
2. **Given** Obsidian UI language is English, **When** the user views the same three surfaces, **Then** each shows the English **todo note tree** strings.
3. **Given** the user changes Obsidian language from English to Chinese (or reverse) and reloads/reopens as needed for Obsidian to apply language, **When** they check the three surfaces again, **Then** labels match the new language.

---

### User Story 3 - Unsupported languages fall back to English (Priority: P2)

A user whose Obsidian UI language is neither English nor Chinese (for example Japanese or French) still sees clear English plugin labels for the todo note tree name and open action—not missing keys, blank text, or mixed Chinese.

**Why this priority**: Defines the plugin-wide default fallback contract for plugin-owned strings.

**Independent Test**: Set Obsidian UI to a non-en, non-zh language (or simulate that locale in review); confirm plugin-owned strings are English.

**Acceptance Scenarios**:

1. **Given** Obsidian UI language is neither English nor Chinese, **When** the user views ribbon tooltip, command name, and pane title, **Then** each uses the English **todo note tree** strings.
2. **Given** any future plugin-owned user-visible string introduced under this i18n policy, **When** the active language is not a supported plugin locale, **Then** that string falls back to English the same way.

---

### Edge Cases

- Obsidian reports a regional Chinese code (`zh-cn`, `zh-tw`, `zh_CN`, etc.): treat as Chinese and use the same Simplified plugin strings (**待办笔记树** / **打开待办笔记树**).
- Obsidian reports a regional English code (`en-GB`, etc.): treat as English.
- Empty/unknown language: fall back to English.
- Core Obsidian / File explorer strings resolved via Obsidian’s catalog are out of scope for this rename; this feature covers **plugin-owned** copy (name/open labels and the plugin i18n fallback policy).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: All user-visible plugin copy that currently says **todo file tree** / **Todo file tree** / **Open todo file tree** MUST be renamed to the **todo note tree** / **Todo note tree** / **Open todo note tree** family (English baseline).
- **FR-002**: The ribbon tooltip for opening the tree MUST use the localized **Open todo note tree** string (en/zh per policy).
- **FR-003**: The command palette name for opening the tree MUST use the same localized open string as the ribbon (en/zh per policy).
- **FR-004**: The left pane display title MUST use the localized **Todo note tree** string (en/zh per policy).
- **FR-005**: Plugin-owned i18n MUST support **English** and **Chinese** as first-class locales for these strings. Any language code whose primary tag is `zh` (including `zh-tw`) MUST use the same Simplified Chinese table.
- **FR-006**: When the active Obsidian UI language is not English or Chinese, plugin-owned strings MUST fall back to **English**.
- **FR-007**: The English/Chinese + English-fallback rule MUST be the **default** behavior for this plugin’s own i18n helper(s) going forward (not a one-off only for these two labels).
- **FR-008**: Stable technical identifiers (view type id, command id) MUST remain unchanged so existing workspaces/commands keep working; only user-visible labels change.
- **FR-009**: This feature’s string scope is limited to ribbon tooltip, command palette name, and pane display title. Other plugin surfaces and `manifest.json` description are out of scope unless they already go through the new plugin i18n helper.

### Key Entities

- **Plugin-owned string**: A user-visible label authored by this plugin (not looked up from Obsidian core File explorer / Bookmarks catalogs).
- **Supported plugin locale**: English or Chinese (including regional variants of each).
- **Fallback locale**: English, used when the active UI language is unsupported.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In English UI, 100% of the three surfaces (ribbon, command, pane title) show **note tree** wording and 0% show **file tree**.
- **SC-002**: In Chinese UI, the same three surfaces show Chinese strings; a reviewer can match them to the English meanings without seeing English **file tree** leftovers.
- **SC-003**: In a non-en/non-zh UI language, the same three surfaces show English **note tree** wording (fallback), with no blank or key-like placeholders.
- **SC-004**: A reviewer can state the plugin i18n rule in one sentence: “en + zh supported; everything else → English,” and spot-check at least one plugin-owned label against that rule.

## Assumptions

- Chinese copy (confirmed): pane title **待办笔记树**; open action **打开待办笔记树**.
- “Chinese” means any UI language code whose primary tag is `zh` (including `zh-tw`); all such locales share one Simplified Chinese string table for plugin-owned copy.
- Renaming does **not** require migrating old spec documents under `specs/001`–`009`; those remain historical.
- `manifest.json` description is out of scope for this feature (scope = ribbon / command / pane title only).
- Stock Obsidian i18n (File explorer menus, etc.) continues to use Obsidian’s catalog and is not rewritten by this plugin-locale table.
- Command id `open-todo-file-tree` and view type `todo-note-file-tree` stay stable (FR-008); only display names change.
