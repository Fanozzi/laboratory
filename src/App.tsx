import { lazy, Suspense, type CSSProperties } from 'react';
import { NavBar } from './components/NavBar';
import { ProjectCard } from './components/ProjectCard';
import { TimelineItem } from './components/TimelineItem';
import { experimentProjects, featuredProjects } from './data/projects';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useStoryDeckProgress } from './hooks/useStoryDeckProgress';
import { computeCinematicSlideState } from './lib/slides';
import './styles/base.css';
import './styles/glass.css';
import './styles/motion.css';

const ThreeScene = lazy(() => import('./scene/ThreeScene').then((module) => ({ default: module.ThreeScene })));
const storySlideCount = 4;

type StorySlideAttributes = {
  style: CSSProperties;
  'data-active': 'true' | 'false';
  'aria-hidden'?: true;
  inert?: true;
};

export function App() {
  const scrollProgress = useScrollProgress();
  const [storyDeckRef, storyDeckProgress] = useStoryDeckProgress<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const sceneFallbackStyle = {
    '--scroll-progress': reducedMotion ? 0 : scrollProgress
  } as CSSProperties;
  const revealProgress = Math.min(1, Math.max(0, scrollProgress));
  const scrollRevealStyle = {
    '--scroll-progress': revealProgress,
    '--depth-shift': `${(1 - revealProgress) * 34}px`,
    '--depth-tilt': `${(1 - revealProgress) * 7}deg`,
    '--depth-z': `${revealProgress * 24}px`,
    '--section-depth-shift': `${(1 - revealProgress) * 58}px`,
    '--section-depth-tilt': `${(1 - revealProgress) * 6}deg`,
    '--preview-depth-shift': `${(1 - revealProgress) * 14}px`,
    '--preview-parallax': `${revealProgress * 22}px`
  } as CSSProperties;
  const storyDeckStyle = {
    '--slide-count': storySlideCount
  } as CSSProperties;
  const storySlideStates = Array.from({ length: storySlideCount }, (_, index) =>
    computeCinematicSlideState(index, storyDeckProgress, storySlideCount)
  );
  const anchorStyle = (index: number) =>
    ({
      '--anchor-index': index
    }) as CSSProperties;
  const storySlideStyle = (index: number) => {
    const state = storySlideStates[index];

    return {
      '--story-layer': index + 1,
      '--slide-opacity': state.opacity,
      '--slide-visibility': state.visible ? 'visible' : 'hidden',
      '--slide-y': `${state.translateY}vh`,
      '--slide-z': `${state.translateZ}px`,
      '--slide-rotate-x': `${state.rotateX}deg`,
      '--slide-scale': state.scale,
      '--slide-blur': `${state.blur}px`,
      pointerEvents: state.active ? 'auto' : 'none'
    } as CSSProperties;
  };
  const storySlideAttributes = (index: number): StorySlideAttributes => {
    const state = storySlideStates[index];

    return {
      style: storySlideStyle(index),
      'data-active': state.active ? 'true' : 'false',
      ...(state.active ? {} : { 'aria-hidden': true, inert: true })
    };
  };

  return (
    <>
      {reducedMotion ? (
        <div
          className="scene-fallback"
          aria-label="Статичный стеклянный фон лаборатории"
          style={sceneFallbackStyle}
        />
      ) : (
        <Suspense
          fallback={
            <div
              className="scene-fallback"
              aria-label="Статичный стеклянный фон лаборатории"
              style={sceneFallbackStyle}
            />
          }
        >
          <ThreeScene scrollProgress={scrollProgress} reducedMotion={false} />
        </Suspense>
      )}
      <header className="site-header" role="banner">
        <a className="brand brand--ful3ers" href="#top">
          FUL3ERS / 3D LAB
        </a>
        <NavBar />
      </header>
      <main
        id="top"
        className="page-shell"
        style={scrollRevealStyle}
      >
        <div
          ref={storyDeckRef}
          className="story-deck"
          style={storyDeckStyle}
          aria-label="Кинематографические слайды портфолио"
        >
          <span id="featured" className="story-anchor" style={anchorStyle(1)} aria-hidden="true" />
          <span id="experiments" className="story-anchor" style={anchorStyle(2)} aria-hidden="true" />
          <span id="about" className="story-anchor" style={anchorStyle(3)} aria-hidden="true" />
          <span id="contact" className="story-anchor" style={anchorStyle(3)} aria-hidden="true" />

          <div className="story-deck-viewport">
            <section
              className="story-section hero-section"
              data-slide="hero"
              aria-labelledby="hero-title"
              {...storySlideAttributes(0)}
            >
              <p className="eyebrow">Портфолио в 3D</p>
              <h1
                id="hero-title"
                className="hero-title"
                aria-label="3D лаборатория Ful3ers"
              >
                <span className="hero-title__tech" aria-hidden="true">
                  3D
                </span>
                <span className="hero-title__lab" aria-hidden="true">
                  лаборатория
                </span>
                <a
                  className="hero-title__nickname"
                  href="https://t.me/Ful3ers"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Ful3ers в Telegram"
                >
                  <span aria-hidden="true">Ful3ers</span>
                </a>
              </h1>
              <p className="hero-copy">
                Кинематографичное портфолио для сайтов, интерфейсных экспериментов и визуальных систем.
              </p>
              <p className="hero-copy">
                {featuredProjects.length} главных проекта и {experimentProjects.length} эксперимента уже
                вращаются в лаборатории.
              </p>
            </section>

            <section
              className="story-section section-frame"
              data-slide="featured"
              aria-labelledby="featured-title"
              {...storySlideAttributes(1)}
            >
              <p className="section-kicker">Главные проекты</p>
              <h2 id="featured-title" className="section-title">
                Отдельные сайты в орбите лаборатории.
              </h2>
              <div className="project-grid">
                {featuredProjects.map((project, index) => (
                  <ProjectCard key={project.id} project={project} index={index} />
                ))}
              </div>
            </section>

            <section
              className="story-section section-frame"
              data-slide="experiments"
              aria-labelledby="experiments-title"
              {...storySlideAttributes(2)}
            >
              <p className="section-kicker">Эксперименты</p>
              <h2 id="experiments-title" className="section-title">
                Небольшие пробы, тесты и прототипы.
              </h2>
              <div className="timeline-list">
                {experimentProjects.map((project) => (
                  <TimelineItem key={project.id} project={project} />
                ))}
              </div>
            </section>

            <section
              className="story-section section-frame about-section"
              data-slide="about"
              aria-labelledby="about-title"
              {...storySlideAttributes(3)}
            >
              <p className="section-kicker">Обо мне</p>
              <h2 id="about-title" className="section-title">
                Я собираю интерфейсы, код и визуальные эксперименты.
              </h2>
              <p className="hero-copy">
                Это портфолио работает как лаборатория атмосферных сайтов: достаточно структурная,
                чтобы быстро смотреть проекты, и достаточно кинематографичная, чтобы запоминаться.
              </p>
              <div className="contact-panel about-contact">
                <p className="section-kicker">Контакты</p>
                <h2 id="contact-title" className="contact-title">
                  Ссылки и следующие релизы.
                </h2>
                <p className="contact-copy">
                  Здесь будет пополняться архив: каждый новый сайт займет свое место в этой 3D-витрине.
                </p>
                <div className="contact-links" aria-label="Контактные ссылки">
                  <a href="https://github.com/Fanozzi" target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                  <a href="https://t.me/Ful3ers" target="_blank" rel="noreferrer">
                    Telegram
                  </a>
                  <a href="#featured">Проекты</a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
