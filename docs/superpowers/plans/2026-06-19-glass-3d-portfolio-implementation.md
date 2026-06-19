# Glass 3D Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vite + React + Three.js personal portfolio site with a dark Dimensional Lab glass/3D style, cinematic scroll story, and soft orange neon edge-light accents.

**Architecture:** The app is a single-page Vite frontend. HTML/CSS React sections provide readable portfolio content above a fixed Three.js canvas; structured project data drives featured cards and experiment entries. Small utility modules isolate project data validation, scroll progress math, WebGL detection, and scene construction so animation and fallback behavior can be tested without a browser-only workflow.

**Tech Stack:** Vite, React, TypeScript, Three.js, Vitest, React Testing Library, Playwright, pngjs.

## Global Constraints

- Projects are added manually in code through structured project data.
- Visual direction is Dimensional Lab.
- Structure is Cinematic Scroll Story.
- Motion system is Cinematic 3D Lab.
- Accent treatment is Warm Edge Light.
- Orange is not the dominant page color; it appears as warm glow on glass edges, thin dividers, hover states, selected project states, small indicators, and key 3D highlights.
- UI text must remain crisp and readable above the 3D canvas.
- If WebGL or Three.js fails, all content must remain visible through a polished 2D glass fallback.
- Respect `prefers-reduced-motion` by reducing large transforms.
- Browser QA must verify desktop and mobile framing, nonblank 3D canvas, scroll behavior, and no text overlap.

---

## File Structure

- Create `package.json`: scripts and dependencies.
- Create `index.html`: Vite entry shell.
- Create `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`: TypeScript and test configuration.
- Create `src/main.tsx`: React app mount.
- Create `src/App.tsx`: top-level page composition.
- Create `src/styles/base.css`: global reset, color tokens, typography, layout.
- Create `src/styles/glass.css`: reusable glass surfaces, cards, buttons, edge-light styling.
- Create `src/styles/motion.css`: CSS reveal states, reduced-motion overrides.
- Create `src/data/projects.ts`: manual project data and derived collections.
- Create `src/data/projects.test.ts`: data contract tests.
- Create `src/lib/scroll.ts`: pure scroll progress and interpolation helpers.
- Create `src/lib/scroll.test.ts`: scroll math tests.
- Create `src/lib/webgl.ts`: WebGL capability detection.
- Create `src/lib/webgl.test.ts`: WebGL detection tests.
- Create `src/hooks/useScrollProgress.ts`: browser hook for normalized scroll progress.
- Create `src/hooks/useReducedMotion.ts`: browser hook for `prefers-reduced-motion`.
- Create `src/components/GlassPanel.tsx`: reusable glass panel wrapper.
- Create `src/components/ProjectCard.tsx`: featured project card.
- Create `src/components/TimelineItem.tsx`: compact experiment row.
- Create `src/components/NavBar.tsx`: top glass navigation.
- Create `src/scene/sceneTheme.ts`: Three.js color and motion constants.
- Create `src/scene/createLabObject.ts`: Three.js object factory.
- Create `src/scene/createLabObject.test.ts`: scene object tests.
- Create `src/scene/ThreeScene.tsx`: fixed canvas renderer with fallback.
- Create `src/scene/ThreeScene.test.tsx`: fallback and canvas smoke tests.
- Create `tests/e2e/portfolio.spec.ts`: Playwright desktop/mobile, canvas pixel, and scroll checks.

---

### Task 1: Scaffold Vite React App And Test Harness

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles/base.css`

**Interfaces:**
- Produces: `App(): JSX.Element`
- Produces: npm scripts `dev`, `build`, `test`, `test:run`, `test:e2e`, `preview`

- [ ] **Step 1: Create package and config files**

Create `package.json`:

```json
{
  "name": "glass-3d-portfolio",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 127.0.0.1",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^5.0.0",
    "three": "^0.166.0",
    "vite": "^6.0.0",
    "typescript": "^5.6.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.0",
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.1.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "jsdom": "^25.0.0",
    "pngjs": "^7.0.0",
    "vitest": "^2.1.0"
  }
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0b0e14" />
    <title>Wande Lab Portfolio</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `tsconfig.json`, `tsconfig.node.json`, and `vite.config.ts` with React, jsdom, and Vitest enabled:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: true
  }
});
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`

Expected: npm creates `package-lock.json` and installs dependencies without audit-fix changes.

- [ ] **Step 3: Create the first app smoke test**

Create `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { App } from './App';

