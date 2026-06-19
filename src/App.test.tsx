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

test('adds reduced-motion overrides for animated glass card effects', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).toContain('@media (prefers-reduced-motion: reduce)');
  expect(glassStyles).toContain('.project-card');
  expect(glassStyles).toContain('transform: none;');
  expect(glassStyles).toContain('transition: none;');
});

test('defines responsive layout rules for nav and project grid', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).toContain('@media (max-width: 900px)');
  expect(glassStyles).toContain('grid-template-columns: repeat(2, minmax(0, 1fr));');
  expect(glassStyles).toContain('@media (max-width: 640px)');
  expect(glassStyles).toContain('grid-template-columns: minmax(0, 1fr);');
  expect(glassStyles).toContain('flex-wrap: wrap;');
});
