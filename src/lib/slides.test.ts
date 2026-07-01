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
  expect(outgoing.opacity).toBeLessThan(0.75);
  expect(incoming.opacity).toBeGreaterThan(0.35);
  expect(incoming.opacity).toBeLessThan(0.75);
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
