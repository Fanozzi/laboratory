export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function computeScrollProgress(scrollY: number, maxScrollY: number): number {
  if (maxScrollY <= 0) {
    return 0;
  }

  return clamp01(scrollY / maxScrollY);
}

export function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * clamp01(progress);
}
