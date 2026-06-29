import { expect, test, type Page } from '@playwright/test';

async function openMobileMenu(page: Page, path: string, linkName: string) {
  await page.route('https://cdnjs.cloudflare.com/**', (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path, { waitUntil: 'domcontentloaded' });

  const toggle = page.getByRole('button', { name: 'Открыть меню' });
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(
    page.locator('.nav-links').getByRole('link', { name: linkName, exact: true })
  ).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
}

test('VANTA keeps its navigation available on mobile', async ({ page }) => {
  await openMobileMenu(page, '/sites/vanta-studio/vanta-home.html', 'Работы');
});

test('Skillverse exposes an accessible mobile menu', async ({ page }) => {
  await openMobileMenu(page, '/sites/skillverse-kursy/index.html', 'Курсы');
});

test('Atelier Kraft keeps its section navigation on mobile', async ({ page }) => {
  await openMobileMenu(page, '/sites/atelier-kraft/index.html', 'Коллекция');
});

test('Ful3ers title remains readable and clickable at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/project-lab#top');

  const heading = page.getByRole('heading', { name: '3D лаборатория Ful3ers' });
  const nickname = page.getByRole('link', { name: 'Ful3ers в Telegram' });

  await expect(heading).toBeVisible();
  await expect(nickname).toBeVisible();
  await expect(nickname).toHaveAttribute('href', 'https://t.me/Ful3ers');

  const typography = await page.evaluate(() => {
    const tech = getComputedStyle(document.querySelector('.hero-title__tech')!);
    const lab = getComputedStyle(document.querySelector('.hero-title__lab')!);
    const nicknameStyle = getComputedStyle(document.querySelector('.hero-title__nickname')!);

    return {
      techFont: tech.fontFamily,
      labFont: lab.fontFamily,
      nicknameStroke: nicknameStyle.webkitTextStrokeWidth
    };
  });

  expect(typography.techFont).toContain('Space Mono');
  expect(typography.labFont).toContain('Unbounded');
  expect(typography.nicknameStroke).not.toBe('0px');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});

test('short desktop viewports keep featured and contact content clear of fixed chrome', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/projects/project-lab');

  await page.locator('#featured').evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await expect(page.locator('[data-slide="featured"]')).toHaveAttribute('data-active', 'true');

  const featuredLayout = await page.evaluate(() => {
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const kicker = document.querySelector('[data-slide="featured"] .section-kicker')!.getBoundingClientRect();
    const cards = document.querySelector('[data-slide="featured"] .project-grid')!.getBoundingClientRect();

    return {
      headerBottom: header.bottom,
      kickerTop: kicker.top,
      cardsBottom: cards.bottom,
      viewportHeight: window.innerHeight
    };
  });

  expect(featuredLayout.kickerTop).toBeGreaterThanOrEqual(featuredLayout.headerBottom + 8);
  expect(featuredLayout.cardsBottom).toBeLessThanOrEqual(featuredLayout.viewportHeight - 8);

  await page.locator('#about').evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await expect(page.locator('[data-slide="about"]')).toHaveAttribute('data-active', 'true');

  const contactLayout = await page.evaluate(() => {
    const panel = document.querySelector('.about-contact')!.getBoundingClientRect();
    const links = document.querySelector('.about-contact .contact-links')!.getBoundingClientRect();

    return {
      panelHeight: panel.height,
      panelBottom: panel.bottom,
      linksBottom: links.bottom,
      viewportHeight: window.innerHeight
    };
  });

  expect(contactLayout.panelHeight).toBeGreaterThan(180);
  expect(contactLayout.panelBottom).toBeLessThanOrEqual(contactLayout.viewportHeight - 8);
  expect(contactLayout.linksBottom).toBeLessThanOrEqual(contactLayout.viewportHeight - 16);
});
