# Task 8 Report: Browser QA With Canvas Pixel Checks

## TDD evidence

1. Added `playwright.config.ts` and `tests/e2e/portfolio.spec.ts` first.
2. Initial red run: `npm run test:e2e`
   - Result: failed before app assertions because Playwright's `webServer` could not start Vite inside the sandbox.
   - Error summary: `Cannot read directory "../../../../../.."` and `Could not resolve "...\\vite.config.ts"`.
3. Reran `npm run test:e2e` with escalated access per task instructions.
   - Result: Playwright suite passed, confirming the new tests were valid.
4. Ran `npm run test:run` and observed a real regression.
   - Result: failed because Vitest collected `tests/e2e/portfolio.spec.ts` and errored with `Playwright Test did not expect test() to be called here`.
5. Fixed the regression by scoping Vitest test discovery to `src/**/*.test.{ts,tsx}` in `vite.config.ts`.
6. Final green verification:
   - `npm run test:run` -> PASS (`7` files, `28` tests)
   - `npm run build` -> PASS
   - `npm run test:e2e` -> PASS (`6` Playwright checks across desktop/mobile projects)

## Commands and results

- `npm run test:e2e`
  - Failed in sandbox while starting Vite via Playwright `webServer`.
- `npm run test:e2e` (escalated)
  - Passed: `6 passed`
- `npm run test:run`
  - Failed in sandbox for the same Vite/esbuild access issue.
- `npm run build`
  - Failed in sandbox for the same Vite/esbuild access issue.
- `npm run test:run` (escalated)
  - Failed once due to Vitest collecting the Playwright spec.
- `npm run build` (escalated)
  - Passed.
- `npm run test:run` (escalated, after Vitest include fix)
  - Passed.
- `npm run build` (escalated, final)
  - Passed with existing chunk-size warning for `dist/assets/index-CcKqCvrD.js`.
- `npm run test:e2e` (escalated, final)
  - Passed.

## Browser details

- Playwright projects:
  - `desktop-chromium`
  - `mobile-chromium`
- Local Chrome availability check:
  - `C:\Program Files\Google\Chrome\Application\chrome.exe` -> present
- Playwright config uses the installed Chrome executable on Windows instead of requiring a download.

## Coverage added

- Desktop scene smoke test with canvas pixel sampling for nonblank render.
- Mobile viewport scroll/readability check with project card width assertion.
- Reduced-motion fallback check for static scene content.

## Files changed

- `playwright.config.ts`
- `tests/e2e/portfolio.spec.ts`
- `vite.config.ts`

## Artifacts

- Playwright created `test-results/` during execution. Left uncommitted.

## Concerns

- Verification commands that invoke Vite/esbuild require escalated access in this environment because sandboxed runs cannot resolve the local Vite config.
- Production build still emits the pre-existing chunk-size warning for the main JS bundle; no change made because it is outside Task 8 scope.

## Controller QA Strengthening

### Additional assertions

- Added browser-level checks for horizontal overflow on desktop/mobile.
- Added bounding-box checks that the fixed header does not overlap the desktop hero heading.
- Added bounding-box checks that the mobile featured heading does not overlap the first project card after scroll.

### Artifact hygiene

- Added `test-results/` and `playwright-report/` to `.gitignore` so Playwright runtime artifacts do not leave the worktree dirty after QA runs.

### Final controller verification

1. `npm run test:run`
   - PASS
   - `7` files passed
   - `28` tests passed
2. `npm run build`
   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Existing Three.js chunk-size warning remained
3. `npm run test:e2e`
   - PASS
   - `6` Playwright tests passed across `desktop-chromium` and `mobile-chromium`

## Review Fix: Portable Browser And Reduced Motion Proof

### Issues

- Review found the Playwright config was tied to a hard-coded local Chrome path instead of the Playwright-managed browser flow from the brief.
- Review found the reduced-motion E2E only checked fallback visibility, not that the interactive canvas was absent or fallback progress stayed static.