test('renders the portfolio shell landmarks', () => {
  render(<App />);

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByText('Wande Lab')).toBeInTheDocument();
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `npm run test:run -- src/App.test.tsx`

Expected: FAIL because `src/App.tsx` does not exist.

- [ ] **Step 5: Create minimal React entry and base styles**

Create `src/App.tsx`:

```tsx
import './styles/base.css';

export function App() {
  return (
    <>
      <header className="site-header" role="banner">
        <a className="brand" href="#top">Wande Lab</a>
      </header>
      <main id="top" className="page-shell">
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow">Dimensional portfolio</p>
          <h1 id="hero-title">Glass 3D project lab</h1>
          <p className="hero-copy">
            A cinematic scroll portfolio for sites, interface experiments, and visual systems.
          </p>
        </section>
      </main>
    </>
  );
}
```

Create `src/main.tsx`:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

Create `src/styles/base.css`:

```css
:root {
  color-scheme: dark;
  --bg: #0b0e14;
  --panel: rgba(255, 255, 255, 0.075);
  --panel-strong: rgba(255, 255, 255, 0.12);
  --line: rgba(255, 255, 255, 0.15);
  --text: #f6f7fb;
  --muted: rgba(246, 247, 251, 0.68);
  --orange: #ffb26f;
  --orange-soft: rgba(255, 178, 111, 0.42);
  --blue-reflect: rgba(103, 163, 255, 0.22);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

html {
  background: var(--bg);
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  color: var(--text);
  background:
    radial-gradient(circle at 18% 12%, var(--blue-reflect), transparent 30%),
    radial-gradient(circle at 82% 8%, rgba(255, 178, 111, 0.12), transparent 28%),
    linear-gradient(145deg, #0b0e14 0%, #151820 56%, #211d18 100%);
}

a {
  color: inherit;
}

.site-header {
  position: fixed;
  z-index: 20;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  width: min(1120px, calc(100% - 32px));
}

.brand {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--panel);
  text-decoration: none;
  backdrop-filter: blur(18px);
}

.page-shell {
  position: relative;
  z-index: 2;
}

.hero-section {
  min-height: 100vh;
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  display: grid;
  align-content: center;
  padding: 120px 0 80px;
}

.eyebrow {
  margin: 0 0 14px;
  color: var(--orange);
  text-transform: uppercase;
  font-size: 0.78rem;
  letter-spacing: 0;
}

h1 {
  max-width: 780px;
  margin: 0;
  font-size: clamp(3rem, 9vw, 7.8rem);
  line-height: 0.92;
  letter-spacing: 0;
}

.hero-copy {
  max-width: 560px;
  margin: 24px 0 0;
  color: var(--muted);
  font-size: clamp(1rem, 2vw, 1.2rem);
  line-height: 1.6;
}
```

- [ ] **Step 6: Run test and build**

Run: `npm run test:run -- src/App.test.tsx`

Expected: PASS.

Run: `npm run build`

Expected: PASS and `dist/` is created.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts src
git commit -m "feat: scaffold glass portfolio app"
```

---

### Task 2: Add Manual Project Data Model

**Files:**
- Create: `src/data/projects.ts`
- Create: `src/data/projects.test.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: `type ProjectStatus = 'live' | 'draft' | 'experiment'`
- Produces: `type PortfolioProject`
- Produces: `projects: PortfolioProject[]`
- Produces: `featuredProjects: PortfolioProject[]`
- Produces: `experimentProjects: PortfolioProject[]`

- [ ] **Step 1: Write the failing data contract tests**

Create `src/data/projects.test.ts`:

```ts
import { experimentProjects, featuredProjects, projects } from './projects';

test('every project has the fields needed by portfolio cards', () => {
  expect(projects.length).toBeGreaterThanOrEqual(5);

  for (const project of projects) {
    expect(project.id).toMatch(/^[a-z0-9-]+$/);
    expect(project.title.length).toBeGreaterThan(2);
    expect(project.description.length).toBeGreaterThan(20);
    expect(project.href).toMatch(/^https?:\/\/|^\//);
    expect(project.preview).toMatch(/^\/assets\/previews\/.+/);
    expect(project.tags.length).toBeGreaterThanOrEqual(2);
    expect(['live', 'draft', 'experiment']).toContain(project.status);
  }
});

test('featured and experiment collections are derived from project data', () => {
  expect(featuredProjects.every((project) => project.featured)).toBe(true);
  expect(experimentProjects.every((project) => !project.featured)).toBe(true);
  expect(featuredProjects.length).toBeGreaterThanOrEqual(3);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:run -- src/data/projects.test.ts`

Expected: FAIL because `src/data/projects.ts` does not exist.

- [ ] **Step 3: Add typed starter project data**

Create `src/data/projects.ts`:

```ts
export type ProjectStatus = 'live' | 'draft' | 'experiment';

export type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  href: string;
  preview: string;
  status: ProjectStatus;
  featured: boolean;
};

export const projects: PortfolioProject[] = [
  {
    id: 'glass-portfolio',
    title: 'Glass Portfolio',
    description: 'The main cinematic portfolio shell for collecting websites and experiments.',
    tags: ['portfolio', 'three-js', 'glass'],
    href: '/',
    preview: '/assets/previews/glass-portfolio.svg',
    status: 'draft',
    featured: true
  },
  {
    id: 'project-lab',
    title: 'Project Lab',
    description: 'A technical lab page for tools, code sketches, and interface prototypes.',
    tags: ['lab', 'tools', 'interface'],
    href: '/projects/project-lab',
    preview: '/assets/previews/project-lab.svg',
    status: 'experiment',
    featured: true
  },
  {
    id: 'showcase-wall',
    title: 'Showcase Wall',
    description: 'A bold visual wall for standalone websites and community-facing work.',
    tags: ['showcase', 'web-design', 'gallery'],
    href: '/projects/showcase-wall',
    preview: '/assets/previews/showcase-wall.svg',
    status: 'draft',
    featured: true
  },
  {
    id: 'motion-study',
    title: 'Motion Study',
    description: 'Small scroll and transition experiments for refining cinematic motion.',
    tags: ['motion', 'scroll', 'prototype'],
    href: '/projects/motion-study',
    preview: '/assets/previews/motion-study.svg',
    status: 'experiment',
    featured: false
  },
  {
    id: 'warm-edge-system',
    title: 'Warm Edge System',
    description: 'A design-system sketch for soft orange edge-light on dark glass surfaces.',
    tags: ['design-system', 'color', 'glass'],
    href: '/projects/warm-edge-system',
    preview: '/assets/previews/warm-edge-system.svg',
    status: 'experiment',
    featured: false
  }
];

export const featuredProjects = projects.filter((project) => project.featured);
export const experimentProjects = projects.filter((project) => !project.featured);
```

- [ ] **Step 4: Run data tests**

Run: `npm run test:run -- src/data/projects.test.ts`

Expected: PASS.

- [ ] **Step 5: Expose collection counts in the app shell**

Modify `src/App.tsx`:

```tsx
import { experimentProjects, featuredProjects } from './data/projects';
import './styles/base.css';

export function App() {
  return (
    <>
      <header className="site-header" role="banner">
        <a className="brand" href="#top">Wande Lab</a>
      </header>
      <main id="top" className="page-shell">
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow">Dimensional portfolio</p>
          <h1 id="hero-title">Glass 3D project lab</h1>
          <p className="hero-copy">
            A cinematic scroll portfolio for sites, interface experiments, and visual systems.
          </p>
          <p className="hero-copy">
            {featuredProjects.length} featured projects and {experimentProjects.length} experiments are ready to orbit the lab.
          </p>
        </section>
      </main>
    </>
  );
}
```

- [ ] **Step 6: Run full unit suite**

Run: `npm run test:run`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/data src/App.tsx
git commit -m "feat: add portfolio project data"
```

---

### Task 3: Build Glass UI Components And Page Sections

**Files:**
- Create: `src/styles/glass.css`
- Create: `src/components/GlassPanel.tsx`
- Create: `src/components/ProjectCard.tsx`
- Create: `src/components/TimelineItem.tsx`
- Create: `src/components/NavBar.tsx`
- Create: `src/components/ProjectCard.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `PortfolioProject` from `src/data/projects.ts`
- Produces: `GlassPanel({ className, children, as })`
- Produces: `ProjectCard({ project, index })`
- Produces: `TimelineItem({ project })`
- Produces: `NavBar()`

- [ ] **Step 1: Write failing component tests**

Create `src/components/ProjectCard.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { projects } from '../data/projects';
import { ProjectCard } from './ProjectCard';
import { TimelineItem } from './TimelineItem';

test('project card renders title, tags, status, and link', () => {
  const project = projects[0];
  render(<ProjectCard project={project} index={0} />);

  expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: `Open ${project.title}` })).toHaveAttribute('href', project.href);
  expect(screen.getByText(project.status)).toBeInTheDocument();
  expect(screen.getByText(project.tags[0])).toBeInTheDocument();
});

test('timeline item renders compact experiment entry', () => {
  const project = projects.find((item) => !item.featured)!;
  render(<TimelineItem project={project} />);

  expect(screen.getByRole('link', { name: project.title })).toHaveAttribute('href', project.href);
  expect(screen.getByText(project.description)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run component tests to verify failure**

Run: `npm run test:run -- src/components/ProjectCard.test.tsx`

Expected: FAIL because component files do not exist.

- [ ] **Step 3: Add glass components**

Create `src/components/GlassPanel.tsx`:

```tsx
import type { ElementType, ReactNode } from 'react';

type GlassPanelProps = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

export function GlassPanel({ as: Component = 'div', className = '', children }: GlassPanelProps) {
  return <Component className={`glass-panel ${className}`.trim()}>{children}</Component>;
}
```

Create `src/components/ProjectCard.tsx`:

```tsx
import type { PortfolioProject } from '../data/projects';
import { GlassPanel } from './GlassPanel';

type ProjectCardProps = {
  project: PortfolioProject;
  index: number;
};

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <GlassPanel as="article" className="project-card" data-depth={index}>
      <div className="project-preview" aria-hidden="true">
        <span>{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="project-meta">
        <span className="status-pill">{project.status}</span>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
      </div>
      <ul className="tag-list" aria-label={`${project.title} tags`}>
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <a className="project-link" href={project.href} aria-label={`Open ${project.title}`}>
        Open
      </a>
    </GlassPanel>
  );
}
```

Create `src/components/TimelineItem.tsx`:

```tsx
import type { PortfolioProject } from '../data/projects';

