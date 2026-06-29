import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('ignores local review artifacts', () => {
  const gitignore = readFileSync(resolve(process.cwd(), '.gitignore'), 'utf8');

  expect(gitignore).toContain('debug.log');
  expect(gitignore).toContain('.preview-screens/');
});

test('keeps linked worktrees out of Vitest discovery', () => {
  const viteConfig = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf8');

  expect(viteConfig).toContain("'.worktrees/**'");
});

test('configures GitHub Pages deployment for the laboratory repository', () => {
  const viteConfig = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf8');
  const workflow = readFileSync(
    resolve(process.cwd(), '.github/workflows/deploy-pages.yml'),
    'utf8'
  );

  expect(viteConfig).toContain("command === 'build' ? '/laboratory/' : '/'");
  expect(workflow).toContain('actions/configure-pages@v5');
  expect(workflow).toContain('actions/deploy-pages@v4');
});

test('builds public project links from the Vite base URL', () => {
  const projectSource = readFileSync(resolve(process.cwd(), 'src/data/projects.ts'), 'utf8');

  expect(projectSource).toContain('import.meta.env.BASE_URL');
  expect(projectSource).not.toMatch(/(?:href|preview): '\/(?:sites|assets)\//);
});
