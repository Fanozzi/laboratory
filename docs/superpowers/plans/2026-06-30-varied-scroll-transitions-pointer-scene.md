# Varied Scroll Transitions and Pointer Scene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Реализовать последовательность переходов A → C → A+C без blur и заменить автоматическое движение 3D-модели на управление указателем с лёгкой инерцией.

**Architecture:** Чистая функция состояния слайда определяет профиль по индексу границы и возвращает opacity/3D-transform без размытия. Отдельный модуль pointer motion преобразует координаты указателя в ограниченный целевой поворот и выполняет frame-rate-независимое damping-сглаживание; ThreeScene использует scroll progress только для палитры.

**Tech Stack:** React 19, TypeScript, Three.js, Vitest, Testing Library, Playwright, Vite.

## Global Constraints

- Порядок полноэкранных блоков остаётся: `Портфолио в 3D` → `Главные проекты` → `Эксперименты` → `Обо мне`.
- Профили переходов по границам: A → C → A+C.
- `filter: blur()` не применяется к текстовым секциям; итоговый blur всегда равен нулю.
- Положение модели и камеры остаётся постоянным; scroll progress меняет только палитру и освещение.
- Горизонтальный поворот ограничен примерно ±14°, вертикальный примерно ±9°.
- Инерция длится около 120–180 мс, после стабилизации самостоятельного движения нет.
- События `pointerType="touch"` не меняют ориентацию модели; устройства без точного указателя сохраняют базовый поворот.
- Сохраняются WebGL fallback, `prefers-reduced-motion`, `aria-hidden`, `inert`, mobile layout и GitHub Pages base path `/laboratory/`.
- Новые runtime-зависимости не добавляются.

---

### Task 1: Профили A, C и A+C без blur

**Files:**
- Modify: `src/lib/slides.ts`
- Modify: `src/lib/slides.test.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles/base.css`

**Interfaces:**
- Produces: `StoryTransitionProfile = 'depth-crossfade' | 'model-pause' | 'depth-pause'`.
- Produces: `getStoryTransitionProfile(boundaryIndex: number): StoryTransitionProfile`.
- Preserves: `computeCinematicSlideState(slideIndex: number, deckProgress: number, slideCount: number): CinematicSlideState`.

- [ ] **Step 1: Write failing profile and readability tests**

Replace `src/lib/slides.test.ts` with tests that preserve the active-state contract and assert all three boundaries:

```ts
import {
  computeCinematicSlideState,
  getStoryTransitionProfile
} from './slides';

test('assigns A, C, and A+C profiles to the three boundaries', () => {
  expect(getStoryTransitionProfile(0)).toBe('depth-crossfade');
  expect(getStoryTransitionProfile(1)).toBe('model-pause');
  expect(getStoryTransitionProfile(2)).toBe('depth-pause');
});

test('keeps the active slide fully visible, sharp, and interactive', () => {
  const state = computeCinematicSlideState(1, 1 / 3, 4);

  expect(state).toMatchObject({
    opacity: 1,
    translateY: 0,
    translateZ: 0,
    rotateX: 0,
    scale: 1,
    blur: 0,
    active: true,
    visible: true
  });
});

test('uses a sharp depth crossfade on the first boundary', () => {
  const outgoing = computeCinematicSlideState(0, 1 / 6, 4);
  const incoming = computeCinematicSlideState(1, 1 / 6, 4);

  expect(outgoing.opacity).toBeGreaterThan(0.35);
  expect(incoming.opacity).toBeGreaterThan(0.35);
  expect(outgoing.translateZ).toBeLessThan(0);
  expect(incoming.translateZ).toBeLessThan(0);
  expect(outgoing.blur).toBe(0);
  expect(incoming.blur).toBe(0);
});

test('leaves only the model visible halfway through the second boundary', () => {
  const outgoing = computeCinematicSlideState(1, 0.5, 4);
  const incoming = computeCinematicSlideState(2, 0.5, 4);

  expect(outgoing.opacity).toBe(0);
  expect(incoming.opacity).toBe(0);
  expect(outgoing.visible).toBe(false);
  expect(incoming.visible).toBe(false);
  expect(outgoing.blur).toBe(0);
  expect(incoming.blur).toBe(0);
});

test('combines depth and a model-only pause on the final boundary', () => {
  const outgoingBeforePause = computeCinematicSlideState(2, 0.75, 4);
  const outgoingAtPause = computeCinematicSlideState(2, 5 / 6, 4);
  const incomingAtPause = computeCinematicSlideState(3, 5 / 6, 4);

  expect(outgoingBeforePause.translateZ).toBeLessThan(0);
  expect(outgoingAtPause.opacity).toBe(0);
  expect(incomingAtPause.opacity).toBe(0);
  expect(outgoingAtPause.blur).toBe(0);
  expect(incomingAtPause.blur).toBe(0);
});
```

