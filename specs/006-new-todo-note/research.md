# Research: New TODO note

## Decision: Parent = getNewFileParent

- **Decision**: `app.fileManager.getNewFileParent(activeFile?.path ?? '')`
- **Rationale**: Clarify Q1 B; stock File explorer
- **Alternatives**: Forced vault root (rejected)

## Decision: Stock New note label + lucide-edit

- **Decision**: `plugins.file-explorer.action-new-note`, icon `lucide-edit`
- **Rationale**: Clarify Q3 A

## Decision: Untitled file label + Base / Base 1.md uniqueness

- **Decision**: `label-untitled-file`; implement unique path like folders (public API has no `getAvailablePath`)
- **Rationale**: Match stock spacing; FR-004/005

## Decision: Open + inline note rename after create

- **Decision**: `openFile` then `pendingRenamePath` + note-row contenteditable rename; suppress create remount
- **Rationale**: Clarify Q2 A
