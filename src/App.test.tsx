import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { App } from './App';

function cssRule(styles: string, selector: string): string {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return styles.match(new RegExp(`${escapedSelector}\\s*\\{[^}]*\\}`))?.[0] ?? '';
}

test('renders the portfolio shell landmarks', () => {
  render(<App />);

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByText('FUL3ERS / 3D LAB')).toBeInTheDocument();
  expect(
    screen.getByText('3 главных проекта и 2 эксперимента уже вращаются в лаборатории.')
  ).toBeInTheDocument();
});

test('renders each primary section by accessible heading', () => {
  render(<App />);

  const heroHeading = screen.getByRole('heading', {
    name: '3D лаборатория Ful3ers',
    hidden: true
  });
  const nickname = within(heroHeading).getByRole('link', {
    name: 'Ful3ers в Telegram',
    hidden: true
  });

  expect(heroHeading).toBeInTheDocument();
  expect(nickname).toHaveAttribute('href', 'https://t.me/Ful3ers');
  expect(nickname).toHaveAttribute('target', '_blank');
  expect(nickname).toHaveAttribute('rel', 'noreferrer');
  expect(
    screen.getByRole('heading', { name: 'Отдельные сайты в орбите лаборатории.', hidden: true })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Небольшие пробы, тесты и прототипы.', hidden: true })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Я собираю интерфейсы, код и визуальные эксперименты.', hidden: true })
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Ссылки и следующие релизы.', hidden: true })).toBeInTheDocument();
});

test('renders explicit contact links for portfolio follow-up', () => {
  render(<App />);

  const contactLinks = screen.getByLabelText('Контактные ссылки');

  expect(contactLinks).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'GitHub', hidden: true })).toHaveAttribute(
    'href',
    'https://github.com/Fanozzi'
  );
  expect(screen.getByRole('link', { name: 'Telegram', hidden: true })).toHaveAttribute(
    'href',
    'https://t.me/Ful3ers'
  );
  expect(within(contactLinks).getByRole('link', { name: 'Проекты', hidden: true })).toHaveAttribute(
    'href',
    '#featured'
  );
});

test('renders Russian navigation labels', () => {
  render(<App />);

  const nav = screen.getByRole('navigation', { name: 'Разделы портфолио' });

  expect(within(nav).getByRole('link', { name: 'Лаборатория' })).toHaveAttribute('href', '#top');
  expect(within(nav).getByRole('link', { name: 'Проекты' })).toHaveAttribute('href', '#featured');
  expect(within(nav).getByRole('link', { name: 'Эксперименты' })).toHaveAttribute(
    'href',
    '#experiments'
  );
  expect(within(nav).getByRole('link', { name: 'Обо мне' })).toHaveAttribute('href', '#about');
  expect(within(nav).getByRole('link', { name: 'Контакты' })).toHaveAttribute('href', '#contact');
});

test('keeps inactive story slides out of assistive tech and keyboard flow', () => {
  render(<App />);

  const hero = document.querySelector('.story-section[data-slide="hero"]');
  const hiddenSlides = document.querySelectorAll(
    '.story-section[data-slide="featured"], .story-section[data-slide="experiments"], .story-section[data-slide="about"]'
  );

  expect(hero).not.toHaveAttribute('aria-hidden');
  expect(hero).not.toHaveAttribute('inert');
  expect(hiddenSlides).toHaveLength(3);
  hiddenSlides.forEach((slide) => {
    expect(slide).toHaveAttribute('aria-hidden', 'true');
    expect(slide).toHaveAttribute('inert');
  });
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
  expect(glassStyles).toContain('display: flex;');
  expect(glassStyles).toContain('scroll-snap-type: x mandatory;');
  expect(glassStyles).toContain('flex: 0 0 min(82vw, 320px);');
  expect(glassStyles).toContain('height: 122px;');
  expect(glassStyles).toContain('padding: 22px;');
});

