import * as THREE from 'three';
import { sceneTheme } from './sceneTheme';

export function createLabObject(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'warm-edge-lab-object';

  const geometry = new THREE.BoxGeometry(1.7, 1.7, 1.7, 2, 2, 2);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: sceneTheme.glass,
    metalness: 0.1,
    roughness: 0.18,
    transmission: 0.35,
    transparent: true,
    opacity: 0.48,
    thickness: 0.7
  });

  const core = new THREE.Mesh(geometry, glassMaterial);
  core.name = 'glass-core';
  group.add(core);

  const edges = new THREE.EdgesGeometry(geometry);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: sceneTheme.orange,
    transparent: true,
    opacity: 0.72
  });
  const edgeLight = new THREE.LineSegments(edges, edgeMaterial);
  edgeLight.name = 'orange-edge-light';
  group.add(edgeLight);

  const ringGeometry = new THREE.TorusGeometry(1.45, 0.012, 8, 96);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: sceneTheme.orange,
    transparent: true,
    opacity: 0.32
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.name = 'soft-orbit-ring';
  ring.rotation.x = Math.PI / 2.6;
  group.add(ring);

  return group;
}
