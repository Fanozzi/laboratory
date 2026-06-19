import * as THREE from 'three';
import { createLabObject } from './createLabObject';

test('createLabObject returns a named group with glass faces and warm edge light', () => {
  const group = createLabObject();

  expect(group).toBeInstanceOf(THREE.Group);
  expect(group.name).toBe('warm-edge-lab-object');
  expect(group.children.some((child) => child.name === 'glass-core')).toBe(true);
  expect(group.children.some((child) => child.name === 'orange-edge-light')).toBe(true);
});
