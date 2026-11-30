import { expect, test } from '@playwright/test';

test('muestra la tipografía y permite consultar combinaciones legibles en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const respuesta = await page.goto('/muestra-editorial/');

  expect(respuesta?.status()).toBe(200);
  const titular = page.getByRole('heading', { name: 'Tipografía con carácter' });
  await expect(titular).toBeVisible();
  await expect(titular.getByText('carácter')).toHaveCSS('font-style', 'italic');
  await expect(titular).toHaveCSS('font-family', /^Fraunces\b/);
  await expect(page.getByText('Un titular con serifa', { exact: false })).toHaveCSS(
    'font-family',
    /^"?Source Sans 3\b/,
  );
  const loadedFonts = await page.evaluate(async () => {
    const styles = ['700 24px Fraunces', 'italic 700 24px Fraunces', '400 16px "Source Sans 3"', '700 16px "Source Sans 3"'];
    return Promise.all(styles.map(async (style) => {
      const fonts = await document.fonts.load(style, 'Tipografía con carácter y diseño');
      return fonts.some((font) => font.status === 'loaded');
    }));
  });
  expect(loadedFonts).toEqual([true, true, true, true]);

  await page.keyboard.press('Tab');
  const enlace = page.getByRole('link', { name: 'Ver contrastes' });
  await expect(enlace).toBeFocused();
  await expect(enlace).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contrastes$/);

  const muestras = page.getByRole('list', { name: 'Combinaciones de contraste' }).getByRole('listitem');
  await expect(muestras).toHaveCount(4);
  const relaciones = await muestras.evaluateAll((elementos) => {
    function luminancia(color: string) {
      const canales = color.match(/\d+/g)?.slice(0, 3).map((valor) => {
        const canal = Number(valor) / 255;
        return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
      });
      return canales?.reduce((suma, canal, indice) => suma + canal * [0.2126, 0.7152, 0.0722][indice], 0) ?? NaN;
    }

    return elementos.map((elemento) => {
      const { backgroundColor, color } = getComputedStyle(elemento);
      const fondo = luminancia(backgroundColor);
      const texto = luminancia(color);
      return (Math.max(fondo, texto) + 0.05) / (Math.min(fondo, texto) + 0.05);
    });
  });

  for (const relacion of relaciones) expect(relacion).toBeGreaterThanOrEqual(4.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('aplica la tipografía editorial en la portada', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-family', /^Fraunces\b/);
  const contenido = page.getByRole('main');
  await expect(contenido.locator('.tagline')).toHaveCSS('font-family', /^Fraunces\b/);
  await expect(contenido.locator('.description')).toHaveCSS(
    'font-family',
    /^"?Source Sans 3\b/,
  );
});
