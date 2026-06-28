import { statusLabels, type PortfolioProject } from '../data/projects';

type TimelineItemProps = {
  project: PortfolioProject;
};

export function TimelineItem({ project }: TimelineItemProps) {
  return (
    <article className="timeline-item">
      <span className="timeline-status">{statusLabels[project.status]}</span>
      <a href={project.href}>{project.title}</a>
      <p>{project.description}</p>
    </article>
  );
}
