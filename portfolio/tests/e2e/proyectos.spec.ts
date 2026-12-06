import { expect, test } from '@playwright/test';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { spawnSync } from 'node:child_process';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { join, parse } from 'node:path';

declare const process: {
  cwd: () => string;
  env: Record<string, string | undefined>;
  execPath: string;
};

const localizedEmptyStates = [
  {
    path: '/es/',
    navigation: 'Principal',
    navigationLinks: ['Inicio', 'Proyectos', 'Experiencia', 'Sobre mí', 'Servicios', 'Contacto'],
    link: 'Proyectos',
    anchor: '#proyectos',
    heading: 'Proyectos seleccionados',
    message: 'Todavía no hay proyectos públicos aprobados para mostrar.',
    experience: '#experiencia',
  },
  {
    path: '/en/',
    navigation: 'Main',
    navigationLinks: ['Home', 'Projects', 'Experience', 'About me', 'Services', 'Contact'],
    link: 'Projects',
    anchor: '#projects',
    heading: 'Selected projects',
    message: 'There are no approved public projects to show yet.',
    experience: '#experience',
  },
] as const;

for (const localized of localizedEmptyStates) {
  test(`muestra un estado vacío veraz y el orden editorial localizado en ${localized.path}`, async ({ page }) => {
    await page.goto(localized.path);

    const navigation = page.getByRole('navigation', { name: localized.navigation });
    await expect(navigation.getByRole('link')).toHaveText(localized.navigationLinks);
    await expect(navigation.getByRole('link', { name: localized.link, exact: true })).toHaveAttribute('href', localized.anchor);

    const section = page.getByRole('region', { name: localized.heading });
    await expect(section).toContainText(localized.message);
    await expect(section.locator('[data-project-card]')).toHaveCount(0);
    await expect(section.getByRole('link')).toHaveCount(0);

    const bodyOrder = await page.evaluate(({ anchor, experience }) => {
      const projects = document.querySelector(anchor);
      const experienceSection = document.querySelector(experience);
      return Boolean(experienceSection && projects
        && experienceSection.compareDocumentPosition(projects) & Node.DOCUMENT_POSITION_FOLLOWING);
    }, { anchor: localized.anchor, experience: localized.experience });
    expect(bodyOrder).toBe(true);
  });
}

test('no crea rutas para nombres ficticios de los mockups', async ({ request }) => {
  expect((await request.get('/es/proyectos/stockcopilot/')).status()).toBe(404);
  expect((await request.get('/en/projects/stockcopilot/')).status()).toBe(404);
});

