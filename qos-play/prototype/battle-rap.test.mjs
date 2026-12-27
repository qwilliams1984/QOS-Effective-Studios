import assert from 'node:assert';
import { BATTLE_RAP_DEMO, splitAfterFees, validateSplit } from './battle-rap.js';
import { createState, createOrder, handleVerifiedWebhook, canAccess } from './core.js';

// Placeholder / hosting invariants
assert.equal(BATTLE_RAP_DEMO.placeholder, true);
assert.equal(BATTLE_RAP_DEMO.hosting.qosPaysHosting, false);
assert.equal(BATTLE_RAP_DEMO.hosting.owner, 'creator');
assert.equal(BATTLE_RAP_DEMO.priceCents, 100);
assert.equal(BATTLE_RAP_DEMO.tier, 'premium');

// 50/50 after fees: $1 at 2.9%+30c -> fee 33c, net 67c, shares 34/33 (sum exact)
let r = splitAfterFees(100, { pct: 0.029, fixedCents: 30 });
assert.equal(r.feeCents, 33); assert.equal(r.netAfterFeesCents, 67);
assert.deepEqual(r.shares.map(s => s.cents), [34, 33]);
assert.equal(r.shares.reduce((s, x) => s + x.cents, 0), r.netAfterFeesCents);

// Configurable split: 70/20/10 of net, exact sum; invalid split rejected
r = splitAfterFees(100, { pct: 0.0499, fixedCents: 9 },
  [{ party: 'league', pct: 70 }, { party: 'battlers', pct: 20 }, { party: 'qos', pct: 10 }]);
assert.equal(r.shares.reduce((s, x) => s + x.cents, 0), r.netAfterFeesCents);
assert.throws(() => validateSplit([{ party: 'a', pct: 60 }]), /total 100/);

// Purchase flow: $1 premium matchup, pass does NOT include it
const t0 = Date.UTC(2026, 11, 27, 12); const s = createState();
let pass = createOrder(s, { userId: 'u1', kind: 'pass', now: t0 });
handleVerifiedWebhook(s, { id: 'p1', type: 'payment.succeeded', orderId: pass.id, amountCents: 100 }, { signatureValid: true, now: t0 });
assert(!canAccess(s, 'u1', 'battle-rap-demo-matchup-001', t0 + 1000));
let o = createOrder(s, { userId: 'u1', itemId: 'battle-rap-demo-matchup-001', now: t0 });
assert.equal(o.amountCents, 100); assert(!canAccess(s, 'u1', o.itemId, t0));
handleVerifiedWebhook(s, { id: 'b1', type: 'payment.succeeded', orderId: o.id, amountCents: 100 }, { signatureValid: true, now: t0 });
assert(canAccess(s, 'u1', 'battle-rap-demo-matchup-001', t0 + 1000));
console.log('BATTLE RAP TESTS PASS');
