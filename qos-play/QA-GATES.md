# QOS Play — launch gates

2026-12-27. Sandbox only. No spend or production deployment authorized.

## Verified provider constraints
- GitHub Pages prohibits primarily commercial transaction and SaaS sites: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features . Keep repository for development; preserve existing QR destination as informational gateway only, subject to policy. Evaluate commercially permitted hosting before launch.
- Stripe USD minimum $0.50: https://docs.stripe.com/currencies . Do not route $0.25 standalone purchases through Stripe.
- PayPal marketplace sandbox available before approval; live requires approved partner status: https://developer.paypal.com/platforms/get-started/ . Confirm micropayment compatibility and minimum independently; do not advertise as approved.

## Acceptance tests (not yet executed)
- Install PWA on Android Chrome and iOS Safari; validate icons, standalone launch, scoped service worker, offline shell, and update behavior. Never cache premium media, checkout, account data or tokens. Replace temporary icon with approved artwork and appropriate PNG sizes.
- Preserve existing QR and storefront. Verify commercial host terms, free-tier quotas and no unapproved overage.
- Server verifies webhook signature, merchant, currency, amount, order, and completed payment; replay and duplicate events cannot duplicate entitlements or ledger entries. Reject forged browser redirects. Refund and dispute revoke access. Expired passes deny access. Premium excluded from standard day pass.
- Creator tenant isolation; scoped upload authorization; signed short-lived playback; no permanent premium URLs or secrets in public repository.
- Verify fee and split calculations in integer cents; reconcile to actual processor ledger; confirm mature nonsexual battle rap policy and rights before publication.
- No public onboarding, crowdfunding, stored value or live payments until provider approval and legal/tax review as applicable.

## Handoff
PWA lab in qos-play/pwa-lab is isolated from Muse prototype. Merge only after review. Creator Lab remains unchanged. No provider account created, no real payment tested, no device test completed.