test('defines mobile header and hero constraints for readable overlay copy', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  expect(baseStyles).toContain('@media (max-width: 640px)');
  expect(baseStyles).toContain('width: calc(100% - 16px);');
  expect(baseStyles).toContain('.story-section');
  expect(baseStyles).toContain('min-height: 100svh;');
  expect(baseStyles).toContain('padding-top: 132px;');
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

test('uses a deeper background so the orange 3D core reads clearly', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  expect(baseStyles).toContain('--bg: #050608;');
  expect(baseStyles).toContain('linear-gradient(145deg, #050608 0%, #090a10 52%, #160d08 100%)');
  expect(baseStyles).toContain('rgba(255, 178, 111, 0.24)');
});

test('adds cinematic atmosphere layers without blocking interaction', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  expect(baseStyles).toContain('body::before');
  expect(baseStyles).toContain('body::after');
  expect(baseStyles).toContain('pointer-events: none;');
  expect(baseStyles).toContain('atmospheric-drift');
  expect(baseStyles).toContain('mix-blend-mode: screen;');
  expect(baseStyles).toContain('box-shadow: inset 0 0 220px rgba(0, 0, 0, 0.72);');
});

test('adds warm atmospheric light sweeps to sections and glass cards', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).toContain('.section-frame::before');
  expect(glassStyles).toContain('.project-card::after');
  expect(glassStyles).toContain('filter: blur(24px);');
  expect(glassStyles).toContain('background: linear-gradient(120deg, transparent, rgba(255, 178, 111, 0.18), transparent);');
});

test('adds premium 3D depth variables for cinematic scroll reveals', () => {
  const motionStyles = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');

  expect(motionStyles).toContain('--section-depth-shift');
  expect(motionStyles).toContain('perspective: 1400px;');
  expect(motionStyles).toContain('translateY(var(--section-depth-shift))');
  expect(motionStyles).toContain('.project-card .project-preview');
  expect(motionStyles).toContain('translateZ(calc(34px + var(--card-lift)))');
});

test('uses full-screen story sections instead of narrow page bands', () => {
  render(<App />);

  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(document.querySelectorAll('.story-section')).toHaveLength(4);
  expect(document.querySelector('#contact')).not.toHaveClass('story-section');
  expect(baseStyles).toContain('scroll-snap-type: none;');
  expect(baseStyles).toContain('overflow-x: clip;');
  expect(baseStyles).toContain('width: 100%;');
  expect(baseStyles).toContain('min-height: 100svh;');
  expect(glassStyles).toContain('.section-frame');
  expect(glassStyles).toContain('width: 100%;');
  expect(glassStyles).not.toContain('width: min(1120px, calc(100% - 32px));');
});

test('uses a cinematic story deck instead of body-pinned sections', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  const deckRule = cssRule(baseStyles, '.story-deck');
  const viewportRule = cssRule(baseStyles, '.story-deck-viewport');
  const storyRule = cssRule(baseStyles, '.story-section');

  expect(baseStyles).not.toContain('scroll-snap-type: y proximity;');
  expect(baseStyles).toContain('scroll-snap-align: none;');
  expect(deckRule).toContain('height: calc(var(--slide-count) * 100svh);');
  expect(viewportRule).toContain('position: sticky;');
  expect(viewportRule).toContain('perspective: 1400px;');
  expect(storyRule).toContain('position: absolute;');
  expect(storyRule).toContain('opacity: var(--slide-opacity);');
  expect(storyRule).toContain('transform: translate3d(0, var(--slide-y), var(--slide-z)) rotateX(var(--slide-rotate-x)) scale(var(--slide-scale));');
  expect(baseStyles).not.toContain('.story-section + .story-section');
});

