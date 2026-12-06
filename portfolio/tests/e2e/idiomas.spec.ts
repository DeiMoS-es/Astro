import { expect, test } from '@playwright/test';

test('la raíz abre la portada española sin negociar el idioma del navegador', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ 'Accept-Language': 'en' });
  await page.goto('/');
  await expect(page).toHaveURL('/es/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { name: 'Experiencia profesional' })).toBeVisible();
});

test('el selector cambia de idioma sin perder la sección y Atrás restaura el idioma', async ({ page }) => {
  await page.goto('/es/#experiencia');
  await expect(page.getByText('ES', { exact: true }).filter({ visible: true })).toHaveAttribute('aria-current', 'true');
  const english = page.getByRole('link', { name: 'English' });
  await expect(english).toHaveAttribute('href', '/en/#experience');
  await english.click();
  await expect(page).toHaveURL('/en/#experience');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Professional experience' })).toBeVisible();
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', '/es/');
  await page.goBack();
  await expect(page).toHaveURL('/es/#experiencia');
});

test('el selector cambia de idioma sin perder la sección de proyectos', async ({ page }) => {
  await page.goto('/es/#proyectos');
  const english = page.getByRole('link', { name: 'English' });
  await expect(english).toHaveAttribute('href', '/en/#projects');
  await english.click();
  await expect(page).toHaveURL('/en/#projects');
  await expect(page.getByRole('region', { name: 'Selected projects' })).toBeVisible();
});

test('el selector cambia de idioma sin perder las nuevas secciones editoriales', async ({ page }) => {
  const sections = [
    { source: '/es/#perfil', target: '/en/#profile', heading: 'About me' },
    { source: '/es/#servicios', target: '/en/#services', heading: 'Services' },
    { source: '/es/#contacto', target: '/en/#contact', heading: 'Contact' },
  ] as const;

  for (const section of sections) {
    await page.goto(section.source);
    const english = page.getByRole('link', { name: 'English' });
    await expect(english).toHaveAttribute('href', section.target);
    await english.click();
    await expect(page).toHaveURL(section.target);
    await expect(page.getByRole('region', { name: section.heading })).toBeVisible();
  }
});

test('la tarjeta en inglés conserva el enlace localizado y Atrás vuelve a la portada', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('link', { name: /Hiberus/ }).click();
  await expect(page).toHaveURL('/en/experience/hiberus/');
  await expect(page.getByRole('dialog', { name: 'Hiberus' }).getByText(/RTVE’s web platform/)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/en/');
  await expect(page.getByRole('dialog', { name: 'Hiberus' })).toBeHidden();
});

test.describe('idiomas sin JavaScript y menú móvil', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('el menú cambia de idioma y abre la ficha localizada sin JavaScript', async ({ page }) => {
    await page.goto('/es/#experiencia');
    await page.getByRole('button', { name: 'Menú' }).click();
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/en/#experience');
    const response = await page.goto('/en/experience/hiberus/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Full-stack Developer · Hiberus' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Responsibilities' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to experience' })).toHaveAttribute('href', '/en/#experience');
    await expect(page.getByRole('link', { name: 'Español' })).toHaveAttribute('href', '/es/experiencia/hiberus/');
  });
});
