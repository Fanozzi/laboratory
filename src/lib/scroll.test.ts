import { clamp01, computeScrollProgress, lerp } from './scroll';

test('clamp01 keeps values inside normalized range', () => {
  expect(clamp01(-0.4)).toBe(0);
  expect(clamp01(0.45)).toBe(0.45);
  expect(clamp01(1.8)).toBe(1);
});

test('computeScrollProgress handles zero and positive scroll ranges', () => {
  expect(computeScrollProgress(0, 0)).toBe(0);
  expect(computeScrollProgress(50, 200)).toBe(0.25);
  expect(computeScrollProgress(250, 200)).toBe(1);
});

test('lerp interpolates between two values', () => {
  expect(lerp(10, 30, 0)).toBe(10);
  expect(lerp(10, 30, 0.5)).toBe(20);
  expect(lerp(10, 30, 1)).toBe(30);
});
