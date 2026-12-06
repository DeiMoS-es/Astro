import { expect, test } from '@playwright/test';

const localizedHero = [
  {
    path: '/es/',
    heading: 'Desarrollo software que resuelve problemas reales.',
    description: 'Desarrollador Full Stack especializado en PHP y Symfony, con una visión integral del producto, desde la arquitectura hasta la experiencia de usuario.',
    eyebrow: 'DESARROLLADOR FULL STACK',
    action: 'Experiencia',
    target: '#experiencia',
    secondaryAction: 'Contacto',
    secondaryTarget: '#contacto',
  },
  {
    path: '/en/',
    heading: 'I build software that solves real problems.',
    description: 'Full Stack Developer specializing in PHP and Symfony, with a product-wide perspective from architecture to user experience.',
    eyebrow: 'FULL STACK DEVELOPER',
    action: 'Experience',
    target: '#experience',
    secondaryAction: 'Contact',
    secondaryTarget: '#contact',
  },
] as const;

for (const hero of localizedHero) {
  test(`presenta la portada editorial localizada en ${hero.path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(hero.path);

    const region = page.getByRole('region', { name: hero.heading });
    await expect(region).toBeVisible();
    await expect(region.getByText(hero.eyebrow, { exact: true })).toBeVisible();
    await expect(region.getByText(hero.description, { exact: true })).toBeVisible();
    await expect(region.getByRole('link', { name: hero.action, exact: true })).toHaveAttribute('href', hero.target);
    await expect(region.getByRole('link', { name: hero.secondaryAction, exact: true })).toHaveAttribute('href', hero.secondaryTarget);
    await expect(region.locator('[data-hero-geometry]')).toHaveAttribute('aria-hidden', 'true');
    await expect(region.locator('img')).toHaveCount(0);
    await expect(region).not.toContainText(/\+4|10\+|projects launched|proyectos lanzados/i);
  });
}

test('la portada conserva sus destinos y no desborda a 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/es/');

  const hero = page.getByRole('region', { name: 'Desarrollo software que resuelve problemas reales.' });
  await expect(hero.getByRole('link', { name: 'Experiencia', exact: true })).toBeVisible();
  await hero.getByRole('link', { name: 'Experiencia', exact: true }).click();
  await expect(page).toHaveURL(/#experiencia$/);
  await expect(page.getByRole('region', { name: 'Experiencia profesional' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
