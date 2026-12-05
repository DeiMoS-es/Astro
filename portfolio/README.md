# Portfolio — fundamentos locales

Portfolio estático en Astro con TypeScript estricto. La raíz `/` abre `/es/` sin detectar el idioma del navegador. La versión inglesa se abre en `/en/`. Ambas portadas enlazan a fichas de experiencia estáticas, que también funcionan sin JavaScript. No hay configuración de despliegue.

## Instalar y arrancar

Requisitos: Node.js 24 y pnpm 11.20.0. Desde la raíz, en una terminal compatible con POSIX:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abre la dirección local que indica Astro (normalmente `http://localhost:4321`).

## Verificar

```sh
pnpm check
pnpm test
pnpm build
pnpm test:e2e
```

Si Playwright indica que falta Chromium, instala su versión en `node_modules/` y repite la prueba:

```sh
PLAYWRIGHT_BROWSERS_PATH=0 pnpm exec playwright install chromium
pnpm test:e2e
```

| Comando | Qué verifica |
| --- | --- |
| `pnpm check` | Tipos y diagnósticos de Astro. |
| `pnpm test` | Contrato de salida estática en Vitest. |
| `pnpm build` | Generación del sitio en `dist/`. |
| `pnpm test:e2e` | Compilación nueva y navegación en español e inglés en Chromium, con servidor propio en `127.0.0.1:4323`. |

Para revisar `dist/` manualmente, ejecuta `pnpm preview` después de compilar.

## Dependencias y recursos locales

- Usa solo pnpm y conserva `pnpm-lock.yaml`. TypeScript está fijado en 6.0.3: `@astrojs/check` 0.9.12 admite TypeScript 5 o 6, no el 7.0.2 marcado como `latest` en el registro npm al verificar.
- `design/references/` queda fuera de Git y de la salida de Astro. Los mockups no se excluyen por defecto; los materiales de `design/` no son recursos públicos del sitio.