test('construye fixtures anónimos fuera del repo solo con modo de prueba explícito', async () => {
  const scratch = await mkdtemp(join(parse(process.cwd()).root, 'portfolio-projects-'));
  const fixtures = join(scratch, 'content');
  const safeOutput = join(scratch, 'safe-output');
  const fixtureOutput = join(scratch, 'fixture-output');
  const source = (name: string) => join(fixtures, name);
  const route = (output: string, ...segments: string[]) => join(output, ...segments, 'index.html');
  const exists = async (path: string) => access(path).then(() => true, () => false);
  await mkdir(fixtures);

  const base = {
    translationId: 'anonymous-case',
    visibility: 'public',
    publishEligibility: 'approved',
    order: 1,
    developmentState: 'maintenance',
    category: 'Web',
    technologies: ['Astro', 'TypeScript'],
    context: 'Anonymous fixture context.',
    challenge: 'Anonymous fixture challenge.',
    architecture: [],
    responsibilities: ['Anonymous fixture responsibility.'],
    gallery: [{
      src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22640%22 height=%22360%22%3E%3Crect width=%22640%22 height=%22360%22 fill=%22%231020f5%22/%3E%3C/svg%3E',
      alt: 'Anonymous fixture screenshot',
    }],
    app: { availability: 'available', url: 'https://example.invalid/app' },
    repository: { availability: 'available', url: 'https://example.invalid/repository' },
  };

  await writeFile(source('approved-es.json'), JSON.stringify({
    ...base,
    id: 'anonymous-es',
    slug: 'caso-anonimo',
    language: 'es',
    title: 'Caso anónimo aprobado',
    intro: 'Lead anónimo verificable.',
  }));
  await writeFile(source('approved-en.json'), JSON.stringify({
    ...base,
    id: 'anonymous-en',
    slug: 'anonymous-case',
    language: 'en',
    title: 'Approved anonymous case',
    intro: 'Verifiable anonymous lead.',
  }));
  await writeFile(source('hidden.json'), JSON.stringify({
    ...base,
    id: 'hidden',
    translationId: 'hidden',
    slug: 'hidden-case',
    language: 'es',
    visibility: 'hidden',
    title: 'HIDDEN FIXTURE MUST NOT LEAK',
    intro: 'Hidden fixture.',
  }));
  await writeFile(source('draft.json'), JSON.stringify({
    ...base,
    id: 'draft',
    translationId: 'draft',
    slug: 'draft-case',
    language: 'es',
    publishEligibility: 'draft',
    title: 'UNAPPROVED FIXTURE MUST NOT LEAK',
    intro: 'Draft fixture.',
  }));

  const build = (output: string, explicitFixtureMode: boolean) => spawnSync(
    process.execPath,
    [join(process.cwd(), 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--force', '--outDir', output],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: {
        ...process.env,
        PORTFOLIO_PROJECTS_DIR: fixtures,
        PORTFOLIO_PROJECTS_FIXTURE: explicitFixtureMode ? '1' : '',
      },
    },
  );

  try {
    const safeBuild = build(safeOutput, false);
    expect(safeBuild.status, `${safeBuild.stdout}\n${safeBuild.stderr}`).toBe(0);
    const safeHome = await readFile(route(safeOutput, 'es'), 'utf8');
    expect(safeHome).toContain('Todavía no hay proyectos públicos aprobados para mostrar.');
    expect(safeHome).not.toContain('Caso anónimo aprobado');
    expect(await exists(route(safeOutput, 'es', 'proyectos', 'caso-anonimo'))).toBe(false);

    const fixtureBuild = build(fixtureOutput, true);
    expect(fixtureBuild.status, `${fixtureBuild.stdout}\n${fixtureBuild.stderr}`).toBe(0);
    const fixtureHome = await readFile(route(fixtureOutput, 'es'), 'utf8');
    const fixtureCase = await readFile(route(fixtureOutput, 'es', 'proyectos', 'caso-anonimo'), 'utf8');
    const englishCase = await readFile(route(fixtureOutput, 'en', 'projects', 'anonymous-case'), 'utf8');
    const publicHtml = `${fixtureHome}${fixtureCase}${englishCase}`;

    expect(fixtureHome).toContain('/es/proyectos/caso-anonimo/');
    expect(fixtureCase).toContain('Caso anónimo aprobado');
    expect(fixtureCase).toContain('Lead anónimo verificable.');
    expect(fixtureCase).toContain('Anonymous fixture challenge.');
    expect(fixtureCase).toContain('https://example.invalid/app');
    expect(fixtureCase).toContain('https://example.invalid/repository');
    expect(fixtureCase).toContain('/en/projects/anonymous-case/');
    expect(fixtureCase).not.toContain('La solución');
    expect(fixtureCase).not.toContain('Resultados');
    expect(publicHtml).not.toContain('HIDDEN FIXTURE MUST NOT LEAK');
    expect(publicHtml).not.toContain('UNAPPROVED FIXTURE MUST NOT LEAK');
    expect(await exists(route(fixtureOutput, 'es', 'proyectos', 'hidden-case'))).toBe(false);
    expect(await exists(route(fixtureOutput, 'es', 'proyectos', 'draft-case'))).toBe(false);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});
