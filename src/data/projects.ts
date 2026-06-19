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
