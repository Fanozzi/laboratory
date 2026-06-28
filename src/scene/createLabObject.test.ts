import * as THREE from 'three';
import { createLabObject } from './createLabObject';

test('createLabObject returns a named group with glass faces and warm edge light', () => {
  const group = createLabObject();

  expect(group).toBeInstanceOf(THREE.Group);
  expect(group.name).toBe('warm-edge-lab-object');
  expect(group.children.some((child) => child.name === 'glowing-orange-core')).toBe(true);
  expect(group.children.some((child) => child.name === 'glass-orbit-shell')).toBe(true);
  expect(group.children.some((child) => child.name === 'amber-shadow-cloud')).toBe(true);
  expect(group.children.some((child) => child.name === 'orange-edge-light')).toBe(false);
  expect(group.children.every((child) => !(child instanceof THREE.LineSegments))).toBe(true);
});

test('transparent lab meshes avoid depth-writing flat visual seams', () => {
  const group = createLabObject();
  const transparentMaterials: THREE.Material[] = [];

  group.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return;
    }

    const materials = Array.isArray(child.material) ? child.material : [child.material];
    transparentMaterials.push(...materials.filter((material) => material.transparent));
  });

  expect(transparentMaterials.length).toBeGreaterThan(0);
  expect(transparentMaterials.every((material) => material.depthWrite === false)).toBe(true);
});
