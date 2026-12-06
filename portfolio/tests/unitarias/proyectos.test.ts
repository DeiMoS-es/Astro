import { describe, expect, test } from 'vitest';
import {
  findProjectAlternate,
  projectUrl,
  publicProjects,
  type ProjectRecord,
} from '../../src/data/projects';

const fixture = (overrides: Partial<ProjectRecord>): ProjectRecord => ({
  id: 'public-es',
  translationId: 'public-case',
  slug: 'caso-publico',
  language: 'es',
  visibility: 'public',
  publishEligibility: 'approved',
  order: 2,
  developmentState: 'active',
  category: 'Web',
  technologies: ['Astro'],
  title: 'Caso público',
  intro: 'Una introducción verificable de prueba.',
  context: 'Contexto de prueba.',
  challenge: 'Reto de prueba.',
  solution: 'Solución de prueba.',
  architecture: [],
  responsibilities: [],
  gallery: [],
  app: { availability: 'unavailable' },
  repository: { availability: 'unavailable' },
  ...overrides,
});

describe('publicación de proyectos', () => {
  test('solo publica registros explícitamente públicos y aprobados, ordenados de forma estable', () => {
    const records = [
      fixture({ id: 'late', slug: 'tarde', order: 20, title: 'Tarde' }),
      fixture({ id: 'hidden', slug: 'oculto', visibility: 'hidden', order: 0, title: 'No filtrar' }),
      fixture({ id: 'draft', slug: 'borrador', publishEligibility: 'draft', order: 1, title: 'Sin aprobar' }),
      fixture({ id: 'first', slug: 'primero', order: 1, title: 'Primero' }),
    ];

    const visible = publicProjects(records, 'es');

    expect(visible.map(({ id }) => id)).toEqual(['first', 'late']);
    expect(JSON.stringify(visible)).not.toContain('No filtrar');
    expect(JSON.stringify(visible)).not.toContain('Sin aprobar');
  });

  test('construye URLs localizadas estables a partir del idioma y el slug', () => {
    expect(projectUrl(fixture({ language: 'es', slug: 'caso-publico' }))).toBe('/es/proyectos/caso-publico/');
    expect(projectUrl(fixture({ language: 'en', slug: 'public-case' }))).toBe('/en/projects/public-case/');
  });

  test('solo ofrece alterna cuando existe una traducción pública y aprobada', () => {
    const spanish = fixture({ id: 'case-es', translationId: 'case', language: 'es' });
    const english = fixture({ id: 'case-en', translationId: 'case', language: 'en', slug: 'case' });
    const hiddenEnglish = fixture({ id: 'hidden-en', translationId: 'hidden', language: 'en', visibility: 'hidden' });
    const hiddenSpanish = fixture({ id: 'hidden-es', translationId: 'hidden', language: 'es' });

    expect(findProjectAlternate(spanish, [spanish, english])).toEqual(english);
    expect(findProjectAlternate(hiddenSpanish, [hiddenSpanish, hiddenEnglish])).toBeUndefined();
  });

  test('mantiene separados estado de desarrollo, elegibilidad y disponibilidad de enlaces', () => {
    const record = fixture({
      developmentState: 'maintenance',
      publishEligibility: 'approved',
      app: { availability: 'available', url: 'https://example.invalid/app' },
      repository: { availability: 'private' },
    });

    expect(publicProjects([record], 'es')).toHaveLength(1);
    expect(record.developmentState).toBe('maintenance');
    expect(record.app).toEqual({ availability: 'available', url: 'https://example.invalid/app' });
    expect(record.repository).toEqual({ availability: 'private' });
  });
});
