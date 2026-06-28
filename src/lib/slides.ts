import { clamp01 } from './scroll';

export type CinematicSlideState = {
  opacity: number;
  translateY: number;
  translateZ: number;
  rotateX: number;
  scale: number;
  blur: number;
  active: boolean;
  visible: boolean;
};

function round(value: number): number {
  return Number(value.toFixed(3));
}

export function computeCinematicSlideState(
  slideIndex: number,
  deckProgress: number,
  slideCount: number
): CinematicSlideState {
  const maxIndex = Math.max(0, slideCount - 1);
  const position = clamp01(deckProgress) * maxIndex;
  const offset = slideIndex - position;
  const distance = Math.min(1, Math.abs(offset));
  const visibility = clamp01(1 - Math.max(0, distance - 0.04) / 0.78);
  const opacity = round(visibility);

  return {
    opacity,
    translateY: round(offset * 28),
    translateZ: round(-distance * 120),
    rotateX: round(offset * 10),
    scale: round(1 - distance * 0.08),
    blur: round(distance * 8),
    active: distance < 0.3,
    visible: opacity >= 0.12
  };
}
