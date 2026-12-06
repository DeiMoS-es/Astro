import { expect, test } from '@playwright/test';

test('la cabecera de escritorio enlaza solo a secciones que existen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');
  const navegacion = page.getByRole('navigation', { name: 'Principal' });
  await expect(navegacion.getByRole('link')).toHaveText(['Inicio', 'Proyectos', 'Experiencia', 'Sobre mí', 'Servicios', 'Contacto']);
  await expect(navegacion.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '#inicio');
  await expect(navegacion.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '#proyectos');
  await expect(page.locator('#inicio')).toBeVisible();
  await navegacion.getByRole('link', { name: 'Proyectos' }).click();
  await expect(page).toHaveURL(/#proyectos$/);
  await expect(page.getByRole('region', { name: 'Proyectos seleccionados' })).toBeVisible();
  await navegacion.getByRole('link', { name: 'Experiencia' }).click();
  await expect(page).toHaveURL(/#experiencia$/);
  await expect(page.getByRole('region', { name: 'Experiencia profesional' })).toBeVisible();
  await navegacion.getByRole('link', { name: 'Sobre mí' }).click();
  await expect(page).toHaveURL(/#perfil$/);
  await expect(page.getByRole('region', { name: 'Sobre mí' })).toBeVisible();
  await navegacion.getByRole('link', { name: 'Servicios' }).click();
  await expect(page).toHaveURL(/#servicios$/);
  await expect(page.getByRole('region', { name: 'Servicios' })).toBeVisible();
  await navegacion.getByRole('link', { name: 'Contacto' }).click();
  await expect(page).toHaveURL(/#contacto$/);
  await expect(page.getByRole('region', { name: 'Contacto' })).toBeVisible();
});

test.describe('en móvil sin JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('el menú se abre con teclado y sus enlaces siguen funcionando', async ({ page }) => {
    await page.goto('/es/');
    const menu = page.getByRole('button', { name: 'Menú' });
    const navegacion = page.getByRole('navigation', { name: 'Menú móvil' });
    await expect(navegacion).toBeHidden();
    await menu.focus();
    await menu.press('Enter');
    await expect(navegacion).toBeVisible();
    await navegacion.getByRole('link', { name: 'Proyectos' }).click();
    await expect(page).toHaveURL(/#proyectos$/);
    await expect(page.getByRole('region', { name: 'Proyectos seleccionados' })).toBeVisible();
    await page.goto('/es/');
    await page.getByRole('button', { name: 'Menú' }).press('Enter');
    await page.getByRole('navigation', { name: 'Menú móvil' }).getByRole('link', { name: 'Experiencia' }).click();
    await expect(page).toHaveURL(/#experiencia$/);
    await expect(page.getByRole('region', { name: 'Experiencia profesional' })).toBeVisible();
  });
});
