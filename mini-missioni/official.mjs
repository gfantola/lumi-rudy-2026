import {buildCatalog,missionState,visibleMissions,createGameRegistry} from './engine.mjs?v=220';
import {mountBricks} from './bricks.mjs?v=221';
import {mountMemory} from './memory.mjs?v=221';
import {LEVELS,unlockedLevel,finishLevel} from './free-levels.mjs?v=224';
import {mountPacman} from './pacman.mjs?v=224';
import {mountTetris} from './tetris.mjs?v=222';

const catalog=buildCatalog([
 {id:'muro-ghiaccio',game:'bricks',title:'Muro di ghiaccio',description:'Una trasmissione è rimasta congelata. Liberate tutti i blocchi e custodite ciò che troverete.',unlockAt:'2026-12-05T14:00+01:00',enabled:true},
 {id:'spartito-rudy',game:'score',title:'Il mistero del maestro Rudy',description:'Ricostruite lo spartito con la chiave recuperata e suonatelo insieme.',unlockAt:'2026-12-07T14:00+01:00',enabled:true,requires:['muro-ghiaccio']},
 {id:'archivio-polo',game:'memory',title:'L’archivio del Polo Nord',description:'Rudy ha mescolato le schede del magazzino. Ritrovate tutte le coppie, alternandovi a ogni turno: ricordare insieme è più facile!',unlockAt:'2026-12-09T14:00+01:00',enabled:true},
 {id:'magazzino-regali',game:'tetris',title:'Il magazzino di Babbo Natale',description:'La scheda recuperata indica lo scaffale con la stella dorata. Sistemate cinque file complete di regali, collaborando ai comandi.',unlockAt:'2026-12-12T14:00+01:00',enabled:true,requires:['archivio-polo']},
 {id:'labirinto-biscotti',game:'pacman',title:'Il labirinto dei biscotti',description:'Rudy ha sparpagliato le provviste nel labirinto delle lanterne. Raccogliete biscotti e stelle, evitando i pupazzi di neve e aiutandovi lungo il percorso.',unlockAt:'2026-12-18T14:00+01:00',enabled:true}
]);
const registry=createGameRegistry();registry.register('bricks',mountBricks);registry.register('memory',mountMemory);registry.register('tetris',mountTetris);registry.register('pacman',mountPacman);
const KEY_ORDER=['C','A','D','B'];
// Original two-bar phrase, reserved for the longer final score.
const FINAL_FRAGMENT_OMEGA=[[[60,1],[64,1],[67,1],[65,1]],[[64,1],[62,1],[60,2]]];
const FINAL_FRAGMENT_DELTA=[[[64,1],[65,1],[67,2]],[[65,1],[64,1],[62,2]]];
const musicalRewards={'magazzino-regali':['Ω',FINAL_FRAGMENT_OMEGA],'labirinto-biscotti':['Δ',FINAL_FRAGMENT_DELTA]};
// Public-domain melody (Jingle Bells), first eight bars of the refrain.
// Each card holds two bars; rhythm is printed, validation checks pitch order only.
const cards={
 C:[[[64,1],[64,1],[64,2]],[[64,1],[64,1],[64,2]]],
 A:[[[64,1],[67,1],[60,1],[62,1]],[[64,4]]],
 D:[[[65,1],[65,1],[65,1],[65,1]],[[65,1],[64,1],[64,1],[64,1]]],
 B:[[[64,1],[62,1],[62,1],[64,1]],[[62,2],[67,2]]]
};
const $=id=>document.getElementById(id);
const preview=new URLSearchParams(location.search).has('anteprima');
const storage='elf-mini-missions-v1:'+ (preview?'preview':'real');
const freeStorage='elf-free-levels-v1:'+(preview?'preview':'real');
let freeProgress={};try{const saved=JSON.parse(localStorage.getItem(freeStorage)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))freeProgress=saved;}catch{}
function saveFree(){try{localStorage.setItem(freeStorage,JSON.stringify(freeProgress));}catch{}}
let completed=new Set(),session=null,dialog,body,closeButton,headline,subhead,cleanup=null,signature='',lastView='';
try{const saved=JSON.parse(localStorage.getItem(storage)||'[]');if(Array.isArray(saved)){completed=new Set(saved.filter(id=>catalog.some(m=>m.id===id)));if(!completed.has('muro-ghiaccio'))completed.delete('spartito-rudy');if(!completed.has('archivio-polo'))completed.delete('magazzino-regali');}}catch{}
function persist(){try{localStorage.setItem(storage,JSON.stringify([...completed]));}catch{const s=$('mini-feedback');if(s)s.textContent='Il dispositivo non consente il salvataggio dei progressi.';}}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(text,action,cls='mini-button'){const b=node('button',text,cls);b.type='button';b.onclick=action;return b;}
function context(){return window.ElfMiniContext?.()||{active:false,day:0,simulated:false,keyboard:false};}
function time(c=context()){if(c.simulated){const day=String(c.day).padStart(2,'0'),h=$('mini-preview-time')?.value||'14:00';return Date.parse('2026-12-'+day+'T'+h+'+01:00');}return Date.now();}
function isAvailable(id){const c=context(),m=catalog.find(m=>m.id===id);return c.active&&m&&missionState(m,completed,time(c))==='available'&&(m.game!=='score'||c.keyboard);}
function setup(){if(dialog)return;dialog=node('dialog');dialog.id='mini-dialog';dialog.setAttribute('aria-labelledby','mini-dialog-title');const header=node('div',undefined,'mini-dialog-head');const group=node('div');group.append(node('div','Centro di Controllo','eyebrow'));headline=node('h2','');headline.id='mini-dialog-title';group.append(headline);closeButton=button('Chiudi ✕',close);header.append(group,closeButton);subhead=node('p','','mini-muted');body=node('div');body.id='mini-game-body';dialog.append(header,subhead,body);document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>{if(!dialog.open&&cleanup){cleanup();cleanup=null;}});}
function close(){if(cleanup){cleanup();cleanup=null;}session=null;if(dialog?.open)dialog.close();body?.replaceChildren();}
function open(title,subtitle){setup();close();headline.textContent=title;subhead.textContent=subtitle;try{dialog.showModal();return true;}catch{return false;}}
function reward(id){if(id==='muro-ghiaccio')return ['Chiave musicale','C → A → D → B'];if(id==='archivio-polo')return ['Planimetria del magazzino','Il documento musicale è custodito nello scaffale contrassegnato dalla stella dorata. Il 12 dicembre usate questa planimetria per scegliere lo scaffale giusto.'];if(id==='magazzino-regali')return ['Frammento musicale Ω','Due battute di uno spartito ancora sconosciuto. Conservate questo documento: servirà più avanti.'];if(id==='labirinto-biscotti')return ['Frammento musicale Δ','Un altro documento musicale: due battute recuperate nel labirinto. Conservatele insieme alle altre.'];return ['Messaggio decifrato','Due mani possono suonare; due agenti che si ascoltano fanno musica insieme.'];}
function showReward(id){
 const c=context(),m=catalog.find(x=>x.id===id);if(!c.active||!m||missionState(m,completed,time(c))!=='completed')return;
 const [title,message]=reward(id);if(!open(title,'Indizio conservato nell’archivio condiviso.'))return;session={id,mode:'reward'};
 if(id==='archivio-polo'){body.append(warehouseDocument());body.append(button('Torna alla centrale',close));return;}
 body.append(node('div',message,'mini-reward-big'),node('p',id==='muro-ghiaccio'?'Non sappiamo ancora a cosa serva. Conservate la chiave!':id==='archivio-polo'?'La vostra memoria di squadra ha salvato l’archivio! Conservate questa scheda.':id==='magazzino-regali'?'Sullo scaffale dorato avete trovato un documento musicale. Grazie per aver aiutato gli elfi a rimettere ordine!':id==='labirinto-biscotti'?'Avete ritrovato il secondo documento musicale! Chissà quale melodia nasconde.':'Una nuova trasmissione è stata decifrata grazie alla vostra collaborazione.'));
 if(musicalRewards[id])body.append(makeStaff(...musicalRewards[id]));
 body.append(button('Torna alla centrale',close));
}
function complete(id){if(!isAvailable(id))return;completed.add(id);persist();signature='';sync();showReward(id);}
const gameMissions={bricks:'muro-ghiaccio',memory:'archivio-polo',tetris:'magazzino-regali',pacman:'labirinto-biscotti'};
function canFree(game){const c=context(),id=gameMissions[game],m=catalog.find(x=>x.id===id);return Boolean(c.active&&m&&completed.has(id)&&time(c)>=Date.parse(m.unlockAt));}
function gameTitle(game){return {bricks:'Bricks · Muro di ghiaccio',memory:'Memory · Archivio del Polo Nord',tetris:'Tetris · Magazzino dei regali',pacman:'Pac-Man · Labirinto dei biscotti'}[game];}
function freeMenu(game){
 if(!canFree(game)||!open(gameTitle(game),'Allenamento libero · livelli di squadra · nessuna penalità narrativa'))return;
 session={id:gameMissions[game],mode:'free'};
 const n=unlockedLevel(game,freeProgress),levels=LEVELS[game];
 body.append(node('p','Livelli superati: '+Math.min(n-1,levels.length)+' / '+levels.length,'mini-key'));
 const grid=node('div',undefined,'free-level-grid');
 levels.forEach((entry,i)=>{const level=i+1,b=button('Livello '+level+' · '+entry.name+(level<n?' ✓':level>n?' · Bloccato':''),()=>startArcade(game,level),'mini-button');b.disabled=level>n;grid.append(b);});
 body.append(grid);
}
function startArcade(game,level=null,verified=false){
 const free=level!==null,id=gameMissions[game],c=context(),levels=LEVELS[game];
 if(!c.active||(!free&&!isAvailable(id))||(free&&(!canFree(game)||!Number.isInteger(level)||level<1||level>levels.length||level>unlockedLevel(game,freeProgress))))return;
 if(!free&&game==='tetris'&&!verified){startWarehouse();return;}
 const subtitle=free?'Livello '+level+' · '+levels[level-1].name:game==='bricks'?'Agenti M e C, alternatevi ai comandi a ogni rilancio. Chi osserva può aiutare chi gioca!':game==='memory'?'Agenti M e C, alternatevi a ogni tentativo. Aiutatevi a ricordare dove avete visto le immagini!':game==='tetris'?'Uno sposta, l’altro ruota e posa. Completate cinque scaffali e scambiatevi i ruoli ogni cinque regali.':'Un agente guida, l’altro osserva e suggerisce la strada. Scambiatevi quando volete!';
 if(!open(gameTitle(game),subtitle))return;
 session={id,mode:free?'free':'mission'};
 const config=free?levels[level-1].config:game==='bricks'?{rows:4}:game==='memory'?{pairs:10,revealMs:1000}:game==='tetris'?{goal:5,interval:950}:{snowCount:2,playerMs:180,snowEvery:4};
 cleanup=registry.mount(game,{root:body,config,onComplete(){
  if(!free){complete(id);return;}
  if(!canFree(game))return;freeProgress=finishLevel(game,level,freeProgress);saveFree();updateLabProgress();
  if(cleanup){cleanup();cleanup=null;}
  body.append(node('p','Livello '+level+' completato!','mini-reward-big'));
  if(level<levels.length)body.append(button('Livello successivo →',()=>startArcade(game,level+1)));
  else body.append(node('p','Avete superato tutti i livelli di questo gioco!'));
  body.append(button('Rigioca',()=>startArcade(game,level)),button('Tutti i livelli',()=>freeMenu(game)));
 }});
}
const shelves=[{id:'A',symbol:'●',label:'Cerchio'},{id:'B',symbol:'▲',label:'Triangolo'},{id:'C',symbol:'◆',label:'Rombo'},{id:'D',symbol:'★',label:'Stella dorata'},{id:'E',symbol:'■',label:'Quadrato'},{id:'F',symbol:'♥',label:'Cuore'}];
function shelfGrid(action=null){
 const grid=node('div',undefined,'warehouse-grid');
 for(const shelf of shelves){
  const card=action?button('',()=>action(shelf.id),'warehouse-shelf'):node('div',undefined,'warehouse-shelf');
  const icon=node('span',shelf.symbol,'warehouse-symbol'+(shelf.id==='D'?' gold':''));
  icon.setAttribute('aria-hidden','true');
  const packages=node('span',undefined,'warehouse-packages');packages.setAttribute('aria-hidden','true');
  for(let i=0;i<6;i++)packages.append(node('i'));
  card.append(node('strong','Scaffale '+shelf.id),packages,icon,node('span',shelf.label,'warehouse-label'));
  if(action)card.setAttribute('aria-label','Scaffale '+shelf.id+', '+shelf.label);
  grid.append(card);
 }
 return grid;
}
function warehouseDocument(){
 const paper=node('article',undefined,'warehouse-document');
 paper.append(node('div','POLO NORD · DOCUMENTO RISERVATO','warehouse-meta'),node('h3','Planimetria del magazzino'),shelfGrid(),node('p','Il documento musicale è custodito nello scaffale contrassegnato dalla stella dorata.','warehouse-instruction'),node('p','Il 12 dicembre consultate questa scheda prima di scegliere lo scaffale.','warehouse-note'));
 return paper;
}
function startWarehouse(){
 if(!isAvailable('magazzino-regali')||!open('Il magazzino di Babbo Natale','Prima di sistemare i regali, individuate lo scaffale indicato nel documento recuperato.'))return;
 session={id:'magazzino-regali',mode:'mission'};
 const feedback=node('p','','warehouse-feedback');feedback.setAttribute('role','status');
 const documentPanel=node('div');documentPanel.hidden=true;
 const consult=button('Consulta la planimetria recuperata',()=>{documentPanel.hidden=!documentPanel.hidden;consult.textContent=documentPanel.hidden?'Consulta la planimetria recuperata':'Chiudi la planimetria';});
 documentPanel.append(warehouseDocument());
 body.append(node('p','Un agente consulti il documento, l’altro scelga lo scaffale corretto.'),consult,documentPanel,shelfGrid(id=>{
  if(!isAvailable('magazzino-regali'))return;
  if(id==='D'){startArcade('tetris',null,true);return;}
  feedback.textContent='Questo non è lo scaffale giusto. Controllate il simbolo nella planimetria e riprovate.';
 }),feedback);
}
function svg(tag,attrs={},text){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(text!==undefined)e.textContent=text;return e;}
function makeStaff(label,bars){
 const out=svg('svg',{viewBox:'0 0 310 105',role:'img','aria-label':'Frammento '+label,class:'mini-staff'});
 out.append(svg('rect',{x:0,y:0,width:310,height:105,rx:5,fill:'#fffaf0'}));
 for(let y=29;y<=69;y+=10)out.append(svg('line',{x1:14,x2:297,y1:y,y2:y,stroke:'#314139','stroke-width':.85}));
 out.append(svg('text',{x:16,y:67,'font-size':42,fill:'#314139','font-family':'serif'},'𝄞'));
 out.append(svg('text',{x:7,y:13,'font-size':11,fill:'#315047','font-weight':'bold'},label));
 const pitchY={60:79,62:74,64:69,65:64,67:59};
 for(let i=0;i<bars.length;i++){
  const start=50+i*124;let beat=0;
  for(const [midi,dur] of bars[i]){
   const x=start+beat*27,y=pitchY[midi];if(midi===60)out.append(svg('line',{x1:x-9,x2:x+9,y1:y,y2:y,stroke:'#263b30','stroke-width':1.3}));
   out.append(svg('ellipse',{cx:x,cy:y,rx:5.7,ry:3.9,transform:'rotate(-16 '+x+' '+y+')',fill:dur>=2?'#fffaf0':'#263b30',stroke:'#263b30','stroke-width':1.5}));
   if(dur<4)out.append(svg('line',{x1:x+5,x2:x+5,y1:y,y2:y-27,stroke:'#263b30','stroke-width':1.4}));
   beat+=dur;
  }
  out.append(svg('line',{x1:start+112,x2:start+112,y1:29,y2:69,stroke:'#263b30','stroke-width':1.1}));
 }
 return out;
}
function startScore(){
 if(!isAvailable('spartito-rudy'))return;
 if(!open('Il mistero del maestro Rudy','Uno controlla la chiave, l’altro dispone le battute. Poi suonate lo spartito insieme.'))return;
 session={id:'spartito-rudy',mode:'mission'};
 let chosen=[];const key=node('p','Chiave recuperata: '+KEY_ORDER.join(' → '),'mini-key');const choices=node('div',undefined,'mini-score-grid'),result=node('div',undefined,'mini-order'),feedback=node('p','','mini-muted');feedback.setAttribute('role','status');
 const check=button('Verifica l’ordine',()=>{
  if(chosen.join('')!==KEY_ORDER.join('')){feedback.textContent='Non è l’ordine giusto. Confrontatelo con la chiave e riprovate.';chosen=[];draw();return;}
  const score=node('div',undefined,'mini-score-grid');for(const id of chosen)score.append(makeStaff(id,cards[id]));
  const expected=chosen.flatMap(id=>cards[id].flatMap(bar=>bar.map(note=>note[0])));
  close();
  const ok=window.ElfAgentLab?.openChallenge({expected,score,onComplete:()=>complete('spartito-rudy')});
  if(!ok){const f=$('mini-feedback');if(f)f.textContent='La tastiera non è disponibile. Risolvete prima lo spartito di Vienna.';}
 });
 function draw(){choices.replaceChildren();for(const id of ['A','B','C','D']){const b=button('',()=>{chosen.push(id);feedback.textContent='';draw();},'mini-score-card');b.append(makeStaff(id,cards[id]));b.disabled=chosen.includes(id);b.setAttribute('aria-label','Aggiungi frammento '+id);choices.append(b);}result.textContent=chosen.length?chosen.join(' → '):'Scegliete il primo frammento';check.disabled=chosen.length!==4;}
 body.append(key,choices,result,button('Cancella ordine',()=>{chosen=[];draw();}),check,feedback);draw();
}
function resetPreview(){if(!preview||!confirm('Azzerare solo le mini missioni di anteprima?'))return;close();window.ElfAgentLab?.close();completed.clear();persist();freeProgress={};saveFree();signature='';window.ElfNavigation?.resetPreview?.();sync();}
const missionVisuals={
 bricks:{icon:'❄',short:'Liberate la trasmissione congelata.'},
 score:{icon:'♫',short:'Riordinate e suonate lo spartito.'},
 memory:{icon:'✦',short:'Ritrovate tutte le coppie.'},
 tetris:{icon:'▦',short:'Sistemate cinque scaffali di regali.'},
 pacman:{icon:'●',short:'Raccogliete biscotti e stelle nel labirinto.'}
};
const documentTypes={'muro-ghiaccio':'Chiave','spartito-rudy':'Messaggio','archivio-polo':'Scheda','magazzino-regali':'Spartito','labirinto-biscotti':'Spartito'};
function updateLabProgress(){
 for(const game of Object.keys(gameMissions)){
  const tile=$('free-'+game+'-open');if(!tile)continue;
  const total=LEVELS[game].length,done=Math.min(total,unlockedLevel(game,freeProgress)-1);
  updateDots(tile,done,total);
 }
 const pong=$('free-pong-open');if(pong){let done=0;try{const p=JSON.parse(localStorage.getItem('lumi-rudy:new-york-pong:'+(preview?'preview':'real')+':free')||'{}');done=Number.isInteger(p.completed)?Math.max(0,Math.min(3,p.completed)):0;}catch{}updateDots(pong,done,3);}
}
function updateDots(tile,done,total){
 const dots=tile.querySelector('.lab-dots');if(!dots)return;
 const key=done+'/'+total;if(dots.dataset.progress===key)return;dots.dataset.progress=key;dots.replaceChildren();
 dots.setAttribute('aria-label',done+' di '+total+' livelli completati');
 for(let i=0;i<total;i++){const dot=node('span',undefined,i<done?'lab-dot done':'lab-dot');dot.setAttribute('aria-hidden','true');dots.append(dot);}
 const status=tile.querySelector('.lab-level-text');if(status)status.textContent=done+' / '+total+' livelli';
}
function documentPreview(id){
 if(musicalRewards[id])return makeStaff(...musicalRewards[id]);
 const v=node('div',undefined,'document-illustration');
 if(id==='muro-ghiaccio'){const key=node('span','C · A · D · B','document-key');v.append(key);}
 else if(id==='archivio-polo'){const sheet=node('span','★','document-sheet');v.append(sheet);}
 else v.append(node('span','✉','document-envelope'));
 return v;
}
function makeDocument(m){
 const [title]=reward(m.id),b=button('',()=>showReward(m.id),'document-card');
 b.dataset.documentId=m.id;const day=Number(m.unlockAt.slice(8,10));
 b.append(node('span',documentTypes[m.id]+' · '+day+' DIC','document-meta'),documentPreview(m.id),node('strong',title),node('span','Apri documento ›','document-action'));
 return b;
}
function sync(){
 const c=context(),t=time(c);
 if(!c.active){close();window.ElfAgentLab?.setBricks(false);window.ElfAgentLab?.setMemory(false);window.ElfAgentLab?.setTetris(false);window.ElfAgentLab?.setPacman?.(false);if($('mini-section'))$('mini-section').hidden=true;if($('mini-archive'))$('mini-archive').hidden=true;signature='';return;}
 const items=visibleMissions(catalog,completed,t);
 for(const [game,id] of Object.entries(gameMissions)){
  const acquired=items.some(x=>x.mission.id===id&&x.state==='completed');
  const setter='set'+game.charAt(0).toUpperCase()+game.slice(1);
  window.ElfAgentLab?.[setter]?.(acquired);
 }
 updateLabProgress();
 const key=JSON.stringify([items.map(x=>[x.mission.id,x.state]),c.keyboard,preview]);
 if(key===signature)return;signature=key;
 const section=$('mini-section'),list=$('mini-list'),archive=$('mini-archive'),rewards=$('mini-rewards');
 if(!section||!list||!archive||!rewards)return;
 const active=items.filter(x=>x.state!=='completed'),docs=items.filter(x=>x.state==='completed');
 section.hidden=active.length===0;archive.hidden=docs.length===0;list.replaceChildren();rewards.replaceChildren();
 const available=active.filter(x=>x.state==='available'&&(x.mission.game!=='score'||c.keyboard)).length;
 const count=$('mini-active-count');if(count)count.textContent=available+' '+(available===1?'disponibile':'disponibili');
 const archiveCount=$('mini-doc-count');if(archiveCount)archiveCount.textContent=docs.length+' '+(docs.length===1?'documento':'documenti');
 for(const {mission:m,state} of active){
  const locked=state==='locked'||(m.game==='score'&&!c.keyboard);
  const card=node('article',undefined,'mini-card '+(locked?'mission-wait':'mission-ready'));card.dataset.missionId=m.id;card.dataset.available=String(!locked);
  const top=node('div',undefined,'mission-card-top'),visual=missionVisuals[m.game]||{icon:'✦',short:m.description};
  const symbol=node('span',visual.icon,'mission-symbol');symbol.setAttribute('aria-hidden','true');
  top.append(symbol,node('span',locked?'In attesa':'Disponibile','mini-state'));
  card.append(top,node('strong',m.title),node('p',visual.short,'mini-muted'));
  if(!locked)card.append(button('Avvia missione ›',()=>m.game==='score'?startScore():startArcade(m.game)));
  else {
   const needs=[];
   if(m.game==='score'){if(state==='locked')needs.push('Chiave musicale');if(!c.keyboard)needs.push('Tastiera di Vienna');}
   else if(m.game==='tetris')needs.push('Scheda del magazzino');
   card.append(node('p',needs.length?'Serve: '+needs.join(' + '):'In attesa di un indizio','mission-requirement'));
  }
  list.append(card);
 }
 for(const {mission:m} of docs)rewards.append(makeDocument(m));
 if(session?.mode==='mission'&&!isAvailable(session.id))close();
 if(session?.mode==='free'&&!canFree(Object.keys(gameMissions).find(k=>gameMissions[k]===session.id)))close();
 if(session?.mode==='reward'&&!docs.some(x=>x.mission.id===session.id))close();
}
window.ElfMiniMissions={sync,close};
window.addEventListener('storage',e=>{if(e.key?.startsWith('lumi-rudy:new-york-pong:'))updateLabProgress();});
$('free-bricks-open').onclick=()=>freeMenu('bricks');if($('free-memory-open'))$('free-memory-open').onclick=()=>freeMenu('memory');if($('free-tetris-open'))$('free-tetris-open').onclick=()=>freeMenu('tetris');if($('free-pacman-open'))$('free-pacman-open').onclick=()=>freeMenu('pacman');
$('mini-preview-time')?.addEventListener('change',()=>{close();window.ElfAgentLab?.close();signature='';sync();});
$('mini-preview-reset')?.addEventListener('click',resetPreview);
window.addEventListener('elf-mini-context',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
setInterval(sync,15000);sync();
