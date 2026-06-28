import * as THREE from 'three';
import { sceneTheme } from './sceneTheme';

export function createLabObject(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'warm-edge-lab-object';

  const coreGeometry = new THREE.TorusGeometry(0.42, 0.18, 18, 96);
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: sceneTheme.ember,
    emissive: sceneTheme.orange,
    emissiveIntensity: 0.5,
    metalness: 0.04,
    roughness: 0.2,
    transmission: 0.18,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    thickness: 0.9
  });

  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  core.name = 'glowing-orange-core';
  core.rotation.x = Math.PI / 2.2;
  core.rotation.y = -0.34;
  group.add(core);

  const shellGeometry = new THREE.TorusGeometry(1.18, 0.055, 18, 144);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: sceneTheme.glass,
    emissive: sceneTheme.orangeShadow,
    emissiveIntensity: 0.12,
    metalness: 0.08,
    roughness: 0.16,
    transmission: 0.42,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    thickness: 0.85
  });

  const shell = new THREE.Mesh(shellGeometry, glassMaterial);
  shell.name = 'glass-orbit-shell';
  shell.rotation.x = 0.45;
  shell.rotation.y = -0.18;
  shell.rotation.z = 0.25;
  group.add(shell);

  const cloudGeometry = new THREE.TorusGeometry(0.9, 0.26, 18, 96);
  const cloudMaterial = new THREE.MeshBasicMaterial({
    color: sceneTheme.orangeShadow,
    transparent: true,
    opacity: 0.18,
    depthWrite: false
  });
  const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
  cloud.name = 'amber-shadow-cloud';
  cloud.rotation.x = Math.PI / 2.5;
  cloud.rotation.y = 0.28;
  cloud.position.x = 0.18;
  cloud.position.y = -0.08;
  cloud.position.z = -0.1;
  group.add(cloud);

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: sceneTheme.orange,
    transparent: true,
    opacity: 0.28,
    depthWrite: false
  });

  const rings = [
    { radius: 1.48, tube: 0.012, rotation: [Math.PI / 2.7, 0.15, -0.25] },
    { radius: 1.82, tube: 0.008, rotation: [Math.PI / 2.15, -0.32, 0.44] },
    { radius: 1.22, tube: 0.01, rotation: [Math.PI / 3.1, 0.5, 0.2] }
  ];

  rings.forEach((ring, index) => {
    const ringGeometry = new THREE.TorusGeometry(ring.radius, ring.tube, 10, 128);
    const orbit = new THREE.Mesh(
      ringGeometry,
      new THREE.MeshBasicMaterial({
        color: sceneTheme.orange,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      })
    );
    orbit.name = `soft-orange-orbit-${index + 1}`;
    orbit.rotation.x = ring.rotation[0];
    orbit.rotation.y = ring.rotation[1];
    orbit.rotation.z = ring.rotation[2];
    group.add(orbit);
  });

  const sparkMaterial = new THREE.MeshBasicMaterial({
    color: sceneTheme.ember,
    transparent: true,
    opacity: 0.62,
    depthWrite: false
  });

  for (let index = 0; index < 10; index += 1) {
    const angle = (index / 10) * Math.PI * 2;
    const radius = 1.15 + (index % 3) * 0.22;
    const spark = new THREE.Mesh(
      new THREE.TorusGeometry(0.035 + (index % 2) * 0.012, 0.006, 6, 18),
      new THREE.MeshBasicMaterial({
        color: sceneTheme.ember,
        transparent: true,
        opacity: 0.62,
        depthWrite: false
      })
    );
    spark.name = `warm-spark-${index + 1}`;
    spark.position.x = Math.cos(angle) * radius;
    spark.position.y = Math.sin(angle * 1.7) * 0.5;
    spark.position.z = Math.sin(angle) * 0.92;
    spark.rotation.x = angle * 0.7;
    spark.rotation.y = angle;
    group.add(spark);
  }

  return group;
}
