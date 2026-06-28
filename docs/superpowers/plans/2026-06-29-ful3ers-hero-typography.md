# Реализация типографики главного экрана Ful3ers

> **Для агентных исполнителей:** REQUIRED SUB-SKILL: используйте `subagent-driven-development` (рекомендуется) или `executing-plans`, выполняя задачи по очереди. Шаги отмечаются чекбоксами `- [ ]`.

**Цель:** заменить старое название и контактные заглушки на персональную 3D-лабораторию Ful3ers с футуристичным кликабельным ником.

**Архитектура:** семантический `h1` остаётся внутри существующего story-слайда, но получает три независимых визуальных слоя. Контактные URL задаются прямо в JSX, а шрифты подключаются в `index.html`; адаптивность и интерактивные состояния остаются в существующем `base.css`.

**Стек:** React 19, TypeScript, CSS, Vitest, Testing Library, Playwright, Vite, GitHub Pages.

## Общие ограничения

- Название: `3D лаборатория Ful3ers`.
- Шапка: `FUL3ERS / 3D LAB`.
- GitHub: `https://github.com/Fanozzi`.
- Telegram: `https://t.me/Ful3ers`.
- Шрифты: Manrope, Space Mono и Unbounded через Google Fonts с `display=swap`.
- Ник открывает Telegram в новой вкладке и имеет доступное имя `Ful3ers в Telegram`.
- При ширине 390 пикселей горизонтальная прокрутка не появляется.
- Карточки, 3D-сцена, переходы и отдельные сайты проектов не меняются.

---

### Задача 1: название, семантика и контактные ссылки

**Файлы:**
- Изменить: `src/App.test.tsx`
- Изменить: `src/App.tsx`
- Изменить: `index.html`

**Интерфейсы:**
- Использует: существующую структуру `App`, `storySlideAttributes()` и секцию `.hero-section`.
- Создаёт: классы `.hero-title`, `.hero-title__tech`, `.hero-title__lab`, `.hero-title__nickname` для следующей задачи.

- [ ] **Шаг 1: написать падающие тесты новой идентичности**

Заменить старые ожидания и добавить проверку ссылки внутри заголовка:

```tsx
expect(screen.getByText('FUL3ERS / 3D LAB')).toBeInTheDocument();

const heading = screen.getByRole('heading', {
  name: '3D лаборатория Ful3ers',
  hidden: true
});
const nickname = within(heading).getByRole('link', {
  name: 'Ful3ers в Telegram',
  hidden: true
});

expect(nickname).toHaveAttribute('href', 'https://t.me/Ful3ers');
expect(nickname).toHaveAttribute('target', '_blank');
expect(nickname).toHaveAttribute('rel', 'noreferrer');
expect(screen.getByRole('link', { name: 'GitHub', hidden: true })).toHaveAttribute(
  'href',
  'https://github.com/Fanozzi'
);
expect(screen.getByRole('link', { name: 'Telegram', hidden: true })).toHaveAttribute(
  'href',
  'https://t.me/Ful3ers'
);
```

- [ ] **Шаг 2: запустить тест и подтвердить RED**

Команда:

```powershell
npm run test:run -- src/App.test.tsx
```

Ожидаемый результат: тесты падают на старых строках `Wande Lab`, `Стеклянная 3D-лаборатория проектов`, `https://github.com/` и `https://t.me/`.

- [ ] **Шаг 3: реализовать новую семантическую разметку**

В `src/App.tsx` заменить бренд и `h1`:

```tsx
<a className="brand brand--ful3ers" href="#top">
  FUL3ERS <span aria-hidden="true">/</span> 3D LAB
</a>

<h1 id="hero-title" className="hero-title" aria-label="3D лаборатория Ful3ers">
  <span className="hero-title__tech" aria-hidden="true">3D</span>
  <span className="hero-title__lab" aria-hidden="true">лаборатория</span>
  <a
    className="hero-title__nickname"
    href="https://t.me/Ful3ers"
    target="_blank"
    rel="noreferrer"
    aria-label="Ful3ers в Telegram"
  >
    <span aria-hidden="true">Ful3ers</span>
  </a>
</h1>
```

Контактные ссылки заменить на итоговые GitHub и Telegram URL. В `index.html` установить:

```html
<title>3D лаборатория Ful3ers</title>
```

- [ ] **Шаг 4: запустить тест и подтвердить GREEN**

Команда:

```powershell
npm run test:run -- src/App.test.tsx
```

Ожидаемый результат: все тесты `src/App.test.tsx` проходят.

- [ ] **Шаг 5: создать отдельный коммит**

```powershell
git add src/App.test.tsx src/App.tsx index.html
git commit -m "feat: personalize portfolio identity"
```

---

### Задача 2: футуристичная типографика и адаптивность

**Файлы:**
- Создать: `src/identity-source.test.ts`
- Изменить: `index.html`
- Изменить: `src/styles/base.css`
- Изменить: `tests/e2e/responsive-regressions.spec.ts`

**Интерфейсы:**
- Использует: классы заголовка из задачи 1.
- Создаёт: CSS-переменные `--font-body`, `--font-tech`, `--font-display` и стабильную mobile-композицию.

- [ ] **Шаг 1: написать падающие проверки подключения шрифтов**

Создать `src/identity-source.test.ts`:

```ts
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
```

- [ ] **Шаг 2: написать падающую mobile e2e-проверку**

