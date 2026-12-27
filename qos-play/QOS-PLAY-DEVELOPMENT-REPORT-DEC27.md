# OPERATION INDEPENDENCE — QOS Play Development Report
**Date:** Dec 27, 2026 · **Parent:** QOS Effective Enterprise · **Executive authority:** Quinton Williams
**Status:** Sandbox prototype built and tested locally. **No live transactions, signups, spending, publishing, or changes to the existing website/QR/storefront.**
**Transfer note:** This report is structured for independent review by ChatGPT (research/strategy/QA).

## Executive verdict
1. **The marketplace is buildable; the standalone $0.25 card charge is not.** Stripe minimum is $0.50 and its 2.9%+30¢ fee makes $0.25 net **−$0.06**. Square/Payhip/standard PayPal are the same or worse.
2. **Two viable $0.25 routes:** (a) **PayPal Micropayments 4.99%+9¢ if PayPal approves** → $0.1475 net; (b) **credits/wallet**: sell a $5 pack once (20×$0.25), ledger spends internally, batch creator payouts. Recommended design uses both: $1 pass/premium as headline, $0.25 items redeemed from credits (or PayPal Micro if approved).
3. **$1 works:** net $0.86 PayPal Micro / $0.67 Stripe·Square API / $0.62 Payhip Free+Stripe / $0.48 PayPal Checkout.
4. **Hosting:** Bunny Stream cheapest paid VOD ($1/mo min, $0.005–0.01/GB delivery, free basic protection, library-per-creator, scoped keys) and currently clearest legal-adult allowance — but its AUP changes **Jan 9, 2027**, needs written confirmation. Mux best API/DRM ($100/mo DRM, 100k free delivery min) but mature terms risky. Cloudflare Stream simple ($5/1,000 stored min + $1/1,000 delivered), best OAuth, no verified DRM. R2 for files/downloads (presigned, zero egress). Supabase for auth/DB/entitlements, not video egress.
5. **Marketplace payouts:** Stripe Connect is the only self-serve split/KYC/1099 system reviewed; batch payouts or fees eat $1 sales. PayPal multiparty needs platform approval. Square app-fees need each creator's own Square account (8 countries). Payhip is single-seller only.
6. **Explicit adult digital content is prohibited on Payhip/Square/Stripe and effectively PayPal** — uncensored battle rap/comedy (profanity, non-sexual) is a different, narrower question requiring written provider confirmation + age controls. Do not promise unrestricted distribution.
7. **First milestone path:** QOS-only catalog → sandbox checkout → one genuine customer purchase → webhook-verified entitlement → signed playback → ledger-recorded revenue. Nothing live until Quinton approves provider + spend.

