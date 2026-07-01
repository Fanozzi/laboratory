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

function countChangedPixels(before: Buffer, after: Buffer): number {
  const first = PNG.sync.read(before);
  const second = PNG.sync.read(after);
  let changed = 0;

  for (let y = 0; y < first.height; y += 8) {
    for (let x = 0; x < first.width; x += 8) {
      const index = (first.width * y + x) << 2;
      const difference =
        Math.abs(first.data[index] - second.data[index]) +
        Math.abs(first.data[index + 1] - second.data[index + 1]) +
        Math.abs(first.data[index + 2] - second.data[index + 2]);
      if (difference > 12) changed += 1;
    }
  }

  return changed;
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

async function scrollToAnchor(page: Page, id: string) {
  await page.locator(`#${id}`).evaluate((element) => {
    element.scrollIntoView({ block: 'start' });
  });
}

async function waitForSlideActive(page: Page, slide: string) {
  const slideLocator = page.locator(`.story-section[data-slide="${slide}"]`);

  await expect
    .poll(() => slideLocator.evaluate((element) => Number(getComputedStyle(element).opacity)))
    .toBeGreaterThan(0.9);
  await expect
    .poll(() => slideLocator.evaluate((element) => getComputedStyle(element).pointerEvents))
    .toBe('auto');
  await expect
    .poll(() =>
      slideLocator.evaluate((element) =>
        Number(getComputedStyle(element).filter.match(/blur\(([\d.]+)px\)/)?.[1] ?? 0),
      ),
    )
    .toBeLessThanOrEqual(0.25);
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

async function readSlideMetrics(page: Page, slide: string) {
  return await page.locator(`.story-section[data-slide="${slide}"]`).evaluate((element) => {
    const style = getComputedStyle(element);

    return {
      opacity: Number(style.opacity),
      slideY: style.getPropertyValue('--slide-y').trim(),
      slideZ: style.getPropertyValue('--slide-z').trim(),
      slideScale: style.getPropertyValue('--slide-scale').trim(),
      slideRotateX: style.getPropertyValue('--slide-rotate-x').trim(),
      transform: style.transform,
      filter: style.filter,
    };
  });
}

test('desktop renders nonblank 3D scene and portfolio sections', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?qaCanvasBuffer=1');

  const heroHeading = page.getByRole('heading', { name: '3D лаборатория Ful3ers' });
  await expect(heroHeading).toBeVisible();
  await expect(page.getByLabel('Интерактивная 3D-сцена лаборатории')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectStackedWithoutOverlap(page.getByRole('banner'), heroHeading);

  const canvas = page.locator('canvas.three-canvas');
  await expect(canvas).toBeVisible();
  const canvasBuffer = await readCanvasBuffer(canvas);
  expect(countMeaningfulPixels(canvasBuffer)).toBeGreaterThan(40);

  await scrollToAnchor(page, 'featured');
  await waitForSlideActive(page, 'featured');
  await expect(
    page.getByRole('heading', { name: 'Отдельные сайты в орбите лаборатории.' })
  ).toBeVisible();
});

test('featured cards reveal from depth as the story scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.waitForTimeout(900);

  const firstPreview = page.locator('.project-card .project-preview').first();
  const before = await firstPreview.evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: Number(style.opacity), transform: style.transform };
  });

  await scrollToAnchor(page, 'featured');
  await page.waitForFunction(
    (initialTransform) => getComputedStyle(document.querySelector('.project-card .project-preview')!).transform !== initialTransform,
    before.transform,
  );

  const after = await firstPreview.evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: Number(style.opacity), transform: style.transform };
  });

  expect(before.opacity).toBe(1);
  expect(after.opacity).toBe(1);
  expect(before.transform).not.toBe(after.transform);
});