Добавить в `tests/e2e/responsive-regressions.spec.ts`:

```ts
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
```

- [ ] **Шаг 3: запустить новые проверки и подтвердить RED**

```powershell
npm run test:run -- src/identity-source.test.ts
npx playwright test tests/e2e/responsive-regressions.spec.ts --grep "Ful3ers title"
```

Ожидаемый результат: unit-тест не находит шрифты и CSS-переменные; e2e-тест фиксирует системные шрифты или нулевую толщину контура.

- [ ] **Шаг 4: подключить шрифты**

Добавить в `<head>` файла `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Space+Mono:wght@400;700&family=Unbounded:wght@500;600;700&display=swap" rel="stylesheet" />
```

- [ ] **Шаг 5: реализовать типографическую систему**

Добавить в `src/styles/base.css` переменные и стили, сохранив текущие ограничения размеров:

```css
:root {
  --font-body: "Manrope", ui-sans-serif, system-ui, sans-serif;
  --font-tech: "Space Mono", ui-monospace, monospace;
  --font-display: "Unbounded", "Arial Black", sans-serif;
}

.hero-title {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: min(900px, 100%);
  margin: 0;
  letter-spacing: 0;
}

.hero-title__tech {
  font-family: var(--font-tech);
  font-size: clamp(2.4rem, 6vw, 5.4rem);
  line-height: 0.9;
}

.hero-title__lab {
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 6.4vw, 5.8rem);
  line-height: 1.02;
}

.hero-title__nickname {
  display: inline-block;
  margin-top: 0.18em;
  color: transparent;
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 7.2vw, 6.5rem);
  line-height: 1;
  text-decoration: none;
  -webkit-text-stroke: clamp(1px, 0.12vw, 2px) var(--orange);
  text-shadow: 0 0 32px rgba(255, 178, 111, 0.22);
  transition: color 220ms ease, transform 220ms ease, text-shadow 220ms ease;
}

.hero-title__nickname:hover,
.hero-title__nickname:focus-visible {
  color: var(--orange);
  transform: translate3d(0, -2px, 18px);
  text-shadow: 0 0 42px rgba(255, 178, 111, 0.42);
}

.hero-title__nickname:focus-visible {
  outline: 2px solid var(--orange);
  outline-offset: 8px;
}

body {
  font-family: var(--font-body);
}

.brand--ful3ers {
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 600;
}

@media (max-width: 640px) {
  .brand--ful3ers {
    max-width: 100%;
    padding-inline: 10px;
    font-size: 0.62rem;
  }

  .hero-title {
    width: 100%;
  }

  .hero-title__tech {
    font-size: clamp(2rem, 14vw, 3.25rem);
  }

  .hero-title__lab {
    max-width: 100%;
    font-size: clamp(1.75rem, 9.8vw, 2.75rem);
    overflow-wrap: anywhere;
  }

  .hero-title__nickname {
    max-width: 100%;
    font-size: clamp(2.3rem, 15vw, 4rem);
    -webkit-text-stroke-width: 1px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-title__nickname {
    transition: none;
  }

  .hero-title__nickname:hover,
  .hero-title__nickname:focus-visible {
    transform: none;
  }
}
```

Удалить старое общее правило `h1` и вставить показанное правило `.hero-title` на его место. В существующем `body` заменить значение `font-family` на `var(--font-body)`. Показанные mobile-правила добавить внутрь существующего `@media (max-width: 640px)`, а reduced-motion правила — внутрь существующего `@media (prefers-reduced-motion: reduce)`.

- [ ] **Шаг 6: запустить точечные проверки и подтвердить GREEN**

```powershell
npm run test:run -- src/identity-source.test.ts src/App.test.tsx
npx playwright test tests/e2e/responsive-regressions.spec.ts --grep "Ful3ers title"
```

Ожидаемый результат: unit- и e2e-проверки проходят в desktop и mobile проектах Playwright.

- [ ] **Шаг 7: создать отдельный коммит**

```powershell
git add index.html src/styles/base.css src/identity-source.test.ts tests/e2e/responsive-regressions.spec.ts
git commit -m "feat: add Ful3ers display typography"
```

---

### Задача 3: полная проверка и публикация

**Файлы:**
- Изменять только при обнаружении регрессии в перечисленных выше файлах.

**Интерфейсы:**
- Использует: готовую идентичность, типографику и существующий GitHub Pages workflow.
- Создаёт: проверенный production build и обновлённую публичную страницу.

- [ ] **Шаг 1: проверить diff и рабочее дерево**

```powershell
git diff --check
git status --short
```

Ожидаемый результат: ошибок пробелов нет; незакоммиченных файлов реализации нет.

- [ ] **Шаг 2: выполнить полный verification gate**

```powershell
npm run build
npm run test:run
npm run test:e2e
```

Ожидаемый результат: production-сборка успешна, все unit- и e2e-тесты проходят без пропусков.

- [ ] **Шаг 3: отправить `main` на GitHub**

```powershell
git push origin main
```

Ожидаемый результат: `main` синхронизирован с `origin/main`, GitHub Actions запускает Pages workflow.

- [ ] **Шаг 4: проверить опубликованный результат**

```powershell
curl.exe -sS -L -o NUL -w "%{http_code}" https://fanozzi.github.io/laboratory/
```

Ожидаемый результат: `200`. Содержимое и отсутствие переполнения уже подтверждены полным локальным Playwright-прогоном перед push.
