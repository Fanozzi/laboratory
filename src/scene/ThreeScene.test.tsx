import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ThreeScene } from './ThreeScene';

test('renders fallback when WebGL is unavailable', () => {
  render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceFallback />);

  expect(screen.getByLabelText('Static glass lab background')).toBeInTheDocument();
});

test('keeps reduced-motion fallback static', () => {
  render(<ThreeScene scrollProgress={0.8} reducedMotion forceWebGL />);

  expect(screen.getByLabelText('Static glass lab background')).toHaveStyle({
    '--scroll-progress': '0'
  });
});

test('renders canvas shell when WebGL is available', () => {
  render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />);

  expect(screen.getByLabelText('Interactive 3D glass lab scene')).toBeInTheDocument();
});
