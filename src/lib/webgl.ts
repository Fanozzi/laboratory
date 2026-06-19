type CanvasLike = Pick<HTMLCanvasElement, 'getContext'>;

export function canUseWebGL(
  createCanvas: () => CanvasLike = () => document.createElement('canvas')
): boolean {
  try {
    if (
      typeof globalThis.WebGLRenderingContext === 'undefined' &&
      typeof globalThis.WebGL2RenderingContext === 'undefined'
    ) {
      return false;
    }

    const canvas = createCanvas();
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}
