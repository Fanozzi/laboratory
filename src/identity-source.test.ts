import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('loads the approved Ful3ers typography system', () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
  const css = readFileSync(resolve(process.cwd(), 'src/styles/base.css'), 'utf8');

  expect(html).toContain('<title>3D лаборатория Ful3ers</title>');
  expect(html).toContain('family=Manrope');
  expect(html).toContain('family=Space+Mono');
  expect(html).toContain('family=Unbounded');
  expect(html).toContain('display=swap');
  expect(css).toContain('--font-body: "Manrope"');
  expect(css).toContain('--font-tech: "Space Mono"');
  expect(css).toContain('--font-display: "Unbounded"');
  expect(css).toContain('.hero-title__nickname');
  expect(css).toContain('-webkit-text-stroke:');
});
