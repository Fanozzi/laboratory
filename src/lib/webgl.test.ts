import { canUseWebGL } from './webgl';

function withWebGLGlobals(run: () => void) {
  const originalWebGL = globalThis.WebGLRenderingContext;
  const originalWebGL2 = globalThis.WebGL2RenderingContext;

  globalThis.WebGLRenderingContext = class WebGLRenderingContext {} as typeof WebGLRenderingContext;
  globalThis.WebGL2RenderingContext = class WebGL2RenderingContext {} as typeof WebGL2RenderingContext;

  try {
    run();
  } finally {
    if (originalWebGL) {
      globalThis.WebGLRenderingContext = originalWebGL;
    } else {
      // @ts-expect-error test override
      delete globalThis.WebGLRenderingContext;
    }

    if (originalWebGL2) {
      globalThis.WebGL2RenderingContext = originalWebGL2;
    } else {
      // @ts-expect-error test override
      delete globalThis.WebGL2RenderingContext;
    }
  }
}

test('canUseWebGL returns true when a WebGL context exists', () => {
  withWebGLGlobals(() => {
    const canvas = {
      getContext: (name: string) => (name === 'webgl2' ? {} : null)
    };

    expect(canUseWebGL(() => canvas)).toBe(true);
  });
});

test('canUseWebGL returns false when contexts are missing', () => {
  withWebGLGlobals(() => {
    const canvas = {
      getContext: () => null
    };

    expect(canUseWebGL(() => canvas)).toBe(false);
  });
});

test('canUseWebGL returns false when context creation throws', () => {
  withWebGLGlobals(() => {
    const canvas = {
      getContext: () => {
        throw new Error('blocked');
      }
    };

    expect(canUseWebGL(() => canvas)).toBe(false);
  });
});

test('canUseWebGL returns false without probing canvas when WebGL globals are unavailable', () => {
  const originalWebGL = globalThis.WebGLRenderingContext;
  const originalWebGL2 = globalThis.WebGL2RenderingContext;
  let createCanvasCalled = false;

  // @ts-expect-error test override
  delete globalThis.WebGLRenderingContext;
  // @ts-expect-error test override
  delete globalThis.WebGL2RenderingContext;

  try {
    expect(
      canUseWebGL(() => {
        createCanvasCalled = true;
        return {
          getContext: () => null
        };
      })
    ).toBe(false);
    expect(createCanvasCalled).toBe(false);
  } finally {
    if (originalWebGL) {
      globalThis.WebGLRenderingContext = originalWebGL;
    }

    if (originalWebGL2) {
      globalThis.WebGL2RenderingContext = originalWebGL2;
    }
  }
});
