# Task 3 Report

## Scope

Implemented the glass UI component layer and expanded `src/App.tsx` into the requested featured, experiments, about, and contact sections using the existing project-data collections from Task 2.

## TDD Record

### Red

Command:

```bash
npm run test:run -- src/components/ProjectCard.test.tsx
```

Sandboxed result:

- Failed before Vitest startup because esbuild could not read parent directories in the worktree sandbox.
- Error included: `Cannot read directory "../../../../../..": Access is denied.`

Escalated rerun result:

- Failed for the expected product reason.
- Error included: `Failed to resolve import "./ProjectCard" from "src/components/ProjectCard.test.tsx". Does the file exist?`

### Green

Command:

```bash
npm run test:run -- src/components/ProjectCard.test.tsx src/App.test.tsx
```

Sandboxed result:

- Failed with the same esbuild parent-directory access error as the red step.

Escalated rerun result:

- Passed.
- `2` test files passed.
- `4` tests passed.

## Files Added

- `src/components/GlassPanel.tsx`
- `src/components/NavBar.tsx`
- `src/components/ProjectCard.tsx`
- `src/components/ProjectCard.test.tsx`
- `src/components/TimelineItem.tsx`
- `src/styles/glass.css`

## Files Modified

- `src/App.tsx`

## Notes

- Kept the existing `Wande Lab` brand text and collection-count copy in `App` so the current `src/App.test.tsx` coverage continues to pass while the new sections are added.
- `GlassPanel` forwards native element props so the required `data-depth` attribute used by `ProjectCard` is preserved on the rendered element.
