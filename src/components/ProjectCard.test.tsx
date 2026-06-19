import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { projects } from '../data/projects';
import { ProjectCard } from './ProjectCard';
import { TimelineItem } from './TimelineItem';

test('project card renders title, tags, status, and link', () => {
  const project = projects[0];
  render(<ProjectCard project={project} index={0} />);

  expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: `Open ${project.title}` })).toHaveAttribute(
    'href',
    project.href
  );
  expect(screen.getByText(project.status)).toBeInTheDocument();
  expect(screen.getByText(project.tags[0])).toBeInTheDocument();
});

test('timeline item renders compact experiment entry', () => {
  const project = projects.find((item) => !item.featured)!;
  render(<TimelineItem project={project} />);

  expect(screen.getByRole('link', { name: project.title })).toHaveAttribute('href', project.href);
  expect(screen.getByText(project.description)).toBeInTheDocument();
});