## 1. What currently exists
- **Hub (preserve):** https://qwilliams1984.github.io/QOS-Effective-Studios/ — “More Than a Comic Book,” 3 paths (read comic / watch-listen visual audiobook / submit childhood memory), QR callout, navy/gold mobile-first; subpages hub.html (Creator Hub), kids.html, real-talk.html, adulting.html, tysonopoly.html. Printed QR points here — **do not break URL/structure**.
- **Square store:** https://qos-effective-studios.square.site — signed numbered comic $20+$8.80 shipping, merch; inventory showed 20 (unreconciled vs 5 recorded gone — reconcile before promises).
- **Payhip:** https://payhip.com/b/p0T6F pay-what-you-want digital comic (16 views/0 orders Dec 23–27); itch.io PWYW; Webtoon free. 17-page credits PDF swap still open (hosts have 16-page).
- **KDP:** Kindle $7.99 ASIN B0HW484JCM; paperback $15.99 unsigned ASIN B0HXLRB799, royalty $5.39; KDP Select OFF (exclusivity clash).
- **Catalog:** 25 podcast episodes 37:04 (1:11–2:10) — **sampled beat/vocal, do not sell as-is**; clean audiobook re-mix 21:49/5 chapters built local-only (ear-check, credits, written unsampled-beat confirmation pending); newer episodes (7UP, Midnight, Mama's Commandments, $100 Christmas 102s, Sunday Best); comic Issue #1 editions (signed 1-of-24, Creator's/Collector's 1-of-2).
- **Operation Independence:** Creator Hub directory live, 0/10 founding creators, manual listings, no exclusivity, creators keep rights/earnings. Never promise traffic/sales/hosting/dashboard not implemented.
- **Rights guardrails:** stories/narration Quinton's, AI illustration only; music clearance element-by-element; Redbox/Core6 concept private.

## 2. What has been implemented (sandbox only)
Local prototype in `prototype/`: mobile-first catalog (cover art placeholders, categories, runtime, ratings, free-preview buttons, $0.25 rent, $1/24h standard pass, premium separate, disabled future battle-rap example), purchase-history/remaining-time logic, admin metrics (visitors, previews, paying customers, item/pass purchases, gross, refunds, conversion, revenue/customer), and entitlement core:
- Order starts `pending`; **browser redirect grants nothing**.
- Access granted **only** by signature-verified payment webhook with exact amount; duplicate webhooks idempotent.
- Pass unlocks standard tier only; premium excluded. Entitlements expire at 24h; refund/chargeback revokes.
- Economics function takes provider fee inputs (no hard-coded claims).
- Postgres/Supabase-shaped schema: creators, hosting_connections, productions, revenue_agreements, customers, orders, payment_events (idempotency), entitlements, ledger_entries, payouts, analytics_events; RLS principle documented (service-role-only entitlement writes).
- **Not implemented:** real auth, real checkout, real signed playback, uploads, creator registration, age verification, tax. No media stored in prototype.

## 3. Files and systems modified
- Created only: `workspace/proactivity/dec27-qos-play/QOS-PLAY-DEVELOPMENT-REPORT-DEC27.md`, `prototype/index.html`, `prototype/core.js`, `prototype/core.test.mjs`, `prototype/schema.sql`.
- **Modified nothing existing:** website, QR, Square, Payhip, KDP, scheduled posts untouched. No accounts created, no costs incurred.

## 4. Providers evaluated
### Media bridge
| Provider | Pricing/minimum | Secure playback | Creator-owned connection | Mature | Fit |
|---|---|---|---|---|---|
| Bunny Stream | $1/mo min; storage $0.01/GB-mo; delivery $0.005 Volume / $0.01 NA-EU Std per GB; std encoding free | Token auth free (MediaCage Basic); Enterprise DRM $99/mo/library+$0.005/license; MP4 fallback (not with DRM) | Library API key; **scoped keys** by permission/resource/IP/expiry; no OAuth | Legal adult explicitly accepted now; **AUP change Jan 9 2027 removes clause** — confirm | **Phase 1 pick candidate** |
| Mux | Free 10 videos/100k delivery min; PAYG $20 credit; 1080p storage $0.003/min-mo, delivery $0.001/min after free; DRM $100/mo+$0.003/play | Signed JWT free; Widevine/PlayReady/FairPlay on Plus/Premium | Access tokens, env-scoped, broad perms; no OAuth | Terms bar “profane/obscene/objectionable” — risk | Premium/DRM later |
| Cloudflare Stream | $5/1,000 stored min prepaid + $1/1,000 delivered | Signed tokens ≤24h, IP/country rules, downloadable flag; DRM not verified | **OAuth public clients**, scopes/revocation; Stream Edit account-wide | No explicit adult allowance found | Simple central catalog |
| Cloudflare R2 | $0.015/GB-mo → $0.0185 Jan/Mar 2027; egress free; 10GB free tier | Presigned URLs 1s–7d, bucket-scoped tokens; no transcoding/DRM | Bucket-scoped token; OAuth bucket restriction unverified | Same hosting policy | Comics/audio/downloads |
| Supabase | Free (pauses idle) / Pro from $25/mo; storage/egress quotas | Private buckets + RLS + signed URLs; no video DRM/transcode | OAuth Mgmt API scopes/PATs; Platforms selective | No explicit allowance/ban found | **Control plane** |
Example delivery/1,000 plays: 90s short — Bunny $0.28–0.56, Mux/Cloudflare $1.50 (Mux free allowance covers ~66k shorts/mo); 33-min — Bunny $6.19–12.38, Mux/Cloudflare $33.
### Payments (US domestic, before commission/tax)
| Route | Fee | $0.25 net | $1 net | $5 net | Marketplace |
|---|---|---:|---:|---:|---|
| PayPal Micropayments* | 4.99%+9¢ | **$0.1475** | **$0.86** | $4.66 | Multiparty approval-gated |
| Stripe / Square API | 2.9%+30¢ | −$0.06† | $0.67 | $4.56 | **Connect: splits/KYC/1099** |
| Square Free online | 3.3%+30¢ | −$0.06† | $0.67 | $4.54 | App fees, own-account sellers, 8 countries |
| PayPal Checkout | 3.49%+49¢ | −$0.25 | $0.48 | $4.34 | Payouts 2% cap/$0.25 API |
| Payhip Free+Stripe | 5%+2.9%+30¢ | −$0.07† | $0.62 | $4.31 | Single-seller; affiliates manual |
\*Approval required. †Below minimum/economic floor — rejected or loss.
Connect “you handle pricing”: $2/monthly active creator + 0.25%+25¢/payout — **batch payouts** (per-sale payout drops $1 net to $0.42; 100×$1 batched = $66.60 before commission). Disputes: Stripe $15, PayPal $15–30/$20 chargeback, Square no dispute fee. Refunds: original processing fees generally not returned.

## 5. Verified capabilities
- Prototype tests pass (see §9): pending/redirect/bad-signature/wrong-amount grant nothing; verified webhook grants; duplicate idempotent; pass excludes premium; expiry; refund revokes; metrics math.
- Provider facts above from official pricing/docs/terms checked Dec 27, 2026 (sources §11). Anything not on an official page is flagged unknown, not assumed.
- Existing assets verified from local records through Dec 26–27 (hub/Square/Payhip/KDP/catalog above); live QR-file presence and Square stock still need final live checks.

## 6. Unresolved technical blockers
1. $0.25 standalone charge impossible/loss-making except PayPal Micro (approval unknown) or credits/IAP.
2. Bunny adult/mature continuity after Jan 9, 2027 AUP; Mux/Cloudflare/Supabase mature allowance unconfirmed in writing.
3. No OAuth connect for Mux/Bunny — pasted scoped keys only; Cloudflare OAuth is account-wide for Stream.
4. Explicit-adult payments prohibited on reviewed mainstream rails; high-risk processor = separate procurement.
5. Music rights: old mixes sampled; clean re-mix needs ear-check/credits/written beat confirmation before sale.
6. Credits/wallet legal review: stored value, money transmission, escheatment, unused-balance refunds by state.
7. Tax: sales tax/VAT by jurisdiction, 1099 responsibility by Connect model, international creator payout limits (Connect cross-border region list; Joshua/Africa payout problem from Dec 25 spark remains real).
8. Age verification, moderation, DMCA/repeat-infringer, content warnings, chargeback clawback terms in creator agreement.
9. Square stock reconciliation; Payhip/itch 17-page swap; hub QR live-file check.

## 7. Potential costs (only with Quinton approval; $0 spent)
- Sandbox/prototype: $0. Supabase Free $0 (pause risk) → Pro $25/mo at production. Bunny $1/mo min + usage (~pennies/short). Cloudflare Stream $5 block. Mux free tier → usage; DRM $100/mo only if premium requires. R2 ~$0.015–0.0185/GB-mo, egress free.
- Payments: % + fixed per sale (table §4); Connect $2/active creator/mo + payout fees; dispute fees $15+ per incident.
- Legal/tax review, age-verification vendor, domain/email — unpriced, approval-gated.

## 8. Security concerns
- Never expose private media links/API/payment credentials; secrets server-side vault only, scoped/revocable, rotate on creator exit.
- Signed playback tokens short-lived (minutes–1h), entitlement checked server-side at mint; presigned URLs are bearer tokens until expiry.
- Webhook signature verification + idempotency + amount/order match before entitlement; refund/chargeback revocation; audit ledger.
- RLS tenant isolation; service-role key never client-side; least-privilege creator keys (dedicated Bunny library / R2 bucket / Cloudflare account).
- Fraud: $1 tickets + $15 dispute fees = refund-fast policy, clear descriptors, velocity limits, payout holdback window, negative-balance clawbacks.
- Privacy: minimize PII, age-gate data handling, no selling viewer data.

## 9. Test results
`node prototype/core.test.mjs` → **ALL TESTS PASS**: pending no access; bad signature no access; wrong amount no access; verified payment grants; duplicate webhook idempotent (1 entitlement); item-only scope; 24h expiry; pass standard-yes/premium-no; remaining-time; refund revokes pass, item remains; economics 25¢@2.9%+30¢ = −6¢, $1 = 67¢; metrics gross $1.25/refunds $1.00/1 paying customer on fixture. UI is static sandbox; no live provider test performed or claimed.

## 10. Decisions requiring Quinton's approval
1. **Pricing architecture:** A) $1 pass/premium headline + $0.25 via $5 credits pack (recommended), B) apply PayPal Micropayments for standalone $0.25/$1, C) both. Item rental window: 24h assumed — confirm.
2. **Phase 1 stack:** Bunny Stream + Supabase + Stripe Connect sandbox (recommended) vs Cloudflare Stream/R2 vs Mux. Any signup/spend needs explicit go.
3. **Phase 1 catalog:** clean audiobook Vol.1 (after rights steps) + standard shorts shelf + comic bundle routing; premium = Last Straw arc/combo? Confirm titles/prices; free funnel stays free.
4. **Commission:** QOS distribution % for future creators (model supports custom per-creator/production; no number assumed).
5. **Mature line:** profanity/violence/themes with warnings+age gate on mainstream rails (written confirmation first) vs explicit catalog on separate high-risk rail later.
6. **Go-live gate:** sandbox customer test → exact final review → Quinton approval before any live transaction, creator registration, or hub/QR change.