- [ ] **Step 2: Run the tests and verify RED**

Run: `npm run test:run -- src/lib/slides.test.ts`

Expected: FAIL because `getStoryTransitionProfile` does not exist and the current transition produces non-zero blur.

- [ ] **Step 3: Implement the three transition profiles**

In `src/lib/slides.ts`, keep `CinematicSlideState` and add:

```ts
export type StoryTransitionProfile =
  | 'depth-crossfade'
  | 'model-pause'
  | 'depth-pause';

const profiles: StoryTransitionProfile[] = [
  'depth-crossfade',
  'model-pause',
  'depth-pause'
];

export function getStoryTransitionProfile(boundaryIndex: number): StoryTransitionProfile {
  return profiles[Math.min(profiles.length - 1, Math.max(0, boundaryIndex))];
}

function smoothstep(start: number, end: number, value: number): number {
  const progress = clamp01((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}
```

Rework `computeCinematicSlideState` around `position`, `boundaryIndex`, `phase`, and outgoing/incoming roles. Use these exact windows and amplitudes:

```ts
// A: both layers overlap while staying sharp.
const depthCrossfade = {
  outgoingEnd: 0.95,
  incomingStart: 0.05,
  outgoingZ: -90,
  incomingZ: -70,
  outgoingScale: 0.95,
  incomingScale: 0.96
};

// C: 0.38..0.62 is the model-only pause.
const modelPause = {
  outgoingEnd: 0.38,
  incomingStart: 0.62,
  outgoingY: -10,
  incomingY: 10
};

// A+C: depth movement plus a 0.42..0.58 pause.
const depthPause = {
  outgoingEnd: 0.42,
  incomingStart: 0.58,
  outgoingZ: -120,
  incomingZ: -100,
  outgoingScale: 0.94,
  incomingScale: 0.94
};
```

Every returned state must set `blur: 0`. Set `visible` when `opacity >= 0.12`, and `active` only for the visible outgoing layer before phase `0.5` or visible incoming layer from phase `0.5` onward. At `deckProgress === 1`, return the slide at `maxIndex` as the fully active state so the function remains generic for any positive `slideCount`.

In `src/App.tsx`, remove the `--slide-blur` custom property from `storySlideStyle`. In `src/styles/base.css`, replace the section filter and filter promotion:

```css
.story-section {
  filter: none;
  will-change: opacity, transform;
}
```

- [ ] **Step 4: Run focused and app tests and verify GREEN**

Run: `npm run test:run -- src/lib/slides.test.ts src/App.test.tsx`

Expected: both test files pass; no state reports non-zero blur.

- [ ] **Step 5: Commit Task 1**

```bash
git add src/lib/slides.ts src/lib/slides.test.ts src/App.tsx src/styles/base.css
git commit -m "feat: add varied sharp scroll transitions"
```

---

### Task 2: Pointer-driven 3D rotation with light inertia

**Files:**
- Create: `src/scene/pointerMotion.ts`
- Create: `src/scene/pointerMotion.test.ts`
- Modify: `src/scene/ThreeScene.tsx`
- Modify: `src/scene/ThreeScene.test.tsx`

**Interfaces:**
- Produces: `PointerRotation = { x: number; y: number }`.
- Produces: `pointerToRotation(clientX, clientY, width, height): PointerRotation`.
- Produces: `dampPointerRotation(current, target, deltaSeconds): PointerRotation`.
- ThreeScene continues consuming `scrollProgress` only for `getScrollScenePalette`.

- [ ] **Step 1: Write failing pointer-motion tests**

Create `src/scene/pointerMotion.test.ts`:

```ts
import { dampPointerRotation, pointerToRotation } from './pointerMotion';

test('maps the viewport center to a neutral rotation', () => {
  expect(pointerToRotation(500, 400, 1000, 800)).toEqual({ x: 0, y: 0 });
});

test('clamps pointer rotation to about nine and fourteen degrees', () => {
  const topRight = pointerToRotation(2000, -200, 1000, 800);

  expect(topRight.x).toBeCloseTo(-Math.PI / 20, 5);
  expect(topRight.y).toBeCloseTo((14 * Math.PI) / 180, 5);
});

test('damps toward the target and settles exactly without autonomous drift', () => {
  const target = { x: 0.12, y: -0.2 };
  let current = { x: 0, y: 0 };

  current = dampPointerRotation(current, target, 1 / 60);
  expect(Math.abs(current.x)).toBeGreaterThan(0);
  expect(Math.abs(current.x)).toBeLessThan(Math.abs(target.x));

  for (let frame = 0; frame < 90; frame += 1) {
    current = dampPointerRotation(current, target, 1 / 60);
  }

  expect(current).toEqual(target);
  expect(dampPointerRotation(current, target, 1 / 60)).toEqual(target);
});

test('produces nearly the same result at 30fps and 60fps', () => {
  const target = { x: 0.1, y: 0.2 };
  let at30 = { x: 0, y: 0 };
  let at60 = { x: 0, y: 0 };

  for (let frame = 0; frame < 15; frame += 1) at30 = dampPointerRotation(at30, target, 1 / 30);
  for (let frame = 0; frame < 30; frame += 1) at60 = dampPointerRotation(at60, target, 1 / 60);

  expect(at30.x).toBeCloseTo(at60.x, 3);
  expect(at30.y).toBeCloseTo(at60.y, 3);
});
```

- [ ] **Step 2: Run the pointer tests and verify RED**

Run: `npm run test:run -- src/scene/pointerMotion.test.ts`

Expected: FAIL because `src/scene/pointerMotion.ts` does not exist.

- [ ] **Step 3: Implement pointer mapping and frame-rate-independent damping**

Create `src/scene/pointerMotion.ts`:

```ts
import { clamp01 } from '../lib/scroll';

export type PointerRotation = { x: number; y: number };

const maxX = Math.PI / 20;
const maxY = (14 * Math.PI) / 180;
const damping = 18;
const settleThreshold = 0.0002;

function clampSigned(value: number): number {
  return clamp01((value + 1) / 2) * 2 - 1;
}

export function pointerToRotation(
  clientX: number,
  clientY: number,
  width: number,
  height: number
): PointerRotation {
  const normalizedX = clampSigned((clientX / Math.max(1, width)) * 2 - 1);
  const normalizedY = clampSigned((clientY / Math.max(1, height)) * 2 - 1);
  return { x: normalizedY * maxX, y: normalizedX * maxY };
}

export function dampPointerRotation(
  current: PointerRotation,
  target: PointerRotation,
  deltaSeconds: number
): PointerRotation {
  const amount = 1 - Math.exp(-damping * Math.min(0.1, Math.max(0, deltaSeconds)));
  const next = {
    x: current.x + (target.x - current.x) * amount,
    y: current.y + (target.y - current.y) * amount
  };

  return {
    x: Math.abs(target.x - next.x) < settleThreshold ? target.x : next.x,
    y: Math.abs(target.y - next.y) < settleThreshold ? target.y : next.y
  };
}
```

- [ ] **Step 4: Replace autonomous animation in ThreeScene**

In `src/scene/ThreeScene.tsx`:

1. Import `dampPointerRotation`, `pointerToRotation`, and `PointerRotation`.
2. Replace the mutable `pointer` object with `pointerTarget` and `pointerCurrent`, both initially `{ x: 0, y: 0 }`.
3. Replace the pointer handlers with these exact assignments:

```ts
let pointerTarget: PointerRotation = { x: 0, y: 0 };
let pointerCurrent: PointerRotation = { x: 0, y: 0 };

onPointerMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return;
  pointerTarget = pointerToRotation(
    event.clientX,
    event.clientY,
    window.innerWidth,
    window.innerHeight
  );
};

onPointerOut = (event: PointerEvent) => {
  if (event.relatedTarget === null) pointerTarget = { x: 0, y: 0 };
};
```

4. Register `pointerout` beside `pointermove` and remove both listeners in `disposeScene`.
5. Track `lastFrameTime`, calculate a clamped delta, and update `pointerCurrent` with `dampPointerRotation`.
6. Set rotations only from the base orientation and pointer result:

```ts
labObject.rotation.x = -0.18 + pointerCurrent.x;
labObject.rotation.y = pointerCurrent.y;
labObject.rotation.z = 0;
labObject.position.y = 0.12;
camera.position.z = 6.6;
```

Delete `frame`, `frame * 0.7`, `Math.sin(frame * 0.58)`, scroll-based rotation, scroll-based model position, and scroll-based camera movement. Keep scroll palette updates unchanged.

Extend the existing ThreeScene lifecycle test to dispatch a `PointerEvent('pointermove', { clientX: 1000, clientY: 200 })`, invoke captured animation callbacks, and assert the renderer is not recreated. Also assert pointer listeners are removed on unmount.

- [ ] **Step 5: Run scene tests and verify GREEN**

Run: `npm run test:run -- src/scene/pointerMotion.test.ts src/scene/ThreeScene.test.tsx`