type TimelineItemProps = {
  project: PortfolioProject;
};

export function TimelineItem({ project }: TimelineItemProps) {
  return (
    <article className="timeline-item">
      <span className="timeline-status">{project.status}</span>
      <a href={project.href}>{project.title}</a>
      <p>{project.description}</p>
    </article>
  );
}
```

Create `src/components/NavBar.tsx`:

```tsx
export function NavBar() {
  return (
    <nav className="nav-bar" aria-label="Portfolio sections">
      <a href="#top">Lab</a>
      <a href="#featured">Projects</a>
      <a href="#experiments">Experiments</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
  );
}
```

- [ ] **Step 4: Add glass styles**

Create `src/styles/glass.css`:

```css
.nav-bar,
.glass-panel,
.timeline-item,
.contact-panel {
  border: 1px solid var(--line);
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.045));
  backdrop-filter: blur(20px);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

.nav-bar {
  display: flex;
  gap: 6px;
  min-height: 42px;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 999px;
}

.nav-bar a {
  padding: 8px 12px;
  border-radius: 999px;
  color: var(--muted);
  text-decoration: none;
  font-size: 0.86rem;
}

.nav-bar a:hover {
  color: var(--text);
  background: rgba(255, 178, 111, 0.12);
  box-shadow: inset 0 0 0 1px var(--orange-soft);
}

.section-frame {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 110px 0;
}

.section-kicker {
  margin: 0 0 12px;
  color: var(--orange);
  text-transform: uppercase;
  font-size: 0.76rem;
}

