import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import * as THREE from 'three';
import { canUseWebGL } from '../lib/webgl';
import { createLabObject } from './createLabObject';
import { dampPointerRotation, pointerToRotation, type PointerRotation } from './pointerMotion';
import { getScrollScenePalette, type ScrollScenePalette } from './scrollPalette';
import { sceneTheme } from './sceneTheme';

export type ThreeSceneProps = {
  scrollProgress: number;
  reducedMotion: boolean;
  forceFallback?: boolean;
  forceWebGL?: boolean;
};

export function shouldPreserveDrawingBuffer(
  qaCanvasBufferEnabled = import.meta.env.VITE_ENABLE_QA_CANVAS_BUFFER === '1'
) {
  if (typeof window === 'undefined') {
    return false;
  }

  return (
    qaCanvasBufferEnabled &&
    new URLSearchParams(window.location.search).get('qaCanvasBuffer') === '1'
  );
}

function copyColor(target: THREE.Color, source: THREE.Color) {
  const targetColor = target as unknown as { r: number; g: number; b: number };
  const sourceColor = source as unknown as { r: number; g: number; b: number };
  targetColor.r = sourceColor.r;
  targetColor.g = sourceColor.g;
  targetColor.b = sourceColor.b;
}

function applyMaterialPalette(material: THREE.Material, objectName: string, palette: ScrollScenePalette) {
  const colorMaterial = material as THREE.Material & {
    color?: THREE.Color;
    emissive?: THREE.Color;
    opacity?: number;
  };

  if (objectName === 'glowing-orange-core') {
    if (colorMaterial.color) copyColor(colorMaterial.color, palette.core);
    if (colorMaterial.emissive) copyColor(colorMaterial.emissive, palette.ember);
    return;
  }

  if (objectName === 'glass-orbit-shell') {
    if (colorMaterial.color) copyColor(colorMaterial.color, palette.glass);
    if (colorMaterial.emissive) copyColor(colorMaterial.emissive, palette.shadow);
    return;
  }

  if (objectName === 'amber-shadow-cloud') {
    if (colorMaterial.color) copyColor(colorMaterial.color, palette.shadow);
    colorMaterial.opacity = palette.cloudOpacity;
    return;
  }

  if (objectName.startsWith('soft-orange-orbit') || objectName.startsWith('warm-spark')) {
    if (colorMaterial.color) copyColor(colorMaterial.color, palette.ember);
  }
}

function applyLabPalette(labObject: THREE.Group, palette: ScrollScenePalette) {
  labObject.traverse((child) => {
    const material = (child as THREE.Object3D & {
      material?: THREE.Material | THREE.Material[];
    }).material;

    if (Array.isArray(material)) {
      material.forEach((entry) => applyMaterialPalette(entry, child.name, palette));
    } else if (material) {
      applyMaterialPalette(material, child.name, palette);
    }
  });
}