test('story sections fill the viewport without showing narrow page boundaries', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');

  for (const { slide, anchor } of [
    { slide: 'hero' },
    { slide: 'featured', anchor: 'featured' },
    { slide: 'experiments', anchor: 'experiments' },
    { slide: 'about', anchor: 'about' },
  ]) {
    if (anchor) {
      await scrollToAnchor(page, anchor);
    } else {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
    await waitForSlideActive(page, slide);

    const rect = await page.locator(`.story-section[data-slide="${slide}"]`).evaluate((element) => {
      return { width: element.clientWidth, height: element.clientHeight };
    });

    expect(rect.width).toBeGreaterThanOrEqual(1439);
    expect(rect.height).toBeGreaterThanOrEqual(999);
  }

  await expectNoHorizontalOverflow(page);
});

test('story deck replaces slides with opacity and 3D depth', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');

  const topState = await page.evaluate(() => {
    const htmlStyle = getComputedStyle(document.documentElement);
    const deck = document.querySelector('.story-deck')!;
    const viewport = document.querySelector('.story-deck-viewport')!;
    const hero = document.querySelector('.story-section[data-slide="hero"]')!;
    const featured = document.querySelector('.story-section[data-slide="featured"]')!;
    const heroStyle = getComputedStyle(hero);
    const featuredStyle = getComputedStyle(featured);
    const viewportStyle = getComputedStyle(viewport);

    return {
      scrollSnapType: htmlStyle.scrollSnapType,
      deckHeight: deck.getBoundingClientRect().height,
      viewportPosition: viewportStyle.position,
      heroOpacity: Number(heroStyle.opacity),
      featuredOpacity: Number(featuredStyle.opacity),
    };
  });

  expect(topState.scrollSnapType).toBe('none');
  expect(topState.deckHeight).toBeGreaterThanOrEqual(3999);
  expect(topState.viewportPosition).toBe('sticky');
  expect(topState.heroOpacity).toBeGreaterThan(0.9);
  expect(topState.featuredOpacity).toBeLessThan(0.2);

  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.5, behavior: 'instant' }));
  await expect
    .poll(async () => {
      const hero = await readSlideMetrics(page, 'hero');
      const featured = await readSlideMetrics(page, 'featured');
      return (
        hero.opacity > 0.35 &&
        hero.opacity < 0.75 &&
        featured.opacity > 0.35 &&
        featured.opacity < 0.75
      );
    })
    .toBe(true);

  const firstBoundary = {
    hero: await readSlideMetrics(page, 'hero'),
    featured: await readSlideMetrics(page, 'featured'),
  };

  expect(firstBoundary.hero.opacity).toBeGreaterThan(0.35);
  expect(firstBoundary.hero.opacity).toBeLessThan(0.75);
  expect(firstBoundary.featured.opacity).toBeGreaterThan(0.35);
  expect(firstBoundary.featured.opacity).toBeLessThan(0.75);
  expect(firstBoundary.hero.filter).toBe('none');
  expect(firstBoundary.featured.filter).toBe('none');
  expect(firstBoundary.hero.transform).not.toBe('none');
  expect(firstBoundary.featured.transform).not.toBe('none');

  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 1.5, behavior: 'instant' }));
  await expect
    .poll(async () => {
      const featured = await readSlideMetrics(page, 'featured');
      const experiments = await readSlideMetrics(page, 'experiments');
      return (
        featured.opacity < 0.05 &&
        experiments.opacity < 0.05 &&
        featured.slideZ === '0px' &&
        experiments.slideZ === '0px'
      );
    })
    .toBe(true);

  const secondBoundary = {
    featured: await readSlideMetrics(page, 'featured'),
    experiments: await readSlideMetrics(page, 'experiments'),
  };

  expect(secondBoundary.featured.opacity).toBeLessThan(0.05);
  expect(secondBoundary.experiments.opacity).toBeLessThan(0.05);
  expect(secondBoundary.featured.slideZ).toBe('0px');
  expect(secondBoundary.experiments.slideZ).toBe('0px');
  expect(secondBoundary.featured.slideScale).toBe('1');
  expect(secondBoundary.experiments.slideScale).toBe('1');
  expect(secondBoundary.featured.slideRotateX).toBe('0deg');
  expect(secondBoundary.experiments.slideRotateX).toBe('0deg');
  expect(secondBoundary.featured.slideY).not.toBe('0vh');
  expect(secondBoundary.experiments.slideY).not.toBe('0vh');
  expect(secondBoundary.featured.filter).toBe('none');
  expect(secondBoundary.experiments.filter).toBe('none');

  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 2.5, behavior: 'instant' }));
  await expect
    .poll(async () => {
      const experiments = await readSlideMetrics(page, 'experiments');
      const about = await readSlideMetrics(page, 'about');
      return (
        experiments.opacity < 0.05 &&
        about.opacity < 0.05 &&
        Number.parseFloat(experiments.slideZ) < 0 &&
        Number.parseFloat(about.slideZ) < 0
      );
    })
    .toBe(true);

  const finalBoundary = {
    experiments: await readSlideMetrics(page, 'experiments'),
    about: await readSlideMetrics(page, 'about'),
  };

  expect(finalBoundary.experiments.opacity).toBeLessThan(0.05);
  expect(finalBoundary.about.opacity).toBeLessThan(0.05);
  expect(finalBoundary.experiments.slideZ).not.toBe('0px');
  expect(finalBoundary.about.slideZ).not.toBe('0px');
  expect(Number.parseFloat(finalBoundary.experiments.slideZ)).toBeLessThan(0);
  expect(Number.parseFloat(finalBoundary.about.slideZ)).toBeLessThan(0);
  expect(Number.parseFloat(finalBoundary.experiments.slideScale)).toBeLessThan(1);
  expect(Number.parseFloat(finalBoundary.about.slideScale)).toBeLessThan(1);
  expect(finalBoundary.experiments.slideRotateX).toBe('0deg');
  expect(finalBoundary.about.slideRotateX).toBe('0deg');
  expect(finalBoundary.experiments.slideY).toBe('0vh');
  expect(finalBoundary.about.slideY).toBe('0vh');
  expect(finalBoundary.experiments.filter).toBe('none');
  expect(finalBoundary.about.filter).toBe('none');

  await scrollToAnchor(page, 'featured');
  await expect
    .poll(() =>
      page
        .locator('.story-section[data-slide="featured"]')
        .evaluate((element) => Number(getComputedStyle(element).opacity)),
    )
    .toBeGreaterThan(0.9);
  await expect
    .poll(() =>
      page
        .locator('.story-section[data-slide="hero"]')
        .evaluate((element) => Number(getComputedStyle(element).opacity)),
    )
    .toBeLessThan(0.2);
});

