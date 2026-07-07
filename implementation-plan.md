# Implementation Plan — Premium Apple-Inspired Transformation

> Living document. Status per phase updated as work progresses.
> Companion: [`checklist.md`](checklist.md) (task-level tracking + admin handoff).

## Overview

Elevate the Datansy theme to a premium, Apple-inspired experience — hierarchy, motion,
responsiveness, performance, accessibility, polish — **preserving all Spanish copy** except
obvious fixes. Work happens on branch `claude/mcp-access-audit-s914yv`; nothing goes live
until merged to `main`.

**Design thesis:** Apple's language is restraint, not a palette. The warm Datansy brand
(burnt orange `#C2410C`, amber `#F59E0B`, stone `#1C1917`) stays; what changes is *how much*
of it appears at once. One accent per viewport, hairline borders over loud shadows,
sentence-case CTAs, calm motion. The work is largely subtractive.

**Fixed decisions:**

1. Keep warm palette, apply Apple restraint (orange = CTA accent only).
2. Honest urgency only: real inventory + real shipping cutoffs replace fake viewer counts
   and placeholder review stars.
3. Theme code only; admin-side items go to the handoff checklist.

**Rules:** no Tailwind CDN · `dty-` prefix · never hand-build CDN image URLs
(`image_url: width:` or JS helpers only) · never edit `settings_data.json`
(Shopify auto-commits it to `main`).

## Phases

| Phase | Scope | Size | Status |
|---|---|---|---|
| 0 | Baseline capture & scaffolding | S | ✅ Done (live screenshots blocked by env network policy — see Notes) |
| 1 | Design-token foundation (`dty-base.css`) | M | ✅ Done |
| 2 | Shared components (card, badges, header/footer, `dty-utils.js`) | M | ✅ Done |
| 3 | Homepage restructure & restyle | L | ✅ Done (index.json reorder deferred to Phase 9) |
| 4 | Product page: honest urgency + premium restyle | L | ✅ Done |
| 5 | Collection, search, cart (defect fixes + restyle) | M | ✅ Done (search skeletons land with Phase 6 primitive) |
| 6 | Motion system | M | ✅ Done |
| 7 | Performance (fonts, icon subset, logos, CSS requests) | S-M | ✅ Done |
| 8 | Accessibility | M | ✅ Done |
| 9 | QA, `index.json` reorder, rebase, push | S | ✅ Done |

Dependency chain: 0 → 1 → 2 → {3, 4, 5} → 6 → 7 → 8 → 9.
Motion/perf/a11y trail page work so they run against final markup.

## Defect register

| # | Defect | Location | Phase | Status |
|---|---|---|---|---|
| 1 | Non-functional cart discount form | `sections/main-cart.liquid:69-75` | 5 | ✅ Fixed |
| 2 | Free-shipping threshold missing `default: 50000` | `sections/main-cart.liquid:19` | 5 | ✅ Fixed |
| 3 | `cart.items_count` locale key — verified present; verify render only | `es.default.json:65` | 9 | ✅ Verified |
| 4 | Fake viewer count (`viewer_base`) | `main-product.liquid` | 4 | ✅ Fixed |
| 5 | Placeholder review stars ("127 reseñas") | `main-product.liquid` | 4 | ✅ Fixed |
| 6 | Dead section `dty-promo-banner.liquid` | unreferenced | 5 | ✅ Fixed |
| 7 | Heavy PNG logos/favicons (79/34/32/20 KB) | `assets/` | 7 | ✅ Fixed (166KB → 41KB) |
| 8 | 8 render-blocking stylesheets | `layout/theme.liquid` | 7 | ✅ Improved (bodegas.css merged; per-template split retained; minification deliberately skipped — Brotli makes it single-digit KB) |
| 9 | Amber `#F59E0B` fails text contrast on white | palette-wide | 1+8 | ✅ Fixed (amber text banned on light; scripted check passes AA) |
| 10 | Marquee/testimonials freeze mid-loop under reduced motion | `dty-home.css` | 6 | ✅ Fixed |
| 11 | Cart drawer hardcodes `'$50.000'` | `dty-cart-drawer.liquid` | 5 | ✅ Fixed |

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| GitHub↔Shopify sync conflicts (`templates/*.json`, `settings_data.json` auto-commit to `main`) | Never touch `settings_data.json`; template JSON edits land last; rebase before merge; theme-editor freeze window around merge |
| Cart drawer JS builds DOM strings — CSS class renames silently break it | No renames, additive styling only; grep JS before class changes |
| Schema block removal breaks `templates/product.json` | Same-commit template update; `validate-theme.mjs` gate |
| `variant-selects` regression | `data-option-*` attrs + `<script data-product-json>` = frozen API |
| Vitals/Refresh class contract | Keep `card__*` classes + `#vitals-product-reviews` anchor verbatim |

## Verification

- `node scripts/validate-theme.mjs` after every phase (0 errors required).
- Grep-based class/translation-key parity checks after CSS/JS/Liquid edits.
- Scripted WCAG contrast computation for all new color pairings.
- `node scripts/audit-links.mjs` pre-delivery (needs live-store network).
- Playwright screenshots at 375/768/1440 (blocked in this environment — see Notes).

## Notes

- **2026-07-07 (Phase 9):** All QA sweeps clean. `audit-links.mjs` could not reach the live
  store (network policy) — verified referenced handles via the Shopify Admin API instead:
  all collections/pages exist. Two content gaps for admin: theme links to `/blogs/noticias`
  but the only blog is `news` (0 articles); collection `celulares` has 0 products.

- **2026-07-07 (Phase 0):** Baseline `validate-theme.mjs` clean (0 errors, 0 warnings).
  Branch even with `origin/main` at start. Live-site screenshots not capturable from this
  environment: the network policy denies `datansy.com` (proxy CONNECT 403). To enable
  before/after captures, allowlist `datansy.com` in the Claude environment's network policy.
