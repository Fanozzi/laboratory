import { clamp01 } from '../lib/scroll';

export type PointerRotation = { x: number; y: number };

const maxX = Math.PI / 20;
const maxY = (14 * Math.PI) / 180;
const damping = 18;
const settleThreshold = 0.0002;

function clampSigned(value: number): number {
  return clamp01((value + 1) / 2) * 2 - 1;
}

export function pointerToRotation(
  clientX: number,
  clientY: number,
  width: number,
  height: number
): PointerRotation {
  const normalizedX = clampSigned((clientX / Math.max(1, width)) * 2 - 1);
  const normalizedY = clampSigned((clientY / Math.max(1, height)) * 2 - 1);

  return { x: normalizedY * maxX, y: normalizedX * maxY };
}

export function dampPointerRotation(
  current: PointerRotation,
  target: PointerRotation,
  deltaSeconds: number
): PointerRotation {
  const amount = 1 - Math.exp(-damping * Math.min(0.1, Math.max(0, deltaSeconds)));
  const next = {
    x: current.x + (target.x - current.x) * amount,
    y: current.y + (target.y - current.y) * amount
  };

  return {
    x: Math.abs(target.x - next.x) < settleThreshold ? target.x : next.x,
    y: Math.abs(target.y - next.y) < settleThreshold ? target.y : next.y
  };
}
