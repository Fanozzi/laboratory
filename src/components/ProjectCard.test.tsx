import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { projects } from '../data/projects';
import { ProjectCard } from './ProjectCard';
import { TimelineItem } from './TimelineItem';

test('project card renders title, tags, status, and link', () => {
  const project = projects[0];
  render(<ProjectCard project={project} index={0} />);

  expect(screen.getByRole('article', { name: project.title })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: `Открыть ${project.title}` })).toHaveAttribute(
    'href',
    project.href
  );
  expect(screen.getByText('Опубликовано')).toBeInTheDocument();
  expect(screen.getByText(project.tags[0])).toBeInTheDocument();
});

test('project card shows a styled cover preview matching the linked site', () => {
  const project = projects[0];
  const { container } = render(<ProjectCard project={project} index={1} />);

  const card = screen.getByRole('article', { name: project.title });

  expect(card).toHaveAttribute('data-depth', '1');
  const cover = container.querySelector('.preview-cover');
  expect(cover).toBeInTheDocument();
  expect(cover).toHaveAttribute('src', project.preview);
  expect(container.querySelector('.preview-index')).toBeInTheDocument();
});

test('project card updates 3D tilt and light origin from pointer movement', () => {
  const project = projects[0];
  render(<ProjectCard project={project} index={0} />);

  const card = screen.getByRole('article', { name: project.title });
  vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 320,
    bottom: 420,
    width: 320,
    height: 420,
    toJSON: () => ({})
  });

  fireEvent(card, new MouseEvent('pointermove', {
    bubbles: true,
    clientX: 256,
    clientY: 84
  }));

  expect(card).toHaveStyle('--light-x: 80%');
  expect(card).toHaveStyle('--light-y: 20%');
  expect(card).toHaveStyle('--hover-rotate-y: 4.2deg');
  expect(card).toHaveStyle('--hover-rotate-x: 3deg');

  fireEvent.pointerLeave(card);

  expect(card).toHaveStyle('--light-x: 50%');
  expect(card).toHaveStyle('--light-y: 50%');
  expect(card).toHaveStyle('--hover-rotate-y: 0deg');
  expect(card).toHaveStyle('--hover-rotate-x: 0deg');
});

test('timeline item renders compact experiment entry', () => {
  const project = projects.find((item) => !item.featured)!;
  render(<TimelineItem project={project} />);

  expect(screen.getByRole('link', { name: project.title })).toHaveAttribute('href', project.href);
  expect(screen.getByText(project.description)).toBeInTheDocument();
});
