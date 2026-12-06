import { expect, test } from '@playwright/test';

test('la portada ejecuta movimiento decorativo sin ocultar ni desplazar el titular', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/es/');

  const title = page.getByRole('heading', { name: 'Desarrollo software que resuelve problemas reales.' });
  const geometry = page.locator('[data-hero-geometry]');
  await expect(title).toBeVisible();
  await expect(geometry).toBeVisible();

  const evidence = await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const title = document.querySelector<HTMLElement>('[data-motion="hero-title"]');
    const geometry = document.querySelector<HTMLElement>('[data-hero-geometry]');
    const animations = document.getAnimations().filter((animation) => {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return target === title || target === geometry;
    });
    return {
      titleOpacity: title ? getComputedStyle(title).opacity : null,
      titleRect: title?.getBoundingClientRect().toJSON() ?? null,
      names: [title, geometry].map((element) => element ? getComputedStyle(element).animationName : 'missing'),
      progressed: animations.some((animation) => Number(animation.currentTime) > 0),
    };
  });

  expect(evidence.titleOpacity).toBe('1');
  expect(evidence.titleRect?.width).toBeGreaterThan(0);
  expect(evidence.names.every((name) => name !== 'none' && name !== 'missing')).toBe(true);
  expect(evidence.progressed).toBe(true);
});

test('la preferencia de movimiento reducido elimina entradas, transiciones y desplazamientos decorativos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/');

  const title = page.locator('[data-motion="hero-title"]');
  const geometry = page.locator('[data-hero-geometry]');
  const experience = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });

  await expect(title).toBeVisible();
  await expect(geometry).toBeVisible();
  await expect(title).toHaveCSS('animation-name', 'none');
  await expect(geometry).toHaveCSS('animation-name', 'none');
  await expect(experience).toHaveCSS('transition-duration', '0s');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('los enlaces y la experiencia exponen movimiento progresivo y la tarjeta aparece sin alterar la ruta de portada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');

  const action = page.getByRole('region', { name: 'Desarrollo software que resuelve problemas reales.' }).getByRole('link', { name: 'Experiencia', exact: true });
  const row = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
  const card = page.getByRole('dialog', { name: 'Wealthreader' });

  expect(await action.evaluate((element) => getComputedStyle(element, '::after').transitionProperty)).toContain('transform');
  expect(await row.evaluate((element) => getComputedStyle(element).transitionProperty)).toContain('transform');
  await row.hover();
  await expect(card).toBeVisible();
  expect(await card.evaluate((element) => getComputedStyle(element).animationName)).not.toBe('none');
  await expect(page).toHaveURL('/es/');
});

test('movimiento normal y reducido conservan la misma geometría y una navegación sin errores de consola', async ({ browser }) => {
  const measure = async (reducedMotion: 'no-preference' | 'reduce') => {
    const context = await browser.newContext({ reducedMotion, viewport: { width: 320, height: 720 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/es/');
    const geometry = await page.locator('[data-motion="hero-title"]').evaluate((element: HTMLElement) => ({
      offsetLeft: element.offsetLeft,
      offsetTop: element.offsetTop,
      offsetWidth: element.offsetWidth,
      offsetHeight: element.offsetHeight,
    }));
    const detail = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
    await detail.click();
    await expect(page.getByRole('dialog', { name: 'Wealthreader' })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/es/');
    await page.goForward();
    await expect(page).toHaveURL('/es/experiencia/wealthreader/');
    await context.close();
    return { geometry, errors };
  };

  const normal = await measure('no-preference');
  const reduced = await measure('reduce');
  expect(normal.geometry).toEqual(reduced.geometry);
  expect(normal.errors).toEqual([]);
  expect(reduced.errors).toEqual([]);
});

test.describe('navegación pública sin JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });

  test('el menú nativo, los anclajes y el detalle de experiencia siguen siendo enlaces reales', async ({ page }) => {
    await page.goto('/es/');
    await page.getByRole('button', { name: 'Menú' }).press('Enter');
    await page.getByRole('navigation', { name: 'Menú móvil' }).getByRole('link', { name: 'Contacto' }).click();
    await expect(page).toHaveURL(/#contacto$/);
    await expect(page.getByRole('region', { name: 'Contacto' })).toBeVisible();

    const detail = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
    await expect(detail).toHaveAttribute('href', '/es/experiencia/wealthreader/');
    await detail.click();
    await expect(page).toHaveURL('/es/experiencia/wealthreader/');
    await expect(page.getByRole('heading', { name: /Wealthreader/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
