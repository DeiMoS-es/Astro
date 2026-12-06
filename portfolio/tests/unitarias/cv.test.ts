import { describe, expect, it } from 'vitest';
import { getCvOptions, publicCvInventory, type PublicCvInventory } from '../../src/data/cv';

describe('inventario público de CV', () => {
  it('publica el estado cero en producción sin referencias de descarga', () => {
    expect(publicCvInventory).toEqual({});
    expect(getCvOptions(publicCvInventory)).toEqual([
      { locale: 'es', status: 'unavailable' },
      { locale: 'en', status: 'unavailable' },
    ]);
  });

  it('modela un único PDF aprobado con datos anónimos en memoria', () => {
    const inventory = {
      es: { approved: true, href: '/downloads/profile-es.pdf' },
    } satisfies PublicCvInventory;

    expect(getCvOptions(inventory)).toEqual([
      { locale: 'es', status: 'available', href: '/downloads/profile-es.pdf' },
      { locale: 'en', status: 'unavailable' },
    ]);
  });

  it('modela dos PDF aprobados sin inferir rutas ni credenciales', () => {
    const inventory = {
      es: { approved: true, href: '/downloads/profile-es.pdf' },
      en: { approved: true, href: '/downloads/profile-en.pdf' },
    } satisfies PublicCvInventory;

    expect(getCvOptions(inventory)).toEqual([
      { locale: 'es', status: 'available', href: '/downloads/profile-es.pdf' },
      { locale: 'en', status: 'available', href: '/downloads/profile-en.pdf' },
    ]);
  });
});
