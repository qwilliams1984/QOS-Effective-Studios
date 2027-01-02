# QOS Play — Phase 2 consumer storefront (January 2, 2027)

Development preview only. This is a new, isolated directory on the
operation-independence development branch. It uses the existing Phase 1
prototype/core.js in-memory state functions; it does not replace the
prototype, Creator Lab, PWA, TV lab, Worker or public landing page.

## What is implemented

- Original black/deep-navy and warm-gold identity modeled on the founder's
  promotional mockups; responsive CSS and existing Tyson's Story artwork.
- Four title entries: Sunday's Best, Mama's Commandments, Tyson's Story
  podcast, and Before I Became Me Issue #1.
- Category filters, title search, local-device saved list, accessible detail
  dialog, official public watch/listen/store links and no-subscription messaging.
- Existing proposed 25-cent standard-item rental and $1 24-hour standard pass
  in memory. Button labels specify simulation; neither charges money nor
  unlocks premium media. Prices and short runtimes are Phase 1 candidates,
  not final retail terms.
- Arcade, gift cards and Rights Exchange are disclosed as future concepts,
  not active services. No fake creators, ratings, audience numbers or products.
- Existing comic cover referenced from repository root. WebP derivatives of
  owned approved-reference artwork: 04_Family_Portrait.png,
  Mama's ten commandments.png, Golden-Hour Family Gathering with Big Mama's
  Silhouette.png. Original files remain untouched. Verify final promotional
  art and metadata with the founder before public use.

## Run from a checkout

From the repository root on operation-independence:

    python3 -m http.server 8765

Open http://localhost:8765/qos-play/storefront/ in a browser. The source must
be served over HTTP so the ES module loads. No packages, services or new
accounts are needed. Do not publish this directory as a live commercial
GitHub Pages storefront.

    node --test qos-play/storefront/app.test.mjs

The four zero-dependency simulated DOM behavior regressions passed on
January 2. Browser render and device interaction tests were blocked in the
development environment (local Chromium binary missing; remote browser could
not connect to loopback); visual sign-off is still outstanding. The next
checkpoint is actual desktop/mobile screenshots, keyboard/focus testing,
art crop review, title-specific preview links, actual runtimes, final price
and rental decisions. Existing public links are sourced from the founder's
provided published URLs, not independently live-checked during this build.

## Non-goals

No real checkout, accounts, gift-card balances, stored-value transfers,
copyright licensing, premium playback, live events, production deployment,
changes to main, or additional cost. Preserve the QA-GATES.md release
criteria before commerce or public launch.
