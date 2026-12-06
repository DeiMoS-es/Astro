import { expect, test } from '@playwright/test';

test('la compilación sirve la presentación en español en la raíz', async ({ page }) => {
  const respuesta = await page.goto('/');

  expect(respuesta?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page).toHaveTitle('Nagib Delgado Morales — Desarrollador Full Stack');
  const cabecera = page.getByRole('banner');
  await expect(cabecera.getByText('ND/', { exact: true })).toBeVisible();
  await expect(cabecera.getByRole('heading', { level: 1, name: 'Nagib Delgado Morales' })).toBeVisible();
  await expect(cabecera.getByText('Full Stack Developer', { exact: true })).toBeVisible();
  const frase = page.getByText('Desarrollo software que resuelve problemas reales.', { exact: true });
  await expect(frase).toBeVisible();
  const remate = frase.locator('em');
  await expect(remate).toHaveText('problemas reales.');
  await expect(remate).toHaveCSS('font-style', 'italic');
  await expect(remate).toHaveCSS('color', 'rgb(16, 32, 245)');
  await expect(page.getByText(
    'Desarrollador Full Stack especializado en PHP y Symfony, con una visión integral del producto, desde la arquitectura hasta la experiencia de usuario.',
    { exact: true },
  )).toBeVisible();
});