## 11. Sources (official, checked Dec 27, 2026)
Mux pricing/docs/terms: mux.com/pricing, mux.com/docs/guides/protect-videos-with-drm, mux.com/terms/archive/terms/2026-10-12 · Bunny: bunny.net/docs/stream/pricing.md, /drm.md, /security-options, bunny.net/acceptable-use-old/, bunny.net/acceptable-use/ · Cloudflare: cloudflare.com/lp/stream/, developers.cloudflare.com/r2/pricing/, /r2/objects/upload-objects, /fundamentals/oauth/create-an-oauth-client · Supabase: supabase.com/pricing, /docs/guides/storage/security/access-control, /aup · Payhip: help.payhip.com/article/102-payhip-pricing-plans, /205-what-products-are-not-allowed-on-payhip, /115-webhooks · Square: squareup.com/help/us/en/article/5068-what-are-square-s-fees, developer.squareup.com/docs/payments-api/take-payments-and-collect-fees · PayPal: paypal.com/us/business/fees, /us/legalhub/paypal/acceptableuse-full, developer.paypal.com/platforms/overview · Stripe: stripe.com/connect/pricing, docs.stripe.com/connect/saas-platforms-and-marketplaces, support.stripe.com/questions/prohibited-and-restricted-businesses-list-faqs
