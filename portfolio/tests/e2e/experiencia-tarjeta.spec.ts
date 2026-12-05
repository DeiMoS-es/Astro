import { expect, test } from '@playwright/test';

test('la ficha se levanta junto a la fila al pasar el ratón, sin navegar ni robar el foco', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');
  const fila = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
  const ficha = page.getByRole('dialog', { name: 'Wealthreader' });
  await expect(ficha).toBeHidden();

  await fila.hover();
  await expect(ficha).toBeVisible();
  await expect(ficha.getByText('Desarrollador backend PHP', { exact: true })).toBeVisible();
  await expect(page).toHaveURL('/es/');
  await expect(fila).not.toBeFocused();
  const filaRect = await fila.boundingBox();
  const fichaRect = await ficha.boundingBox();
  expect(fichaRect!.x).toBeGreaterThanOrEqual(filaRect!.x + filaRect!.width);
  await ficha.getByRole('button', { name: 'Cerrar experiencia' }).hover();
  await expect(ficha).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(ficha).toBeHidden();
  await expect(page).toHaveURL('/es/');
});

test('la ficha se abre con teclado sobre la portada y responde a Atrás y Adelante', async ({ page }) => {
  await page.goto('/es/');
  const portada = page.getByRole('banner');
  const fila = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
  const ficha = page.getByRole('dialog', { name: 'Wealthreader' });
  const cerrar = ficha.getByRole('button', { name: 'Cerrar experiencia' });

  await fila.focus();
  await fila.press('Enter');
  await expect(ficha).toBeVisible();
  await expect(portada).toBeVisible();
  await expect(cerrar).toBeFocused();
  await expect(page).toHaveURL('/es/experiencia/wealthreader/');

  await page.goBack();
  await expect(ficha).toBeHidden();
  await expect(fila).toBeFocused();
  await expect(page).toHaveURL('/es/');

  await page.goForward();
  await expect(ficha).toBeVisible();
  await expect(cerrar).toBeFocused();
  await expect(page).toHaveURL('/es/experiencia/wealthreader/');
  await cerrar.press('Enter');
  await expect(ficha).toBeHidden();
  await expect(fila).toBeFocused();
  await expect(page).toHaveURL('/es/');
});

test('la ficha muestra iconos de tecnologías sin perder sus nombres accesibles', async ({ page }) => {
  await page.goto('/es/');
  await page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ }).hover();
  const ficha = page.getByRole('dialog', { name: 'Wealthreader' });
  const tecnologias = ficha.getByRole('list', { name: 'Tecnologías' });

  await expect(tecnologias.getByRole('img')).toHaveCount(3);
  await expect(tecnologias).toHaveText('');
  for (const nombre of ['PHP', 'MySQL', 'PSD2']) {
    const icono = tecnologias.getByRole('img', { name: nombre, exact: true });
    await expect(icono).toBeVisible();
    await expect.poll(() => icono.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

test('la fila y la ficha destacan las APIs bancarias y los agentes de IA', async ({ page }) => {
  await page.goto('/es/');
  const fila = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
  await expect(fila).toContainText('APIs bancarias y agentes de IA');
  await fila.hover();
  const ficha = page.getByRole('dialog', { name: 'Wealthreader' });
  await expect(ficha.getByText('APIs bancarias y agentes de IA', { exact: true })).toBeVisible();
});

test('la ficha incluye las cinco responsabilidades y los resultados de Wealthreader', async ({ page }) => {
  await page.goto('/es/');
  await page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ }).hover();
  const ficha = page.getByRole('dialog', { name: 'Wealthreader' });
  const items = ficha.getByRole('region', { name: 'Responsabilidades' }).getByRole('listitem');

  await expect(items).toHaveText([
    /más de 20 conectores.*entidades financieras de toda Europa.*APIs PSD2/,
    /agentes de IA.*portales PSD2.*certificado y los datos de la empresa.*totalmente automatizado/i,
    /Evolución, mantenimiento y refactorización.*PHP y MySQL.*rendimiento y la calidad/,
    /Soporte técnico y resolución de incidencias.*entorno regulado.*ISO 27001.*Banco de España/,
    /Desarrollo de nuevos productos.*acompañamiento y formación de nuevas incorporaciones/,
  ]);
  await expect(ficha.getByText('Más de 20', { exact: true })).toBeVisible();
  await expect(ficha.getByText('Alta automatizada', { exact: true })).toBeVisible();
});