.section-title {
  max-width: 720px;
  margin: 0 0 32px;
  font-size: clamp(2rem, 5vw, 4.4rem);
  line-height: 1;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.project-card {
  position: relative;
  min-height: 430px;
  padding: 18px;
  border-radius: 14px;
  transform-style: preserve-3d;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.project-card:hover {
  transform: translateY(-6px) rotateX(2deg) rotateY(-2deg);
  border-color: var(--orange-soft);
  box-shadow: 0 28px 92px rgba(0, 0, 0, 0.36), 0 0 42px rgba(255, 178, 111, 0.12);
}

.project-preview {
  display: grid;
  place-items: center;
  height: 170px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  background: radial-gradient(circle at 70% 20%, rgba(255, 178, 111, 0.2), transparent 32%),
    linear-gradient(145deg, rgba(103, 163, 255, 0.18), rgba(255, 255, 255, 0.04));
}

.project-preview span {
  color: rgba(255, 255, 255, 0.4);
  font-size: 3rem;
}

.project-meta h3 {
  margin: 18px 0 10px;
  font-size: 1.35rem;
}

.project-meta p,
.timeline-item p {
  color: var(--muted);
  line-height: 1.55;
}

.status-pill,
.timeline-status {
  display: inline-flex;
  color: var(--orange);
  font-size: 0.78rem;
  text-transform: uppercase;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  margin: 16px 0 24px;
  list-style: none;
}

.tag-list li {
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 5px 9px;
  color: var(--muted);
  font-size: 0.78rem;
}

.project-link {
  position: absolute;
  left: 18px;
  bottom: 18px;
  color: var(--text);
  text-decoration: none;
}

.timeline-list {
  display: grid;
  gap: 12px;
}

.timeline-item {
  border-radius: 12px;
  padding: 18px;
}

.timeline-item a {
  display: block;
  margin: 8px 0;
  font-size: 1.1rem;
  text-decoration: none;
}

.contact-panel {
  border-radius: 16px;
  padding: 28px;
}
```

- [ ] **Step 5: Compose full page sections**

Modify `src/App.tsx`:

```tsx
import { NavBar } from './components/NavBar';
import { ProjectCard } from './components/ProjectCard';
import { TimelineItem } from './components/TimelineItem';
import { experimentProjects, featuredProjects } from './data/projects';
import './styles/base.css';
import './styles/glass.css';

export function App() {
  return (
    <>
      <header className="site-header" role="banner">
        <NavBar />
      </header>
      <main id="top" className="page-shell">
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow">Dimensional portfolio</p>
          <h1 id="hero-title">Glass 3D project lab</h1>
          <p className="hero-copy">
            A cinematic scroll portfolio for sites, interface experiments, and visual systems.
          </p>
        </section>

        <section id="featured" className="section-frame" aria-labelledby="featured-title">
          <p className="section-kicker">Featured projects</p>
          <h2 id="featured-title" className="section-title">Standalone sites orbiting the lab.</h2>
          <div className="project-grid">
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </section>

        <section id="experiments" className="section-frame" aria-labelledby="experiments-title">
          <p className="section-kicker">Experiments</p>
          <h2 id="experiments-title" className="section-title">Smaller studies, tests, and prototypes.</h2>
          <div className="timeline-list">
            {experimentProjects.map((project) => (
              <TimelineItem key={project.id} project={project} />
            ))}
          </div>
        </section>

        <section id="about" className="section-frame" aria-labelledby="about-title">
          <p className="section-kicker">About</p>
          <h2 id="about-title" className="section-title">I collect interfaces, code, and visual experiments.</h2>
          <p className="hero-copy">
            This portfolio is a lab for building websites with atmosphere: structured enough to browse,
            cinematic enough to remember.
          </p>
        </section>

        <section id="contact" className="section-frame" aria-labelledby="contact-title">
          <div className="contact-panel">
            <p className="section-kicker">Contact</p>
            <h2 id="contact-title" className="section-title">Links and next drops.</h2>
            <p className="hero-copy">GitHub, Telegram, and social links will live here as the portfolio fills up.</p>
          </div>
        </section>
      </main>
    </>
  );
}
```

- [ ] **Step 6: Run tests**

Run: `npm run test:run -- src/components/ProjectCard.test.tsx src/App.test.tsx`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src
git commit -m "feat: add glass portfolio sections"
```

---

### Task 4: Add Scroll Progress And Reduced Motion Utilities

**Files:**
- Create: `src/lib/scroll.ts`
- Create: `src/lib/scroll.test.ts`
- Create: `src/hooks/useScrollProgress.ts`
- Create: `src/hooks/useReducedMotion.ts`
- Create: `src/styles/motion.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: `clamp01(value: number): number`
- Produces: `computeScrollProgress(scrollY: number, maxScrollY: number): number`
- Produces: `lerp(start: number, end: number, progress: number): number`
- Produces: `useScrollProgress(): number`
- Produces: `useReducedMotion(): boolean`

- [ ] **Step 1: Write failing scroll math tests**

Create `src/lib/scroll.test.ts`:

```ts
import { clamp01, computeScrollProgress, lerp } from './scroll';

test('clamp01 keeps values inside normalized range', () => {
  expect(clamp01(-0.4)).toBe(0);
  expect(clamp01(0.45)).toBe(0.45);
  expect(clamp01(1.8)).toBe(1);
});

test('computeScrollProgress handles zero and positive scroll ranges', () => {
  expect(computeScrollProgress(0, 0)).toBe(0);
  expect(computeScrollProgress(50, 200)).toBe(0.25);
  expect(computeScrollProgress(250, 200)).toBe(1);
});

test('lerp interpolates between two values', () => {
  expect(lerp(10, 30, 0)).toBe(10);
  expect(lerp(10, 30, 0.5)).toBe(20);
  expect(lerp(10, 30, 1)).toBe(30);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm run test:run -- src/lib/scroll.test.ts`

Expected: FAIL because `src/lib/scroll.ts` does not exist.

- [ ] **Step 3: Implement scroll helpers**

Create `src/lib/scroll.ts`:

```ts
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
```

- [ ] **Step 4: Add browser hooks**

Create `src/hooks/useScrollProgress.ts`:

```ts
import { useEffect, useState } from 'react';
import { computeScrollProgress } from '../lib/scroll';

export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(computeScrollProgress(window.scrollY, maxScrollY));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return progress;
}
```

Create `src/hooks/useReducedMotion.ts`:

```ts
import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia(QUERY).matches;
  });

  useEffect(() => {
    if (!window.matchMedia) {
      return;
    }

    const media = window.matchMedia(QUERY);
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduced;
}
```

- [ ] **Step 5: Add CSS reveal and reduced-motion behavior**

Create `src/styles/motion.css`:

```css
.page-shell {
  --scroll-progress: 0;
}

.project-card,
.timeline-item,
.contact-panel {
  transform: translateY(22px);
  animation: panel-rise 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.project-card:nth-child(2) {
  animation-delay: 90ms;
}

.project-card:nth-child(3) {
  animation-delay: 180ms;
}

@keyframes panel-rise {
  from {
    opacity: 0;
    transform: translateY(28px) rotateX(5deg);
  }
  to {
    opacity: 1;
    transform: translateY(0) rotateX(0deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
  }

  .project-card:hover {
    transform: none;
  }
}
```

- [ ] **Step 6: Wire scroll progress into app root**

Modify `src/App.tsx` to import `useScrollProgress` and set a CSS variable:

```tsx
import { NavBar } from './components/NavBar';
import { ProjectCard } from './components/ProjectCard';
import { TimelineItem } from './components/TimelineItem';
import { experimentProjects, featuredProjects } from './data/projects';
import { useScrollProgress } from './hooks/useScrollProgress';
import './styles/base.css';
import './styles/glass.css';
import './styles/motion.css';

export function App() {
  const scrollProgress = useScrollProgress();

  return (
    <>
      <header className="site-header" role="banner">
        <NavBar />
      </header>
      <main
        id="top"
        className="page-shell"
        style={{ '--scroll-progress': scrollProgress } as React.CSSProperties}
      >
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow">Dimensional portfolio</p>
          <h1 id="hero-title">Glass 3D project lab</h1>
          <p className="hero-copy">
            A cinematic scroll portfolio for sites, interface experiments, and visual systems.
          </p>
        </section>

        <section id="featured" className="section-frame" aria-labelledby="featured-title">
          <p className="section-kicker">Featured projects</p>
          <h2 id="featured-title" className="section-title">Standalone sites orbiting the lab.</h2>
          <div className="project-grid">
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </section>

        <section id="experiments" className="section-frame" aria-labelledby="experiments-title">
          <p className="section-kicker">Experiments</p>
          <h2 id="experiments-title" className="section-title">Smaller studies, tests, and prototypes.</h2>
          <div className="timeline-list">
            {experimentProjects.map((project) => (
              <TimelineItem key={project.id} project={project} />
            ))}
          </div>
        </section>

        <section id="about" className="section-frame" aria-labelledby="about-title">
          <p className="section-kicker">About</p>
          <h2 id="about-title" className="section-title">I collect interfaces, code, and visual experiments.</h2>
          <p className="hero-copy">
            This portfolio is a lab for building websites with atmosphere: structured enough to browse,
            cinematic enough to remember.
          </p>
        </section>

        <section id="contact" className="section-frame" aria-labelledby="contact-title">
          <div className="contact-panel">
            <p className="section-kicker">Contact</p>
            <h2 id="contact-title" className="section-title">Links and next drops.</h2>
            <p className="hero-copy">GitHub, Telegram, and social links will live here as the portfolio fills up.</p>
          </div>
        </section>
      </main>
    </>
  );
}
```

- [ ] **Step 7: Run tests and build**

Run: `npm run test:run -- src/lib/scroll.test.ts src/App.test.tsx`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src
git commit -m "feat: add scroll motion utilities"
```

---

### Task 5: Add WebGL Detection And 2D Fallback

**Files:**
- Create: `src/lib/webgl.ts`
- Create: `src/lib/webgl.test.ts`
- Create: `src/scene/ThreeScene.tsx`
- Create: `src/scene/ThreeScene.test.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles/base.css`

**Interfaces:**
- Produces: `canUseWebGL(createCanvas?: () => Pick<HTMLCanvasElement, 'getContext'>): boolean`
- Produces: `ThreeScene({ scrollProgress, reducedMotion }: ThreeSceneProps)`

- [ ] **Step 1: Write failing WebGL tests**

Create `src/lib/webgl.test.ts`:

```ts
import { canUseWebGL } from './webgl';

test('canUseWebGL returns true when a WebGL context exists', () => {
  const canvas = {
    getContext: (name: string) => (name === 'webgl2' ? {} : null)
  };

  expect(canUseWebGL(() => canvas)).toBe(true);
});

test('canUseWebGL returns false when contexts are missing', () => {
  const canvas = {
    getContext: () => null
  };

  expect(canUseWebGL(() => canvas)).toBe(false);
});

test('canUseWebGL returns false when context creation throws', () => {
  const canvas = {
    getContext: () => {
      throw new Error('blocked');
    }
  };

  expect(canUseWebGL(() => canvas)).toBe(false);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npm run test:run -- src/lib/webgl.test.ts`

Expected: FAIL because `src/lib/webgl.ts` does not exist.

- [ ] **Step 3: Implement WebGL detection**

Create `src/lib/webgl.ts`:

```ts
type CanvasLike = Pick<HTMLCanvasElement, 'getContext'>;

export function canUseWebGL(
  createCanvas: () => CanvasLike = () => document.createElement('canvas')
): boolean {
  try {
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
```

- [ ] **Step 4: Write scene fallback smoke tests**

Create `src/scene/ThreeScene.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ThreeScene } from './ThreeScene';

test('renders fallback when WebGL is unavailable', () => {
  render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceFallback />);

  expect(screen.getByLabelText('Static glass lab background')).toBeInTheDocument();
});

test('renders canvas shell when WebGL is available', () => {
  render(<ThreeScene scrollProgress={0.2} reducedMotion={false} forceWebGL />);

  expect(screen.getByLabelText('Interactive 3D glass lab scene')).toBeInTheDocument();
});
```

- [ ] **Step 5: Implement `ThreeScene` fallback shell**

Create `src/scene/ThreeScene.tsx`:

```tsx
import { useMemo } from 'react';
import { canUseWebGL } from '../lib/webgl';

export type ThreeSceneProps = {
  scrollProgress: number;
  reducedMotion: boolean;
  forceFallback?: boolean;
  forceWebGL?: boolean;
};

export function ThreeScene({ scrollProgress, reducedMotion, forceFallback, forceWebGL }: ThreeSceneProps) {
  const supported = useMemo(() => {
    if (forceFallback) return false;
    if (forceWebGL) return true;
    return canUseWebGL();
  }, [forceFallback, forceWebGL]);

  if (!supported || reducedMotion) {
    return (
      <div
        className="scene-fallback"
        aria-label="Static glass lab background"
        style={{ '--scroll-progress': scrollProgress } as React.CSSProperties}
      />
    );
  }

  return (
    <div className="scene-layer" aria-label="Interactive 3D glass lab scene">
      <canvas className="three-canvas" />
    </div>
  );
}
```

- [ ] **Step 6: Add scene layer styles**

Append to `src/styles/base.css`:

```css
.scene-layer,
.scene-fallback {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.three-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.scene-fallback {
  background:
    radial-gradient(circle at 50% calc(40% + var(--scroll-progress, 0) * 20%), rgba(255, 178, 111, 0.16), transparent 24%),
    radial-gradient(circle at 28% 26%, rgba(103, 163, 255, 0.2), transparent 28%),
    linear-gradient(145deg, rgba(255, 255, 255, 0.06), transparent 42%);
}
```

- [ ] **Step 7: Render scene from app**

Modify `src/App.tsx` to import `ThreeScene` and `useReducedMotion`, then render the scene before the header:

```tsx
import { useReducedMotion } from './hooks/useReducedMotion';
import { ThreeScene } from './scene/ThreeScene';

export function App() {
  const scrollProgress = useScrollProgress();
  const reducedMotion = useReducedMotion();

  return (
    <>
      <ThreeScene scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
      <header className="site-header" role="banner">
        <NavBar />
      </header>
      <main
        id="top"
        className="page-shell"
        style={{ '--scroll-progress': scrollProgress } as React.CSSProperties}
      >
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow">Dimensional portfolio</p>
          <h1 id="hero-title">Glass 3D project lab</h1>
          <p className="hero-copy">
            A cinematic scroll portfolio for sites, interface experiments, and visual systems.
          </p>
        </section>

        <section id="featured" className="section-frame" aria-labelledby="featured-title">
          <p className="section-kicker">Featured projects</p>
          <h2 id="featured-title" className="section-title">Standalone sites orbiting the lab.</h2>
          <div className="project-grid">
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </section>

        <section id="experiments" className="section-frame" aria-labelledby="experiments-title">
          <p className="section-kicker">Experiments</p>
          <h2 id="experiments-title" className="section-title">Smaller studies, tests, and prototypes.</h2>
          <div className="timeline-list">
            {experimentProjects.map((project) => (
              <TimelineItem key={project.id} project={project} />
            ))}
          </div>
        </section>

        <section id="about" className="section-frame" aria-labelledby="about-title">
          <p className="section-kicker">About</p>
          <h2 id="about-title" className="section-title">I collect interfaces, code, and visual experiments.</h2>
          <p className="hero-copy">
            This portfolio is a lab for building websites with atmosphere: structured enough to browse,
            cinematic enough to remember.
          </p>
        </section>

        <section id="contact" className="section-frame" aria-labelledby="contact-title">
          <div className="contact-panel">
            <p className="section-kicker">Contact</p>
            <h2 id="contact-title" className="section-title">Links and next drops.</h2>
            <p className="hero-copy">GitHub, Telegram, and social links will live here as the portfolio fills up.</p>
          </div>
        </section>
      </main>
    </>
  );
}
```

- [ ] **Step 8: Run tests and build**

Run: `npm run test:run -- src/lib/webgl.test.ts src/scene/ThreeScene.test.tsx src/App.test.tsx`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src
git commit -m "feat: add webgl fallback scene shell"
```

---

### Task 6: Implement Cinematic Three.js Lab Scene

**Files:**
- Create: `src/scene/sceneTheme.ts`
- Create: `src/scene/createLabObject.ts`
- Create: `src/scene/createLabObject.test.ts`
- Modify: `src/scene/ThreeScene.tsx`
- Modify: `src/styles/base.css`

**Interfaces:**
- Produces: `sceneTheme`
- Produces: `createLabObject(): THREE.Group`
- Consumes: `ThreeSceneProps`

- [ ] **Step 1: Write failing scene object tests**

Create `src/scene/createLabObject.test.ts`:

```ts
import * as THREE from 'three';
import { createLabObject } from './createLabObject';

test('createLabObject returns a named group with glass faces and warm edge light', () => {
  const group = createLabObject();

  expect(group).toBeInstanceOf(THREE.Group);
  expect(group.name).toBe('warm-edge-lab-object');
  expect(group.children.some((child) => child.name === 'glass-core')).toBe(true);
  expect(group.children.some((child) => child.name === 'orange-edge-light')).toBe(true);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npm run test:run -- src/scene/createLabObject.test.ts`

Expected: FAIL because `src/scene/createLabObject.ts` does not exist.

- [ ] **Step 3: Add scene theme and object factory**

Create `src/scene/sceneTheme.ts`:

```ts
import * as THREE from 'three';

export const sceneTheme = {
  background: new THREE.Color('#0b0e14'),
  glass: new THREE.Color('#8fb8ff'),
  orange: new THREE.Color('#ffb26f'),
  metal: new THREE.Color('#d8dde8')
};
```

Create `src/scene/createLabObject.ts`:

```ts
import * as THREE from 'three';
import { sceneTheme } from './sceneTheme';

export function createLabObject(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'warm-edge-lab-object';

  const geometry = new THREE.BoxGeometry(1.7, 1.7, 1.7, 2, 2, 2);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: sceneTheme.glass,
    metalness: 0.1,
    roughness: 0.18,
    transmission: 0.35,
    transparent: true,
    opacity: 0.48,
    thickness: 0.7
  });

  const core = new THREE.Mesh(geometry, glassMaterial);
  core.name = 'glass-core';
  group.add(core);

  const edges = new THREE.EdgesGeometry(geometry);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: sceneTheme.orange,
    transparent: true,
    opacity: 0.72
  });
  const edgeLight = new THREE.LineSegments(edges, edgeMaterial);
  edgeLight.name = 'orange-edge-light';
  group.add(edgeLight);

  const ringGeometry = new THREE.TorusGeometry(1.45, 0.012, 8, 96);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: sceneTheme.orange,
    transparent: true,
    opacity: 0.32
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.name = 'soft-orbit-ring';
  ring.rotation.x = Math.PI / 2.6;
  group.add(ring);

  return group;
}
```

- [ ] **Step 4: Run object tests**

Run: `npm run test:run -- src/scene/createLabObject.test.ts`

Expected: PASS.

- [ ] **Step 5: Replace canvas shell with real renderer**

Modify `src/scene/ThreeScene.tsx`:

```tsx
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { canUseWebGL } from '../lib/webgl';
import { lerp } from '../lib/scroll';
import { createLabObject } from './createLabObject';
import { sceneTheme } from './sceneTheme';

export type ThreeSceneProps = {
  scrollProgress: number;
  reducedMotion: boolean;
  forceFallback?: boolean;
  forceWebGL?: boolean;
};

export function ThreeScene({ scrollProgress, reducedMotion, forceFallback, forceWebGL }: ThreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const supported = useMemo(() => {
    if (forceFallback) return false;
    if (forceWebGL) return true;
    return canUseWebGL();
  }, [forceFallback, forceWebGL]);

  useEffect(() => {
    if (!supported || reducedMotion || !canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.Fog(sceneTheme.background, 5, 13);

    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.6, 6.2);

    const labObject = createLabObject();
    scene.add(labObject);

    const keyLight = new THREE.PointLight(sceneTheme.orange, 3.2, 9);
    keyLight.position.set(2.8, 2.2, 3.5);
    scene.add(keyLight);

    const coolLight = new THREE.DirectionalLight(sceneTheme.glass, 1.8);
    coolLight.position.set(-3, 2, 4);
    scene.add(coolLight);

    const ambient = new THREE.AmbientLight(sceneTheme.metal, 0.55);
    scene.add(ambient);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.28;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 0.18;
    };

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let frame = 0;
    let running = true;
    const animate = () => {
      if (!running) return;
      frame += 0.01;
      labObject.rotation.x = -0.26 + pointer.y + lerp(0, 0.48, scrollProgress);
      labObject.rotation.y = frame + pointer.x + lerp(0, 1.2, scrollProgress);
      labObject.position.y = lerp(0.1, -0.55, scrollProgress);
      camera.position.z = lerp(6.2, 4.6, scrollProgress);
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    animate();

    return () => {
      running = false;
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => material.dispose());
        }
      });
    };
  }, [reducedMotion, scrollProgress, supported]);

  if (!supported || reducedMotion) {
    return (
      <div
        className="scene-fallback"
        aria-label="Static glass lab background"
        style={{ '--scroll-progress': scrollProgress } as React.CSSProperties}
      />
    );
  }

  return (
    <div className="scene-layer" aria-label="Interactive 3D glass lab scene">
      <canvas ref={canvasRef} className="three-canvas" />
    </div>
  );
}
```

- [ ] **Step 6: Run scene tests and build**

Run: `npm run test:run -- src/scene/createLabObject.test.ts src/scene/ThreeScene.test.tsx`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src
git commit -m "feat: render cinematic three scene"
```

