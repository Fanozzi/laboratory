import { experimentProjects, featuredProjects } from './data/projects';
import './styles/base.css';

export function App() {
  return (
    <>
      <header className="site-header" role="banner">
        <a className="brand" href="#top">
          Wande Lab
        </a>
      </header>
      <main id="top" className="page-shell">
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
      </main>
    </>
  );
}
