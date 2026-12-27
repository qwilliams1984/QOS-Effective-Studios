// QOS Play sandbox server — zero dependencies, NO live payments, NO real media.
// Run: node server.mjs   (PORT env optional, default 8787)
// Advance toward real sandbox checkout + server-verified playback:
//  - POST /sandbox/checkout      creates a pending order (grants nothing)
//  - POST /sandbox/webhook       provider-style webhook; HMAC signature over the
//                                raw body must verify before any entitlement exists
//  - POST /sandbox/simulate-pay  TEST ONLY: signs+delivers a webhook like a provider would
//  - GET  /playback/:itemId      requires entitlement; returns a short-lived signed
//                                token for the creator's external host (no media here)
// Secrets come from env in real deployments; the dev default below is sandbox-only.
import http from 'node:http';
import crypto from 'node:crypto';
import { createState, createOrder, handleVerifiedWebhook, canAccess, CATALOG, PASS } from './core.js';
import { BATTLE_RAP_DEMO, splitAfterFees } from './battle-rap.js';

const WEBHOOK_SECRET = process.env.QOS_SANDBOX_WEBHOOK_SECRET || 'sandbox-only-secret';
const TOKEN_SECRET = process.env.QOS_SANDBOX_TOKEN_SECRET || 'sandbox-only-token-secret';
export const state = createState();
let eventSeq = 0;

export function sign(body, secret = WEBHOOK_SECRET) {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}
export function verifySignature(body, signature, secret = WEBHOOK_SECRET) {
  if (!signature) return false;
  const expected = Buffer.from(sign(body, secret));
  const given = Buffer.from(String(signature));
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}
// Short-lived playback token the external host (creator-owned account) would verify.
export function mintPlaybackToken({ userId, itemId, ttlSec = 300, now = Date.now() }) {
  const payload = Buffer.from(JSON.stringify({ userId, itemId, exp: now + ttlSec * 1000 })).toString('base64url');
  return `${payload}.${sign(payload, TOKEN_SECRET)}`;
}
export function verifyPlaybackToken(token, now = Date.now()) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !verifySignature(payload, sig, TOKEN_SECRET)) return { ok: false, reason: 'bad_token' };
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  if (now >= data.exp) return { ok: false, reason: 'expired' };
  return { ok: true, ...data };
}

function send(res, code, obj) { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); }
function readBody(req) { return new Promise(r => { let b = ''; req.on('data', c => b += c); req.on('end', () => r(b)); }); }

export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'GET' && url.pathname === '/catalog')
      return send(res, 200, { items: CATALOG, pass: PASS, battleRapDemo: BATTLE_RAP_DEMO,
        battleRapSplitExample: splitAfterFees(100, { pct: 0.029, fixedCents: 30 }) });
    if (req.method === 'POST' && url.pathname === '/sandbox/checkout') {
      const { userId, itemId, kind } = JSON.parse(await readBody(req) || '{}');
      const order = createOrder(state, { userId, itemId, kind });
      return send(res, 201, { order, note: 'pending — access only after verified webhook' });
    }
    if (req.method === 'POST' && url.pathname === '/sandbox/webhook') {
      const raw = await readBody(req);
      const signatureValid = verifySignature(raw, req.headers['x-qos-signature']);
      const result = handleVerifiedWebhook(state, JSON.parse(raw || '{}'), { signatureValid });
      return send(res, result.ok ? 200 : 400, result);
    }
    if (req.method === 'POST' && url.pathname === '/sandbox/simulate-pay') {
      const { orderId } = JSON.parse(await readBody(req) || '{}');
      const order = state.orders.find(o => o.id === orderId);
      if (!order) return send(res, 404, { ok: false, reason: 'unknown_order' });
      const event = { id: `evt_sim_${++eventSeq}`, type: 'payment.succeeded', orderId, amountCents: order.amountCents };
      const raw = JSON.stringify(event);
      const result = handleVerifiedWebhook(state, event, { signatureValid: verifySignature(raw, sign(raw)) });
      return send(res, 200, result);
    }
    if (req.method === 'GET' && url.pathname.startsWith('/playback/')) {
      const itemId = decodeURIComponent(url.pathname.slice('/playback/'.length));
      const userId = url.searchParams.get('userId');
      if (!canAccess(state, userId, itemId)) return send(res, 403, { ok: false, reason: 'no_entitlement' });
      // Real flow: exchange this token with the creator's external host for a
      // signed stream URL. QOS never stores or serves the media itself.
      return send(res, 200, { ok: true, playbackToken: mintPlaybackToken({ userId, itemId }), expiresInSec: 300 });
    }
    return send(res, 404, { ok: false, reason: 'not_found' });
  } catch (e) { return send(res, 400, { ok: false, reason: String(e.message || e) }); }
});
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 8787;
  server.listen(port, () => console.log(`QOS Play sandbox on http://localhost:${port}`));
}
