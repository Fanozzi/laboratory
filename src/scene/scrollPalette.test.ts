import { getScrollScenePalette } from './scrollPalette';

function hex(color: { getHexString: () => string }) {
  return `#${color.getHexString()}`;
}

test('morphs the 3D scene palette as scroll progress changes', () => {
  const top = getScrollScenePalette(0);
  const middle = getScrollScenePalette(0.5);
  const bottom = getScrollScenePalette(1);

  expect(hex(top.core)).toBe('#ffd2a3');
  expect(hex(middle.core)).not.toBe(hex(top.core));
  expect(hex(bottom.core)).not.toBe(hex(top.core));
  expect(hex(bottom.shadow)).not.toBe(hex(top.shadow));
  expect(bottom.keyIntensity).toBeGreaterThan(top.keyIntensity);
});

test('clamps scroll palette progress to the supported range', () => {
  expect(hex(getScrollScenePalette(-1).core)).toBe(hex(getScrollScenePalette(0).core));
  expect(hex(getScrollScenePalette(2).core)).toBe(hex(getScrollScenePalette(1).core));
});
