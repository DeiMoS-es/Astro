import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('la portada enlaza a la ficha de Wealthreader y permite abrirla sin JavaScript', async ({ page }) => {
  expect((await page.goto('/es/'))?.status()).toBe(200);
  const experiencia = page.getByRole('region', { name: 'Experiencia profesional' });
  const ficha = experiencia.getByRole('link', { name: /Wealthreader/ });
  const ruta = '/es/experiencia/wealthreader/';

  await expect(ficha).toHaveAttribute('href', ruta);
  await expect(ficha).toContainText('Desarrollador backend PHP');
  await expect(ficha).toContainText('Julio de 2025 – Actualidad');

  const respuesta = await page.goto(ruta);
  expect(respuesta?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollador backend PHP · Wealthreader' })).toBeVisible();
  await expect(page.getByText('Julio de 2025 – Actualidad', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Volver a Experiencia' })).toHaveAttribute('href', '/es/#experiencia');
});

test('el detalle directo conserva las responsabilidades y los resultados sin JavaScript', async ({ page }) => {
  expect((await page.goto('/es/experiencia/wealthreader/'))?.status()).toBe(200);
  await expect(page.getByText('APIs bancarias y agentes de IA', { exact: true })).toBeVisible();
  const items = page.getByRole('region', { name: 'Responsabilidades' }).getByRole('listitem');
  await expect(items).toHaveText([
    /más de 20 conectores.*APIs PSD2/,
    /agentes de IA.*certificado.*totalmente automatizado/i,
    /refactorización.*PHP y MySQL/,
    /incidencias.*ISO 27001.*Banco de España/,
    /nuevos productos.*formación de nuevas incorporaciones/,
  ]);
  await expect(page.getByText('Más de 20', { exact: true })).toBeVisible();
  await expect(page.getByText('Alta automatizada', { exact: true })).toBeVisible();
});

test('Eserpubli sigue a Wealthreader y conserva su detalle directo sin JavaScript', async ({ page }) => {
  expect((await page.goto('/es/'))?.status()).toBe(200);
  const filas = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link');
  await expect(filas.nth(0)).toContainText('Wealthreader');
  const eserpubli = filas.nth(1);
  await expect(eserpubli).toContainText('Eserpubli');
  await expect(eserpubli).toContainText('Desarrollador full-stack');
  await expect(eserpubli).toContainText('Marzo de 2025 – Julio de 2025');
  await expect(eserpubli).toHaveAttribute('href', '/es/experiencia/eserpubli/');
  const logo = eserpubli.locator('img');
  await expect(logo).toHaveAttribute('alt', '');
  await expect(logo).toHaveAttribute('src', /^\/images\/experience\/eserpubli-logo\.(?:jpg|png|webp)$/);
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  const [respuesta] = await Promise.all([
    page.waitForResponse((response) => response.request().isNavigationRequest() && new URL(response.url()).pathname === '/es/experiencia/eserpubli/'),
    eserpubli.click(),
  ]);
  expect(respuesta.status()).toBe(200);
  await expect(page).toHaveURL('/es/experiencia/eserpubli/');
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollador full-stack · Eserpubli' })).toBeVisible();
  await expect(page.getByText(/fábricas del grupo Renault/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Responsabilidades' }).getByRole('listitem')).toHaveText([
    /PHP, MySQL, JavaScript y Bootstrap.*necesidades de cada cliente/,
    /Optimización y mantenimiento.*rendimiento y la experiencia de usuario/,
  ]);
  await expect(page.getByRole('link', { name: 'Volver a Experiencia' })).toHaveAttribute('href', '/es/#experiencia');
});

test('Hiberus cierra la cronología y el enlace directo funciona sin JavaScript', async ({ page }) => {
  expect((await page.goto('/es/'))?.status()).toBe(200);
  const filas = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link');
  await expect(filas).toHaveCount(3);
  await expect(filas.nth(0)).toContainText('Wealthreader');
  await expect(filas.nth(1)).toContainText('Eserpubli');
  const hiberus = filas.nth(2);
  await expect(hiberus).toContainText('Hiberus');
  await expect(hiberus).toContainText('Julio de 2022 – Febrero de 2025');
  await expect(hiberus).toHaveAttribute('href', '/es/experiencia/hiberus/');
  await expect(hiberus.locator('img')).toHaveAttribute('src', '/images/experience/hiberus-logo.jpg');

  const [respuesta] = await Promise.all([
    page.waitForResponse((response) => response.request().isNavigationRequest() && new URL(response.url()).pathname === '/es/experiencia/hiberus/'),
    hiberus.click(),
  ]);
  expect(respuesta.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollador full-stack · Hiberus' })).toBeVisible();
  await expect(page.getByText(/plataforma web de RTVE/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Responsabilidades' }).getByRole('listitem')).toHaveText([
    /PHP, HTML5, CSS3, JavaScript y jQuery/,
    /usabilidad.*mantenimiento.*aplicaciones internas y externas/,
  ]);
  await expect(page.getByRole('link', { name: 'Volver a Experiencia' })).toHaveAttribute('href', '/es/#experiencia');
});

test('el isotipo local carga en la fila de Wealthreader y no repite su nombre', async ({ page }) => {
  await page.goto('/es/');
  const experiencia = page.getByRole('region', { name: 'Experiencia profesional' });
  const ficha = experiencia.getByRole('link', { name: /Wealthreader/ });
  const isotipo = ficha.locator('img');

  await expect(ficha).toHaveAccessibleName('Wealthreader Desarrollador backend PHP APIs bancarias y agentes de IA Julio de 2025 – Actualidad Ver trabajo');
  await expect(isotipo).toHaveAttribute('alt', '');
  await expect(isotipo).toHaveAttribute('src', '/images/experience/wealthreader-symbol.svg');
  await expect.poll(() => isotipo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
