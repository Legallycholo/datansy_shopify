# Transformation Checklist — single source of truth

> Living document. `[x]` = done, `[ ]` = pending, `[-]` = skipped/blocked (reason inline).
> Plan: [`implementation-plan.md`](implementation-plan.md).

## Phase 0 — Baseline & scaffolding

- [x] `validate-theme.mjs` baseline run — 0 errors, 0 warnings
- [x] Branch state checked — even with `origin/main`
- [x] `implementation-plan.md` created
- [x] `checklist.md` created
- [-] Live-site baseline screenshots (375/768/1440) — **blocked**: environment network
  policy denies `datansy.com`; allowlist it to enable before/after captures

## Phase 1 — Design tokens (`assets/dty-base.css`)

- [x] Add `--text-5xl` / `--text-6xl`; fluid heading clamps
- [x] Display tracking `-0.022em`; kill positive tracking except eyebrow labels
- [x] Syne restricted to h1/h2/section headings + logo; rest → DM Sans
- [x] `.btn` sentence-case, DM Sans; delete shine-sweep `::after`
- [x] Add `.btn--secondary` (dark) + `.btn--ghost` (hairline)
- [x] Add `--space-28` / `--space-32`; `.dty-section` rhythm (24 desktop / 12 mobile)
- [x] Neutral hover shadows (de-tint orange); add `--shadow-dty-rest` hairline
- [x] Border-first `.dty-card`; converge with `.dty-surface`
- [x] Section labels lose glowing dot → muted
- [x] Cart prices orange → dark (`dty-header.css`)
- [x] Deprecate `.dty-gradient-text` (grep + replace usages)
- [x] Easing tokens `--ease-spring`, `--ease-out-expo`
- [x] Grep class parity vs JS DOM strings (`dty-header.js`, `dty-product.js`)

## Phase 2 — Shared components

- [x] Product card border-first restyle (`dty-product-card.liquid`, `dty-catalog.css`)
- [x] Keep Vitals/Refresh classes verbatim (`card__heading`, `card__media`, `full-unstyled-link`)
- [x] Badge system: amber = sale only (dark text); informational → neutral
- [x] Header refinements (mega-menu tokens, search pill)
- [x] Footer rhythm + heading demotion
- [x] New `assets/dty-utils.js` (shared observer, image helper, reduced-motion flag)
- [x] Wire `dty-utils.js` into `theme.liquid`; delegate existing IIFEs

## Phase 3 — Homepage

- [x] Hero: remove amber text-glow
- [x] Hero: pulsing circles + dot grid → one static subtle radial
- [x] Hero: floating cards stop bobbing (hover lift only)
- [x] Hero: CTA hierarchy (one orange + one ghost)
- [x] Hero: remove scroll-mouse indicator; cap height ~70vh
- [x] `dty-sourcing-hubs`: absorb regions via compact flag-row block
- [x] Restyle: marquee, category grid, presales, FAQ, coupon CTA (solid pill),
      testimonials, product slider, featured collections, blog strip
- [x] `.dty-reveal` staggers on all sections
- [ ] `templates/index.json` reorder (deferred to Phase 9 — sync risk):
      hero → categories → slider_catalog → marquee → slider_offers → featured →
      hubs → presales → testimonials → FAQ → coupon → blog; remove `slider_new` + `dty_regions`

## Phase 4 — Product page

- [x] Delete placeholder `reviews` block (markup + schema + preset)
- [x] Delete fake viewer count (`show_urgency`, `viewer_base`)
- [x] Update `templates/product.json` in same commit
- [x] Real stock indicator (inventory-tracked, `low_stock_threshold` setting, per-variant)
- [x] Shipping cutoff (`cutoff_hour` setting, America/Santiago via `Intl.DateTimeFormat`)
- [x] Gallery crossfade (200ms opacity); thumb active ring; quiet glass arrows
- [x] Buy area: ATC only orange element; payment button neutral-dark; hairline stepper
- [x] Fix hardcoded `$50.000` strings → derive from `settings.free_shipping_threshold`
- [x] Trust/FAQ/tabs → hairline-divider lists; smooth `<details>` chevron
- [x] Frozen API untouched: `data-option-*`, product JSON script, `#vitals-product-reviews`

## Phase 5 — Collection, search, cart