test('inactive story slides are hidden from keyboard and assistive technology', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/projects/project-lab#top');

  await expect(page.locator('.story-section[aria-hidden="true"]')).toHaveCount(3);
  await expect(page.locator('.story-section[inert]')).toHaveCount(3);

  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press('Tab');
    const focusedInsideHiddenSlide = await page.evaluate(() =>
      Boolean(document.activeElement?.closest('.story-section[aria-hidden="true"]')),
    );

    expect(focusedInsideHiddenSlide).toBe(false);
  }
});

test('active story slides keep their content inside the sticky viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/projects/project-lab#top');

  for (const { slide, anchor, title } of [
    { slide: 'experiments', anchor: 'experiments', title: '#experiments-title' },
    { slide: 'about', anchor: 'about', title: '#about-title' },
  ]) {
    await scrollToAnchor(page, anchor);
    await waitForSlideActive(page, slide);

    const rect = await page.locator(title).evaluate((element) => {
      const box = element.getBoundingClientRect();

      return {
        top: box.top,
        bottom: box.bottom,
        height: box.height,
        viewportHeight: window.innerHeight,
      };
    });

    expect(rect.height).toBeGreaterThan(40);
    expect(rect.top).toBeGreaterThanOrEqual(0);
    expect(rect.bottom).toBeLessThanOrEqual(rect.viewportHeight);
  }
});

