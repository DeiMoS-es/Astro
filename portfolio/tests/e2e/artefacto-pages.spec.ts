import { expect, test, type Page } from '@playwright/test';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { spawnSync } from 'node:child_process';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { createServer, type Server } from 'node:http';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { readFile, readdir, stat } from 'node:fs/promises';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { extname, join, normalize, relative } from 'node:path';

declare const process: {
  cwd: () => string;
  env: Record<string, string | undefined>;
  execPath: string;
};

const dist = join(process.cwd(), 'dist');
let server: Server;
let artifactOrigin = '';

const mimeTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.xml': 'text/xml; charset=utf-8',
};

const allFiles = async (directory: string): Promise<string[]> => {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry: { name: string; isDirectory: () => boolean }) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? allFiles(path) : [path];
  }));
  return nested.flat();
};

const parseHeaders = (source: string) => Object.fromEntries(source.split(/\r?\n/)
  .filter((line) => /^\s+[^:]+:/.test(line))
  .map((line) => {
    const separator = line.indexOf(':');
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }));

const existingFile = async (path: string) => stat(path).then((entry: { isFile: () => boolean }) => entry.isFile() ? path : undefined, () => undefined);

const resolveArtifactPath = async (pathname: string) => {
  const decoded = decodeURIComponent(pathname);
  const relativePath = normalize(decoded.replace(/^\/+/, '')).replace(/^(\.\.[/\\])+/, '');
  const candidates = decoded.endsWith('/')
    ? [join(dist, relativePath, 'index.html')]
    : [join(dist, relativePath), join(dist, `${relativePath}.html`), join(dist, relativePath, 'index.html')];
  for (const candidate of candidates) {
    if (!relative(dist, candidate).startsWith('..')) {
      const found = await existingFile(candidate);
      if (found) return found;
    }
  }
  return undefined;
};

const runtimeEvidence = (page: Page) => {
  const failures: string[] = [];
  const externalRequests: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => failures.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => failures.push(`request: ${request.url()} ${request.failure()?.errorText ?? ''}`));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin !== artifactOrigin) externalRequests.push(request.url());
  });
  return { failures, externalRequests };
};

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  const prepare = spawnSync(process.execPath, [join(process.cwd(), 'scripts', 'prepare-pages.mjs')], {
    cwd: process.cwd(),
    encoding: 'utf8',
    env: process.env,
  });
  expect(prepare.status, `${prepare.stdout}\n${prepare.stderr}`).toBe(0);

  const redirects = await readFile(join(dist, '_redirects'), 'utf8');
  expect(redirects).toBe('/ /es/ 302\n');
  const headers = parseHeaders(await readFile(join(dist, '_headers'), 'utf8'));

  server = createServer(async (request: { url?: string; method?: string }, response: { writeHead: (status: number, headers: Record<string, string>) => void; end: (body?: Uint8Array) => void }) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/') {
      response.writeHead(302, { Location: '/es/' });
      response.end();
      return;
    }

    const file = await resolveArtifactPath(url.pathname);
    const statusCode = file ? 200 : 404;
    const selected = file ?? join(dist, '404.html');
    const body = await readFile(selected);
    response.writeHead(statusCode, {
      ...headers,
      'Content-Type': mimeTypes[extname(selected).toLowerCase()] ?? 'application/octet-stream',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Artifact audit server did not expose a TCP port.');
  artifactOrigin = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((error?: Error) => error ? reject(error) : resolve()));
});

test('artifact rules redirect only the exact root and retain an intentional 404', async ({ page, request }) => {
  const redirect = await request.get(`${artifactOrigin}/`, { maxRedirects: 0 });
  expect(redirect.status()).toBe(302);
  expect(redirect.headers().location).toBe('/es/');

  await page.goto(`${artifactOrigin}/`);
  await expect(page).toHaveURL(`${artifactOrigin}/es/`);
  await expect(page.getByRole('heading', { name: 'Desarrollo software que resuelve problemas reales.' })).toBeVisible();

  const missing = await request.get(`${artifactOrigin}/ruta-ausente/`);
  expect(missing.status()).toBe(404);
  expect(missing.headers()['content-security-policy']).toContain("default-src 'self'");
  expect(await missing.text()).toContain('Página no encontrada');
});

