import { expect, test } from '@playwright/test';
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
      if (r + g + b > 42) {
        meaningful += 1;
      }
    }
  }

  return meaningful;
}

test('desktop renders nonblank 3D scene and portfolio sections', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Glass 3D project lab' })).toBeVisible();
  await expect(page.getByLabel('Interactive 3D glass lab scene')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeVisible();

  const canvas = page.locator('canvas.three-canvas');
  await expect(canvas).toBeVisible();
  const screenshot = await canvas.screenshot();
  expect(countMeaningfulPixels(screenshot)).toBeGreaterThan(40);
});

test('mobile layout keeps content readable after scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await page.locator('#featured').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: 'Standalone sites orbiting the lab.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open Glass Portfolio' })).toBeVisible();

  const firstCard = page.locator('.project-card').first();
  const box = await firstCard.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(366);
});

test('reduced motion keeps fallback content usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  await expect(page.getByLabel('Static glass lab background')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Links and next drops.' })).toBeVisible();
});
