import { expect, test } from 'vitest';
import configuracion from '../../astro.config.mjs';

test('declara de forma explícita una salida estática', () => {
  expect(configuracion.output).toBe('static');
});
