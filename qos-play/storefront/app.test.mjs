// Lightweight behavior regression test, zero dependencies. Not a browser/visual test.
import test from 'node:test';
import assert from 'node:assert/strict';
const elements = new Map();
const listeners = new Map();
const storage = new Map();
function element(id){
  if(elements.has(id))return elements.get(id);
  const e={id,innerHTML:'',textContent:'',value:'',hidden:true,open:false,dataset:{},listeners:{},attrs:{},
    addEventListener(type,fn){this.listeners[type]=fn},setAttribute(k,v){this.attrs[k]=v},hasAttribute(k){return k in this.attrs},
    classList:{toggle(){}},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false;this.listeners.close?.()}};
  elements.set(id,e);return e;
}
globalThis.document={getElementById:element,querySelectorAll:()=>[],addEventListener:(type,fn)=>listeners.set(type,fn)};
globalThis.localStorage={getItem:(key)=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
const click=dataset=>listeners.get('click')({target:{closest:()=>({dataset})}});
const count=()=>[...element('cards').innerHTML.matchAll(/class="card-main"/g)].length;
await import('./app.js');
test('catalog renders four real entries and external links stay external',()=>{
 assert.equal(count(),4);
 click({open:'comic-issue-1'});
 assert.match(element('dialog-body').innerHTML,/amazon.com\/dp\/B0HW484JCM/);
 assert.match(element('dialog-body').innerHTML,/qos-effective-studios.square.site/);
 assert.doesNotMatch(element('dialog-body').innerHTML,/data-rent/);
 element('detail').close();
});
test('category, search, empty and reset work',()=>{
 click({filter:'Watch'});assert.equal(count(),2);
 click({filter:'Listen'});assert.equal(count(),1);
 element('search').value='nonsense';element('search').listeners.input();assert.equal(count(),0);
 assert.equal(element('empty').hidden,false);
 element('reset-filter').listeners.click();assert.equal(count(),4);
});
test('my list saves to local storage and filters',()=>{
 click({save:'sunday-best'});assert.match(storage.get('qosplay.phase2.saved'),/sunday-best/);
 click({filter:'Saved'});assert.equal(count(),1);
 click({save:'sunday-best'});assert.equal(count(),0);
 click({filter:'All'});assert.equal(count(),4);
});
test('quarter rental and day pass affect only demo standard titles',()=>{
 click({open:'sunday-best'});assert.match(element('dialog-body').innerHTML,/25¢ · 24-hour rental demo/);
 click({rent:'sunday-best'});assert.match(element('dialog-body').innerHTML,/Demo access active/);
 assert.equal((element('cards').innerHTML.match(/Demo active/g)||[]).length,1);
 element('detail').close();
 element('pass-button').listeners.click();assert.match(element('dialog-body').innerHTML,/\$1\.00 standard day pass/);
 click({rent:'pass'});assert.match(element('dialog-body').innerHTML,/Demo pass active/);
 assert.equal((element('cards').innerHTML.match(/Demo active/g)||[]).length,2);
 assert.doesNotMatch(element('dialog-body').innerHTML,/data-rent/);
});
