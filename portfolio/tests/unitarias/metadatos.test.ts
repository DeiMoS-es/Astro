import { describe, expect, test } from 'vitest';
import {
  buildPublicRoutes,
  localizedMetadata,
  resolvePublicOrigin,
  toAbsolutePublicUrl,
} from '../../src/data/site-metadata';

describe('metadatos públicos', () => {
  test('acepta solo un origen HTTPS DNS público, explícito y sin ruta', () => {
    expect(resolvePublicOrigin('https://portfolio.example/')).toBe('https://portfolio.example');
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
    expect(resolvePublicOrigin('portfolio.example')).toBeUndefined();
    expect(resolvePublicOrigin(undefined)).toBeUndefined();
  });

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
