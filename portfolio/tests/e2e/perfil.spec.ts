import { expect, test } from '@playwright/test';

const localizedSections = [
  {
    path: '/es/',
    profile: { id: 'perfil', heading: 'Sobre mí' },
    services: { id: 'servicios', heading: 'Servicios' },
    contact: { id: 'contacto', heading: 'Contacto' },
    profileCopy: 'Desarrollo productos web de extremo a extremo',
    serviceNames: ['Desarrollo web a medida', 'Optimización y mantenimiento', 'Integraciones y automatización'],
    contactCopy: 'No hay un canal público de contacto aprobado para este sitio por ahora.',
    cvLabel: 'Descargar CV',
    unavailable: 'Todavía no hay un PDF público aprobado.',
  },
  {
    path: '/en/',
    profile: { id: 'profile', heading: 'About me' },
    services: { id: 'services', heading: 'Services' },
    contact: { id: 'contact', heading: 'Contact' },
    profileCopy: 'I build web products end to end',
    serviceNames: ['Custom web development', 'Optimization and maintenance', 'Integrations and automation'],
    contactCopy: 'There is no approved public contact channel for this site yet.',
    cvLabel: 'Download CV',
    unavailable: 'There is no approved public PDF yet.',
  },
] as const;

for (const localized of localizedSections) {
  test(`presenta perfil, servicios y contacto editorial en ${localized.path}`, async ({ page }) => {
    await page.goto(localized.path);

    const profile = page.getByRole('region', { name: localized.profile.heading });
    const services = page.getByRole('region', { name: localized.services.heading });
    const contact = page.getByRole('region', { name: localized.contact.heading });

    await expect(profile).toHaveAttribute('id', localized.profile.id);
    await expect(profile.getByText(localized.profileCopy, { exact: false })).toBeVisible();
    await expect(services).toHaveAttribute('id', localized.services.id);
    await expect(services.getByRole('heading', { level: 3 })).toHaveText(localized.serviceNames);
    await expect(contact).toHaveAttribute('id', localized.contact.id);
    await expect(contact.getByText(localized.contactCopy, { exact: true })).toBeVisible();
    await expect(contact.getByRole('link')).toHaveCount(0);

    const ids = await page.locator('main > section').evaluateAll((sections) => sections.map((section) => section.id));
    expect(ids).toEqual([
      '',
      localized.path === '/es/' ? 'experiencia' : 'experience',
      localized.path === '/es/' ? 'proyectos' : 'projects',
      localized.profile.id,
      localized.services.id,
      localized.contact.id,
    ]);
  });
}

test.describe('CV público sin JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('el selector nativo es accesible y explica el estado cero sin enlaces muertos', async ({ page }) => {
    await page.goto('/es/');

    await page.getByRole('button', { name: 'Menú' }).press('Enter');
    const selector = page.getByRole('group', { name: 'CV público' });
    const summary = selector.locator('summary').filter({ hasText: 'Descargar CV' });
    await summary.focus();
    await summary.press('Enter');

    await expect(selector.getByText('Español', { exact: true })).toBeVisible();
    await expect(selector.getByText('English', { exact: true })).toBeVisible();
    await expect(selector.getByText('Todavía no hay un PDF público aprobado.', { exact: true })).toHaveCount(2);
    await expect(selector.getByRole('link')).toHaveCount(0);
    await expect(page.locator('a[href$=".pdf"], a[download]')).toHaveCount(0);
  });
});
