import { render, screen, within } from '@testing-library/react';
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

test('renders each primary section by accessible heading', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: 'Glass 3D project lab' })).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Smaller studies, tests, and prototypes.' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'I collect interfaces, code, and visual experiments.' })
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Links and next drops.' })).toBeInTheDocument();
});

test('renders explicit contact links for portfolio follow-up', () => {
  render(<App />);

  const contactLinks = screen.getByLabelText('Contact links');

  expect(contactLinks).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/'
  );
  expect(screen.getByRole('link', { name: 'Telegram' })).toHaveAttribute('href', 'https://t.me/');
  expect(within(contactLinks).getByRole('link', { name: 'Projects' })).toHaveAttribute(
    'href',
    '#featured'
  );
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

test('adds reduced-motion overrides for reveal animation targets in motion styles', () => {
  const motionStyles = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');

  expect(motionStyles).toContain('@media (prefers-reduced-motion: reduce)');
  expect(motionStyles).toContain('.project-card,');
  expect(motionStyles).toContain('.timeline-item,');
  expect(motionStyles).toContain('.contact-panel');
  expect(motionStyles).toContain('animation: none;');
  expect(motionStyles).toContain('transform: none;');
});

test('uses scroll-driven reveal variables without transform-owning load animations', () => {
  const motionStyles = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');

  expect(motionStyles).toContain('--depth-shift');
  expect(motionStyles).toContain('--depth-tilt');
  expect(motionStyles).toContain('--hover-y');
  expect(motionStyles).not.toContain('animation: panel-rise');
  expect(motionStyles).not.toContain('@keyframes panel-rise');
});

test('defines responsive layout rules for nav and project grid', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).toContain('@media (max-width: 900px)');
  expect(glassStyles).toContain('grid-template-columns: 1fr;');
  expect(glassStyles).toContain('overflow-x: auto;');
  expect(glassStyles).toContain('justify-content: flex-start;');
  expect(glassStyles).toContain('min-height: 360px;');
  expect(glassStyles).toContain('@media (max-width: 640px)');
  expect(glassStyles).toContain('grid-template-columns: minmax(0, 1fr);');
  expect(glassStyles).toContain('padding: 84px 0;');
  expect(glassStyles).toContain('height: 138px;');
  expect(glassStyles).toContain('padding: 22px;');
});

test('defines mobile header and hero constraints for readable overlay copy', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  expect(baseStyles).toContain('@media (max-width: 640px)');
  expect(baseStyles).toContain('width: calc(100% - 20px);');
  expect(baseStyles).toContain('width: calc(100% - 24px);');
  expect(baseStyles).toContain('min-height: 92vh;');
  expect(baseStyles).toContain('padding-top: 96px;');
  expect(baseStyles).toContain('max-width: 100%;');
});

test('styles contact links as readable glass actions', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).toContain('.contact-links');
  expect(glassStyles).toContain('flex-wrap: wrap;');
  expect(glassStyles).toContain('border: 1px solid var(--orange-soft);');
  expect(glassStyles).toContain('background: rgba(255, 178, 111, 0.08);');
  expect(glassStyles).toContain('.contact-links a:hover');
  expect(glassStyles).toContain('box-shadow: 0 0 36px rgba(255, 178, 111, 0.16);');
});
