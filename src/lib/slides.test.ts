import { computeCinematicSlideState } from './slides';

test('keeps the active slide fully visible and interactive', () => {
  const state = computeCinematicSlideState(1, 1 / 3, 4);

  expect(state.opacity).toBe(1);
  expect(state.translateY).toBe(0);
  expect(state.translateZ).toBe(0);
  expect(state.rotateX).toBe(0);
  expect(state.scale).toBe(1);
  expect(state.blur).toBe(0);
  expect(state.active).toBe(true);
  expect(state.visible).toBe(true);
});

test('fades the previous slide into depth during replacement', () => {
  const state = computeCinematicSlideState(0, 1 / 3, 4);

  expect(state.opacity).toBe(0);
  expect(state.translateY).toBeLessThan(0);
  expect(state.translateZ).toBeLessThan(0);
  expect(state.rotateX).toBeLessThan(0);
  expect(state.scale).toBeLessThan(1);
  expect(state.blur).toBeGreaterThan(0);
  expect(state.active).toBe(false);
  expect(state.visible).toBe(false);
});

test('crossfades neighboring slides halfway through the transition', () => {
  const outgoing = computeCinematicSlideState(0, 1 / 6, 4);
  const incoming = computeCinematicSlideState(1, 1 / 6, 4);

  expect(outgoing.opacity).toBeGreaterThan(0.35);
  expect(outgoing.opacity).toBeLessThan(0.75);
  expect(incoming.opacity).toBeGreaterThan(0.35);
  expect(incoming.opacity).toBeLessThan(0.75);
  expect(outgoing.visible).toBe(true);
  expect(incoming.visible).toBe(true);
  expect(outgoing.translateY).toBeLessThan(0);
  expect(incoming.translateY).toBeGreaterThan(0);
});
