import assert from 'node:assert';
import {createState,createOrder,handleVerifiedWebhook,canAccess,remainingMs,economics,adminMetrics} from './core.js';
const t0=Date.UTC(2026,11,27,12);let s=createState();s.visitors.add('u1');s.previewViews=3;
// redirect alone / pending grants nothing
let o=createOrder(s,{userId:'u1',itemId:'sunday-best',now:t0});assert.equal(canAccess(s,'u1','sunday-best',t0),false);
// bad signature grants nothing
assert.equal(handleVerifiedWebhook(s,{id:'e0',type:'payment.succeeded',orderId:o.id,amountCents:25},{signatureValid:false,now:t0}).ok,false);
assert.equal(canAccess(s,'u1','sunday-best',t0),false);
// wrong amount grants nothing
handleVerifiedWebhook(s,{id:'eX',type:'payment.succeeded',orderId:o.id,amountCents:1},{signatureValid:true,now:t0});
assert.equal(canAccess(s,'u1','sunday-best',t0),false);
// verified exact payment grants, duplicate webhook idempotent
let r=handleVerifiedWebhook(s,{id:'e1',type:'payment.succeeded',orderId:o.id,amountCents:25},{signatureValid:true,now:t0});assert(r.ok);
assert.equal(handleVerifiedWebhook(s,{id:'e1',type:'payment.succeeded',orderId:o.id,amountCents:25},{signatureValid:true,now:t0}).duplicate,true);
assert.equal(s.entitlements.length,1);assert(canAccess(s,'u1','sunday-best',t0+3600e3));
assert(!canAccess(s,'u1','mamas-commandments',t0));assert(!canAccess(s,'u1','sunday-best',t0+24*3600e3+1));
// pass: standard yes, premium no
let p=createOrder(s,{userId:'u1',kind:'pass',now:t0});
handleVerifiedWebhook(s,{id:'e2',type:'payment.succeeded',orderId:p.id,amountCents:100},{signatureValid:true,now:t0});
assert(canAccess(s,'u1','mamas-commandments',t0+1000));assert(!canAccess(s,'u1','last-straw-arc',t0+1000));
assert(remainingMs(s,'u1','mamas-commandments',t0)>23*3600e3);
// refund revokes pass (item entitlement for sunday-best remains)
handleVerifiedWebhook(s,{id:'e3',type:'payment.refunded',orderId:p.id,amountCents:100},{signatureValid:true,now:t0+2000});
assert(!canAccess(s,'u1','mamas-commandments',t0+3000));assert(canAccess(s,'u1','sunday-best',t0+3000));
// economics sanity: 2.9%+30c destroys 25c
assert.equal(economics(25,{pct:.029,fixedCents:30}).netAfterFeesCents,-6);
assert.equal(economics(100,{pct:.029,fixedCents:30}).netAfterFeesCents,67);
let m=adminMetrics(s);assert.equal(m.grossCents,125);assert.equal(m.refundsCents,100);assert.equal(m.payingCustomers,1);
console.log('ALL TESTS PASS',m);
