import {buildCatalog,missionState,visibleMissions,createGameRegistry} from './engine.mjs';
import {mountBricks} from './bricks.mjs';
import {mountMemory} from './memory.mjs';

const demo=[
 {id:'test-bricks',game:'bricks',title:'Muro di ghiaccio',description:'Libera la trasmissione intrappolata.',unlockAt:'2026-12-05T14:00+01:00',enabled:true},
 {id:'test-memory',game:'memory',title:'Archivio smarrito',description:'Recupera le coppie di simboli natalizi.',unlockAt:'2026-12-06T14:00+01:00',enabled:true},
 {id:'test-key',game:'key',title:'La chiave dei simboli',description:'Usa i due frammenti conservati nell’archivio.',unlockAt:'2026-12-07T14:00+01:00',enabled:true,requires:['test-bricks','test-memory']}
];
const catalog=buildCatalog(demo), registry=createGameRegistry();
// Solo premi dimostrativi: nessuna chiave o soluzione narrativa effettiva in GitHub pubblico.
const rewards={
 'test-bricks':{title:'Frammento A · prova',body:'I primi due simboli sono ⭐ e 🎄.'},
 'test-memory':{title:'Frammento B · prova',body:'Gli ultimi due simboli sono 🔔 e ❄️.'},
 'test-key':{title:'Trasmissione decifrata · prova',body:'La catena di missioni funziona. Nessuna sorpresa reale è stata rivelata.'}
};
const config={'test-bricks':{rows:4},'test-memory':{pairs:10}};
const $=id=>document.getElementById(id);
const storageKey='lumi-rudy:mini-missioni:lab:v01';
let completed=new Set(),active=null,stop=null;
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved)){completed=new Set(saved.filter(id=>catalog.some(m=>m.id===id)));if(!demo[2].requires.every(id=>completed.has(id)))completed.delete('test-key');}}catch{}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify([...completed]));}catch{$('clock-feedback').textContent='Il browser non consente di salvare le prove.';}}
function node(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
function now(){return Date.parse($('clock').value+'+01:00');}
function validNow(){const t=now();return Number.isFinite(t)&&t>=Date.parse('2026-12-01T00:00+01:00')&&t<=Date.parse('2026-12-24T23:59+01:00');}
function close(){if(stop)stop();stop=null;active=null;$('play-panel').hidden=true;$('mission-panel').hidden=false;}
function draw(){
 if(!validNow()){$('missions').replaceChildren(node('p','Seleziona un orario valido di dicembre 2026.'));return;}
 const t=now(),items=visibleMissions(catalog,completed,t);$('missions').replaceChildren();$('archive').replaceChildren();
 if(!items.length)$('missions').append(node('p','Nessuna missione disponibile a questo orario.'));
 for(const {mission:m,state} of items){
  const card=node('article',undefined,'mission-card');
  card.append(node('h3',m.title),node('p',m.description),node('span',{available:'Disponibile',locked:'Indizi mancanti',completed:'Completata'}[state],'state'));
  if(state==='available'){const button=node('button','Apri missione');button.onclick=()=>open(m);card.append(button);}
  if(state==='locked')card.append(node('p','Prima recupera i due frammenti.','muted'));
  $('missions').append(card);
 }
 for(const m of catalog){if(!completed.has(m.id)||Date.parse(m.unlockAt)>t)continue;const r=rewards[m.id],box=node('div',undefined,'reward');box.append(node('strong',r.title),node('span',r.body));$('archive').append(box);}
 if(!$('archive').children.length)$('archive').append(node('p','Non avete ancora recuperato indizi.'));
}
function open(m){
 if(!validNow()||missionState(m,completed,now())!=='available')return;
 close();active=m.id;$('play-title').textContent=m.title;$('mission-panel').hidden=true;$('play-panel').hidden=false;
 stop=registry.mount(m.game,{root:$('game'),config:config[m.id]||{},onComplete(){
   if(active!==m.id||missionState(m,completed,now())!=='available')return;
   completed.add(m.id);persist();close();draw();$('clock-feedback').textContent='Missione completata: nuovo indizio in archivio!';$('archive-panel').scrollIntoView({block:'nearest'});
 }});
 $('play-panel').scrollIntoView({block:'nearest'});
}
function mountKey({root,onComplete}){
 const options=['🎄','❄️','⭐','🔔'],selected=[];
 root.append(node('p','Consulta i due frammenti nell’archivio e inserisci i quattro simboli nell’ordine corretto.'));
 const row=node('div',undefined,'symbols'),display=node('p','— — — —','game-status'),status=node('p','','feedback');status.setAttribute('role','status');
 for(const s of options){const b=node('button',s);b.onclick=()=>{if(selected.length>=4)return;selected.push(s);display.textContent=selected.join(' ');if(selected.length===4){if(selected.join('|')==='⭐|🎄|🔔|❄️')onComplete();else{status.textContent='Non è ancora la sequenza giusta. Riprova.';selected.length=0;display.textContent='— — — —';}}};row.append(b);}
 const reset=node('button','Cancella','secondary');reset.onclick=()=>{selected.length=0;display.textContent='— — — —';status.textContent='';};
 root.append(display,row,reset,status);return()=>root.replaceChildren();
}
registry.register('bricks',mountBricks);registry.register('memory',mountMemory);registry.register('key',mountKey);
$('back').onclick=()=>{close();draw();};
$('clock').onchange=()=>{close();$('clock-feedback').textContent='';draw();};
$('advance').onclick=()=>{if(!validNow())return;const date=new Date(now()+86400000+3600000);const next=date.toISOString().slice(0,16);if(next>'2026-12-24T23:59')return;$('clock').value=next;close();draw();};
$('reset').onclick=()=>{if(!confirm('Eliminare esclusivamente i progressi di questo laboratorio?'))return;close();completed.clear();persist();draw();};
draw();
