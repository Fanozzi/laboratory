import type { FocusEvent, PointerEvent } from 'react';
import { statusLabels, type PortfolioProject } from '../data/projects';
import { GlassPanel } from './GlassPanel';

type ProjectCardProps = {
  project: PortfolioProject;
  index: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatCssNumber(value: number) {
  return Number(value.toFixed(2)).toString();
}

function updateCardInteraction(card: HTMLElement, localX: number, localY: number) {
  const x = clamp(localX, 0, 1);
  const y = clamp(localY, 0, 1);

  card.style.setProperty('--light-x', `${formatCssNumber(x * 100)}%`);
  card.style.setProperty('--light-y', `${formatCssNumber(y * 100)}%`);
  card.style.setProperty('--hover-rotate-y', `${formatCssNumber((x - 0.5) * 14)}deg`);
  card.style.setProperty('--hover-rotate-x', `${formatCssNumber((0.5 - y) * 10)}deg`);
  card.style.setProperty('--card-lift', '34px');
}

function resetCardInteraction(card: HTMLElement) {
  card.style.setProperty('--light-x', '50%');
  card.style.setProperty('--light-y', '50%');
  card.style.setProperty('--hover-rotate-y', '0deg');
  card.style.setProperty('--hover-rotate-x', '0deg');
  card.style.setProperty('--card-lift', '0px');
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const titleId = `project-title-${project.id}`;

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    updateCardInteraction(
      event.currentTarget,
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height
    );
  };

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    updateCardInteraction(event.currentTarget, 0.62, 0.32);
  };

  return (
    <GlassPanel
      as="article"
      className="project-card"
      data-depth={index}
      aria-labelledby={titleId}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => resetCardInteraction(event.currentTarget)}
      onFocus={handleFocus}
      onBlur={(event) => resetCardInteraction(event.currentTarget)}
    >
      <div className="project-preview" aria-hidden="true">
        <img className="preview-cover" src={project.preview} alt="" loading="lazy" />
        <span className="preview-index">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="project-meta">
        <span className="status-pill">{statusLabels[project.status]}</span>
        <h3 id={titleId}>{project.title}</h3>
        <p>{project.description}</p>
      </div>
      <ul className="tag-list" aria-label={`Теги проекта ${project.title}`}>
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <a className="project-link" href={project.href} aria-label={`Открыть ${project.title}`}>
        Открыть
      </a>
    </GlassPanel>
  );
}
