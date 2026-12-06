// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { createHash } from 'node:crypto';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { tmpdir } from 'node:os';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { preparePagesArtifact } from '../../scripts/prepare-pages.mjs';

declare const process: { cwd: () => string };

const hash = (source: string) => `'sha256-${createHash('sha256').update(source).digest('base64')}'`;

const normalizedCheckoutText = (source: string) => {
  expect(source).not.toMatch(/\r(?!\n)/);
  const normalized = source.replaceAll('\r\n', '\n');
  expect([normalized, normalized.replaceAll('\n', '\r\n')]).toContain(source);
  return normalized;
};

describe('Cloudflare Pages artifact preparation', () => {
  test('the checked-in rules express one exact root redirect and guarded static security headers', async () => {
    const redirects = await readFile(join(process.cwd(), 'public', '_redirects'), 'utf8');
    const headers = await readFile(join(process.cwd(), 'public', '_headers'), 'utf8');

    const normalizedRedirects = normalizedCheckoutText(redirects);
    const normalizedHeaders = normalizedCheckoutText(headers);
    expect(normalizedRedirects).toBe('/ /es/ 302\n');
    expect(normalizedHeaders).toContain('/*\n');
    expect(normalizedHeaders).toContain('Content-Security-Policy:');
    expect(normalizedHeaders).toContain("script-src 'self' __ASTRO_INLINE_SCRIPT_HASHES__");
    expect(normalizedHeaders).toContain("style-src 'self' 'unsafe-inline'");
    expect(normalizedHeaders).not.toMatch(/script-src[^;\n]*(?:'unsafe-inline'|'unsafe-eval')/);
    expect(normalizedHeaders).toContain('X-Content-Type-Options: nosniff');
    expect(normalizedHeaders).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(normalizedHeaders).toContain('Permissions-Policy: camera=(), geolocation=(), microphone=()');
  });

  test('accepts LF and CRLF checkout forms but emits one byte-identical LF redirect record', async () => {
    const scratch = await mkdtemp(join(tmpdir(), 'portfolio-pages-newlines-'));
    const prepared: Array<{ headers: number[]; redirects: number[] }> = [];

    try {
      for (const [name, newline] of [['lf', '\n'], ['crlf', '\r\n']] as const) {
        const dist = join(scratch, name, 'dist');
        const publicDirectory = join(scratch, name, 'public');
        await mkdir(join(dist, 'es'), { recursive: true });
        await mkdir(publicDirectory, { recursive: true });
        await writeFile(join(dist, 'es', 'index.html'), '<!doctype html><title>Home</title>');
        await writeFile(join(dist, '404.html'), '<!doctype html><title>404</title>');
        await writeFile(join(publicDirectory, '_redirects'), `/ /es/ 302${newline}`);
        await writeFile(join(publicDirectory, '_headers'), [`/*`, `  Content-Security-Policy: default-src 'self'; script-src 'self' __ASTRO_INLINE_SCRIPT_HASHES__; style-src 'self' 'unsafe-inline'`, ''].join(newline));

        await preparePagesArtifact({ distDirectory: dist, publicDirectory });
        const firstHeaders = Array.from(await readFile(join(dist, '_headers')) as Uint8Array);
        const firstRedirects = Array.from(await readFile(join(dist, '_redirects')) as Uint8Array);
        await preparePagesArtifact({ distDirectory: dist, publicDirectory });
        expect(Array.from(await readFile(join(dist, '_headers')) as Uint8Array)).toEqual(firstHeaders);
        expect(Array.from(await readFile(join(dist, '_redirects')) as Uint8Array)).toEqual(firstRedirects);
        prepared.push({ headers: firstHeaders, redirects: firstRedirects });
      }

      expect(prepared[1]).toEqual(prepared[0]);
      expect(new TextDecoder().decode(Uint8Array.from(prepared[0].redirects))).toBe('/ /es/ 302\n');

      const invalidPublic = join(scratch, 'lf', 'public');
      const validDist = join(scratch, 'lf', 'dist');
      for (const invalid of [
        '/ /es/ 302\n/old /es/ 301\n',
        '/ /es/ 302\n\n',
        '/ /es/ 301\n',
        '/ /en/ 302\n',
      ]) {
        await writeFile(join(invalidPublic, '_redirects'), invalid);
        await expect(preparePagesArtifact({ distDirectory: validDist, publicDirectory: invalidPublic })).rejects.toThrow('Cloudflare Pages redirect must be exactly "/ /es/ 302".');
      }
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  });

  test('requires a regular top-level 404.html before writing rule output', async () => {
    const scratch = await mkdtemp(join(tmpdir(), 'portfolio-pages-404-'));

    try {
      for (const invalid404 of ['absent', 'directory'] as const) {
        const dist = join(scratch, invalid404, 'dist');
        const publicDirectory = join(scratch, invalid404, 'public');
        await mkdir(join(dist, 'es'), { recursive: true });
        await mkdir(publicDirectory, { recursive: true });
        await writeFile(join(dist, 'es', 'index.html'), '<!doctype html><title>Home</title>');
        if (invalid404 === 'directory') await mkdir(join(dist, '404.html'));
        await writeFile(join(dist, '_headers'), 'unchanged headers');
        await writeFile(join(dist, '_redirects'), 'unchanged redirects');
        await writeFile(join(publicDirectory, '_redirects'), '/ /es/ 302\n');
        await writeFile(join(publicDirectory, '_headers'), `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' __ASTRO_INLINE_SCRIPT_HASHES__; style-src 'self' 'unsafe-inline'\n`);
        const headersBefore = Array.from(await readFile(join(dist, '_headers')) as Uint8Array);
        const redirectsBefore = Array.from(await readFile(join(dist, '_redirects')) as Uint8Array);

        await expect(preparePagesArtifact({ distDirectory: dist, publicDirectory })).rejects.toThrow(/404\.html/i);
        expect(Array.from(await readFile(join(dist, '_headers')) as Uint8Array)).toEqual(headersBefore);
        expect(Array.from(await readFile(join(dist, '_redirects')) as Uint8Array)).toEqual(redirectsBefore);
      }
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  });

  test('rejects advanced-mode and Functions directories before writing rule output', async () => {
    const scratch = await mkdtemp(join(tmpdir(), 'portfolio-pages-static-only-'));

    try {
      for (const reservedDirectory of ['_worker.js', '_routes.json', 'functions']) {
        const dist = join(scratch, reservedDirectory.replace('.', '-'), 'dist');
        const publicDirectory = join(scratch, reservedDirectory.replace('.', '-'), 'public');
        await mkdir(join(dist, 'es'), { recursive: true });
        await mkdir(join(dist, reservedDirectory), { recursive: true });
        await mkdir(publicDirectory, { recursive: true });
        await writeFile(join(dist, 'es', 'index.html'), '<!doctype html><title>Home</title>');
        await writeFile(join(dist, '404.html'), '<!doctype html><title>404</title>');
        await writeFile(join(dist, reservedDirectory, 'index.js'), 'export default {};');
        await writeFile(join(dist, '_headers'), 'unchanged headers');
        await writeFile(join(dist, '_redirects'), 'unchanged redirects');
        await writeFile(join(publicDirectory, '_redirects'), '/ /es/ 302\n');
        await writeFile(join(publicDirectory, '_headers'), `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' __ASTRO_INLINE_SCRIPT_HASHES__; style-src 'self' 'unsafe-inline'\n`);

        await expect(preparePagesArtifact({ distDirectory: dist, publicDirectory })).rejects.toThrow(new RegExp(`static-only artifact.*${reservedDirectory.replace('.', '\\.')}`, 'i'));
        expect(await readFile(join(dist, '_headers'), 'utf8')).toBe('unchanged headers');
        expect(await readFile(join(dist, '_redirects'), 'utf8')).toBe('unchanged redirects');
      }
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  });

  test('fresh dist preparation hashes emitted inline scripts, stays deterministic, and rejects worker output', async () => {
    const scratch = await mkdtemp(join(tmpdir(), 'portfolio-pages-unit-'));
    const dist = join(scratch, 'dist');
    const publicDirectory = join(scratch, 'public');
    const firstScript = 'document.documentElement.dataset.ready="yes";';
    const secondScript = 'console.info("second deterministic script");';

    try {
      await mkdir(join(dist, 'es'), { recursive: true });
      await mkdir(publicDirectory, { recursive: true });
      await writeFile(join(dist, 'es', 'index.html'), `<!doctype html><script type="module">${firstScript}</script><script>${secondScript}</script>`);
      await writeFile(join(dist, '404.html'), '<!doctype html><title>404</title>');
      await writeFile(join(publicDirectory, '_redirects'), '/ /es/ 302\n');
      await writeFile(join(publicDirectory, '_headers'), `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' __ASTRO_INLINE_SCRIPT_HASHES__; style-src 'self' 'unsafe-inline'\n`);

      const first = await preparePagesArtifact({ distDirectory: dist, publicDirectory });
      const preparedHeaders = await readFile(join(dist, '_headers'), 'utf8');
      const preparedRedirects = await readFile(join(dist, '_redirects'), 'utf8');
      const second = await preparePagesArtifact({ distDirectory: dist, publicDirectory });

      expect(first).toEqual({ htmlFiles: 2, inlineScripts: 2, uniqueScriptHashes: 2 });
      expect(second).toEqual(first);
      expect(preparedRedirects).toBe('/ /es/ 302\n');
      expect(preparedHeaders).toContain(hash(firstScript));
      expect(preparedHeaders).toContain(hash(secondScript));
      expect(preparedHeaders).not.toContain('__ASTRO_INLINE_SCRIPT_HASHES__');
      expect(preparedHeaders).not.toMatch(/script-src[^;\n]*(?:'unsafe-inline'|'unsafe-eval')/);
      for (const line of preparedHeaders.split(/\r?\n/)) expect(line.length).toBeLessThanOrEqual(2_000);

      await writeFile(join(dist, '_worker.js'), 'export default {};');
      await expect(preparePagesArtifact({ distDirectory: dist, publicDirectory })).rejects.toThrow(/static-only artifact.*_worker\.js/i);
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  });
});
