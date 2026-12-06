import { expect, test, type Page } from '@playwright/test';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { spawnSync } from 'node:child_process';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { join, parse } from 'node:path';

declare const process: {
  cwd: () => string;
  env: Record<string, string | undefined>;
  execPath: string;
};

const captureDirectory = process.env.PORTFOLIO_QA_CAPTURE_DIR;
const viewports = [320, 390, 768, 1024, 1536, 1920] as const;

const contrastRatio = (foreground: string, background: string) => {
  const rgb = (value: string) => value.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
  const luminance = (value: string) => {
    const channels = rgb(value).map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

const collectRuntimeFailures = (page: Page) => {
  const failures: string[] = [];
  page.on('console', (message) => { if (message.type() === 'error') failures.push(`console: ${message.text()}`); });
  page.on('pageerror', (error) => failures.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => failures.push(`request: ${request.url()} ${request.failure()?.errorText ?? ''}`));
  return failures;
};

test('la portada conserva el contrato visual principal en seis anchos CSS', async ({ browser }) => {
  for (const width of viewports) {
    const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 1000 } });
    const page = await context.newPage();
    const failures = collectRuntimeFailures(page);
    await page.goto('/es/');

    await expect(page.getByRole('heading', { name: 'Desarrollo software que resuelve problemas reales.' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Experiencia profesional' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    const visual = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const heading = document.querySelector<HTMLElement>('[data-motion="hero-title"]');
      const accent = document.querySelector<HTMLElement>('[data-motion="hero-title"] em');
      const projectsTitle = document.querySelector<HTMLElement>('.projects h2');
      return {
        background: body.backgroundColor,
        color: body.color,
        headingFamily: heading ? getComputedStyle(heading).fontFamily : '',
        accentColor: accent ? getComputedStyle(accent).color : '',
        projectsOverflowWrap: projectsTitle ? getComputedStyle(projectsTitle).overflowWrap : '',
      };
    });
    expect(visual.background).toBe('rgb(245, 240, 232)');
    expect(visual.color).toBe('rgb(17, 18, 28)');
    expect(visual.headingFamily).toContain('Fraunces');
    expect(visual.accentColor).toBe('rgb(16, 32, 245)');
    if (width === 768 || width === 1024) expect(visual.projectsOverflowWrap).toBe('normal');
    expect(failures).toEqual([]);
    if (captureDirectory) await page.screenshot({ path: join(captureDirectory, `overview-${width}.png`), fullPage: true });
    await context.close();
  }
});

test('teclado, foco, contraste y detalle de experiencia son operables', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/es/');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  await skip.press('Enter');
  await expect(page.locator('#inicio')).toBeFocused();

  const row = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
  await row.focus();
  await expect(row).toHaveCSS('outline-style', 'solid');
  await row.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Wealthreader' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cerrar experiencia' })).toBeFocused();
  if (captureDirectory) await page.screenshot({ path: join(captureDirectory, 'experience-dialog-1024.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  const pairs = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const link = getComputedStyle(document.querySelector<HTMLElement>('footer a')!);
    const primary = getComputedStyle(document.querySelector<HTMLElement>('.hero-action')!);
    return [
      [body.color, body.backgroundColor],
      [link.color, body.backgroundColor],
      [primary.color, primary.backgroundColor],
    ];
  });
  expect(contrastRatio(...pairs[0] as [string, string])).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(...pairs[1] as [string, string])).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(...pairs[2] as [string, string])).toBeGreaterThanOrEqual(4.5);
});

test('metadatos, robots, sitemap sin origen y 404 son veraces en local', async ({ page, request }) => {
  await page.goto('/es/');
  await expect(page).toHaveTitle('Nagib Delgado Morales — Desarrollador Full Stack');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /PHP y Symfony/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);

  const experienceFallbacks = [
    ['/es/experiencia/wealthreader/', 'en', '/en/experience/wealthreader/', 'en_US'],
    ['/es/experiencia/eserpubli/', 'en', '/en/experience/eserpubli/', 'en_US'],
    ['/es/experiencia/hiberus/', 'en', '/en/experience/hiberus/', 'en_US'],
    ['/en/experience/wealthreader/', 'es', '/es/experiencia/wealthreader/', 'es_ES'],
    ['/en/experience/eserpubli/', 'es', '/es/experiencia/eserpubli/', 'es_ES'],
    ['/en/experience/hiberus/', 'es', '/es/experiencia/hiberus/', 'es_ES'],
  ] as const;
  for (const [route, alternateLocale, alternateHref, ogAlternate] of experienceFallbacks) {
    await page.goto(route);
    await expect(page.locator('link[rel="alternate"]')).toHaveAttribute('hreflang', alternateLocale);
    await expect(page.locator('link[rel="alternate"]')).toHaveAttribute('href', alternateHref);
    await expect(page.locator('meta[property="og:locale:alternate"]')).toHaveAttribute('content', ogAlternate);
    await expect(page.getByRole('group', { name: /Idioma|Language/ }).getByRole('link')).toHaveAttribute('href', alternateHref);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  }

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('User-agent: *');
  expect(robots).toContain('Allow: /');
  expect(robots).not.toContain('Sitemap:');

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('text/xml');
  expect(await sitemap.text()).toContain('URLs omitted until PORTFOLIO_SITE_ORIGIN is configured.');
  expect(await sitemap.text()).not.toContain('localhost');
  expect(await sitemap.text()).not.toContain('stockcopilot');

  const missing = await request.get('/ruta-que-no-existe/');
  expect(missing.status()).toBe(404);
  await page.goto('/ruta-que-no-existe/');
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Volver al portfolio' })).toHaveAttribute('href', '/es/');
});

