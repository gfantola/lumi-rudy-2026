import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.textContent='';this.open=false;this.attrs={};this.events={};}
 append(...nodes){this.children.push(...nodes)}
 prepend(...nodes){this.children.unshift(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 addEventListener(name,fn){this.events[name]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 showModal(){this.open=true}
 close(){this.open=false;this.events.close?.()}
}
const find=(node,fn)=>fn(node)?node:node.children.map(x=>find(x,fn)).find(Boolean);
function setup(n){
 const body=new Node('body'), slot=new Node('div'), rewards=[];
 const context={n,selected:21,active:true};
 const win={addEventListener(){},ElfSpecialContext:()=>context,ElfSpecialComplete:id=>{rewards.push(id);context.lanterns=true}};
 const document={body,createElement:t=>new Node(t),getElementById:id=>id==='special-slot'?slot:null};
 vm.runInNewContext(readFileSync(new URL('./special-missions.js',import.meta.url),'utf8'),{window:win,document,URLSearchParams,location:{search:''}});
 win.ElfSpecial.mount(21,n);
 return {body,slot,rewards};
}
const press=(root,label)=>{const b=find(root,x=>x.tag==='button'&&(x.textContent===label||x.attrs['aria-label']===label)); assert.ok(b&&!b.disabled,label);b.onclick()};
const row=root=>find(root,x=>x.className==='lantern-row').children.map(x=>x.textContent).join('');
test('Il 21 dicembre si entra nella missione; prima non è disponibile',()=>{
 assert.equal(setup(20).slot.children.length,0);
 assert.ok(find(setup(21).slot,x=>x.textContent==='Apri il sentiero'));
});
test('Nessuna sequenza torna visibile dopo averla nascosta o sbagliata, e il premio resta invariato',()=>{
 const {slot,body,rewards}=setup(21);
 press(slot,'Apri il sentiero');
 assert.equal(row(body),'★❄●◆');
 press(body,'Nascondi il percorso');assert.equal(row(body),'····');
 assert.equal(find(body,x=>x.textContent==='Rivedi percorso'),undefined);
 for(const x of ['stella','stella','stella','stella'])press(body,x);
 press(body,'Verifica percorso');
 assert.equal(row(body),'····');
 assert.ok(find(body,x=>x.attrs.role==='status'));
 assert.equal(find(body,x=>x.textContent==='Nascondi il percorso'),undefined);
 for(const x of ['stella','fiocco','luna','diamante'])press(body,x);
 press(body,'Verifica percorso');
 assert.equal(row(body),'◆★●❄★');
 assert.ok(find(body,x=>x.textContent==='Agente C guida · Agente M ricostruisce'));
 for(const path of [['diamante','stella','luna','fiocco','stella'],['luna','diamante','fiocco','luna','stella','diamante']]){
  press(body,'Nascondi il percorso');assert.equal(row(body),'·'.repeat(path.length));
  for(const x of path)press(body,x);
  press(body,'Verifica percorso');
 }
 assert.deepEqual(rewards,['meraviglia']);
 assert.ok(find(body,x=>x.className==='special-win'));
});