---

### Task 7: Polish Responsive Layout, Contact Links, And Accessibility

**Files:**
- Modify: `src/styles/base.css`
- Modify: `src/styles/glass.css`
- Modify: `src/styles/motion.css`
- Modify: `src/App.tsx`
- Modify: `src/components/NavBar.tsx`

**Interfaces:**
- Consumes: all existing components and data.
- Produces: responsive desktop/mobile layout with readable text and reduced-motion behavior.

- [ ] **Step 1: Write App accessibility assertions**

Modify `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { App } from './App';

test('renders the portfolio shell landmarks', () => {
  render(<App />);

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByText('Wande Lab')).toBeInTheDocument();
});

test('renders each primary section by accessible heading', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: 'Glass 3D project lab' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Smaller studies, tests, and prototypes.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'I collect interfaces, code, and visual experiments.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Links and next drops.' })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test**

Run: `npm run test:run -- src/App.test.tsx`

Expected: PASS.

- [ ] **Step 3: Add responsive CSS constraints**

Append to `src/styles/glass.css`:

```css
@media (max-width: 900px) {
  .project-grid {
    grid-template-columns: 1fr;
  }

  .project-card {
    min-height: 360px;
  }

  .nav-bar {
    overflow-x: auto;
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .section-frame {
    width: min(100% - 24px, 1120px);
    padding: 84px 0;
  }

  .nav-bar a {
    padding: 8px 10px;
    white-space: nowrap;
  }

  .project-preview {
    height: 138px;
  }

  .contact-panel {
    padding: 22px;
  }
}
```

Append to `src/styles/base.css`:

```css
@media (max-width: 640px) {
  .site-header {
    top: 12px;
    width: calc(100% - 20px);
  }

  .hero-section {
    width: calc(100% - 24px);
    min-height: 92vh;
    padding-top: 96px;
  }

  .hero-copy {
    max-width: 100%;
  }
}
```

- [ ] **Step 4: Add explicit contact links**

Modify the contact block in `src/App.tsx`:

```tsx
<section id="contact" className="section-frame" aria-labelledby="contact-title">
  <div className="contact-panel">
    <p className="section-kicker">Contact</p>
    <h2 id="contact-title" className="section-title">Links and next drops.</h2>
    <p className="hero-copy">Follow the project archive as new standalone sites are added.</p>
    <div className="contact-links" aria-label="Contact links">
      <a href="https://github.com/" target="_blank" rel="noreferrer">GitHub</a>
      <a href="https://t.me/" target="_blank" rel="noreferrer">Telegram</a>
      <a href="#featured">Projects</a>
    </div>
  </div>
</section>
```

Append to `src/styles/glass.css`:

```css
.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.contact-links a {
  border: 1px solid var(--orange-soft);
  border-radius: 999px;
  padding: 10px 14px;
  color: var(--text);
  text-decoration: none;
  background: rgba(255, 178, 111, 0.08);
}

.contact-links a:hover {
  box-shadow: 0 0 36px rgba(255, 178, 111, 0.16);
}
```

- [ ] **Step 5: Run tests and build**

Run: `npm run test:run`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: polish responsive portfolio layout"
```

---

### Task 8: Add Browser QA With Canvas Pixel Checks

**Files:**
- Create: `tests/e2e/portfolio.spec.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: running Vite dev server from Playwright config.
- Produces: `npm run test:e2e` desktop/mobile tests.

- [ ] **Step 1: Write failing Playwright tests**

Create `tests/e2e/portfolio.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';

function countMeaningfulPixels(buffer: Buffer): number {
  const image = PNG.sync.read(buffer);
  let meaningful = 0;

  for (let y = 0; y < image.height; y += 8) {
    for (let x = 0; x < image.width; x += 8) {
      const index = (image.width * y + x) << 2;
      const r = image.data[index];
      const g = image.data[index + 1];
      const b = image.data[index + 2];
      if (r + g + b > 42) {
        meaningful += 1;
      }
    }
  }

  return meaningful;
}

test('desktop renders nonblank 3D scene and portfolio sections', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Glass 3D project lab' })).toBeVisible();
  await expect(page.getByLabel('Interactive 3D glass lab scene')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeVisible();

  const canvas = page.locator('canvas.three-canvas');
  await expect(canvas).toBeVisible();
  const screenshot = await canvas.screenshot();
  expect(countMeaningfulPixels(screenshot)).toBeGreaterThan(40);
});

test('mobile layout keeps content readable after scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await page.locator('#featured').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open Glass Portfolio' })).toBeVisible();

  const firstCard = page.locator('.project-card').first();
  const box = await firstCard.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(366);
});