- [x] Collection: neutral filter chips, quiet sort pill, minimal pagination
- [x] Predictive search: new tokens + skeleton rows (skeleton lands with Phase 6 primitive)
- [x] Cart page: threshold `| default: 50000` (defect #2)
- [x] Cart page: discount form → `/discount/CODE?redirect=/cart` + honest label (defect #1)
- [x] Cart drawer: Liquid-computed initial shipping state (defect #11)
- [x] Cart drawer: hairline items, dark prices (done Phases 1-2); fetch skeleton lands in Phase 6
- [x] Delete `sections/dty-promo-banner.liquid` + orphaned CSS (defect #6)

## Phase 6 — Motion

- [x] Reveals: all homepage sections, collection grid stagger, PDP info column
- [x] Drawer spring easing (`0.45s var(--ease-spring)`)
- [x] Sticky header condense state; mobile hide-on-scroll-down
- [x] `.dty-skeleton` primitive (transform-based)
- [x] ATC micro-feedback (checkmark + scale)
- [x] Marquee/testimonials reduced-motion fix (defect #10)

## Phase 7 — Performance

- [x] Merge `bodegas.css` into `dty-base.css` (8 → 7 sheets)
- [x] Trim Google Fonts weights post-audit
- [x] Material Symbols `icon_names=` subsetting
- [x] Compress logo/favicon PNGs (defect #7)
- [x] Image attribute audit (widths/sizes/loading/dimensions)
- [x] Re-verify PDP LCP preload vs final gallery sizes

## Phase 8 — Accessibility

- [x] Scripted WCAG contrast check on all token pairings (defect #9)
- [x] Hero muted white 0.55 → 0.65+
- [x] Focus-visible: swatches, drawer closes, FAQ summaries, steppers
- [x] Spanish `aria-label`s on quantity buttons
- [x] `aria-live="polite"` for cart updates + predictive search
- [x] Drawer focus trap verify/add
- [x] Heading audit (hero = h1, sections h2)
- [x] PDP tabs: complete or simplify `role="tab"` pattern

## Phase 9 — QA & merge prep

- [x] `validate-theme.mjs` clean (0 errors after every phase)
- [x] Grep sweeps: JS classes ↔ CSS ✓; `| t` keys ↔ locale ✓; no dead refs ✓
- [x] Verify `cart.items_count` renders (defect #3 — key present with one/other pluralization; usage passes count param correctly)
- [x] Breakpoint consolidation reviewed — 768/1024 are canonical; remaining 479px queries are deliberate xs-screen adjustments, kept
- [x] `templates/index.json` reorder: 14 → 12 sections, products at position 3, regions merged into hubs country row, duplicate "Nuevos Ingresos" slider removed
- [x] Rebase check: branch 9 commits ahead of `origin/main`, 0 behind — no conflicts
- [-] `audit-links.mjs` blocked by network policy (all links false-negative); **substituted with Shopify Admin API check** — all referenced collections/pages exist; two content gaps found (see handoff)
- [x] Final doc updates + push

---

## Admin handoff (not executed — requires Shopify Admin / user action)

- [ ] **Blog handle mismatch**: theme links point to `/blogs/noticias` but the store's only
  blog is `news` (0 articles). Create a blog with handle `noticias` (or update footer/blog
  links + the blog-strip section setting to the `news` blog) and publish at least one post.
- [ ] **Empty collection**: `celulares` exists but has 0 products — nav links land on an
  empty page. Add products or hide the link until stocked.

- [ ] Install **Vitals** app for real reviews (project Phase 11); placeholder stars removed in theme
- [ ] Verify discount code **BIENVENIDO10** exists and is active (theme references it)
- [ ] Pixel/GTM verification — ADVERTISING_SETUP.md notes 0 orders / 439 sessions; pixels may not fire
- [ ] Provide **vector logo source** → swap PNG wordmark for SVG
- [ ] Navigation menu review (theme code only styles what admin menus define)
- [ ] Markets/currency admin setup (per Implementing_phases.md pending items)
- [ ] After merge: theme-editor smoke test (sections render, settings intact)
- [ ] Optional: re-add "Nuevos Ingresos" product slider from theme editor if wanted
      (removed from homepage as duplicate of catalog slider)
- [ ] Optional: allowlist `datansy.com` in the Claude environment network policy for
      before/after screenshot verification
