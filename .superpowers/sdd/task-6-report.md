# Task 6 Report: Implement Cinematic Three.js Lab Scene

## Outcome

- Replaced the `ThreeScene` WebGL branch with a live Three.js renderer while preserving the Task 5 fallback and reduced-motion behavior.
- Added `sceneTheme`, `createLabObject`, and the required `createLabObject` test.
- Verified nonblank canvas output in browser QA on desktop and mobile.

## Files Changed

- `src/scene/sceneTheme.ts`
- `src/scene/createLabObject.ts`
- `src/scene/createLabObject.test.ts`
- `src/scene/ThreeScene.tsx`
- `src/styles/base.css`
- `src/three.d.ts`

## TDD Log

### Red

1. Added `src/scene/createLabObject.test.ts` exactly per brief.
2. Ran `npm run test:run -- src/scene/createLabObject.test.ts` in sandbox.
3. Result: failed before test execution because esbuild could not access parent directories to resolve `vite.config.ts`.
4. Reran the same command with escalation as instructed for this environment.
5. Result: suite failed for the expected reason:
   - `Failed to resolve import "./createLabObject"`

### Green

1. Added `src/scene/sceneTheme.ts`.
2. Added `src/scene/createLabObject.ts`.
3. Reran `npm run test:run -- src/scene/createLabObject.test.ts` with escalation.
4. Result: PASS (`1 passed`).

## Renderer Integration

- Added a real Three.js renderer in `src/scene/ThreeScene.tsx`.
- Preserved fallback rendering when WebGL is unsupported or reduced motion is enabled.
- Added a guard so jsdom test runs do not attempt WebGL renderer creation when WebGL globals are absent.
- Added cleanup for animation frame, listeners, geometry, and materials.
- Added light background treatment to `.scene-layer` and kept `.three-canvas` full-bleed.

## Verification

### Scene Tests

Command:

```bash
npm run test:run -- src/scene/createLabObject.test.ts src/scene/ThreeScene.test.tsx
```

Result:

- PASS
- `2` files passed
- `4` tests passed

### Build

First run in sandbox:

```bash
npm run build
```

Result:

- Failed because esbuild could not access parent directories to load `vite.config.ts`.

Rerun with escalation:

```bash
npm run build
```

Result:

- PASS
- Production build completed successfully.
- Vite emitted one chunk-size warning for the main JS bundle (`676.51 kB` before gzip).

## Browser QA

Method:

- Built app served from a temporary in-process Node static server.
- Opened with Playwright using local Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`.
- Captured canvas-only screenshots and analyzed PNG pixels.

Artifacts:

- `task6-canvas-desktop.png`
- `task6-canvas-mobile.png`
- `task6-desktop.png`
- `task6-mobile.png`

Evidence:

- Desktop canvas screenshot: `1440x960`, `1,382,400` nontransparent pixels, `1,382,400` nonblack pixels.
- Mobile canvas screenshot: `1170x1992`, `2,330,640` nontransparent pixels, `2,330,640` nonblack pixels.

Conclusion:

- The canvas renders nonblank output on both desktop and mobile.

## Notes

- Added `src/three.d.ts` as a local typing shim because this worktree does not currently include Three.js type declarations.

## Lifecycle fix

### Goal

- Keep the Three.js renderer setup alive across `scrollProgress` rerenders.
- Move live scroll state into a ref so the animation loop reads current values without recreating the renderer effect.

### Commands and results

1. Red check:

   ```bash
   npm run test:run -- src/scene/ThreeScene.test.tsx
   ```

   Result:

   - Sandbox blocked Vitest/esbuild from resolving `vite.config.ts`:
     - `Cannot read directory "../../../../../..": Access is denied.`
     - `Could not resolve "C:\\Users\\wande\\Documents\\Codex\\2026-06-19\\web-design\\.worktrees\\glass-3d-portfolio\\vite.config.ts"`
   - Reran with escalated filesystem access.
   - Test then failed for the intended regression:
     - `expected "spy" to be called 1 times, but got 2 times`

2. Focused verification:

   ```bash
   npm run test:run -- src/scene/ThreeScene.test.tsx src/scene/createLabObject.test.ts
   ```

   Result:

   - PASS
   - `2` files passed
   - `5` tests passed

3. Build:

   ```bash
   npm run build
   ```

   Result:

   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Vite emitted the existing chunk-size warning for `assets/index-gq5ai1r_.js`

### Files changed for the fix

- `src/scene/ThreeScene.test.tsx`
- `src/scene/ThreeScene.tsx`

## Runtime fallback fix

### Red check

Command:

```bash
npm run test:run -- src/scene/ThreeScene.test.tsx
```

Result:

- First run in sandbox failed to load `vite.config.ts` because esbuild could not read parent directories.
- Reran with escalated filesystem access.
- Regression test failed for the expected reason: the component still rendered `Interactive 3D glass lab scene` instead of `Static glass lab background` when `WebGLRenderer` threw or WebGL globals were missing.

### Final commands and results

1. `npm run test:run -- src/scene/ThreeScene.test.tsx src/scene/createLabObject.test.ts`
   - PASS
   - `2` files passed
   - `7` tests passed
2. `npm run build`
   - PASS
   - Vite completed production build
   - Existing chunk-size warning remained for `assets/index-CsJXpjJQ.js`

### Files changed

- `src/scene/ThreeScene.test.tsx`
- `src/scene/ThreeScene.tsx`

## Controller browser QA refresh

Command:

```bash
node <inline static-server and Playwright smoke script>
```

Result:

- PASS
- Served the production `dist/` build from a temporary local static server.
- Opened desktop (`1440x960`) and mobile (`390x844`) viewports with local Chrome.
- Verified the hero heading, interactive 3D scene label, and featured-project heading were visible.
- Captured canvas-only and viewport screenshots.

Artifacts:

- `.superpowers/sdd/task-6-qa/task6-canvas-desktop.png`
- `.superpowers/sdd/task-6-qa/task6-desktop.png`
- `.superpowers/sdd/task-6-qa/task6-canvas-mobile.png`
- `.superpowers/sdd/task-6-qa/task6-mobile.png`
- `.superpowers/sdd/task-6-qa/task6-qa-summary.json`

Evidence:

- Desktop canvas screenshot: `1440x960`, `86400` sampled nontransparent pixels, `86400` sampled nonblack pixels.
- Mobile canvas screenshot: `390x844`, `20678` sampled nontransparent pixels, `20678` sampled nonblack pixels.

## Post-constructor fallback fix

### Red check

Command:

```bash
npm run test:run -- src/scene/ThreeScene.test.tsx
```

Result:

- First run in sandbox failed to load `vite.config.ts` because esbuild could not read parent directories.
- Reran with escalated filesystem access.
- Regression failed for the expected reason: the first animation tick threw `Error: animation render failed` instead of falling back to the static glass background.

### Final commands and results

1. `npm run test:run -- src/scene/ThreeScene.test.tsx src/scene/createLabObject.test.ts`
   - PASS
   - `2` files passed
   - `8` tests passed
2. `npm run build`
   - PASS
   - `tsc -b` and `vite build` completed successfully
   - Vite emitted the existing chunk-size warning for `assets/index-BgfNtv2-.js`

### Files changed

- `src/scene/ThreeScene.test.tsx`
- `src/scene/ThreeScene.tsx`

## Controller browser QA refresh after post-constructor fallback fix

Command:

```bash
node <inline static-server and Playwright smoke script>
```

Result:

- PASS
- Served the latest production `dist/` build from a temporary local static server.
- Opened desktop (`1440x960`) and mobile (`390x844`) viewports with local Chrome.
- Verified the hero heading, interactive 3D scene label, and featured-project heading were visible.
- Captured canvas-only and viewport screenshots.

Artifacts:

- `.superpowers/sdd/task-6-qa/task6-canvas-desktop-r2.png`
- `.superpowers/sdd/task-6-qa/task6-desktop-r2.png`
- `.superpowers/sdd/task-6-qa/task6-canvas-mobile-r2.png`
- `.superpowers/sdd/task-6-qa/task6-mobile-r2.png`
- `.superpowers/sdd/task-6-qa/task6-qa-summary-r2.json`

Evidence:

- Desktop canvas screenshot: `1440x960`, `86400` sampled nontransparent pixels, `86400` sampled nonblack pixels.
- Mobile canvas screenshot: `390x844`, `20678` sampled nontransparent pixels, `20678` sampled nonblack pixels.
