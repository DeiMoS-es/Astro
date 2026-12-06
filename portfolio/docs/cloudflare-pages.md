# Cloudflare Pages static artifact runbook

Scope: local F12 preparation only. This repository does not deploy, configure a domain, select an account, or create a Cloudflare Pages project. Real publication remains T9 and requires separate authorization.

Provider references:

- [Redirects](https://developers.cloudflare.com/pages/configuration/redirects/) — redirects are evaluated before assets; rules declare path, destination, and status.
- [Headers](https://developers.cloudflare.com/pages/configuration/headers/) — `_headers` applies to static assets, each line is limited to 2,000 characters, redirects take precedence, and Pages Functions do not use these rules.
- [Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) — `404.html` and extensionless route behavior.

## Artifact contract

- Astro emits a static `dist/`; preparation rejects top-level `functions/` output plus `_worker.js` and `_routes.json` files or directories before reading HTML or writing rule output.
- `public/_redirects` contains one exact rule: `/ /es/ 302`. Its checkout may use LF or Windows CRLF, but preparation emits deterministic `/ /es/ 302\n` bytes in `dist/_redirects`; extra routes or blank lines remain invalid. The rule has no language, geography, cookie, host, or user-agent detection.
- Existing localized and extensionless static routes are served as files. A missing route must remain an HTTP 404 using `dist/404.html`; it is not rewritten to the home page.
- `public/_headers` supplies CSP and baseline browser security headers for all static paths. A consistent LF or Windows CRLF checkout is accepted and normalized to deterministic LF bytes in `dist/_headers`.
- Astro currently emits inline `<style>` blocks, so CSP narrowly permits inline styles. Inline executable scripts do **not** receive `unsafe-inline` or `unsafe-eval`: `scripts/prepare-pages.mjs` inspects the fresh HTML, computes deterministic SHA-256 CSP hashes, and replaces the guarded placeholder only in `dist/_headers`.
- The prepare command fails if the hash placeholder changes, a header line exceeds the provider limit, the root redirect changes, `404.html` is absent, no HTML exists, unsafe script CSP is introduced, or worker/function routing artifacts are emitted.

Do not hand-maintain script hashes in `public/_headers`. Any build that changes emitted inline scripts must be prepared again from a fresh `dist/`.

## Reproducible offline preparation on Windows

Run from the repository root in PowerShell:

```powershell
$env:PNPM_CONFIG_OFFLINE = 'true'
$env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN = 'error'
$env:PNPM_CONFIG_SHELL_EMULATOR = 'true'
$env:PLAYWRIGHT_BROWSERS_PATH = '0'
Set-Location portfolio
pnpm.cmd build
node.exe scripts/prepare-pages.mjs
```

Expected final input for any future authorized upload is the prepared `portfolio/dist` directory, not the repository and not an unprepared build. The command reports HTML, inline-script, and unique-hash counts. Inspect `dist/_headers` and confirm the placeholder is absent before using the artifact.

## Local validation

```powershell
pnpm.cmd exec vitest run tests/unitarias/artefacto-pages.test.ts
pnpm.cmd exec playwright test tests/e2e/artefacto-pages.spec.ts
pnpm.cmd check
```

The Playwright audit is a deliberately small local equivalent, not a fictional Cloudflare deployment. It reads the emitted `_redirects` and `_headers`, serves only `dist` on loopback, applies the exact root redirect before assets, preserves extensionless static-file resolution and the real 404, and lets Chromium enforce the emitted CSP. It checks ES/EN pages, keyboard-driven experience behavior, no-JavaScript deep links, fonts/images/styles/scripts, CSP violations, external requests, static-only output, and absence of public PDF/profile links or synthetic case-study content.

## Future authorized post-deploy checklist

Only after T9 receives explicit publication authorization and the real target is known:

1. Build and prepare a fresh artifact with the offline commands above; retain their output.
2. Confirm the provider is serving static assets only and has no Functions or worker deployment.
3. Request `/` without following redirects: expect HTTP 302 and `Location: /es/`.
4. Request `/es/`, `/en/`, and all six localized experience detail routes: expect HTTP 200, the configured security headers, working reciprocal language links, and no CSP console violations.
5. Load the ES and EN home pages in a browser; verify styles, local fonts, images, inline modules, keyboard experience behavior, and no-JavaScript deep links.
6. Request a genuinely absent path: expect HTTP 404 with the custom not-found page, not a 200 rewrite.
7. Confirm no `_worker.js`, `_routes.json`, Functions output, private CV/PDF, unapproved profile/contact URL, or synthetic case route was published.
8. Recheck CSP and headers from the real provider because local validation does not prove Cloudflare ingestion, edge precedence, caching, or production response behavior.
9. Keep the existing Lighthouse and manual accessibility gaps open until those checks are separately completed and evidenced.
