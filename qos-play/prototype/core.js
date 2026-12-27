// QOS Play sandbox core — no live payments, no secrets, no media URLs.
export const CATALOG=[
 {id:'sunday-best',title:"Tyson's Story: Sunday Best",type:'short',category:'Before I Became Me',runtimeSec:90,rating:'PG',tier:'standard',priceCents:25,previewSec:15,creatorId:'qos',art:'🌅'},
 {id:'mamas-commandments',title:"Mama's Commandments",type:'short',category:'Before I Became Me',runtimeSec:90,rating:'PG',tier:'standard',priceCents:25,previewSec:15,creatorId:'qos',art:'🩴'},
 {id:'last-straw-arc',title:'The Last Straw — Full Arc',type:'series',category:'Tyson’s Story',runtimeSec:270,rating:'PG-13',tier:'premium',priceCents:100,previewSec:20,creatorId:'qos',art:'🥤'},
 {id:'comic-issue-1',title:"Before I Became Me — Issue #1",type:'comic',category:'Comics',runtimeSec:0,rating:'PG',tier:'premium',priceCents:499,previewSec:0,creatorId:'qos',art:'📖'},
 {id:'battle-rap-premium-example',title:'Future Premium: Battle Rap Matchup (example, not for sale)',type:'film',category:'Battle Rap',runtimeSec:3600,rating:'M',tier:'premium',priceCents:100,previewSec:30,creatorId:'future-creator',art:'🎤',disabled:true},
 // Placeholder demo only — no league/promoter/battler has agreed to participate.
 // Creator-owned external hosting; QOS pays no hosting and stores no media.
 {id:'battle-rap-demo-matchup-001',title:'Premium Battle Rap Matchup (placeholder demo)',type:'battle-rap',category:'Battle Rap',runtimeSec:3600,rating:'M',tier:'premium',priceCents:100,previewSec:30,creatorId:'placeholder-creator',art:'🎤',placeholder:true,hostingOwner:'creator'},
];
export const PASS={id:'standard-24h',title:'Standard Catalog — 24 Hours',priceCents:100,hours:24,includesTier:'standard'};
export function createState(){return{orders:[],entitlements:[],events:[],visitors:new Set(),previewViews:0}}
export function createOrder(state,{userId,itemId,kind='item',now=Date.now()}){
 if(typeof userId!=='string'||!userId.trim()) throw new Error('missing_customer');
 if(!['item','pass'].includes(kind)) throw new Error('invalid_kind');
 const product=kind==='pass'?PASS:CATALOG.find(x=>x.id===itemId);
 if(!product||product.disabled) throw new Error('unavailable');
 const order={id:`ord_${state.orders.length+1}`,userId,itemId:product.id,kind,amountCents:product.priceCents,status:'pending',createdAt:now,provider:'sandbox'};
 state.orders.push(order);return order;
}
// Access is granted ONLY here: a verified provider webhook, never a browser redirect.
export function handleVerifiedWebhook(state,event,{signatureValid,now=Date.now()}={}){
 if(!signatureValid) return {ok:false,reason:'bad_signature'};
 if(!event||typeof event.id!=='string'||!event.id.trim()) return {ok:false,reason:'invalid_event'};
 const order=state.orders.find(o=>o.id===event.orderId); if(!order) return {ok:false,reason:'unknown_order'};
 if(state.events.some(e=>e.id===event.id)) return {ok:true,duplicate:true}; // idempotent
 state.events.push(event);
 if(event.type==='payment.succeeded'&&event.amountCents===order.amountCents){
   if(order.status==='paid') return {ok:true,duplicate:true};
   if(order.status!=='pending') return {ok:false,reason:'terminal_order'};
   order.status='paid';order.paidAt=now;
   const hours=order.kind==='pass'?24:24; // Phase 1: item rental window also 24h (decision flagged)
   const ent={id:`ent_${state.entitlements.length+1}`,userId:order.userId,orderId:order.id,kind:order.kind,itemId:order.itemId,startsAt:now,expiresAt:now+hours*3600e3,revokedAt:null};
   state.entitlements.push(ent);return{ok:true,entitlement:ent};
 }
 if(event.type==='payment.refunded'||event.type==='payment.chargeback'){
   order.status=event.type.endsWith('refunded')?'refunded':'chargeback';
   state.entitlements.filter(e=>e.orderId===order.id).forEach(e=>e.revokedAt=now);
   return{ok:true,revoked:true};
 }
 return{ok:false,reason:'ignored'};
}
export function canAccess(state,userId,itemId,now=Date.now()){
 const item=CATALOG.find(x=>x.id===itemId); if(!item||item.disabled)return false;
 return state.entitlements.some(e=>e.userId===userId&&!e.revokedAt&&e.startsAt<=now&&now<e.expiresAt&&
   ((e.kind==='item'&&e.itemId===itemId)||(e.kind==='pass'&&item.tier==='standard')));
}
export function remainingMs(state,userId,itemId,now=Date.now()){
 const ends=state.entitlements.filter(e=>e.userId===userId&&!e.revokedAt&&e.expiresAt>now&&((e.kind==='item'&&e.itemId===itemId)||(e.kind==='pass'&&CATALOG.find(x=>x.id===itemId)?.tier==='standard'))).map(e=>e.expiresAt);
 return ends.length?Math.max(...ends)-now:0;
}
// Fee models are inputs, not claims — report supplies verified provider numbers.
export function economics(priceCents,{pct=0,fixedCents=0,platformPct=0}={}){
 const fee=Math.round(priceCents*pct)+fixedCents; const commission=Math.round((priceCents-fee)*platformPct);
 return{priceCents,feeCents:fee,netAfterFeesCents:priceCents-fee,platformCommissionCents:commission,creatorNetCents:priceCents-fee-commission};
}
export function adminMetrics(state){
 const paid=state.orders.filter(o=>['paid','refunded','chargeback'].includes(o.status));
 const refunded=state.orders.filter(o=>o.status!=='paid'&&o.status!=='pending');
 const gross=paid.reduce((s,o)=>s+o.amountCents,0);
 return{uniqueVisitors:state.visitors.size,previewViews:state.previewViews,payingCustomers:new Set(paid.map(o=>o.userId)).size,
 itemPurchases:paid.filter(o=>o.kind==='item').length,passPurchases:paid.filter(o=>o.kind==='pass').length,
 grossCents:gross,refundsCents:refunded.reduce((s,o)=>s+o.amountCents,0),
 conversion:state.visitors.size?new Set(paid.map(o=>o.userId)).size/state.visitors.size:0,
 revenuePerPayingCustomerCents:paid.length?gross/new Set(paid.map(o=>o.userId)).size:0};
}
