import { describe, expect, test } from 'vitest';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { spawnSync } from 'node:child_process';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
// @ts-expect-error The repository intentionally has no standalone Node type dependency.
import { join, parse } from 'node:path';
import {
  buildPublicRoutes,
  localizedMetadata,
  resolvePublicOrigin,
  toAbsolutePublicUrl,
} from '../../src/data/site-metadata';

declare const process: {
  cwd: () => string;
  env: Record<string, string | undefined>;
  execPath: string;
};

describe('metadatos públicos', () => {
  test('acepta solo un origen HTTPS DNS público, explícito y sin ruta', () => {
    expect(resolvePublicOrigin('https://portfolio.example')).toBe('https://portfolio.example');
    expect(resolvePublicOrigin('https://portfolio.example/')).toBe('https://portfolio.example');
    expect(resolvePublicOrigin('https://portfolio.example:443')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.example:8443')).toBeUndefined();
    expect(resolvePublicOrigin('http://portfolio.example')).toBeUndefined();
    expect(resolvePublicOrigin('http://localhost:4321')).toBeUndefined();
    expect(resolvePublicOrigin('https://127.0.0.1')).toBeUndefined();
    expect(resolvePublicOrigin('https://127.0.0.2')).toBeUndefined();
    expect(resolvePublicOrigin('https://[::1]')).toBeUndefined();
    expect(resolvePublicOrigin('https://192.168.1.20')).toBeUndefined();
    expect(resolvePublicOrigin('https://preview')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.local')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.internal')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.test')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.example/subpath')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.example/a/..')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.example?')).toBeUndefined();
    expect(resolvePublicOrigin('https://portfolio.example#')).toBeUndefined();
    expect(resolvePublicOrigin('https://@portfolio.example')).toBeUndefined();
    expect(resolvePublicOrigin('portfolio.example')).toBeUndefined();
    expect(resolvePublicOrigin(undefined)).toBeUndefined();
  });

  test('los orígenes ambiguos producen un artefacto sin URLs de origen', async () => {
    const scratch = await mkdtemp(join(parse(process.cwd()).root, 'portfolio-invalid-origin-'));
    try {
      for (const [name, invalidOrigin] of [
        ['default-port', 'https://portfolio.example:443'],
        ['normalized-path', 'https://portfolio.example/a/..'],
      ] as const) {
        const output = join(scratch, name);
        const build = spawnSync(
          process.execPath,
          [join(process.cwd(), 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--force', '--outDir', output],
          {
            cwd: process.cwd(),
            encoding: 'utf8',
            env: { ...process.env, PORTFOLIO_SITE_ORIGIN: invalidOrigin },
          },
        );
        expect(build.status, `${build.stdout}\n${build.stderr}`).toBe(0);
        const home = await readFile(join(output, 'es', 'index.html'), 'utf8');
        const robots = await readFile(join(output, 'robots.txt'), 'utf8');
        const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
        expect(home).not.toContain('rel="canonical"');
        expect(home).not.toContain('property="og:url"');
        expect(robots).not.toContain('Sitemap:');
        expect(sitemap).not.toContain('<loc>');
        expect(sitemap).not.toContain('portfolio.example');
      }
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  }, 30_000);

  test('solo produce URL absoluta cuando existe un origen público válido', () => {
    expect(toAbsolutePublicUrl('/es/', 'https://portfolio.example')).toBe('https://portfolio.example/es/');
    expect(toAbsolutePublicUrl('/es/', undefined)).toBeUndefined();
  });

  test('ofrece títulos y descripciones localizados y veraces', () => {
    expect(localizedMetadata.es.title).toBe('Nagib Delgado Morales — Desarrollador Full Stack');
    expect(localizedMetadata.en.title).toBe('Nagib Delgado Morales — Full Stack Developer');
    expect(localizedMetadata.es.description).toContain('PHP y Symfony');
    expect(localizedMetadata.en.description).toContain('PHP and Symfony');
    expect(JSON.stringify(localizedMetadata)).not.toMatch(/10\+|\+4|email|github|linkedin/i);
  });

  test('el inventario SEO contiene solo rutas públicas reales y aprobadas', () => {
    const routes = buildPublicRoutes([
      { language: 'es', slug: 'caso-aprobado', visibility: 'public', publishEligibility: 'approved' },
      { language: 'en', slug: 'approved-case', visibility: 'public', publishEligibility: 'approved' },
      { language: 'es', slug: 'borrador', visibility: 'public', publishEligibility: 'draft' },
      { language: 'en', slug: 'hidden', visibility: 'hidden', publishEligibility: 'approved' },
    ]);

    expect(routes).toContain('/es/');
    expect(routes).toContain('/en/');
    expect(routes).toContain('/es/proyectos/caso-aprobado/');
    expect(routes).toContain('/en/projects/approved-case/');
    expect(routes).not.toContain('/es/proyectos/borrador/');
    expect(routes).not.toContain('/en/projects/hidden/');
    expect(routes).not.toContain('/es/proyectos/stockcopilot/');
  });
});
