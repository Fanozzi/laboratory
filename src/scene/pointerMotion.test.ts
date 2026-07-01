import { test, expect } from 'vitest';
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

test('finishes the light inertia within about 167 milliseconds', () => {
  const target = { x: 0.12, y: -0.2 };
  let current = { x: 0, y: 0 };

  for (let frame = 0; frame < 10; frame += 1) {
    current = dampPointerRotation(current, target, 1 / 60);
  }

  expect(current).toEqual(target);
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