test('reduced motion keeps fallback content usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  await expect(page.getByLabel('Static glass lab background')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Links and next drops.' })).toBeVisible();
});
```

- [ ] **Step 2: Add Playwright config**

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
    timeout: 120_000
  },
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry'
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } }
  ]
});
```

- [ ] **Step 3: Run e2e tests to verify initial issues**

Run: `npm run test:e2e`

Expected before final fixes: FAIL if Playwright browsers are missing or if the Three.js canvas is blank. If browsers are missing, run `npx playwright install chromium` and rerun `npm run test:e2e`.

- [ ] **Step 4: Fix only observed QA failures**

Use the failing assertion to make a targeted change:

- If canvas is blank, check `ThreeScene` renderer sizing and ensure `renderer.render(scene, camera)` runs after `resize()`.
- If mobile width fails, reduce `.section-frame` width or card padding in `src/styles/glass.css`.
- If reduced-motion fallback fails, ensure `ThreeScene` receives `reducedMotion` from `useReducedMotion()`.

- [ ] **Step 5: Run full verification**

Run: `npm run test:run`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

Run: `npm run test:e2e`

Expected: PASS in desktop and mobile projects.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json playwright.config.ts tests src
git commit -m "test: add browser qa for glass portfolio"
```

---

### Task 9: Final Local Run And Delivery Notes

**Files:**
- Modify: `README.md`

**Interfaces:**
- Produces: README with run commands and project-data editing instructions.

- [ ] **Step 1: Create README**

Create `README.md`:

```md
# Glass 3D Portfolio

