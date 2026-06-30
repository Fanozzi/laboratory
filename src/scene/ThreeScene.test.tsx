import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { beforeEach, test, vi } from 'vitest';
import * as THREE from 'three';

const rendererMock = vi.hoisted(() => {
  const dispose = vi.fn();
  const render = vi.fn();
  const setPixelRatio = vi.fn();
  const setSize = vi.fn();

  return {
    dispose,
    render,
    setPixelRatio,
    setSize,
    instance: {
      dispose,
      render,
      setPixelRatio,
      setSize
    }
  };
});

vi.mock('three', async () => {
  const actual = await vi.importActual<typeof import('three')>('three');

  return {
    ...actual,
    WebGLRenderer: vi.fn(() => rendererMock.instance)
  };
});

import { shouldPreserveDrawingBuffer, ThreeScene } from './ThreeScene';

beforeEach(() => {
  vi.clearAllMocks();
});

test('renders fallback when WebGL is unavailable', () => {
  render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceFallback />);

  expect(screen.getByLabelText('Статичный стеклянный фон лаборатории')).toBeInTheDocument();
});

test('preserves the drawing buffer only when the QA env flag and query are both enabled', () => {
  window.history.replaceState(null, '', '/');
  expect(shouldPreserveDrawingBuffer()).toBe(false);

  window.history.replaceState(null, '', '/?qaCanvasBuffer=1');
  expect(shouldPreserveDrawingBuffer()).toBe(false);
  expect((shouldPreserveDrawingBuffer as (qaEnabled?: boolean) => boolean)(true)).toBe(true);

  window.history.replaceState(null, '', '/');
  expect((shouldPreserveDrawingBuffer as (qaEnabled?: boolean) => boolean)(true)).toBe(false);
});

test('keeps reduced-motion fallback static', () => {
  render(<ThreeScene scrollProgress={0.8} reducedMotion forceWebGL />);

  expect(screen.getByLabelText('Статичный стеклянный фон лаборатории')).toHaveStyle({
    '--scroll-progress': '0'
  });
});

test('renders canvas shell when WebGL is available', () => {
  const originalWebGLRenderingContext = globalThis.WebGLRenderingContext;
  const originalWebGL2RenderingContext = globalThis.WebGL2RenderingContext;

  try {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: function WebGLRenderingContext() {}
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: function WebGL2RenderingContext() {}
    });

    render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />);

    expect(screen.getByLabelText('Интерактивная 3D-сцена лаборатории')).toBeInTheDocument();
  } finally {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: originalWebGLRenderingContext
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: originalWebGL2RenderingContext
    });
  }
});

test('falls back when the WebGL renderer throws at runtime', () => {
  const originalWebGLRenderingContext = globalThis.WebGLRenderingContext;
  const originalWebGL2RenderingContext = globalThis.WebGL2RenderingContext;
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;

  rendererMock.dispose.mockClear();
  rendererMock.render.mockClear();
  rendererMock.setPixelRatio.mockClear();
  rendererMock.setSize.mockClear();

  vi.mocked(THREE.WebGLRenderer).mockImplementationOnce(() => {
    throw new Error('renderer failed');
  });

  try {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: function WebGLRenderingContext() {}
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: function WebGL2RenderingContext() {}
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1280
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 720
    });

    render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />);

    expect(screen.getByLabelText('Статичный стеклянный фон лаборатории')).toBeInTheDocument();
    expect(screen.queryByLabelText('Интерактивная 3D-сцена лаборатории')).not.toBeInTheDocument();
  } finally {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: originalWebGLRenderingContext
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: originalWebGL2RenderingContext
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: originalInnerWidth
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: originalInnerHeight
    });
  }
});

