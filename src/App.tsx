import type { CSSProperties } from 'react';
import { NavBar } from './components/NavBar';
import { ProjectCard } from './components/ProjectCard';
import { TimelineItem } from './components/TimelineItem';
import { experimentProjects, featuredProjects } from './data/projects';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useScrollProgress } from './hooks/useScrollProgress';
import { ThreeScene } from './scene/ThreeScene';
import './styles/base.css';
import './styles/glass.css';
import './styles/motion.css';

export function App() {
  const scrollProgress = useScrollProgress();
  const reducedMotion = useReducedMotion();
  const revealProgress = Math.min(1, Math.max(0, scrollProgress));
  const scrollRevealStyle = {
    '--scroll-progress': revealProgress,
    '--depth-shift': `${(1 - revealProgress) * 34}px`,
    '--depth-tilt': `${(1 - revealProgress) * 7}deg`,
    '--depth-opacity': 0.72 + revealProgress * 0.28,
    '--depth-z': `${revealProgress * 24}px`
  } as CSSProperties;

  return (
    <>
      <ThreeScene scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
      <header className="site-header" role="banner">
        <a className="brand" href="#top">
          Wande Lab
        </a>
        <NavBar />
      </header>
      <main
        id="top"
        className="page-shell"
        style={scrollRevealStyle}
      >
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow">Dimensional portfolio</p>
          <h1 id="hero-title">Glass 3D project lab</h1>
          <p className="hero-copy">
            A cinematic scroll portfolio for sites, interface experiments, and visual systems.
          </p>
          <p className="hero-copy">
            {featuredProjects.length} featured projects and {experimentProjects.length} experiments
            are ready to orbit the lab.
          </p>
        </section>

        <section id="featured" className="section-frame" aria-labelledby="featured-title">
          <p className="section-kicker">Featured projects</p>
          <h2 id="featured-title" className="section-title">
            Standalone sites orbiting the lab.
          </h2>
          <div className="project-grid">
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </section>

        <section id="experiments" className="section-frame" aria-labelledby="experiments-title">
          <p className="section-kicker">Experiments</p>
          <h2 id="experiments-title" className="section-title">
            Smaller studies, tests, and prototypes.
          </h2>
          <div className="timeline-list">
            {experimentProjects.map((project) => (
              <TimelineItem key={project.id} project={project} />
            ))}
          </div>
        </section>

        <section id="about" className="section-frame" aria-labelledby="about-title">
          <p className="section-kicker">About</p>
          <h2 id="about-title" className="section-title">
            I collect interfaces, code, and visual experiments.
          </h2>
          <p className="hero-copy">
            This portfolio is a lab for building websites with atmosphere: structured enough to
            browse, cinematic enough to remember.
          </p>
        </section>

        <section id="contact" className="section-frame" aria-labelledby="contact-title">
          <div className="contact-panel">
            <p className="section-kicker">Contact</p>
            <h2 id="contact-title" className="section-title">
              Links and next drops.
            </h2>
            <p className="hero-copy">
              Follow the project archive as new standalone sites are added.
            </p>
            <div className="contact-links" aria-label="Contact links">
              <a href="https://github.com/" target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a href="https://t.me/" target="_blank" rel="noreferrer">
                Telegram
              </a>
              <a href="#featured">Projects</a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