test('mobile nav and featured card rail stay inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/project-lab#top');

  const navState = await page.locator('.nav-bar').evaluate((nav) => {
    const viewportWidth = window.innerWidth;
    const links = [...nav.querySelectorAll('a')].map((link) => {
      const box = link.getBoundingClientRect();

      return { left: box.left, right: box.right };
    });

    return { viewportWidth, links };
  });

  navState.links.forEach((link) => {
    expect(link.left).toBeGreaterThanOrEqual(0);
    expect(link.right).toBeLessThanOrEqual(navState.viewportWidth);
  });

  await scrollToAnchor(page, 'featured');
  await waitForSlideActive(page, 'featured');

  const railState = await page.locator('.story-section[data-slide="featured"] .project-grid').evaluate((grid) => {
    const rail = grid.getBoundingClientRect();
    const firstCard = grid.querySelector('.project-card')!.getBoundingClientRect();

    return {
      railTop: rail.top,
      railBottom: rail.bottom,
      firstCardTop: firstCard.top,
      firstCardBottom: firstCard.bottom,
      viewportHeight: window.innerHeight,
    };
  });

  expect(railState.railTop).toBeGreaterThanOrEqual(0);
  expect(railState.railBottom).toBeLessThanOrEqual(railState.viewportHeight);
  expect(railState.firstCardTop).toBeGreaterThanOrEqual(0);
  expect(railState.firstCardBottom).toBeLessThanOrEqual(railState.viewportHeight);
  await expectNoHorizontalOverflow(page);
});

test('featured cards react to pointer movement with 3D lighting', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await scrollToAnchor(page, 'featured');
  await waitForSlideActive(page, 'featured');

  const firstCard = page.locator('.project-card').first();
  const firstCardTitle = firstCard.locator('h3');
  const box = await firstCard.boundingBox();
  const titleBefore = await firstCardTitle.boundingBox();
  expect(box).not.toBeNull();
  expect(titleBefore).not.toBeNull();

  await page.mouse.move(box!.x + box!.width * 0.8, box!.y + box!.height * 0.5);
  await expect
    .poll(() =>
      firstCard.evaluate((element) => getComputedStyle(element).getPropertyValue('--light-x').trim()),
    )
    .toBe('80%');

  const interaction = await firstCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      lightY: style.getPropertyValue('--light-y').trim(),
      rotateX: style.getPropertyValue('--hover-rotate-x').trim(),
      rotateY: style.getPropertyValue('--hover-rotate-y').trim(),
    };
  });

  expect(parseFloat(interaction.lightY)).toBeGreaterThanOrEqual(49);
  expect(parseFloat(interaction.lightY)).toBeLessThanOrEqual(51);
  expect(Math.abs(parseFloat(interaction.rotateX))).toBeLessThanOrEqual(0.25);
  expect(parseFloat(interaction.rotateY)).toBeGreaterThanOrEqual(4);
  expect(parseFloat(interaction.rotateY)).toBeLessThanOrEqual(4.4);

  const titleAfter = await firstCardTitle.boundingBox();
  expect(titleAfter).not.toBeNull();
  expect(Math.abs(titleBefore!.x - titleAfter!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(titleBefore!.y - titleAfter!.y)).toBeLessThanOrEqual(1);
  await expectNoHorizontalOverflow(page);
});

test('featured card action buttons share one clean footer baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await scrollToAnchor(page, 'featured');

  const actionBottoms = await page.locator('.story-section[data-slide="featured"] .project-link').evaluateAll((links) =>
    links.map((link) => Math.round(link.getBoundingClientRect().bottom)),
  );
  const firstActionLayout = await page.locator('.story-section[data-slide="featured"] .project-link').first().evaluate((link) => {
    const style = getComputedStyle(link);
    return {
      position: style.position,
    };
  });
  const columnCount = await page.locator('.story-section[data-slide="featured"] .project-grid').evaluate((grid) =>
    getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length,
  );
  const baselineSpread = Math.max(...actionBottoms) - Math.min(...actionBottoms);

  expect(actionBottoms).toHaveLength(3);
  expect(firstActionLayout.position).toBe('relative');
  if (columnCount > 1) {
    expect(baselineSpread).toBeLessThanOrEqual(2);
  }
});

