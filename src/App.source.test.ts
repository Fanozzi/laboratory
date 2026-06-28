import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const appSource = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');

test('loads the WebGL scene outside the initial application bundle', () => {
  expect(appSource).toContain("lazy(() => import('./scene/ThreeScene')");
  expect(appSource).not.toContain("import { ThreeScene } from './scene/ThreeScene'");
});

test('does not keep disabled duplicate contact trees in the application source', () => {
  expect(appSource).not.toContain('{false && (');
});
