import assert from 'node:assert/strict';
import {createState,createOrder,handleVerifiedWebhook,canAccess} from './core.js';
const failures=[];
function check(name,fn){try{fn();console.log('PASS',name)}catch(e){failures.push(name);console.error('FAIL',name,e.message)}}
function setup(){const s=createState();const o=createOrder(s,{userId:'qa',itemId:'sunday-best',now:1000});const event=(id,type='payment.succeeded',amountCents=25,now=2000)=>handleVerifiedWebhook(s,{id,type,orderId:o.id,amountCents},{signatureValid:true,now});return {s,o,event}}
check('distinct success events cannot duplicate entitlement',()=>{const {s,event}=setup();event('a');event('b');assert.equal(s.entitlements.length,1)});
check('late success cannot resurrect refunded order',()=>{const {s,event}=setup();event('a');event('b','payment.refunded');event('c');assert.equal(canAccess(s,'qa','sunday-best',3000),false)});
check('wrong amount never grants access',()=>{const {s,event}=setup();event('a','payment.succeeded',24);assert.equal(canAccess(s,'qa','sunday-best',3000),false)});
check('unknown order kind rejected',()=>{assert.throws(()=>createOrder(createState(),{userId:'qa',itemId:'sunday-best',kind:'unknown'}))});
check('missing customer identity rejected',()=>{assert.throws(()=>createOrder(createState(),{itemId:'sunday-best'}))});
if(failures.length){console.error(failures.length+' regression failures');process.exitCode=1}
