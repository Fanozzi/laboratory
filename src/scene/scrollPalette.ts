import * as THREE from 'three';
import { clamp01 } from '../lib/scroll';

export type ScrollScenePalette = {
  core: THREE.Color;
  glass: THREE.Color;
  shadow: THREE.Color;
  ember: THREE.Color;
  background: THREE.Color;
  keyIntensity: number;
  shadowIntensity: number;
  rimIntensity: number;
  cloudOpacity: number;
};

function mixColor(start: string, end: string, progress: number) {
  const startValue = Number.parseInt(start.slice(1), 16);
  const endValue = Number.parseInt(end.slice(1), 16);
  const startRgb = [(startValue >> 16) & 255, (startValue >> 8) & 255, startValue & 255];
  const endRgb = [(endValue >> 16) & 255, (endValue >> 8) & 255, endValue & 255];
  const mixed = startRgb.map((channel, index) =>
    Math.round(channel + (endRgb[index] - channel) * progress)
  );

  return new THREE.Color((mixed[0] << 16) + (mixed[1] << 8) + mixed[2]);
}

export function getScrollScenePalette(scrollProgress: number): ScrollScenePalette {
  const progress = clamp01(scrollProgress);
  const firstHalf = clamp01(progress * 2);
  const secondHalf = clamp01((progress - 0.5) * 2);

  return {
    core: mixColor(
      secondHalf > 0 ? '#ff9f5f' : '#ffd2a3',
      secondHalf > 0 ? '#ffbfd0' : '#ff9f5f',
      secondHalf > 0 ? secondHalf : firstHalf
    ),
    glass: mixColor(
      secondHalf > 0 ? '#ffd0a2' : '#a9c7ff',
      secondHalf > 0 ? '#f3a7c4' : '#ffd0a2',
      secondHalf > 0 ? secondHalf : firstHalf
    ),
    shadow: mixColor(
      secondHalf > 0 ? '#d46f34' : '#a94f22',
      secondHalf > 0 ? '#8f3f58' : '#d46f34',
      secondHalf > 0 ? secondHalf : firstHalf
    ),
    ember: mixColor(
      secondHalf > 0 ? '#ffd08a' : '#ffad6a',
      secondHalf > 0 ? '#ff9fba' : '#ffd08a',
      secondHalf > 0 ? secondHalf : firstHalf
    ),
    background: mixColor(
      secondHalf > 0 ? '#09070a' : '#050608',
      secondHalf > 0 ? '#070508' : '#09070a',
      secondHalf > 0 ? secondHalf : firstHalf
    ),
    keyIntensity: 4.6 + progress * 1.15,
    shadowIntensity: 2.5 + Math.sin(progress * Math.PI) * 1.2,
    rimIntensity: 1.05 + progress * 0.55,
    cloudOpacity: 0.16 + Math.sin(progress * Math.PI) * 0.08
  };
}
