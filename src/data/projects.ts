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

export const statusLabels: Record<ProjectStatus, string> = {
  live: 'Опубликовано',
  draft: 'В разработке',
  experiment: 'Эксперимент'
};

const withBase = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export const projects: PortfolioProject[] = [
  {
    id: 'vanta-studio',
    title: 'VANTA Studio',
    description:
      'Сайт студии 3D-дизайна и брендинга: четыре страницы с WebGL-фоном, неоновыми фигурами, кастомным курсором и параллаксом.',
    tags: ['3D', 'брендинг', 'веб', 'WebGL'],
    href: withBase('/sites/vanta-studio/vanta-home.html'),
    preview: withBase('/assets/previews/vanta-studio.svg'),
    status: 'live',
    featured: true
  },
  {
    id: 'skillverse',
    title: 'Skillverse',
    description:
      'Лендинг онлайн-школы цифровых профессий: неоновый 3D-фон, карточки курсов с 3D-наклоном и анимированные счётчики.',
    tags: ['лендинг', 'онлайн-курсы', '3D'],
    href: withBase('/sites/skillverse-kursy/index.html'),
    preview: withBase('/assets/previews/skillverse.svg'),
    status: 'live',
    featured: true
  },
  {
    id: 'atelier-kraft',
    title: 'Atelier Kraft',
    description:
      'Магазин одежды ручной работы: тёплая земляная палитра, кастомный курсор, 3D-ленты на фоне и магнитные кнопки.',
    tags: ['e-commerce', 'мода', 'ручная работа'],
    href: withBase('/sites/atelier-kraft/index.html'),
    preview: withBase('/assets/previews/atelier-kraft.svg'),
    status: 'live',
    featured: true
  },
  {
    id: 'motion-study',
    title: 'Исследование движения',
    description: 'Небольшие эксперименты со скроллом и переходами для точной кинематографичной динамики.',
    tags: ['motion', 'scroll', 'прототип'],
    href: withBase('/projects/motion-study'),
    preview: withBase('/assets/previews/motion-study.svg'),
    status: 'experiment',
    featured: false
  },
  {
    id: 'warm-edge-system',
    title: 'Система теплой подсветки',
    description: 'Набросок дизайн-системы для мягкого оранжевого света на темном стекле.',
    tags: ['дизайн-система', 'цвет', 'glass'],
    href: withBase('/projects/warm-edge-system'),
    preview: withBase('/assets/previews/warm-edge-system.svg'),
    status: 'experiment',
    featured: false
  }
];

export const featuredProjects = projects.filter((project) => project.featured);
export const experimentProjects = projects.filter((project) => !project.featured);
