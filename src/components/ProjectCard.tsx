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