export function ThreeScene({
  scrollProgress,
  reducedMotion,
  forceFallback,
  forceWebGL
}: ThreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollProgressRef = useRef(scrollProgress);
  const [runtimeFallback, setRuntimeFallback] = useState(false);
  scrollProgressRef.current = scrollProgress;
  const fallbackScrollProgress = reducedMotion ? 0 : scrollProgress;
  const supported = useMemo(() => {
    if (forceFallback) return false;
    if (forceWebGL) return true;
    return canUseWebGL();
  }, [forceFallback, forceWebGL]);

  useEffect(() => {
    if (!supported || reducedMotion || runtimeFallback || !canvasRef.current) {
      return;
    }

    if (
      typeof globalThis.WebGLRenderingContext === 'undefined' &&
      typeof globalThis.WebGL2RenderingContext === 'undefined'
    ) {
      setRuntimeFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: shouldPreserveDrawingBuffer()
      });
    } catch {
      setRuntimeFallback(true);
      return;
    }

    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let labObject: THREE.Group | null = null;
    let keyLight: THREE.PointLight | null = null;
    let shadowLight: THREE.PointLight | null = null;
    let rimLight: THREE.DirectionalLight | null = null;
    let running = true;
    let disposed = false;
    let animationFrame = 0;
    let resize: () => void = () => {};
    let onPointerMove: (event: PointerEvent) => void = () => {};
    let onPointerOut: (event: PointerEvent) => void = () => {};
    let pointerTarget: PointerRotation = { x: 0, y: 0 };
    let pointerCurrent: PointerRotation = { x: 0, y: 0 };
    let lastFrameTime: number | null = null;

    const disposeScene = () => {
      if (disposed) {
        return;
      }

      disposed = true;
      running = false;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerout', onPointerOut);

      if (scene) {
        scene.traverse((child: THREE.Object3D) => {
          const geometry = (child as THREE.Object3D & {
            geometry?: THREE.BufferGeometry;
          }).geometry;
          const material = (child as THREE.Object3D & {
            material?: THREE.Material | THREE.Material[];
          }).material;

          geometry?.dispose();
          if (Array.isArray(material)) {
            material.forEach((entry) => entry.dispose());
          } else {
            material?.dispose();
          }
        });
      }

      renderer.dispose();
    };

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
      if (event.relatedTarget === null) {
        pointerTarget = { x: 0, y: 0 };
      }
    };

    resize = () => {
      if (!camera) {
        return;
      }

      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const animate = (timestamp = window.performance.now()) => {
      if (!running || !scene || !camera || !labObject) return;

      try {
        const deltaSeconds = lastFrameTime === null ? 1 / 60 : (timestamp - lastFrameTime) / 1000;
        lastFrameTime = timestamp;
        pointerCurrent = dampPointerRotation(
          pointerCurrent,
          pointerTarget,
          Math.min(0.1, Math.max(0, deltaSeconds))
        );
        const currentScrollProgress = scrollProgressRef.current;
        const palette = getScrollScenePalette(currentScrollProgress);
        applyLabPalette(labObject, palette);
        if (scene.fog) {
          copyColor((scene.fog as THREE.Fog & { color: THREE.Color }).color, palette.background);
        }
        if (keyLight) {
          const light = keyLight as THREE.PointLight & { color: THREE.Color; intensity: number };
          copyColor(light.color, palette.ember);
          light.intensity = palette.keyIntensity;
        }
        if (shadowLight) {
          const light = shadowLight as THREE.PointLight & { color: THREE.Color; intensity: number };
          copyColor(light.color, palette.shadow);
          light.intensity = palette.shadowIntensity;
        }
        if (rimLight) {
          const light = rimLight as THREE.DirectionalLight & {
            color: THREE.Color;
            intensity: number;
          };
          copyColor(light.color, palette.core);
          light.intensity = palette.rimIntensity;
        }
        labObject.rotation.x = -0.18 + pointerCurrent.x;
        labObject.rotation.y = pointerCurrent.y;
        labObject.rotation.z = 0;
        labObject.position.y = 0.12;
        camera.position.z = 6.6;
        renderer.render(scene, camera);
      } catch {
        disposeScene();
        setRuntimeFallback(true);
        return;
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

      scene = new THREE.Scene();
      scene.background = null;
      scene.fog = new THREE.Fog(sceneTheme.background, 5, 13);

      camera = new THREE.PerspectiveCamera(
        38,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.set(0, 0.45, 6.6);

      labObject = createLabObject();
      scene.add(labObject);

      keyLight = new THREE.PointLight(sceneTheme.orange, 4.8, 10);
      keyLight.position.set(2.9, 2.1, 3.3);
      scene.add(keyLight);

      shadowLight = new THREE.PointLight(sceneTheme.orangeShadow, 2.8, 8);
      shadowLight.position.set(-2.4, -1.4, 2.1);
      scene.add(shadowLight);

      rimLight = new THREE.DirectionalLight(sceneTheme.ember, 1.2);
      rimLight.position.set(-3, 2.8, 4);
      scene.add(rimLight);

      const ambient = new THREE.AmbientLight(sceneTheme.metal, 0.42);
      scene.add(ambient);

      resize();
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerout', onPointerOut);
      animate();
    } catch {
      disposeScene();
      setRuntimeFallback(true);
      return;
    }

    return disposeScene;
  }, [reducedMotion, runtimeFallback, supported]);

  if (!supported || reducedMotion || runtimeFallback) {
    return (
      <div
        className="scene-fallback"
        aria-label="Статичный стеклянный фон лаборатории"
        style={{ '--scroll-progress': fallbackScrollProgress } as CSSProperties}
      />
    );
  }

  return (
    <div className="scene-layer" aria-label="Интерактивная 3D-сцена лаборатории">
      <canvas ref={canvasRef} className="three-canvas" />
    </div>
  );
}