test('stacks portfolio chapters as sticky layers without hard transition bands', () => {
  const baseStyles = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  const storyRule = cssRule(baseStyles, '.story-section');
  const sectionFrameRule = cssRule(glassStyles, '.section-frame');

  expect(baseStyles).toContain('.story-deck-viewport');
  expect(storyRule).toContain('z-index: var(--story-layer);');
  expect(storyRule).toContain('overflow: visible;');
  expect(sectionFrameRule).toContain('overflow: visible;');
  expect(baseStyles).not.toContain('.story-section:nth-of-type(5)');
  expect(baseStyles).not.toContain(
    'linear-gradient(180deg, transparent 0%, rgba(5, 6, 8, 0.72) 48%, transparent 100%)'
  );
  expect(storyRule).toContain('filter: none;');
  expect(storyRule).toContain('will-change: opacity, transform;');
});

test('gives incoming full-screen chapters a feathered veil over previous copy', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  const sectionFrameRule = cssRule(glassStyles, '.section-frame');

  expect(sectionFrameRule).toContain('background:');
  expect(sectionFrameRule).toContain('rgba(5, 6, 8, 0.68) 18%');
  expect(sectionFrameRule).toContain('rgba(5, 6, 8, 0.18) 100%');
  expect(sectionFrameRule).toContain('radial-gradient(ellipse at 56% 42%, rgba(255, 178, 111, 0.12), transparent 48%)');
});

test('keeps project card actions in a stable footer row', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  const cardRule = cssRule(glassStyles, '.project-card');
  const linkRule = cssRule(glassStyles, '.project-link');
  const mobileCardRule = glassStyles.match(/@media \(max-width: 640px\)[\s\S]*?\.project-card\s*\{[^}]*\}/)?.[0] ?? '';

  expect(cardRule).toContain('display: grid;');
  expect(cardRule).toContain('grid-template-rows: auto auto 1fr auto;');
  expect(linkRule).toContain('position: relative;');
  expect(linkRule).toContain('align-self: end;');
  expect(linkRule).toContain('justify-self: start;');
  expect(linkRule).not.toContain('position: absolute;');
  expect(linkRule).not.toContain('bottom: 18px;');
  expect(mobileCardRule).not.toContain('padding-bottom: 72px;');
});

test('uses feathered glass sheen instead of hard card seams', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).not.toContain('transparent 52%, rgba(255, 178, 111, 0.14)');
  expect(glassStyles).toContain(
    'transparent 42%, rgba(255, 178, 111, 0.04) 62%, rgba(255, 178, 111, 0.14) 100%'
  );
});

test('keeps foreground sections opaque so the 3D scene stays behind content', () => {
  const motionStyles = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');

  expect(motionStyles).toContain('.story-section');
  expect(motionStyles).not.toContain('opacity: var(--section-opacity);');
  expect(motionStyles).not.toContain('filter: blur(var(--section-depth-blur));');
});

test('styles portfolio blocks as layered interactive 3D glass objects', () => {
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(glassStyles).toContain('--light-x: 50%;');
  expect(glassStyles).toContain('--light-y: 50%;');
  expect(glassStyles).toContain('.project-card::before');
  expect(glassStyles).toContain('.preview-stage');
  expect(glassStyles).toContain('.preview-orbit');
  expect(glassStyles).toContain('.timeline-item::before');
  expect(glassStyles).toContain('.contact-panel::before');
  expect(glassStyles).toContain('transform: translateZ(calc(34px + var(--card-lift)));');
  expect(glassStyles).toContain('animation: preview-orbit 7s linear infinite;');
});

test('keeps card text layers stable while 3D preview and glow move', () => {
  const motionStyles = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');
  const glassStyles = readFileSync(resolve(process.cwd(), 'src/styles/glass.css'), 'utf8');

  expect(motionStyles).toContain('.project-card .project-preview');
  expect(motionStyles).not.toContain('.project-card,\n.timeline-item,\n.contact-panel');
  expect(glassStyles).toContain('.project-meta');
  expect(glassStyles).toContain('transform: none;');
});