test('un origen público explícito emite canonical, alternates, robots y sitemap sin rutas fantasma', async () => {
  const scratch = await mkdtemp(join(parse(process.cwd()).root, 'portfolio-metadata-'));
  const runBuild = (output: string, origin: string) => spawnSync(
    process.execPath,
    [join(process.cwd(), 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--force', '--outDir', output],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: { ...process.env, PORTFOLIO_SITE_ORIGIN: origin },
    },
  );
  const output = join(scratch, 'configured-output');
  const build = runBuild(output, 'https://portfolio.example');

  try {
    expect(build.status, `${build.stdout}\n${build.stderr}`).toBe(0);
    const spanishHome = await readFile(join(output, 'es', 'index.html'), 'utf8');
    const englishHome = await readFile(join(output, 'en', 'index.html'), 'utf8');
    const robots = await readFile(join(output, 'robots.txt'), 'utf8');
    const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
    const routeExists = (path: string) => access(path).then(() => true, () => false);
    expect(spanishHome).toContain('<link rel="canonical" href="https://portfolio.example/es/">');
    expect(spanishHome).toContain('<meta property="og:url" content="https://portfolio.example/es/">');
    expect(spanishHome).toContain('<link rel="alternate" hreflang="en" href="https://portfolio.example/en/">');
    expect(englishHome).toContain('<link rel="canonical" href="https://portfolio.example/en/">');
    expect(englishHome).toContain('<meta property="og:url" content="https://portfolio.example/en/">');
    expect(englishHome).toContain('<link rel="alternate" hreflang="es" href="https://portfolio.example/es/">');

    const experienceAlternates = [
      ['es', 'experiencia', 'wealthreader', 'en', 'experience', 'en_US'],
      ['es', 'experiencia', 'eserpubli', 'en', 'experience', 'en_US'],
      ['es', 'experiencia', 'hiberus', 'en', 'experience', 'en_US'],
      ['en', 'experience', 'wealthreader', 'es', 'experiencia', 'es_ES'],
      ['en', 'experience', 'eserpubli', 'es', 'experiencia', 'es_ES'],
      ['en', 'experience', 'hiberus', 'es', 'experiencia', 'es_ES'],
    ] as const;
    for (const [locale, section, slug, alternateLocale, alternateSection, ogAlternate] of experienceAlternates) {
      const detail = await readFile(join(output, locale, section, slug, 'index.html'), 'utf8');
      expect(detail).toContain(`<link rel="alternate" hreflang="${alternateLocale}" href="https://portfolio.example/${alternateLocale}/${alternateSection}/${slug}/">`);
      expect(detail).toContain(`<meta property="og:locale:alternate" content="${ogAlternate}">`);
      expect(detail).toContain(`href="/${alternateLocale}/${alternateSection}/${slug}/"`);
    }

    expect(robots).toContain('Sitemap: https://portfolio.example/sitemap.xml');
    expect(sitemap).toContain('<loc>https://portfolio.example/es/</loc>');
    expect(sitemap).toContain('<loc>https://portfolio.example/en/experience/wealthreader/</loc>');
    expect(sitemap).not.toContain('localhost');
    expect(sitemap).not.toContain('stockcopilot');
    expect(await routeExists(join(output, 'es', 'proyectos', 'stockcopilot', 'index.html'))).toBe(false);
    expect(await routeExists(join(output, 'en', 'projects', 'stockcopilot', 'index.html'))).toBe(false);

  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});

test('no hay enlaces internos ni recursos públicos rotos y la salida no filtra datos no aprobados', async ({ page, request }) => {
  const failures = collectRuntimeFailures(page);
  await page.goto('/es/');
  const targets = await page.locator('a[href], img[src], link[href]').evaluateAll((elements) => elements
    .map((element) => element.getAttribute(element.tagName === 'IMG' ? 'src' : 'href'))
    .filter((value): value is string => Boolean(value && value.startsWith('/')))
    .map((value) => value.split('#')[0])
    .filter(Boolean));
  for (const target of [...new Set(targets)]) {
    const response = await request.get(target);
    expect(response.status(), target).toBeLessThan(400);
  }
  const html = await page.content();
  expect(html).not.toMatch(/mailto:|tel:|linkedin\.com|github\.com|\.pdf\b/i);
  expect(html).not.toContain('StockCopilot');
  expect(failures).toEqual([]);
});

test.describe('calidad sin JavaScript y con movimiento reducido', () => {
  test.use({ javaScriptEnabled: false, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });

  test('mantiene reflow, navegación y contenido sin animación', async ({ page }) => {
    await page.goto('/es/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('[data-motion="hero-title"]')).toHaveCSS('animation-name', 'none');
    await page.getByRole('button', { name: 'Menú' }).press('Enter');
    await page.getByRole('navigation', { name: 'Menú móvil' }).getByRole('link', { name: 'Experiencia' }).click();
    await expect(page).toHaveURL(/#experiencia$/);
    const detail = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
    await detail.click();
    await expect(page).toHaveURL('/es/experiencia/wealthreader/');
    await expect(page.getByRole('heading', { name: /Wealthreader/ })).toBeVisible();
    if (captureDirectory) await page.screenshot({ path: join(captureDirectory, 'experience-detail-390-no-js.png'), fullPage: true });
  });
});
