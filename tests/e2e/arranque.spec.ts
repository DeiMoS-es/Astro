import { expect, test } from '@playwright/test';

test('la compilación sirve el marcador en español en la raíz', async ({ page }) => {
  const respuesta = await page.goto('/');

  expect(respuesta?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1, name: 'Fundamentos del portfolio' })).toBeVisible();
});