Personal glass/3D portfolio built with Vite, React, and Three.js.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Add Projects

Edit `src/data/projects.ts`.

Each project uses:

- `id`
- `title`
- `description`
- `tags`
- `href`
- `preview`
- `status`
- `featured`

Featured projects appear in the main 3D card section. Non-featured projects appear in the experiments timeline.

## Verify

```bash
npm run test:run
npm run build
npm run test:e2e
```
```

- [ ] **Step 2: Run final checks**

Run: `npm run test:run`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

Run: `npm run test:e2e`

Expected: PASS.

- [ ] **Step 3: Start dev server for user review**

Run: `npm run dev`

Expected: Vite prints a localhost URL. Keep the server running and share the URL.

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: add portfolio run instructions"
```

---

## Self-Review

Spec coverage:

- Manual project entries are covered in Task 2 and documented in Task 9.
- Dimensional Lab visual style is covered in Tasks 3, 6, and 7.
- Cinematic Scroll Story structure is covered in Tasks 3 and 4.
- Cinematic 3D Lab motion is covered in Tasks 4, 6, and 8.
- Warm Edge Light orange treatment is covered in Tasks 3 and 6.
- WebGL fallback is covered in Task 5 and verified in Task 8.
- Reduced motion is covered in Tasks 4, 5, and 8.
- Browser screenshot and canvas-pixel checks are covered in Task 8.

Plan quality scan:

- No banned marker strings, empty feature descriptions, or undefined function names remain in the task steps.

Type consistency:

- `PortfolioProject`, `featuredProjects`, and `experimentProjects` are defined in Task 2 and consumed consistently in Tasks 3 and 9.
- `computeScrollProgress`, `clamp01`, and `lerp` are defined in Task 4 and consumed consistently in Task 6.
- `canUseWebGL` is defined in Task 5 and consumed consistently by `ThreeScene`.
- `createLabObject` is defined in Task 6 and consumed consistently by `ThreeScene`.
