# Portfolio plan — local implementation from Engram F01–F12 and the existing mockups
Branch: `feat/portfolio-plan` · Delivery strategy: `ask-on-risk` (local only; no push, PR or deployment)
Runner: pnpm / Astro / Vitest / Chromium Playwright on Windows; forecast above 400 authored lines, with separate work-unit commits.

## Specs

- S1 — «continua con todo de manera automatizada» and «ya tienes el plan». Roadmap reference: Engram `portfolio/features-para-revision` (2029); current F05 evidence: `f05/primer-corte-estatico` (2075). Complete the authorized local work in dependency order; publishing remains separate.
- S2 — «ejecuta los tests que necesites». Run relevant focused and full checks; record RED/GREEN when applicable.
- S3 — «sigue el diseño de los mockups». References: `design/mockups/01-diseno-maestro.png`, `design/mockups/02-pantallas-escritorio.png`, `design/mockups/03-detalle-proyecto-mobile.png`.
- S4 — «para hiberus aqui tienes el logo:». Use the supplied image as a local asset for the third timeline entry, with the CV facts already shared for the experience.

## Tasks

- T1 [S1–S4] — Preserve the two verified experience entries and finish F05 with Hiberus; parent; done; RED: missing third entry, GREEN: 17 E2E, Astro and Vitest.
- T2 [S1–S3] — F02/F03: editorial UI foundations, layout, navigation and language routes; writer route to be confirmed after T1; pending; commit pending.
- T3 [S1–S3] — F04: hero and verified actions against the master mockup; writer route to be confirmed after T2; pending; commit pending.
- T4 [S1–S3] — F06: project index and case-study routes using verified content; writer route to be confirmed after T2; pending; commit pending.
- T5 [S1–S3] — F07/F08: profile, services, contact and public-CV states; writer route to be confirmed after T2; pending; commit pending.
- T6 [S1–S3] — F09: nonessential motion and reduced-motion behavior; parent; pending; commit pending.
- T7 [S1–S3] — F10/F11: full local quality and visual checks; verify and document missing final assets or approval without inventing content; parent; pending; commit pending.
- T8 [S1–S3] — F12: configure and verify the local deployment artifact; parent; pending; commit pending.
- T9 [S1] — F12: publish/deploy; blocked; requires separate explicit publication authorization and target confirmation.

## Log

- L1 — «continua con todo de manera automatizada, ya tienes el plan ejecuta los tests que necesites y sigue el diseño de los mockups, para hiberus aqui tienes el logo:» [short-lived signed media URL omitted].
- L2 — F01 and the previously verified editorial/experience work are present. The prior two-entry F05 work is unstaged in the original worktree; preserve and commit it separately from the third entry. Unrelated paths and the private CV must not be staged. The first roadmap explorer returned `invalid_request`; the parent recovered the plan from Engram and verified the current portfolio paths. The combined status check timed out at 8 seconds; a bounded cached-index check finished with no staged paths.
- L3 — Work-unit boundary `f6407c3` captures the previously verified two-entry timeline (986 authored lines, including its tests and this document). This is a coherent historical baseline, kept separate from new work; any delivery shape is deferred. Staging initially picked up CRLF from the one already-touched Astro page; normalized only that path and reran `git diff --cached --check`. WSL Git lacked author identity, so the commit used the existing configured Windows Git identity.
- L4 — T1 RED: both Hiberus checks failed as expected before the entry existed. GREEN: 14 focused and 17 full Playwright tests, zero Astro diagnostics, one Vitest test, and inspected desktop/mobile captures. The user-supplied Hiberus logo is a local JPEG. No additional results or client logo were invented.
