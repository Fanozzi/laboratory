import { expect, test, type Locator, type Page } from '@playwright/test';
import { PNG } from 'pngjs';

function countMeaningfulPixels(buffer: Buffer): number {
  const image = PNG.sync.read(buffer);
  let meaningful = 0;

  for (let y = 0; y < image.height; y += 8) {
    for (let x = 0; x < image.width; x += 8) {
      const index = (image.width * y + x) << 2;
      const r = image.data[index];
      const g = image.data[index + 1];
      const b = image.data[index + 2];
      const a = image.data[index + 3];
      if (a > 0 && r + g + b > 42) {
        meaningful += 1;
      }
    }
  }

  return meaningful;
}

async function readCanvasBuffer(canvas: Locator): Promise<Buffer> {
  const dataUrl = await canvas.evaluate((element: HTMLCanvasElement) =>
    element.toDataURL('image/png'),
  );
  const [, base64] = dataUrl.split(',');

  return Buffer.from(base64, 'base64');
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(1);
}

async function expectStackedWithoutOverlap(upper: Locator, lower: Locator) {
  const upperBox = await upper.boundingBox();
  const lowerBox = await lower.boundingBox();

  expect(upperBox).not.toBeNull();
  expect(lowerBox).not.toBeNull();
  expect(upperBox!.y + upperBox!.height).toBeLessThanOrEqual(lowerBox!.y);
}

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGLRenderingContext', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      configurable: true,
      value: undefined,
    });

    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: never,
      contextAttributes?: never,
    ) {
      const id = String(contextId).toLowerCase();
      if (id === 'webgl' || id === 'webgl2' || id === 'experimental-webgl') {
        return null;
      }

      return originalGetContext.call(this, contextId, contextAttributes);
    };
  });
}

test('desktop renders nonblank 3D scene and portfolio sections', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?qaCanvasBuffer=1');

  const heroHeading = page.getByRole('heading', { name: 'Glass 3D project lab' });
  await expect(heroHeading).toBeVisible();
  await expect(page.getByLabel('Interactive 3D glass lab scene')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectStackedWithoutOverlap(page.getByRole('banner'), heroHeading);

  const canvas = page.locator('canvas.three-canvas');
  await expect(canvas).toBeVisible();
  const canvasBuffer = await readCanvasBuffer(canvas);
  expect(countMeaningfulPixels(canvasBuffer)).toBeGreaterThan(40);
});

test('featured cards reveal from depth as the story scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.waitForTimeout(900);

  const firstCard = page.locator('.project-card').first();
  const before = await firstCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: Number(style.opacity), transform: style.transform };
  });

  await page.locator('#featured').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.project-card')!).opacity) > 0.74);

  const after = await firstCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: Number(style.opacity), transform: style.transform };
  });

  expect(before.opacity).toBeLessThan(after.opacity);
  expect(before.transform).not.toBe(after.transform);
});

test('mobile layout keeps content readable after scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await page.locator('#featured').scrollIntoViewIfNeeded();
  const featuredHeading = page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' });
  await expect(featuredHeading).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open Glass Portfolio' })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  const firstCard = page.locator('.project-card').first();
  await expectStackedWithoutOverlap(featuredHeading, firstCard);
  const box = await firstCard.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(366);
});

test('reduced motion keeps fallback content usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#featured').scrollIntoViewIfNeeded();

  const fallback = page.getByLabel('Static glass lab background');
  await expect(fallback).toBeVisible();
  await expect(page.getByLabel('Interactive 3D glass lab scene')).toHaveCount(0);
  await expect(page.locator('canvas.three-canvas')).toHaveCount(0);
  await expect(fallback).toHaveCSS('--scroll-progress', '0');
  await expect(page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Links and next drops.' })).toBeVisible();
});

test('WebGL unsupported browsers use the static fallback', async ({ page }) => {
  await disableWebGL(page);
  await page.goto('/');

  await expect(page.getByLabel('Static glass lab background')).toBeVisible();
  await expect(page.getByLabel('Interactive 3D glass lab scene')).toHaveCount(0);
  await expect(page.locator('canvas.three-canvas')).toHaveCount(0);

  await page.locator('#featured').scrollIntoViewIfNeeded();
  await expect(page.getByRole('link', { name: 'Open Glass Portfolio' })).toBeVisible();
});
