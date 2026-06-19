import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { App } from './App';

test('renders the portfolio shell landmarks', () => {
  render(<App />);

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByText('Wande Lab')).toBeInTheDocument();
  expect(
    screen.getByText('3 featured projects and 2 experiments are ready to orbit the lab.')
  ).toBeInTheDocument();
});

test('disables smooth scrolling for reduced-motion users', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  expect(baseStyles).toContain('@media (prefers-reduced-motion: reduce)');
  expect(baseStyles).toContain('scroll-behavior: auto;');
});