test('3D scene remains behind readable foreground sections while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/projects/project-lab#top');
  await scrollToAnchor(page, 'experiments');
  await waitForSlideActive(page, 'experiments');

  const layerState = await page.evaluate(() => {
    const scene = document.querySelector('.scene-layer');
    const pageShell = document.querySelector('.page-shell');
    const section = document.querySelector('.story-section[data-slide="experiments"]');
    const sceneStyle = scene ? getComputedStyle(scene) : null;
    const pageStyle = pageShell ? getComputedStyle(pageShell) : null;
    const sectionStyle = section ? getComputedStyle(section) : null;

    return {
      sceneZ: Number(sceneStyle?.zIndex),
      pageZ: Number(pageStyle?.zIndex),
      sectionOpacity: Number(sectionStyle?.opacity ?? 0),
      sectionBlur: Number(sectionStyle?.filter.match(/blur\(([\d.]+)px\)/)?.[1] ?? 0),
    };
  });

  expect(layerState.pageZ).toBeGreaterThan(layerState.sceneZ);
  expect(layerState.sectionOpacity).toBeGreaterThan(0.9);
  expect(layerState.sectionBlur).toBeLessThanOrEqual(0.25);
  await expect(page.locator('#experiments-title')).toBeVisible();
});

test('3D scene follows the pointer and settles without autonomous movement', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?qaCanvasBuffer=1');

  const canvas = page.locator('canvas.three-canvas');
  await expect(canvas).toBeVisible();
  await page.mouse.move(720, 500);
  await page.waitForTimeout(500);
  const centered = await readCanvasBuffer(canvas);

  await page.mouse.move(1320, 180);
  await page.waitForTimeout(300);
  const moved = await readCanvasBuffer(canvas);
  expect(countChangedPixels(centered, moved)).toBeGreaterThan(20);

  await page.waitForTimeout(900);
  const settledA = await readCanvasBuffer(canvas);
  await page.waitForTimeout(250);
  const settledB = await readCanvasBuffer(canvas);
  expect(countChangedPixels(settledA, settledB)).toBeLessThan(5);
});

test('mobile layout keeps content readable after scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await scrollToAnchor(page, 'featured');
  const featuredHeading = page.getByRole('heading', { name: 'Отдельные сайты в орбите лаборатории.' });
  await expect(featuredHeading).toBeVisible();
  await expect(page.getByRole('link', { name: 'Открыть VANTA Studio' })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  const firstCard = page.locator('.project-card').first();
  await expectStackedWithoutOverlap(featuredHeading, firstCard);
  const box = await firstCard.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(366);
});

test('reduced motion keeps fallback content usable across story slides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await scrollToAnchor(page, 'featured');
  await waitForSlideActive(page, 'featured');

  const fallback = page.locator('.scene-fallback');
  await expect(fallback).toBeVisible();
  await expect(page.locator('canvas.three-canvas')).toHaveCount(0);
  await expect(page.locator('.story-section[data-slide="featured"] .project-link').first()).toBeVisible();

  await scrollToAnchor(page, 'contact');
  await waitForSlideActive(page, 'about');
  await expect(page.locator('#contact-title')).toBeVisible();
});

test('WebGL unsupported browsers use the static fallback', async ({ page }) => {
  await disableWebGL(page);
  await page.goto('/');

  await expect(page.getByLabel('Статичный стеклянный фон лаборатории')).toBeVisible();
  await expect(page.getByLabel('Интерактивная 3D-сцена лаборатории')).toHaveCount(0);
  await expect(page.locator('canvas.three-canvas')).toHaveCount(0);

  await scrollToAnchor(page, 'featured');
  await expect(page.getByRole('link', { name: 'Открыть VANTA Studio' })).toBeVisible();
});
