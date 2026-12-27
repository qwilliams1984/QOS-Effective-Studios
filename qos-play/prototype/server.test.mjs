import assert from 'node:assert';
import { server, sign, verifyPlaybackToken } from './server.mjs';

await new Promise(r => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const post = async (path, body, headers = {}) => {
  const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { status: res.status, json: await res.json() };
};
try {
  // Catalog carries $0.25 candidate, $1 pass, battle rap demo + split example
  const cat = await (await fetch(base + '/catalog')).json();
  assert(cat.items.some(i => i.priceCents === 25));
  assert.equal(cat.pass.priceCents, 100);
  assert.equal(cat.battleRapDemo.placeholder, true);
  assert.equal(cat.battleRapSplitExample.shares.reduce((s, x) => s + x.cents, 0), cat.battleRapSplitExample.netAfterFeesCents);

  // Checkout alone grants nothing; playback denied before payment
  let { json } = await post('/sandbox/checkout', { userId: 'u1', itemId: 'battle-rap-demo-matchup-001' });
  const orderId = json.order.id;
  let pb = await fetch(`${base}/playback/battle-rap-demo-matchup-001?userId=u1`);
  assert.equal(pb.status, 403);

  // Unsigned/forged webhook grants nothing
  const forged = JSON.stringify({ id: 'evt_forge', type: 'payment.succeeded', orderId, amountCents: 100 });
  let w = await post('/sandbox/webhook', forged, { 'x-qos-signature': 'deadbeef' });
  assert.equal(w.status, 400);
  pb = await fetch(`${base}/playback/battle-rap-demo-matchup-001?userId=u1`);
  assert.equal(pb.status, 403);

  // Correctly signed webhook grants; playback token verifies and expires
  const evt = JSON.stringify({ id: 'evt_1', type: 'payment.succeeded', orderId, amountCents: 100 });
  w = await post('/sandbox/webhook', evt, { 'x-qos-signature': sign(evt) });
  assert.equal(w.status, 200); assert(w.json.ok);
  pb = await fetch(`${base}/playback/battle-rap-demo-matchup-001?userId=u1`);
  assert.equal(pb.status, 200);
  const { playbackToken } = await pb.json();
  assert.equal(verifyPlaybackToken(playbackToken).ok, true);
  assert.equal(verifyPlaybackToken(playbackToken, Date.now() + 301e3).ok, false);
  assert.equal(verifyPlaybackToken(playbackToken + 'x').ok, false);

  // Simulate-pay path (provider stand-in) for the $1 standard pass
  ({ json } = await post('/sandbox/checkout', { userId: 'u2', kind: 'pass' }));
  let sp = await post('/sandbox/simulate-pay', { orderId: json.order.id });
  assert(sp.json.ok);
  pb = await fetch(`${base}/playback/sunday-best?userId=u2`);
  assert.equal(pb.status, 200);
  pb = await fetch(`${base}/playback/battle-rap-demo-matchup-001?userId=u2`);
  assert.equal(pb.status, 403); // premium excluded from pass
  console.log('SERVER TESTS PASS');
} finally { server.close(); }
