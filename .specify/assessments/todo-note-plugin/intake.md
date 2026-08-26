# Idea Intake: Todo Note Plugin (file-tree checkboxes)

- **Slug**: todo-note-plugin
- **Created**: 2026-08-26
- **Source**: pasted text (Speckit assess-intake; project conversation / constitution context)
- **Type**: new-capability

## Idea (as captured)

> 给obsidian 创建一个plugins, 将文件树的文件前都添加一个todo 勾选框, 允许勾选和反勾选, 用于标记note是否完成, 交互方式可以参考joplin 的 todo note, 默认文件树不能改, 就在左侧新增一个自定义的文件树

## Restated

Build an Obsidian community plugin that adds a custom left-sidebar file tree
(without changing Obsidian’s default file explorer). Each file entry has a
todo checkbox to mark a note complete or incomplete, with interaction inspired
by Joplin’s todo notes.

## Origin & Context

- **Raised by**: project owner (this repository’s author)
- **Trigger**: Product direction for the `todo-note` Obsidian plugin repo
  (forked from obsidian-sample-plugin; local Dev vault already wired)
- **Related context** (not part of the idea text, recorded for traceability):
  constitution already frames file-tree-as-todo UX; default explorer must stay
  untouched and a custom tree is preferred

## First-Glance Unknowns

- [NEEDS CLARIFICATION: Does “完成” state persist across reloads, and where
  (plugin data, frontmatter, filename prefix, or other)?]
- [NEEDS CLARIFICATION: Which entries get checkboxes — notes only (`.md`),
  all files, and/or folders?]
- [NEEDS CLARIFICATION: What visual treatment when checked (e.g. gray
  filename, strikethrough) — must match Joplin how closely?]
- [NEEDS CLARIFICATION: Scope of the custom tree — whole vault, filtered
  folder(s), or configurable root?]
- [NEEDS CLARIFICATION: Clicking the filename vs checkbox — open note vs
  toggle only; any drag/rename/delete in the custom tree?]
- [NEEDS CLARIFICATION: Mobile / desktop scope for v1?]