test('falls back when the first animation render throws', () => {
  const originalWebGLRenderingContext = globalThis.WebGLRenderingContext;
  const originalWebGL2RenderingContext = globalThis.WebGL2RenderingContext;
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;

  rendererMock.dispose.mockClear();
  rendererMock.render.mockClear();
  rendererMock.setPixelRatio.mockClear();
  rendererMock.setSize.mockClear();

  rendererMock.render.mockImplementationOnce(() => {
    throw new Error('animation render failed');
  });

  try {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: function WebGLRenderingContext() {}
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: function WebGL2RenderingContext() {}
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1280
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 720
    });

    expect(() => {
      render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />);
    }).not.toThrow();

    expect(screen.getByLabelText('Статичный стеклянный фон лаборатории')).toBeInTheDocument();
    expect(screen.queryByLabelText('Интерактивная 3D-сцена лаборатории')).not.toBeInTheDocument();
  } finally {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: originalWebGLRenderingContext
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: originalWebGL2RenderingContext
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: originalInnerWidth
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: originalInnerHeight
    });
  }
});

test('falls back when forceWebGL cannot create a runtime WebGL context', () => {
  const originalWebGLRenderingContext = globalThis.WebGLRenderingContext;
  const originalWebGL2RenderingContext = globalThis.WebGL2RenderingContext;

  try {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: undefined
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: undefined
    });

    render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />);

    expect(screen.getByLabelText('Статичный стеклянный фон лаборатории')).toBeInTheDocument();
    expect(screen.queryByLabelText('Интерактивная 3D-сцена лаборатории')).not.toBeInTheDocument();
  } finally {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: originalWebGLRenderingContext
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: originalWebGL2RenderingContext
    });
  }
});

test('keeps the renderer mounted while scroll progress changes', () => {
  const originalWebGLRenderingContext = globalThis.WebGLRenderingContext;
  const originalWebGL2RenderingContext = globalThis.WebGL2RenderingContext;
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;
  const addEventListenerMock = vi.spyOn(window, 'addEventListener');
  const removeEventListenerMock = vi.spyOn(window, 'removeEventListener');
  const animationCallbacks: FrameRequestCallback[] = [];
  const requestAnimationFrameMock = vi
    .spyOn(window, 'requestAnimationFrame')
    .mockImplementation((callback: FrameRequestCallback) => {
      animationCallbacks.push(callback);
      return animationCallbacks.length;
    });
  const cancelAnimationFrameMock = vi
    .spyOn(window, 'cancelAnimationFrame')
    .mockImplementation(() => undefined);

  rendererMock.dispose.mockClear();
  rendererMock.render.mockClear();
  rendererMock.setPixelRatio.mockClear();
  rendererMock.setSize.mockClear();

  class TestPointerEvent extends MouseEvent {
    pointerType: string;

    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerType = init.pointerType ?? 'mouse';
    }
  }

  try {
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: function WebGLRenderingContext() {}
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: function WebGL2RenderingContext() {}
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1000
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800
    });

    const { rerender, unmount } = render(
      <ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />
    );

    expect(THREE.WebGLRenderer).toHaveBeenCalledTimes(1);

    const PointerEventCtor = globalThis.PointerEvent ?? TestPointerEvent;
    window.dispatchEvent(new PointerEventCtor('pointermove', { clientX: 1000, clientY: 200 }));
    animationCallbacks.shift()?.(16.7);

    rerender(<ThreeScene scrollProgress={0.8} reducedMotion={false} forceWebGL />);

    expect(THREE.WebGLRenderer).toHaveBeenCalledTimes(1);
    expect(rendererMock.dispose).not.toHaveBeenCalled();
    expect(addEventListenerMock).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(addEventListenerMock).toHaveBeenCalledWith('pointerout', expect.any(Function));

    unmount();

    expect(rendererMock.dispose).toHaveBeenCalledTimes(1);
    expect(removeEventListenerMock).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeEventListenerMock).toHaveBeenCalledWith('pointerout', expect.any(Function));
  } finally {
    addEventListenerMock.mockRestore();
    removeEventListenerMock.mockRestore();
    requestAnimationFrameMock.mockRestore();
    cancelAnimationFrameMock.mockRestore();
    Object.defineProperty(globalThis, 'WebGLRenderingContext', {
      configurable: true,
      value: originalWebGLRenderingContext
    });
    Object.defineProperty(globalThis, 'WebGL2RenderingContext', {
      configurable: true,
      value: originalWebGL2RenderingContext
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: originalInnerWidth
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: originalInnerHeight
    });
  }
});
