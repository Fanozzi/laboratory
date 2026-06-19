import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import * as THREE from 'three';
import { lerp } from '../lib/scroll';
import { canUseWebGL } from '../lib/webgl';
import { createLabObject } from './createLabObject';
import { sceneTheme } from './sceneTheme';

export type ThreeSceneProps = {
  scrollProgress: number;
  reducedMotion: boolean;
  forceFallback?: boolean;
  forceWebGL?: boolean;
};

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
        alpha: true
      });
    } catch {
      setRuntimeFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.Fog(sceneTheme.background, 5, 13);

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.6, 6.2);

    const labObject = createLabObject();
    scene.add(labObject);

    const keyLight = new THREE.PointLight(sceneTheme.orange, 3.2, 9);
    keyLight.position.set(2.8, 2.2, 3.5);
    scene.add(keyLight);

    const coolLight = new THREE.DirectionalLight(sceneTheme.glass, 1.8);
    coolLight.position.set(-3, 2, 4);
    scene.add(coolLight);

    const ambient = new THREE.AmbientLight(sceneTheme.metal, 0.55);
    scene.add(ambient);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.28;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 0.18;
    };

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let frame = 0;
    let running = true;
    let animationFrame = 0;

    const animate = () => {
      if (!running) return;

      frame += 0.01;
      const currentScrollProgress = scrollProgressRef.current;
      labObject.rotation.x = -0.26 + pointer.y + lerp(0, 0.48, currentScrollProgress);
      labObject.rotation.y = frame + pointer.x + lerp(0, 1.2, currentScrollProgress);
      labObject.position.y = lerp(0.1, -0.55, currentScrollProgress);
      camera.position.z = lerp(6.2, 4.6, currentScrollProgress);
      renderer.render(scene, camera);
      animationFrame = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    animate();

    return () => {
      running = false;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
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
      renderer.dispose();
    };
  }, [reducedMotion, runtimeFallback, supported]);

  if (!supported || reducedMotion || runtimeFallback) {
    return (
      <div
        className="scene-fallback"
        aria-label="Static glass lab background"
        style={{ '--scroll-progress': fallbackScrollProgress } as CSSProperties}
      />
    );
  }

  return (
    <div className="scene-layer" aria-label="Interactive 3D glass lab scene">
      <canvas ref={canvasRef} className="three-canvas" />
    </div>
  );
}