### Fix

- Removed the hard-coded local Chrome executable path and custom launch options from `playwright.config.ts`.
- Installed Playwright-managed Chromium with `npx playwright install chromium`.
- Strengthened the reduced-motion E2E to assert:
  - the static fallback is visible,
  - the interactive 3D scene label is absent,
  - `canvas.three-canvas` is absent,
  - fallback `--scroll-progress` remains `0`.

### Verification

1. `npm run test:run`
   - PASS
   - `7` files passed
   - `28` tests passed
2. `npm run build`
   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Existing Three.js chunk-size warning remained
3. `npm run test:e2e`
   - First run after removing the local Chrome path failed because Playwright-managed Chromium was not installed.
   - `npx playwright install chromium` completed successfully.
   - Final run passed: `6` Playwright tests passed across `desktop-chromium` and `mobile-chromium`.

## Review Fix: Actual Canvas Buffer Pixel Check

### Issue

- Review found the canvas screenshot check could false-pass by sampling the page background through a transparent canvas instead of actual WebGL output.

### Red check

- Replaced `canvas.screenshot()` with `canvas.toDataURL('image/png')` and counted only nontransparent meaningful pixels from the decoded canvas PNG.
- `npm run test:e2e` failed as intended:
  - Expected meaningful pixels: `> 40`
  - Received: `0`

### Fix

- Enabled `preserveDrawingBuffer: true` in the Three.js renderer so browser QA can read the actual WebGL drawing buffer.
- Kept the E2E pixel check on the decoded canvas buffer instead of the composited page screenshot.
- Changed Vitest discovery from a hard `include` to `exclude: [...configDefaults.exclude, 'tests/e2e/**']` so future non-E2E tests outside `src/` are not silently skipped.

### Verification

1. `npm run test:run`
   - PASS
   - `7` files passed
   - `28` tests passed
2. `npm run build`
   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Existing Three.js chunk-size warning remained
3. `npm run test:e2e`
   - PASS
   - `6` Playwright tests passed across `desktop-chromium` and `mobile-chromium`

## Review Fix: QA-only Drawing Buffer

### Issue

- Review found `preserveDrawingBuffer: true` was enabled for the shipped renderer solely for QA.

### Fix

- Added `shouldPreserveDrawingBuffer()` in `ThreeScene.tsx`.
- The renderer now enables `preserveDrawingBuffer` only when the URL has `?qaCanvasBuffer=1`.
- The desktop canvas-buffer E2E opens `/?qaCanvasBuffer=1` only for the actual canvas pixel proof.
- Added a focused unit test proving the default is `false` and the QA flag is `true`.

### Verification

1. `npm run test:run -- src/scene/ThreeScene.test.tsx`
   - PASS
   - `1` file passed
   - `8` tests passed
2. `npm run test:run`
   - PASS
   - `7` files passed
   - `29` tests passed
3. `npm run build`
   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Existing Three.js chunk-size warning remained
4. `npm run test:e2e`
   - PASS
   - `6` Playwright tests passed across `desktop-chromium` and `mobile-chromium`

## Review Fix: Reduced Motion After Scroll

### Issue

- Review found the reduced-motion E2E asserted `--scroll-progress: 0` only at the initial page top, where non-reduced progress would also be `0`.

### Fix

- Updated the reduced-motion browser test to scroll to `#featured` before asserting:
  - the static fallback remains visible,
  - the interactive 3D scene and canvas remain absent,
  - fallback `--scroll-progress` remains `0`,
  - the featured heading is visible after scroll.

### Verification

1. `npm run test:run`
   - PASS
   - `7` files passed
   - `29` tests passed
2. `npm run build`
   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Existing Three.js chunk-size warning remained
3. `npm run test:e2e`
   - PASS
   - `6` Playwright tests passed across `desktop-chromium` and `mobile-chromium`
