import { useMemo, type CSSProperties } from 'react';
import { canUseWebGL } from '../lib/webgl';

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
  const fallbackScrollProgress = reducedMotion ? 0 : scrollProgress;
  const supported = useMemo(() => {
    if (forceFallback) return false;
    if (forceWebGL) return true;
    return canUseWebGL();
  }, [forceFallback, forceWebGL]);

  if (!supported || reducedMotion) {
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
      <canvas className="three-canvas" />
    </div>
  );
}
