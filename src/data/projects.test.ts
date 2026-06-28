import { experimentProjects, featuredProjects, projects } from './projects';

test('every project has the fields needed by portfolio cards', () => {
  expect(projects.length).toBeGreaterThanOrEqual(5);

  for (const project of projects) {
    expect(project.id).toMatch(/^[a-z0-9-]+$/);
    expect(project.title.length).toBeGreaterThan(2);
    expect(project.description.length).toBeGreaterThan(20);
    expect(project.href).toMatch(/^https?:\/\/|^\//);
    expect(project.preview).toBe(`${import.meta.env.BASE_URL}assets/previews/${project.id}.svg`);
    expect(project.tags.length).toBeGreaterThanOrEqual(2);
    expect(['live', 'draft', 'experiment']).toContain(project.status);
  }
});

test('featured and experiment collections are derived from project data', () => {
  expect(featuredProjects.every((project) => project.featured)).toBe(true);
  expect(experimentProjects.every((project) => !project.featured)).toBe(true);
  expect(featuredProjects.length).toBeGreaterThanOrEqual(3);
});
