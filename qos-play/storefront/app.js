import { CATALOG, PASS, createState, createOrder, handleVerifiedWebhook, canAccess } from '../prototype/core.js';
const SAMPLE = 'https://www.youtube.com/shorts/zFJWxKIWk8w';
const SHORTS = 'https://www.youtube.com/@qoseffective/shorts';
const PODCAST = 'https://open.spotify.com/show/1ZHuS1d4EGXorLM18ZIbj2';
const APPLE = 'https://podcasts.apple.com/us/podcast/tysons-story-before-i-became-me/id6855036758';
const SHOP = 'https://qos-effective-studios.square.site/';
const KINDLE = 'https://www.amazon.com/dp/B0HW484JCM';
const coreItem=id=>CATALOG.find(x=>x.id===id);
const cards = [
  {id:'sunday-best', name:"Sunday’s Best",type:'Watch',kind:'Narrated short',art:'assets/sunday-best.webp',pos:'50% 37%',desc:'Sunday mornings meant razor-sharp creases, polished shoes, peppermint, and plenty of family memories.',meta:'Tyson’s Story · Illustrated memoir',publicUrl:SHORTS,publicText:'Browse public episodes',demo:coreItem('sunday-best')},
  {id:'mamas-commandments',name:"Mama’s Commandments",type:'Watch',kind:'Narrated short',art:'assets/mamas-commandments.webp',pos:'50% 45%',desc:'Growing up, Mama had a rule for everything. Relive the household commandments that shaped Tyson’s childhood.',meta:'Tyson’s Story · Illustrated memoir',publicUrl:SAMPLE,publicText:'Watch public episode',demo:coreItem('mamas-commandments')},
  {id:'podcast',name:"Tyson’s Story: Before I Became Me",type:'Listen',kind:'Podcast',art:'assets/big-mama.webp',pos:'50% 58%',desc:'An autobiographical audio series of real childhood memories, family comedy and heartfelt tributes, written and narrated by Quinton Williams.',meta:'Human narration · Multiple episodes',publicUrl:PODCAST,publicText:'Listen on Spotify',secondaryUrl:APPLE,secondaryText:'Apple Podcasts'},
  {id:'comic-issue-1',name:"Before I Became Me — Issue #1",type:'Read',kind:'Comic book',art:'../../tysons-story-issue-001.jpg',desc:'The first printed issue of Quinton Williams’s autobiographical comic series. An illustrated journey through the stories that made him who he is.',meta:'Issue #1 · 16 pages',publicUrl:KINDLE,publicText:'View Kindle edition',secondaryUrl:SHOP,secondaryText:'Shop signed print copies',comic:true}
];
const byId=id=>cards.find(c=>c.id===id);
const dollars=cents=>'$'+(cents/100).toFixed(2);
const quote=cents=>cents<100?cents+'¢':dollars(cents);
const $=id=>document.getElementById(id);
const state=createState();
const userId='storefront-demo';
state.visitors.add(userId);
let saved=new Set();
try{const raw=JSON.parse(localStorage.getItem('qosplay.phase2.saved')||'[]');if(Array.isArray(raw))saved=new Set(raw.filter(id=>byId(id)));}catch{}
let filter='All', detailId='', toastTimer;
const dialog=$('detail');
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isDemoActive=item=>item.demo&&canAccess(state,userId,item.id);
function cardLabel(c){return isDemoActive(c)?'Demo active':c.demo?quote(c.demo.priceCents)+' demo':c.comic?'Shop':'Free listen'}
function makeCard(c){
  return '<article class="card '+(c.comic?'comic':'')+'"><button class="card-main" data-open="'+c.id+'" aria-label="View '+esc(c.name)+' details"><div class="card-art"><img src="'+c.art+'" alt="" style="object-position:'+(c.pos||'center')+'" loading="lazy"><span class="price-tag">'+cardLabel(c)+'</span></div><div class="card-info"><span class="type">'+c.kind+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.demo?'~'+Math.round(c.demo.runtimeSec/60*10)/10+' min · Demo rental':c.comic?'Kindle & signed print':'Public listening links')+'</p></div></button><button class="save-btn '+(saved.has(c.id)?'saved':'')+'" data-save="'+c.id+'" aria-pressed="'+saved.has(c.id)+'" aria-label="'+(saved.has(c.id)?'Remove from':'Add to')+' my list: '+esc(c.name)+'">'+(saved.has(c.id)?'✓':'+')+'</button></article>';
}
function render(){
  const query=$('search').value.trim().toLowerCase();
  const matches=cards.filter(c=>(filter==='All'||(filter==='Saved'?saved.has(c.id):c.type===filter))&&(!query||[c.name,c.kind,c.meta,c.desc].join(' ').toLowerCase().includes(query)));
  $('cards').innerHTML=matches.map(makeCard).join('');
  $('result-count').textContent=matches.length+' '+(matches.length===1?'title':'titles');
  $('empty').hidden=matches.length!==0;
  $('clear-search').hidden=!query;
  $('list-count').textContent=saved.size;
  document.querySelectorAll('[data-filter]').forEach(b=>{
    if(!b.hasAttribute('aria-pressed'))return;
    b.classList.toggle('active',b.dataset.filter===filter);
    b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
  });
}
function goToCatalog(){ $('catalog').scrollIntoView({block:'start'}); }
function selectFilter(name,{clear=false,scroll=true}={}){
  filter=name;
  if(clear)$('search').value='';
  render();if(scroll)goToCatalog();
}
function notify(message){
  clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,3200);
}
function save(id){
  const c=byId(id);if(!c)return;
  if(saved.has(id)){saved.delete(id);notify('Removed from My list.');}
  else{saved.add(id);notify('Added to My list.');}
  try{localStorage.setItem('qosplay.phase2.saved',JSON.stringify([...saved]));}catch{}
  const inDialog=dialog.open&&detailId===id;
  render();
  if(inDialog)showDetail(id,false);
}
function links(c){
 return '<a class="gold-btn" href="'+c.publicUrl+'" target="_blank" rel="noopener noreferrer">'+esc(c.publicText)+' ↗</a>'+(c.secondaryUrl?'<a class="outline-btn" href="'+c.secondaryUrl+'" target="_blank" rel="noopener noreferrer">'+esc(c.secondaryText)+' ↗</a>':'')+'<button class="outline-btn" data-save="'+c.id+'" aria-pressed="'+saved.has(c.id)+'">'+(saved.has(c.id)?'✓ Saved':'+ My list')+'</button>';
}
function showDetail(id,focus=true){
  const c=byId(id);if(!c)return;
  detailId=id;
  const active=isDemoActive(c);
  const demo=c.demo?'<div class="dialog-offer"><strong>'+ (active?'Demo access active':quote(c.demo.priceCents)+' · 24-hour rental demo') +'</strong><p>'+ (active?'A simulated payment event granted temporary access. Real premium playback is not connected.':'Explore the proposed checkout and access flow. Runtime is an estimate from Phase 1; no payment or real viewing access is provided.') +'</p>'+(active?'':'<button class="gold-btn" data-rent="'+c.id+'">Simulate rental — '+quote(c.demo.priceCents)+'</button>')+'</div>':'';
  $('dialog-body').innerHTML='<div class="detail-art '+(c.comic?'comic':'')+'"><img src="'+c.art+'" alt="" style="object-position:'+(c.pos||'center')+'"></div><div class="dialog-copy"><div class="eyebrow">'+c.kind+'</div><h2 id="dialog-title">'+esc(c.name)+'</h2><p class="meta">'+esc(c.meta)+(c.demo?' · Approx. '+Math.round(c.demo.runtimeSec/60*10)/10+' minutes':'')+'</p><p>'+esc(c.desc)+'</p><p class="fine-print">QOS Effective Studios · Written by Quinton Williams'+(c.comic?' · AI-assisted illustrations':c.demo?' · Original human narration; AI-assisted illustrations':' · Original human narration')+'</p><div class="actions">'+links(c)+'</div>'+demo+(c.comic?'<p class="fine-print">Kindle and physical purchases occur on the linked third-party stores. Prices and availability are set there; only the studio’s direct copies are offered as signed.</p>':'')+'</div>';
  if(!dialog.open)dialog.showModal();if(focus)$('close-dialog').focus();
}
function passActive(){return cards.filter(c=>c.demo&&c.demo.tier==='standard').every(c=>isDemoActive(c))}
function showPass(){
 detailId='pass';
 const active=passActive()&&state.entitlements.some(e=>e.kind==='pass'&&e.expiresAt>Date.now()&&!e.revokedAt);
 $('dialog-body').innerHTML='<div class="dialog-copy" style="padding-top:56px"><div class="eyebrow">ONE-TIME ACCESS</div><h2 id="dialog-title">'+dollars(PASS.priceCents)+' standard day pass</h2><p>Explore the participating standard short-form catalog for 24 hours. Premium titles, podcast listening and external comic purchases are separate.</p><div class="dialog-offer"><strong>'+(active?'Demo pass active':'Sandbox only — no real payment')+'</strong><p>'+(active?'The two standard shorts now show demo access.':'Simulate a successful sandbox payment and see how time-limited access would work.')+'</p>'+(active?'':'<button class="gold-btn" data-rent="pass">Simulate day pass — '+dollars(PASS.priceCents)+'</button>')+'</div><p class="fine-print">No subscription. No automatic renewal. Access is only simulated; no actual payments, stored value or premium media are connected.</p></div>';
 if(!dialog.open)dialog.showModal();$('close-dialog').focus();
}
let eventCounter=0;
function simulate(id){
  const isPass=id==='pass';
  const item=byId(id);
  if(!isPass&&(!item?.demo||isDemoActive(item)))return;
  if(isPass&&state.entitlements.some(e=>e.kind==='pass'&&e.expiresAt>Date.now()&&!e.revokedAt))return;
  const order=createOrder(state,{userId,itemId:isPass?PASS.id:id,kind:isPass?'pass':'item'});
  // In-memory simulation only. This is not a provider verification or a production entitlement.
  const result=handleVerifiedWebhook(state,{id:'storefront-demo-'+(++eventCounter),orderId:order.id,type:'payment.succeeded',amountCents:order.amountCents},{signatureValid:true});
  if(result.ok){notify('Demo confirmed. No money was charged.');render();isPass?showPass():showDetail(id);}
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.dataset.open){showDetail(btn.dataset.open);return;}
 if(btn.dataset.save){save(btn.dataset.save);return;}
 if(btn.dataset.rent){simulate(btn.dataset.rent);return;}
 if(btn.dataset.filter){selectFilter(btn.dataset.filter,{clear:true});return;}
});
$('search').addEventListener('input',render);
$('clear-search').addEventListener('click',()=>{$('search').value='';render();$('search').focus();});
$('toggle-search').addEventListener('click',()=>{goToCatalog();$('search').focus();$('toggle-search').setAttribute('aria-expanded','true');});
$('search').addEventListener('blur',()=>$('toggle-search').setAttribute('aria-expanded','false'));
$('reset-filter').addEventListener('click',()=>selectFilter('All',{clear:true}));
$('my-list').addEventListener('click',()=>selectFilter('Saved',{clear:true}));
$('pass-button').addEventListener('click',showPass);$('day-pass').addEventListener('click',showPass);
$('close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{detailId='';});
render();
