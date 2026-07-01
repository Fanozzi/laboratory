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

export type StoryTransitionProfile =
  | 'depth-crossfade'
  | 'model-pause'
  | 'depth-pause';

const storyTransitionProfiles: StoryTransitionProfile[] = [
  'depth-crossfade',
  'model-pause',
  'depth-pause'
];

const depthCrossfade = {
  outgoingEnd: 0.95,
  incomingStart: 0.05,
  outgoingZ: -90,
  incomingZ: -70,
  outgoingScale: 0.95,
  incomingScale: 0.96
};

const modelPause = {
  outgoingEnd: 0.38,
  incomingStart: 0.62,
  outgoingY: -10,
  incomingY: 10
};

const depthPause = {
  outgoingEnd: 0.42,
  incomingStart: 0.58,
  outgoingZ: -120,
  incomingZ: -100,
  outgoingScale: 0.94,
  incomingScale: 0.94
};

function round(value: number): number {
  return Number(value.toFixed(3));
}

function smoothstep(start: number, end: number, value: number): number {
  const progress = clamp01((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

function mix(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

function getTransitionConfig(profile: StoryTransitionProfile) {
  switch (profile) {
    case 'model-pause':
      return modelPause;
    case 'depth-pause':
      return depthPause;
    case 'depth-crossfade':
    default:
      return depthCrossfade;
  }
}

function getIdleState(): CinematicSlideState {
  return {
    opacity: 0,
    translateY: 0,
    translateZ: 0,
    rotateX: 0,
    scale: 1,
    blur: 0,
    active: false,
    visible: false
  };
}

export function getStoryTransitionProfile(
  boundaryIndex: number
): StoryTransitionProfile {
  const index = Math.min(
    storyTransitionProfiles.length - 1,
    Math.max(0, Math.floor(boundaryIndex))
  );

  return storyTransitionProfiles[index];
}

export function computeCinematicSlideState(
  slideIndex: number,
  deckProgress: number,
  slideCount: number
): CinematicSlideState {
  const maxIndex = Math.max(0, slideCount - 1);
  if (slideCount <= 0) {
    return getIdleState();
  }

  const clampedProgress = clamp01(deckProgress);

  if (clampedProgress === 1 && slideIndex === maxIndex) {
    return {
      opacity: 1,
      translateY: 0,
      translateZ: 0,
      rotateX: 0,
      scale: 1,
      blur: 0,
      active: true,
      visible: true
    };
  }

  if (maxIndex === 0) {
    return slideIndex === 0
      ? {
          opacity: 1,
          translateY: 0,
          translateZ: 0,
          rotateX: 0,
          scale: 1,
          blur: 0,
          active: true,
          visible: true
        }
      : getIdleState();
  }

  const position = clampedProgress * maxIndex;
  const boundaryIndex = Math.min(maxIndex - 1, Math.max(0, Math.floor(position)));
  const phase = position - boundaryIndex;
  const outgoingIndex = boundaryIndex;
  const incomingIndex = boundaryIndex + 1;

  if (slideIndex !== outgoingIndex && slideIndex !== incomingIndex) {
    return getIdleState();
  }

  const profile = getStoryTransitionProfile(boundaryIndex);
  const config = getTransitionConfig(profile);
  const isOutgoing = slideIndex === outgoingIndex;
  const isIncoming = slideIndex === incomingIndex;
  const easedPhase = smoothstep(0, 1, phase);
  const opacity =
    profile === 'depth-crossfade'
      ? round(isOutgoing ? 1 - easedPhase : easedPhase)
      : isOutgoing
        ? (() => {
            const fadeStart = Math.max(0, config.outgoingEnd - 0.18);

            if (phase <= fadeStart) {
              return 1;
            }

            if (phase >= config.outgoingEnd) {
              return 0;
            }

            return round(1 - smoothstep(fadeStart, config.outgoingEnd, phase));
          })()
        : (() => {
            const fadeEnd = Math.min(1, config.incomingStart + 0.18);

            if (phase <= config.incomingStart) {
              return 0;
            }

            if (phase >= fadeEnd) {
              return 1;
            }

            return round(smoothstep(config.incomingStart, fadeEnd, phase));
          })();

  const translateY =
    'outgoingY' in config
      ? round(
          isOutgoing
            ? mix(0, config.outgoingY, easedPhase)
            : mix(config.incomingY, 0, easedPhase)
        )
      : 0;
  const translateZ =
    'outgoingZ' in config
      ? round(
          isOutgoing
            ? mix(0, config.outgoingZ, easedPhase)
            : mix(config.incomingZ, 0, easedPhase)
        )
      : 0;
  const scale =
    'outgoingScale' in config
      ? round(
          isOutgoing
            ? mix(1, config.outgoingScale, easedPhase)
            : mix(config.incomingScale, 1, easedPhase)
        )
      : 1;

  return {
    opacity: round(opacity),
    translateY,
    translateZ,
    rotateX: 0,
    scale,
    blur: 0,
    active:
      opacity >= 0.12 &&
      ((isOutgoing && phase < 0.5) || (isIncoming && phase >= 0.5)),
    visible: opacity >= 0.12
  };
}
