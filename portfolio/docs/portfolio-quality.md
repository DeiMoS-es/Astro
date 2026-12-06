# Portfolio local quality baseline (F10/F11)

Date: 2026-12-05. Scope: local static Astro output in Chromium, compared with the three repository mockups in `design/mockups/`. This is not deployment evidence and does not cover Cloudflare behavior.

## Visual comparison

Inspected full-page captures at 320, 390, 768, 1024, 1536 and 1920 CSS px, plus the experience dialog at 1024 px and the no-JavaScript experience detail at 390 px. Captures were written outside the repository to OS temporary storage.

The implementation preserves the mockups' meaningful approved visual language: warm paper background, dark editorial serif headings, electric-blue italic emphasis, restrained blue diagonal geometry, compact sans-serif body copy, numbered sections, bilingual navigation, bordered actions, experience rows, desktop/mobile reflow and a side experience detail state. At 768 and 1024 px the complete desktop navigation is intentionally replaced by the native mobile menu because the six links plus tools do not fit without overflow.

Expected content differences are not design defects: the supplied portraits, fictional case studies, unverified metrics, social/contact profiles and downloadable CV are not published. Project cards and project-detail media therefore remain absent until real records and assets are explicitly approved. The current hero geometry substitutes for the unapproved portrait rather than suggesting a real image exists.

Meaningful remaining visual differences from the mockups:

- The desktop experience section is narrower and less compositionally rich when its detail dialog is closed; opening the dialog restores the intended side-by-side emphasis.
- The scrolling overview has more vertical whitespace than the compact multi-screen presentation because it preserves all truthful sections in one document and has no approved project cards, portrait or contact block to fill the mockup regions.
- The standalone no-JavaScript experience page is deliberately simpler than the project-detail mockup. No approved public case study exists, so the fictional StockCopilot detail was not reproduced.

No horizontal overflow was measured at any inspected width. The tablet project heading was corrected so `seleccionados` no longer breaks into an orphan letter.

### Capture evidence

| Capture | CSS configuration | Bytes |
| --- | ---: | ---: |
| `overview-320.png` | 320 × 844 viewport, full page | 275,858 |
| `overview-390.png` | 390 × 844 viewport, full page | 276,056 |
| `overview-768.png` | 768 × 1000 viewport, full page | 330,963 |
| `overview-1024.png` | 1024 × 1000 viewport, full page | 402,977 |
| `overview-1536.png` | 1536 × 1000 viewport, full page | 463,197 |
| `overview-1920.png` | 1920 × 1000 viewport, full page | 472,284 |
| `experience-dialog-1024.png` | 1024 × 900 viewport, full page | 556,593 |
| `experience-detail-390-no-js.png` | 390 × 844, JavaScript disabled, reduced motion | 102,256 |

## Functional and accessibility evidence

Automated Chromium checks cover:

- keyboard entry through the skip link, visible focus, native menu operation, experience dialog focus entry and Escape closing;
- reflow and absence of horizontal overflow at all six widths;
- computed main color-pair contrast: ink/paper 16.42:1, blue/paper 7.27:1 and white/blue 8.24:1;
- reduced-motion removal of animation/transition behavior;
- navigation and experience detail with JavaScript disabled;
- browser console errors, page errors and failed resources;
- internal links and local resources present on the Spanish overview;
- no emitted email, phone, LinkedIn, GitHub, PDF, fictional StockCopilot route or structured data;
- localized titles/descriptions, conditional canonical/Open Graph URL, robots, sitemap inventory and the custom 404 page.

These checks are not a WCAG conformance audit. No manual screen-reader session, browser zoom matrix, high-contrast/forced-colors review, speech input test, cognitive walkthrough or real-user accessibility study was completed. Automated evidence confirms focus enters the dialog and Escape closes it; deterministic focus restoration after the native Escape/history transition is not claimed.

## SEO and static failure behavior

`PORTFOLIO_SITE_ORIGIN` is the only accepted source for absolute public URLs. Its literal input must be a bare HTTPS origin using a fully qualified DNS hostname, with at most one trailing `/`. Validation happens before URL normalization, so an explicit default port (`:443`), dot-normalized path (`/a/..`), empty query/hash/userinfo marker, credentials, another path or a non-HTTPS scheme is rejected. IP literals, loopback/private addresses, single-label preview hosts and local/internal/test suffixes are also rejected; the reserved `.example` DNS suffix remains valid for isolated offline verification. Without a valid origin, canonical and `og:url` fields are omitted, `robots.txt` omits `Sitemap:`, and the generated `sitemap.xml` contains no URLs. Isolated builds with the two reproduced ambiguous inputs confirmed that same no-origin artifact. With `https://portfolio.example` in the configured verification build, localized canonical/Open Graph URLs, the robots sitemap line and only real public routes were emitted.

All six Spanish/English experience-detail pages emit reciprocal alternate metadata. With a configured origin the head `hreflang` target is absolute and `og:locale:alternate` matches the other locale; without one the head target safely falls back to the existing relative route. The visible language selector remains a native relative link in both cases, so local navigation and no-JavaScript behavior do not depend on the synthetic origin.

Astro static output does not retain an endpoint's source `Response` status for a generated file: local `astro preview` serves the origin-less `sitemap.xml` placeholder as HTTP 200. Its body contains no origin or URL entries. In contrast, an actually missing route was requested over HTTP and returned 404 with the custom `404.html` content. Hosting-specific 404, headers and redirects remain T8 work and must not be inferred from Astro preview.

No JSON-LD is emitted because there are no additional approved public facts that require structured data. No unapproved image or profile URL is emitted.

## Performance evidence and gaps

Lighthouse is not present in the existing offline installation, so no Lighthouse run or category score is reported and the ≥95 target is unverified. No package or browser dependency was installed. There are no lab performance numbers, field data, Core Web Vitals, RUM or real-user measurements in this report.

## Known missing final inputs

- approved public project/case-study records and their media;
- approved portrait/profile media, if one is intended;
- approved public CV document(s);
- approved public contact and social/profile URLs;
- a real production origin;
- deployment-host verification, including Cloudflare 404/headers/redirect semantics (T8).