test('la ficha de Eserpubli muestra su contenido y alterna con Wealthreader sin salir de la portada', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');
  const lista = page.getByRole('region', { name: 'Experiencia profesional' });
  const filaWealthreader = lista.getByRole('link', { name: /Wealthreader/ });
  const filaEserpubli = lista.getByRole('link', { name: /Eserpubli/ });
  const fichaWealthreader = page.getByRole('dialog', { name: 'Wealthreader' });
  const fichaEserpubli = page.getByRole('dialog', { name: 'Eserpubli' });

  await filaWealthreader.hover();
  await expect(fichaWealthreader).toBeVisible();
  await expect(filaEserpubli).toBeVisible();
  await filaEserpubli.hover();
  await expect(fichaWealthreader).toBeHidden();
  await expect(fichaEserpubli).toBeVisible();
  await expect(fichaEserpubli.getByText(/fábricas del grupo Renault/)).toBeVisible();
  const logo = fichaEserpubli.locator('img[src="/images/experience/eserpubli-logo.jpg"]');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('alt', '');
  await expect(fichaEserpubli.getByRole('heading', { name: 'Resultados' })).toHaveCount(0);
  const tecnologias = fichaEserpubli.getByRole('list', { name: 'Tecnologías' });
  await expect(tecnologias.getByRole('img')).toHaveCount(4);
  for (const nombre of ['PHP', 'MySQL', 'JavaScript', 'Bootstrap']) {
    const icono = tecnologias.getByRole('img', { name: nombre, exact: true });
    await expect.poll(() => icono.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page).toHaveURL('/es/');

  await filaEserpubli.click();
  await expect(page).toHaveURL('/es/experiencia/eserpubli/');
  await filaWealthreader.hover();
  await expect(fichaEserpubli).toBeVisible();
  await filaWealthreader.click();
  await expect(fichaEserpubli).toBeHidden();
  await expect(fichaWealthreader).toBeVisible();
  await expect(page).toHaveURL('/es/experiencia/wealthreader/');
  await expect(fichaWealthreader.getByRole('button', { name: 'Cerrar experiencia' })).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL('/es/');
  await expect(fichaWealthreader).toBeHidden();
  await expect(filaWealthreader).toBeFocused();
});

test('Hiberus muestra el logo local y sus tecnologías al levantar la tarjeta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');
  const lista = page.getByRole('region', { name: 'Experiencia profesional' });
  await lista.getByRole('link', { name: /Hiberus/ }).hover({ timeout: 5000 });
  const ficha = page.getByRole('dialog', { name: 'Hiberus' });
  await expect(ficha).toBeVisible();
  await expect(ficha.getByText(/plataforma web de RTVE/)).toBeVisible();
  await expect(ficha.getByRole('heading', { name: 'Resultados' })).toHaveCount(0);
  const logo = ficha.locator('img[src="/images/experience/hiberus-logo.jpg"]');
  await expect(logo).toHaveAttribute('alt', '');
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const tecnologias = ficha.getByRole('list', { name: 'Tecnologías' });
  await expect(tecnologias.getByRole('img')).toHaveCount(5);
  for (const nombre of ['PHP', 'HTML5', 'CSS3', 'JavaScript', 'jQuery']) {
    const icono = tecnologias.getByRole('img', { name: nombre, exact: true });
    await expect.poll(() => icono.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page).toHaveURL('/es/');
});

test('en una ventana estrecha con ratón el clic abre la ficha sin que la vista previa tape la fila', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 768 });
  await page.goto('/es/');
  const fila = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Eserpubli/ });
  const ficha = page.getByRole('dialog', { name: 'Eserpubli' });

  await fila.scrollIntoViewIfNeeded();
  const caja = (await fila.boundingBox())!;
  const x = caja.x + caja.width / 2;
  const y = caja.y + caja.height / 2;
  await page.mouse.move(x, y);
  await expect(ficha).toBeHidden();
  await page.mouse.click(x, y);
  await expect(ficha).toBeVisible();
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page).toHaveURL('/es/experiencia/eserpubli/');
  await page.keyboard.press('Escape');
  await expect(fila).toBeFocused();
  await expect(page).toHaveURL('/es/');
  await page.goForward();
  await expect(ficha).toBeVisible();
  await expect(page).toHaveURL('/es/experiencia/eserpubli/');
});

test.describe('en pantalla táctil', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('un toque abre la ficha sobre la portada y permite cerrarla', async ({ page }) => {
    await page.goto('/es/');
    const fila = page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Wealthreader/ });
    const ficha = page.getByRole('dialog', { name: 'Wealthreader' });
    await fila.tap();
    await expect(ficha).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(ficha.getByText('Desarrollador backend PHP', { exact: true })).toBeVisible();
    const caja = await ficha.boundingBox();
    expect(caja!.x).toBeGreaterThanOrEqual(0);
    expect(caja!.x + caja!.width).toBeLessThanOrEqual(390);
    await ficha.getByText('Alta automatizada', { exact: true }).scrollIntoViewIfNeeded();
    const cerrar = ficha.getByRole('button', { name: 'Cerrar experiencia' });
    await expect(cerrar).toBeInViewport();
    await cerrar.tap();
    await expect(ficha).toBeHidden();
    await expect(page).toHaveURL('/es/');
  });
});