test('the emitted CSP is enforced in Chromium across localized pages, scripts, styles, fonts, and images', async ({ browser }) => {
  for (const [route, heading] of [
    ['/es/', 'Desarrollo software que resuelve problemas reales.'],
    ['/en/', 'I build software that solves real problems.'],
  ] as const) {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      const violations: string[] = [];
      Object.defineProperty(window, '__cspViolations', { value: violations });
      document.addEventListener('securitypolicyviolation', (event) => violations.push(`${event.violatedDirective}: ${event.blockedURI}`));
    });
    const page = await context.newPage();
    const evidence = runtimeEvidence(page);
    const responses: string[] = [];
    page.on('response', (response) => {
      if (response.status() >= 400) responses.push(`${response.status()} ${response.url()}`);
    });

    const response = await page.goto(`${artifactOrigin}${route}`);
    expect(response?.headers()['content-security-policy']).toContain("script-src 'self' 'sha256-");
    expect(response?.headers()['content-security-policy']).not.toMatch(/script-src[^;]*(?:'unsafe-inline'|'unsafe-eval')/);
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => page.locator('img').evaluateAll((images) => images.every((image) => (image as HTMLImageElement).complete))).toBe(true);

    const firstExperience = page.getByRole('region', { name: /Experiencia profesional|Professional experience/ }).getByRole('link').first();
    await firstExperience.focus();
    await firstExperience.press('Enter');
    await expect(page.getByRole('dialog').first()).toBeVisible();

    expect(await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations)).toEqual([]);
    expect(evidence.failures).toEqual([]);
    expect(evidence.externalRequests).toEqual([]);
    expect(responses).toEqual([]);
    await context.close();
  }
});

test('deep experience links remain usable without JavaScript and the artifact stays static and private-data free', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const evidence = runtimeEvidence(page);

  await page.goto(`${artifactOrigin}/es/`);
  await page.getByRole('region', { name: 'Experiencia profesional' }).getByRole('link', { name: /Hiberus/ }).click();
  await expect(page).toHaveURL(`${artifactOrigin}/es/experiencia/hiberus/`);
  await expect(page.getByRole('heading', { name: /Hiberus/ })).toBeVisible();
  await page.getByRole('group', { name: 'Idioma' }).getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(`${artifactOrigin}/en/experience/hiberus/`);
  await expect(page.getByRole('heading', { name: /Hiberus/ })).toBeVisible();
  expect(evidence.failures).toEqual([]);
  expect(evidence.externalRequests).toEqual([]);
  await context.close();

  const files = await allFiles(dist);
  const artifactNames = files.map((path) => relative(dist, path).replaceAll('\\', '/'));
  expect(artifactNames).not.toContain('_worker.js');
  expect(artifactNames).not.toContain('_routes.json');
  expect(artifactNames.some((path) => path.startsWith('functions/'))).toBe(false);
  expect(artifactNames.some((path) => path.toLowerCase().endsWith('.pdf'))).toBe(false);

  const publicText = (await Promise.all(files
    .filter((path) => /\.(?:html|js|json|txt|xml)$/i.test(path))
    .map((path) => readFile(path, 'utf8')))).join('\n');
  expect(publicText).not.toMatch(/(?:href|src)=["'](?:mailto:|tel:|https?:\/\/(?:www\.)?(?:linkedin|github)\.com|[^"']*\.pdf(?:[?#"']))/i);
  expect(publicText).not.toMatch(/StockCopilot|caso-sintetico|synthetic-case/i);
});