Expected: pointer tests and existing WebGL/fallback/lifecycle tests pass.

- [ ] **Step 6: Commit Task 2**

```bash
git add src/scene/pointerMotion.ts src/scene/pointerMotion.test.ts src/scene/ThreeScene.tsx src/scene/ThreeScene.test.tsx
git commit -m "feat: make 3D scene follow the pointer"
```

---

### Task 3: Browser regressions, final verification, and publication

**Files:**
- Modify: `tests/e2e/portfolio.spec.ts`

**Interfaces:**
- Consumes: `.story-section[data-slide]`, `canvas.three-canvas`, and `?qaCanvasBuffer=1`.
- Verifies: A → C → A+C, zero blur, model-only pauses, pointer response, and settled canvas.

- [ ] **Step 1: Add a canvas-difference helper**

Add beside `countMeaningfulPixels`:

```ts
function countChangedPixels(before: Buffer, after: Buffer): number {
  const first = PNG.sync.read(before);
  const second = PNG.sync.read(after);
  let changed = 0;

  for (let y = 0; y < first.height; y += 8) {
    for (let x = 0; x < first.width; x += 8) {
      const index = (first.width * y + x) << 2;
      const difference =
        Math.abs(first.data[index] - second.data[index]) +
        Math.abs(first.data[index + 1] - second.data[index + 1]) +
        Math.abs(first.data[index + 2] - second.data[index + 2]);
      if (difference > 12) changed += 1;
    }
  }

  return changed;
}
```

- [ ] **Step 2: Replace the generic transition test with boundary-specific assertions**

At scroll positions `0.5`, `1.5`, and `2.5` viewport heights, read opacity, transform, and filter for neighboring slides. Assert:

```ts
expect(firstBoundary.heroOpacity).toBeGreaterThan(0.35);
expect(firstBoundary.featuredOpacity).toBeGreaterThan(0.35);
expect(firstBoundary.heroFilter).toBe('none');
expect(firstBoundary.featuredFilter).toBe('none');

expect(secondBoundary.featuredOpacity).toBeLessThan(0.05);
expect(secondBoundary.experimentsOpacity).toBeLessThan(0.05);

expect(finalBoundary.experimentsOpacity).toBeLessThan(0.05);
expect(finalBoundary.aboutOpacity).toBeLessThan(0.05);
expect(finalBoundary.experimentsTransform).not.toBe('none');
expect(finalBoundary.aboutTransform).not.toBe('none');
```

Keep the existing assertions for fullscreen dimensions, active/inert semantics, section readability, and horizontal overflow.

- [ ] **Step 3: Add the pointer response and stop test**

```ts
test('3D scene follows the pointer and settles without autonomous movement', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?qaCanvasBuffer=1');

  const canvas = page.locator('canvas.three-canvas');
  await expect(canvas).toBeVisible();
  await page.mouse.move(720, 500);
  await page.waitForTimeout(500);
  const centered = await readCanvasBuffer(canvas);

  await page.mouse.move(1320, 180);
  await page.waitForTimeout(300);
  const moved = await readCanvasBuffer(canvas);
  expect(countChangedPixels(centered, moved)).toBeGreaterThan(20);

  await page.waitForTimeout(900);
  const settledA = await readCanvasBuffer(canvas);
  await page.waitForTimeout(250);
  const settledB = await readCanvasBuffer(canvas);
  expect(countChangedPixels(settledA, settledB)).toBeLessThan(5);
});
```

- [ ] **Step 4: Run focused E2E tests and verify GREEN**

Run: `npx playwright test tests/e2e/portfolio.spec.ts --project=desktop-chromium`

Expected: all desktop portfolio tests pass, including distinct transitions and pointer settling.

- [ ] **Step 5: Run the complete verification gate**

Run:

```bash
npm run test:run
npm run build
npm run test:e2e
git diff --check
```

Expected: 0 unit failures, successful Vite production build, 0 Playwright failures in desktop and mobile projects, and no whitespace errors.

- [ ] **Step 6: Commit Task 3**

```bash
git add tests/e2e/portfolio.spec.ts
git commit -m "test: cover varied transitions and pointer motion"
```

- [ ] **Step 7: Review and publish**

Review the complete branch diff against `docs/superpowers/specs/2026-06-30-varied-scroll-transitions-pointer-scene-design.md`. Merge to `main`, push `origin main`, wait for `Deploy portfolio to GitHub Pages`, then smoke-test `https://fanozzi.github.io/laboratory/` for HTTP 200, console errors, links, zero horizontal overflow, distinct transitions, and pointer-controlled 3D motion.
