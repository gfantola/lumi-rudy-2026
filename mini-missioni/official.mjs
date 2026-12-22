import {BRICK_COLORS} from './bricks-boards.mjs?v=243';
import {finaleTitle,finaleBars,fragmentOrder,fragmentByMission,bonusScores,scoreGuess} from './rudy-music.mjs?v=242';
import {buildCatalog,missionState,visibleMissions,createGameRegistry} from './engine.mjs?v=220';
import {mountBricks} from './bricks.mjs?v=243';
import {mountMemory} from './memory.mjs?v=221';
import {visibleArcadeLevels,unlockedLevel,finishLevel} from './free-levels.mjs?v=244';
import {mountPacman} from './pacman.mjs?v=255';
import {mountTetris} from './tetris.mjs?v=222';

const catalog=buildCatalog([
 {id:'muro-ghiaccio',game:'bricks',title:'Muro di ghiaccio',description:'Una trasmissione è rimasta congelata. Liberate tutti i blocchi e custodite ciò che troverete.',unlockAt:'2026-12-05T14:00+01:00',enabled:true},
 {id:'cassaforte-rudy',game:'safe',title:'La cassaforte di Rudy',description:'Decifrate il codice a quattro simboli.',unlockAt:'2026-12-07T14:00+01:00',enabled:true},
 {id:'premio-pong',game:'pong-reward',title:'Il premio del campo',description:'Completate la missione speciale di New York per ottenere questo frammento.',unlockAt:'2026-12-15T00:00+01:00',enabled:true},
 {id:'indizi-tribuna',game:'stands',title:'Mistero in tribuna',description:'Cercate quattro oggetti nascosti sugli spalti.',unlockAt:'2026-12-16T14:00+01:00',enabled:true},
 {id:'valigia-rudy',game:'luggage',title:'La borsa delle racchette',description:'Rudy ha trovato qualcosa in fondo alla borsa.',unlockAt:'2026-12-17T14:00+01:00',enabled:true},
 {id:'spartito-rudy-natale',game:'score',title:'Il mistero del maestro Rudy',description:'Ricostruite lo spartito con gli otto frammenti e suonatelo insieme.',unlockAt:'2026-12-23T14:00+01:00',enabled:true,requires:Object.keys(fragmentByMission)},
 {id:'archivio-polo',game:'memory',title:'L’archivio del Polo Nord',description:'Rudy ha mescolato le schede del magazzino. Ritrovate tutte le coppie, alternandovi a ogni turno: ricordare insieme è più facile!',unlockAt:'2026-12-09T14:00+01:00',enabled:true},
 {id:'magazzino-regali',game:'tetris',title:'Il magazzino di Babbo Natale',description:'Ritrovate nello stesso scaffale i due oggetti della cartolina, poi sistemate cinque file complete di regali.',unlockAt:'2026-12-12T14:00+01:00',enabled:true,requires:['archivio-polo']},
 {id:'labirinto-biscotti',game:'pacman',title:'Il labirinto dei biscotti',description:'Rudy ha sparpagliato le provviste nel labirinto delle lanterne. Raccogliete biscotti e stelle, evitando i pupazzi di neve e aiutandovi lungo il percorso.',unlockAt:'2026-12-18T14:00+01:00',enabled:true}
]);
const registry=createGameRegistry();registry.register('bricks',mountBricks);registry.register('memory',mountMemory);registry.register('tetris',mountTetris);registry.register('pacman',mountPacman);
const KEY_ORDER=fragmentOrder;
const cards=Object.fromEntries(fragmentOrder.map((id,i)=>[id,[finaleBars[i]]]));
const finaleId='spartito-rudy-natale';
const pongId='premio-pong';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search),preview=query.has('anteprima'),parentUnlock=preview&&query.has('tutte-missioni');
const storage='elf-mini-missions-v1:'+ (preview?'preview':'real');
const freeStorage='elf-free-levels-v1:'+(preview?'preview':'real');
let freeProgress={};try{const saved=JSON.parse(localStorage.getItem(freeStorage)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))freeProgress=saved;}catch{}
function saveFree(){try{localStorage.setItem(freeStorage,JSON.stringify(freeProgress));}catch{}}
let completed=new Set(),session=null,dialog,body,closeButton,headline,subhead,cleanup=null,signature='',lastView='';
try{const saved=JSON.parse(localStorage.getItem(storage)||'[]');if(Array.isArray(saved)){completed=new Set(saved.filter(id=>catalog.some(m=>m.id===id)));if(!completed.has('archivio-polo'))completed.delete('magazzino-regali');}}catch{}
function persist(){try{localStorage.setItem(storage,JSON.stringify([...completed]));}catch{const s=$('mini-feedback');if(s)s.textContent='Il dispositivo non consente il salvataggio dei progressi.';}}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(text,action,cls='mini-button'){const b=node('button',text,cls);b.type='button';b.onclick=action;return b;}
function context(){return window.ElfMiniContext?.()||{active:false,day:0,simulated:false,keyboard:false};}
function time(c=context()){if(c.simulated){const day=String(c.day).padStart(2,'0'),h=$('mini-preview-time')?.value||'14:00';return Date.parse('2026-12-'+day+'T'+h+'+01:00');}return Date.now();}
let replayId=null;
function archiveOpen(){return context().active&&(parentUnlock||!preview&&new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())>='2026-12-26');}
function isAvailable(id){const c=context(),m=catalog.find(m=>m.id===id);if(archiveOpen()&&replayId===id&&m)return true;return c.active&&m&&missionState(m,effectiveProgress(c),time(c))==='available'&&(m.game!=='score'||c.keyboard);}
function setup(){if(dialog)return;dialog=node('dialog');dialog.id='mini-dialog';dialog.setAttribute('aria-labelledby','mini-dialog-title');const header=node('div',undefined,'mini-dialog-head');const group=node('div');group.append(node('div','Centro di Controllo','eyebrow'));headline=node('h2','');headline.id='mini-dialog-title';group.append(headline);closeButton=button('Chiudi ✕',()=>{replayId=null;close()});header.append(group,closeButton);subhead=node('p','','mini-muted');body=node('div');body.id='mini-game-body';dialog.append(header,subhead,body);document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();replayId=null;close();});dialog.addEventListener('close',()=>{if(!dialog.open&&cleanup){cleanup();cleanup=null;}});}
function close(){if(cleanup){cleanup();cleanup=null;}session=null;if(dialog?.open)dialog.close();body?.replaceChildren();}
function open(title,subtitle){setup();close();headline.textContent=title;subhead.textContent=subtitle;try{dialog.showModal();return true;}catch{return false;}}
function reward(id){
 if(id==='muro-ghiaccio')return ['Chiave musicale e frammento',KEY_ORDER.join(' → ')];
 if(id==='archivio-polo')return ['Scheda del magazzino e frammento','Conservate questa scheda: vi aiuterà a interpretare la cartolina del 12 dicembre.'];
 if(id===finaleId)return [finaleTitle,'Otto frammenti, una melodia. Grazie per averla suonata insieme!'];
 if(id==='cassaforte-rudy')return ['Il segreto della cassaforte','Avete trovato il frammento F dello spartito segreto di Rudy. Lo ritrovate nell’Archivio condiviso!'];
 return ['Frammento musicale','Conservate questa battuta nell’archivio.'];
}
function playScore(bars,unit){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 cleanup?.();
 const audio=new Audio();
 cleanup=()=>{void audio.close().catch(()=>{});};
 void audio.resume().catch(()=>{});
 let time=audio.currentTime+.08;
 for(const bar of bars)for(const [pitch,duration] of bar){
  const tone=audio.createOscillator(),gain=audio.createGain(),end=time+duration*unit;
  tone.frequency.value=440*2**((pitch-69)/12);
  gain.gain.setValueAtTime(.001,time);
  gain.gain.exponentialRampToValueAtTime(.17,time+.02);
  gain.gain.exponentialRampToValueAtTime(.001,end);
  tone.connect(gain);gain.connect(audio.destination);tone.start(time);tone.stop(end);
  time=end;
 }
}
function showReward(id){
 const c=context(),m=catalog.find(x=>x.id===id);
 if(!c.active||!m||missionState(m,effectiveProgress(c),time(c))!=='completed')return;
 const [title,message]=reward(id);
 if(!open(title,'Documento conservato nell’archivio condiviso.'))return;
 session={id,mode:'reward'};
 body.append(node('p',message,'mini-reward-big'));
 if(id==='archivio-polo')body.append(warehouseDocument());
 const fragment=fragmentByMission[id];
 if(fragment)body.append(makeStaff(fragment,cards[fragment],true));
 const bonus=bonusScores[id];
 if(bonus){
  body.append(node('h3',bonus.title),button('Ascolta',()=>playScore(bonus.bars,.34)));
  const score=node('div',undefined,'mini-score-grid');
  bonus.bars.forEach((bar,i)=>score.append(makeStaff(String(i+1),[bar])));
  body.append(score);
 }
 if(id===finaleId){
  body.append(button('Ascolta la melodia',()=>playScore(finaleBars,.23)));
  const score=node('div',undefined,'mini-score-grid');
  KEY_ORDER.forEach(label=>score.append(makeStaff(label,cards[label],true)));
  body.append(score);
 }
 body.append(button('Torna alla centrale',close));
}
function effectiveProgress(c){
 const progress=new Set(completed);
 if(c.pong)progress.add(pongId);
 return progress;
}
function complete(id){if(!isAvailable(id))return;if(archiveOpen()&&replayId===id){replayId=null;if(!open('Missione completata!','Partita libera: il diario originale rimane intatto.'))return;body.append(button('Torna alle missioni',close));return;}completed.add(id);persist();signature='';sync();showReward(id);}
const gameMissions={bricks:'muro-ghiaccio',memory:'archivio-polo',tetris:'magazzino-regali',pacman:'labirinto-biscotti'};
function canFree(game){const c=context(),id=gameMissions[game],m=catalog.find(x=>x.id===id);return Boolean(c.active&&m&&completed.has(id)&&time(c)>=Date.parse(m.unlockAt));}
function gameTitle(game){return {bricks:'Bricks · Muro di ghiaccio',memory:'Memory · Archivio del Polo Nord',tetris:'Tetris · Magazzino dei regali',pacman:'Pac-Man · Labirinto dei biscotti'}[game];}
function freeMenu(game){
 if(!canFree(game)||!open(gameTitle(game),'Allenamento libero · livelli di squadra · nessuna penalità narrativa'))return;
 const n=unlockedLevel(game,freeProgress),levels=visibleArcadeLevels(game,time());
 session={id:gameMissions[game],mode:'free',menuCount:levels.length};
 body.append(node('p','Livelli superati: '+Math.min(n-1,levels.length)+' / '+levels.length,'mini-key'));
 const groups=game==='bricks'&&levels.length>5?
  [{title:'I cinque livelli originali',first:0,last:5},{title:'I nuovi disegni di Lumi e Rudy',first:5,last:levels.length}]:
  [{first:0,last:levels.length}];
 for(const group of groups){
  if(group.title)body.append(node('h3',group.title,'arcade-group-title'));
  const grid=node('div',undefined,'free-level-grid');
  for(let i=group.first;i<group.last;i++){
   const entry=levels[i],level=i+1,locked=level>n;
   const b=button('',()=>startArcade(game,level),'mini-button');b.disabled=locked;
   if(entry.config.art){
    b.classList.add('bricks-level-card');
    const art=svg('svg',{viewBox:'0 0 52 36','aria-hidden':'true'});
    const dy=(9-entry.config.art.length)*2;
    entry.config.art.forEach((line,y)=>Array.from(line).forEach((tile,x)=>{
     const fill=BRICK_COLORS[tile.toLowerCase()];if(fill)art.append(svg('rect',{x:x*4,y:y*4+dy,width:3.55,height:3.55,rx:.5,fill}));
    }));
    b.append(art);
   }
   b.append(node('strong','Livello '+level+' · '+entry.name+(level<n?' ✓':'')));
   if(entry.rank||locked)b.append(node('small',[entry.rank,locked?'Bloccato':null].filter(Boolean).join(' · ')));
   grid.append(b);
  }
  body.append(grid);
 }
}
function startArcade(game,level=null,verified=false){
 const free=level!==null,id=gameMissions[game],c=context(),levels=visibleArcadeLevels(game,time(c));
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
  if(level<visibleArcadeLevels(game,time()).length)body.append(button('Livello successivo →',()=>startArcade(game,level+1)));
  else body.append(node('p','Avete superato tutti i livelli di questo gioco!'));
  body.append(button('Rigioca',()=>startArcade(game,level)),button('Tutti i livelli',()=>freeMenu(game)));
 }});
}
const shelfMarks={
 star:{label:'Stellina dorata',path:'M16 2l4.3 8.5 9.5 1.4-6.9 6.7 1.7 9.5L16 23.6l-8.6 4.5L9 18.6l-6.9-6.7 9.5-1.4Z',fill:'#e5af36',line:'#795019'},
 mitten:{label:'Guanto rosso',path:'M12 14V8a6.6 6.6 0 0 1 13.2 0v9.2c0 3.8-2 6.1-3.1 7.2V29H11v-4.1l-5.8-7a3 3 0 0 1 4.5-4Z',fill:'#c83836',line:'#7a201d'},
 bell:{label:'Campanella',shape:'●',fill:'#d28547'},
 pine:{label:'Abete',shape:'▲',fill:'#407e59'},
 heart:{label:'Cuore',shape:'♥',fill:'#a74d87'},
 diamond:{label:'Rombo',shape:'◆',fill:'#437b9d'}
};
const shelves=[
 {id:'A',items:['bell','heart']},{id:'B',items:['mitten','pine']},
 {id:'C',items:['diamond','bell']},{id:'D',items:['star','heart']},
 {id:'E',items:['star','mitten']},{id:'F',items:['pine','diamond']}
];
function markIcon(mark){
 const icon=svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true',class:'warehouse-mark'});
 if(mark.path)icon.append(svg('path',{d:mark.path,fill:mark.fill,stroke:mark.line,'stroke-width':1.3,'stroke-linejoin':'round'}));
 else icon.append(svg('text',{x:16,y:24,fill:mark.fill,'text-anchor':'middle','font-size':24},mark.shape));
 return icon;
}
function shelfGrid(action){
 const grid=node('div',undefined,'warehouse-grid');
 for(const shelf of shelves){
  const card=button('',()=>action(shelf),'warehouse-shelf');
  const icons=node('span',undefined,'warehouse-marks');
  const labels=shelf.items.map(key=>shelfMarks[key].label);
  for(const key of shelf.items)icons.append(markIcon(shelfMarks[key]));
  card.append(node('strong','Scaffale '+shelf.id),icons,node('span',labels.join(' e '),'warehouse-label'));
  card.setAttribute('aria-label','Scaffale '+shelf.id+', '+labels.join(' e '));
  grid.append(card);
 }
 return grid;
}
function warehouseDocument(){
 const paper=node('article',undefined,'warehouse-document');
 paper.append(node('div','POLO NORD · DOCUMENTO RISERVATO','warehouse-meta'),node('h3','Scheda del magazzino'),
   node('p','Quando arriva la cartolina della riabilitazione elfica del 12 dicembre, osservate gli oggetti che Lumi e Rudy hanno lasciato vicini nell’armadio.','warehouse-instruction'),
   node('p','Il magazzino ha scaffali diversi: non conta la posizione, contano i due oggetti insieme.','warehouse-note'));
 return paper;
}
function warehousePostcard(){
 const day=window.ELF_DAYS?.['12'];
 const panel=node('details',undefined,'warehouse-postcard');
 panel.append(node('summary','Rivedi la cartolina della riabilitazione'));
 if(day?.image){
  const img=node('img');img.src=day.image;img.alt=day.imageAlt;img.width=1536;img.height=1024;
  const zoom=node('a','Ingrandisci la cartolina');zoom.href=day.image;zoom.target='_blank';zoom.rel='noopener';
  panel.append(img,zoom);
 }else panel.append(node('p','Se la cartolina non si carica, riaprite la comunicazione del 12 dicembre dalla centrale.'));
 return panel;
}
function startWarehouse(){
 if(!isAvailable('magazzino-regali')||!open('Il magazzino di Babbo Natale','Prima di sistemare i regali, trovate lo scaffale che custodisce l’indizio degli elfi.'))return;
 session={id:'magazzino-regali',mode:'mission'};
 const feedback=node('p','','warehouse-feedback');feedback.setAttribute('role','status');
 body.append(node('p','Un agente osservi l’armadio nella cartolina; l’altro cerchi lo scaffale con gli stessi due oggetti. Dovete trovarli insieme.'),warehousePostcard(),shelfGrid(shelf=>{
  if(!isAvailable('magazzino-regali'))return;
  if(shelf.items.includes('star')&&shelf.items.includes('mitten')){startArcade('tetris',null,true);return;}
  feedback.textContent='Non è questo. Controllate che ci siano entrambi gli oggetti, poi riprovate.';
 }),feedback);
}
function svg(tag,attrs={},text){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(text!==undefined)e.textContent=text;return e;}
function makeStaff(label,bars,eighths=false){
 const out=svg('svg',{viewBox:'0 0 310 105',role:'img','aria-label':'Frammento '+label,class:'mini-staff'});
 out.append(svg('rect',{x:0,y:0,width:310,height:105,rx:5,fill:'#fffaf0'}));
 for(let y=29;y<=69;y+=10)out.append(svg('line',{x1:14,x2:297,y1:y,y2:y,stroke:'#314139','stroke-width':.85}));
 out.append(svg('text',{x:16,y:67,'font-size':42,fill:'#314139','font-family':'serif'},'𝄞'));
 out.append(svg('text',{x:7,y:13,'font-size':11,fill:'#315047','font-weight':'bold'},label));
 if(eighths){
  out.append(svg('text',{x:40,y:48,'font-size':13,fill:'#314139'},'6'),svg('text',{x:40,y:62,'font-size':13,fill:'#314139'},'8'));
  if(label===KEY_ORDER[0])out.append(svg('line',{x1:72,x2:72,y1:29,y2:69,stroke:'#263b30','stroke-width':1.1}));
 }
 const pitchY={60:79,62:74,64:69,65:64,67:59,69:54};
 for(let i=0;i<bars.length;i++){
  const start=(eighths?59:50)+i*124;const step=eighths?30:27;let beat=0;
  for(const [midi,dur] of bars[i]){
   const x=start+beat*step,y=pitchY[midi];if(midi===60)out.append(svg('line',{x1:x-9,x2:x+9,y1:y,y2:y,stroke:'#263b30','stroke-width':1.3}));
   out.append(svg('ellipse',{cx:x,cy:y,rx:5.7,ry:3.9,transform:'rotate(-16 '+x+' '+y+')',fill:dur>=(eighths?4:2)?'#fffaf0':'#263b30',stroke:'#263b30','stroke-width':1.5}));
   if(dur<(eighths?8:4))out.append(svg('line',{x1:x+5,x2:x+5,y1:y,y2:y-27,stroke:'#263b30','stroke-width':1.4}));
   if((eighths&&dur===1)||(!eighths&&dur===.5))out.append(svg('path',{d:`M ${x+5} ${y-27} q 13 9 5 17`,fill:'none',stroke:'#263b30','stroke-width':1.4}));
   if((eighths&&dur===3)||(!eighths&&dur===1.5))out.append(svg('circle',{cx:x+10,cy:y-2,r:1.6,fill:'#263b30'}));
   if(eighths&&dur>=4&&dur%2){const next=x+29;out.append(svg('ellipse',{cx:next,cy:y,rx:5.7,ry:3.9,fill:'#263b30'}),svg('line',{x1:next+5,x2:next+5,y1:y,y2:y-27,stroke:'#263b30'}),svg('path',{d:`M ${next+5} ${y-27} q 13 9 5 17 M ${x+3} ${y+6} q 12 9 24 0`,fill:'none',stroke:'#263b30'}));}
   beat+=dur;
  }
  out.append(svg('line',{x1:(eighths?296:start+112),x2:(eighths?296:start+112),y1:29,y2:69,stroke:'#263b30','stroke-width':1.1}));
 }
 return out;
}
function launchMission(mission,replay=false){
 replayId=replay?mission.id:null;
 if(mission.game==='score')return startScore();
 if(mission.game==='safe')return startSafe(mission);
 if(mission.game==='stands')return startStands(mission);
 if(mission.game==='luggage'){
  if(!open(mission.title,'Un oggetto è rimasto in fondo alla borsa.'))return;
  session={id:mission.id,mode:'mission'};
  body.append(button('Apri la tasca interna',()=>complete(mission.id)));
  return;
 }
 startArcade(mission.game);
}
function startSafe(mission){
 if(!isAvailable(mission.id)||!open(mission.title,'Trovate quattro simboli diversi nell’ordine giusto. Scambiatevi i ruoli dopo ogni tentativo.'))return;
 session={id:mission.id,mode:'mission'};
 const symbols=['⭐ Stella','🔔 Campana','🎾 Pallina','🎁 Regalo','❄️ Fiocco','🎄 Albero'];
 const pool=[...symbols],secret=Array.from({length:4},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 const assistAt=10,fixed=Array(secret.length).fill(null),guess=[];
 let attempts=0;
 const controls=node('div',undefined,'rudy-game-grid');
 const current=node('div',undefined,'mini-key rudy-safe-code');
 current.setAttribute('role','group');
 current.setAttribute('aria-label','Codice da comporre');
 const slots=secret.map(()=>node('span','□','rudy-safe-slot'));
 current.append(...slots);
 const hint=node('p','Dal 10º tentativo, i simboli al posto giusto si illuminano e restano al loro posto.','mini-muted');
 hint.setAttribute('role','status');
 const history=node('ol',undefined,'rudy-attempts');
 const turn=node('p','Agente M compone il codice, agente C legge gli indizi.');
 history.setAttribute('aria-live','polite');
 function assemble(){
  let next=0;
  return fixed.map(symbol=>symbol??guess[next++]);
 }
 const picks=symbols.map(symbol=>button(symbol,()=>{guess.push(symbol);draw();}));
 controls.append(...picks);
 const submit=button('Prova il codice',()=>{
  const code=assemble();
  if(code.some(symbol=>!symbol))return;
  const {exact,misplaced}=scoreGuess(secret,code);
  attempts++;
  if(exact===secret.length){complete(mission.id);return;}
  const entry=node('li',code.map(icon).join(' ')+' · Al posto giusto: '+exact+' · Fuori posto: '+misplaced);
  entry.value=attempts;
  history.prepend(entry);
  if(attempts>=assistAt){
   code.forEach((symbol,i)=>{if(symbol===secret[i])fixed[i]=symbol;});
   const count=fixed.filter(Boolean).length;
   hint.textContent=count===0?'Aiuto attivo: appena trovate un simbolo al posto giusto, resterà bloccato.':count===1?'1 simbolo fissato. Completate le caselle vuote.':count+' simboli fissati. Completate le caselle vuote.';
  }
  const composer=attempts%2?'C':'M';
  turn.textContent='Agente '+composer+' compone il codice, agente '+(composer==='M'?'C':'M')+' legge gli indizi.';
  guess.length=0;draw();
 });
 const undo=button('Cancella ultimo',()=>{guess.pop();draw();});
 function icon(symbol){return symbol.split(' ')[0];}
 function draw(){
  const code=assemble();
  slots.forEach((slot,i)=>{
   const symbol=code[i];
   slot.textContent=symbol?icon(symbol):'□';
   slot.classList.toggle('is-fixed',Boolean(fixed[i]));
   slot.setAttribute('aria-label','Posizione '+(i+1)+': '+(symbol||'vuota')+(fixed[i]?', fissata':''));
  });
  const full=code.every(Boolean);
  picks.forEach((pick,i)=>{pick.disabled=full||code.includes(symbols[i]);});
  submit.disabled=!full;
  undo.disabled=!guess.length;
 }
 body.append(turn,current,hint,controls,undo,submit,node('h3','Tentativi precedenti'),history);
 draw();
}
function startStands(mission){
 if(!isAvailable(mission.id)||!open(mission.title,'Il primo indizio è quello della busta dorata. Uno legge, l’altro cerca. Poi scambiatevi.'))return;
 session={id:mission.id,mode:'mission'};
 const seats=['🧣','🧢','🎈','🧤','📷','🎾','🧃','🎟️','🍿','🧢','🧸','📣','🥨','🎁','🧤','🔑','📷','🧣','🎟️','🎈','☕','🎾','🧢','🧃'];
 const targets=[
  [7,'Per entrare allo stadio lo mostri all’ingresso. Cercatelo nella seconda fila dall’alto, verso sinistra.'],
  [21,'È tonda e rimbalza quando la colpite con la racchetta. Cercatela nell’ultima fila in basso.'],
  [11,'Fa arrivare la vostra voce fino in fondo allo stadio. Cercatelo all’estremità destra della seconda fila dall’alto.'],
  [15,'È piccola, di metallo e apre una serratura. Cercatela nella terza fila dall’alto.']
 ];
 const clue=node('p',undefined,'mini-key'),feedback=node('p','','mini-muted'),grid=node('div',undefined,'rudy-stands');
 clue.setAttribute('aria-live','polite');feedback.setAttribute('role','status');
 let round=0;
 function draw(){clue.textContent='Indizio '+(round+1)+' di '+targets.length+' · '+targets[round][1];}
 seats.forEach((symbol,i)=>{
  const seat=button(symbol,()=>{
   if(i!==targets[round][0]){feedback.textContent='Ricontrollate l’indizio e provate un altro posto.';return;}
   seat.disabled=true;round++;
   if(round===targets.length){complete(mission.id);return;}
   feedback.textContent='Oggetto trovato! Scambiatevi i ruoli.';draw();
  });
  const labels={'🎟️':'Biglietto','🎾':'Pallina','📣':'Megafono','🔑':'Chiave','🧣':'Sciarpa','🧢':'Cappellino','🎈':'Palloncino','🧤':'Guanto','📷':'Fotocamera','🧃':'Succo','🍿':'Popcorn','🧸':'Orsetto','🥨':'Brezel','🎁':'Regalo','☕':'Tazza'};
  seat.setAttribute('aria-label',labels[symbol]+', fila '+(Math.floor(i/6)+1)+', posto '+(i%6+1));grid.append(seat);
 });
 body.append(clue,grid,feedback);draw();
}
function startScore(){
 if(!isAvailable(finaleId))return;
 if(!open('Il mistero del maestro Rudy','Uno controlla la chiave, l’altro dispone le battute. Poi suonate lo spartito insieme.'))return;
 session={id:finaleId,mode:'mission'};
 let chosen=[];const key=node('p','Chiave recuperata: '+KEY_ORDER.join(' → '),'mini-key');const choices=node('div',undefined,'mini-score-grid'),result=node('div',undefined,'mini-order'),feedback=node('p','','mini-muted');feedback.setAttribute('role','status');
 const check=button('Verifica l’ordine',()=>{
  if(chosen.join('')!==KEY_ORDER.join('')){feedback.textContent='Non è l’ordine giusto. Confrontatelo con la chiave e riprovate.';chosen=[];draw();return;}
  const phrases=[chosen.slice(0,4),chosen.slice(4)];
  close();
  function playPhrase(index){
   const score=node('div',undefined,'mini-score-grid');
   score.append(node('p',index===0?'Prima parte · Agente M alla tastiera':'Seconda parte · Agente C alla tastiera','mini-key'));
   for(const id of phrases[index])score.append(makeStaff(id,cards[id],true));
   const expected=phrases[index].flatMap(id=>cards[id][0].map(note=>note[0]));
   return window.ElfAgentLab?.openChallenge({expected,score,onComplete:()=>{
    if(index===1){complete(finaleId);return;}
    if(!open('Prima parte riuscita','Scambiatevi i ruoli prima di continuare.'))return;
    session={id:finaleId,mode:'mission'};
    body.append(button('Suona la seconda parte',()=>{close();playPhrase(1);}));
   }});
  }
  playPhrase(0);
 });
 function draw(){choices.replaceChildren();for(const id of [...KEY_ORDER].sort()){const b=button('',()=>{chosen.push(id);feedback.textContent='';draw();},'mini-score-card');b.append(makeStaff(id,cards[id],true));b.disabled=chosen.includes(id);b.setAttribute('aria-label','Aggiungi frammento '+id);choices.append(b);}result.textContent=chosen.length?chosen.join(' → '):'Scegliete il primo frammento';check.disabled=chosen.length!==KEY_ORDER.length;}
 body.append(key,choices,result,button('Cancella ordine',()=>{chosen=[];draw();}),check,feedback);draw();
}
function resetPreview(){if(!preview||!confirm('Azzerare solo le mini missioni di anteprima?'))return;close();window.ElfAgentLab?.close();completed.clear();persist();freeProgress={};saveFree();signature='';window.ElfNavigation?.resetPreview?.();sync();}
const missionVisuals={
 bricks:{icon:'❄',short:'Liberate la trasmissione congelata.'},
 score:{icon:'♫',short:'Riordinate e suonate lo spartito.'},
 memory:{icon:'✦',short:'Ritrovate tutte le coppie.'},
 tetris:{icon:'▦',short:'Seguite l’indizio della cartolina, poi sistemate cinque file di regali.'},
 pacman:{icon:'●',short:'Raccogliete biscotti e stelle nel labirinto.'}
};

function updateLabProgress(now=time()){
 for(const game of Object.keys(gameMissions)){
  const tile=$('free-'+game+'-open');if(!tile)continue;
  const total=visibleArcadeLevels(game,now).length,done=Math.min(total,unlockedLevel(game,freeProgress)-1);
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
 if(fragmentByMission[id])return makeStaff(fragmentByMission[id],cards[fragmentByMission[id]],true);
 const v=node('div',undefined,'document-illustration');
 if(id==='muro-ghiaccio'){const key=node('span','C · A · D · B','document-key');v.append(key);}
 else if(id==='archivio-polo'){const sheet=node('span','▤','document-sheet');v.append(sheet);}
 else v.append(node('span','✉','document-envelope'));
 return v;
}
function makeDocument(m){
 const [title]=reward(m.id),b=button('',()=>showReward(m.id),'document-card');
 b.dataset.documentId=m.id;const day=Number(m.unlockAt.slice(8,10));
 b.append(node('span',(m.id===finaleId?'Spartito':'Frammento '+fragmentByMission[m.id])+' · '+day+' DIC','document-meta'),documentPreview(m.id),node('strong',title),node('span','Apri documento ›','document-action'));
 return b;
}
function sync(){
 const c=context(),t=time(c);
 renderReplayList();
 if(!c.active){replayId=null;close();window.ElfAgentLab?.setBricks(false);window.ElfAgentLab?.setMemory(false);window.ElfAgentLab?.setTetris(false);window.ElfAgentLab?.setPacman?.(false);if($('mini-section'))$('mini-section').hidden=true;if($('mini-archive'))$('mini-archive').hidden=true;signature='';return;}
 const items=visibleMissions(catalog,effectiveProgress(c),t);
 for(const [game,id] of Object.entries(gameMissions)){
  const acquired=items.some(x=>x.mission.id===id&&x.state==='completed');
  const setter='set'+game.charAt(0).toUpperCase()+game.slice(1);
  window.ElfAgentLab?.[setter]?.(acquired);
 }
 updateLabProgress(t);
 if(session?.mode==='free'&&session.id===gameMissions.bricks&&session.menuCount!==undefined&&
    session.menuCount!==visibleArcadeLevels('bricks',t).length&&canFree('bricks'))freeMenu('bricks');
 const key=JSON.stringify([items.map(x=>[x.mission.id,x.state]),c.keyboard,preview]);
 if(key===signature)return;signature=key;
 const section=$('mini-section'),list=$('mini-list'),archive=$('mini-archive'),rewards=$('mini-rewards');
 if(!section||!list||!archive||!rewards)return;
 const active=items.filter(x=>x.state!=='completed'&&x.mission.id!==pongId),docs=items.filter(x=>x.state==='completed');
 section.hidden=archiveOpen()||active.length===0;archive.hidden=docs.length===0;list.replaceChildren();rewards.replaceChildren();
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
  if(!locked)card.append(button('Avvia missione ›',()=>launchMission(m)));
  else {
   const needs=[];
   if(m.game==='score'){if(state==='locked')needs.push('Frammenti '+Object.entries(fragmentByMission).filter(([id])=>!effectiveProgress(c).has(id)).map(([,label])=>label).join(', '));if(!c.keyboard)needs.push('Tastiera di Vienna');}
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
function renderReplayList(){
 const container=$('control-mission-pane');if(!container)return;
 let section=$('arcade-replay-panel');
 if(!archiveOpen()){if(section)section.hidden=true;return;}
 if(section){section.hidden=false;return;}
 section=node('section',undefined,'arcade-replay-panel');section.id='arcade-replay-panel';
 section.style.cssText='margin:12px 0;padding:16px;border:1px solid #d5c795;border-radius:16px;background:#173d3c;color:#fff0ca';
 section.append(node('h2',parentUnlock?'Tutte le missioni · Anteprima genitore':'Rigioca le missioni del 2026'),node('p',parentUnlock?'Puoi provare ogni missione senza attendere la data o ottenere gli indizi precedenti. Nessun risultato reale viene modificato.':'Tutte le prove, senza date e senza cambiare i risultati originali.'));
 const grid=node('div',undefined,'mission-grid');
 for(const m of catalog.filter(m=>m.game!=='pong-reward')){
  const card=node('article',undefined,'mini-card mission-ready');card.append(node('strong',m.title),button(parentUnlock?'Avvia missione ›':'Rigioca ›',()=>launchMission(m,true)));grid.append(card);
 }
 section.append(grid);container.prepend(section);
}
window.ElfMiniMissions={sync,close(){replayId=null;close();}};
window.addEventListener('storage',e=>{if(e.key?.startsWith('lumi-rudy:new-york-pong:'))updateLabProgress();});
$('free-bricks-open').onclick=()=>freeMenu('bricks');if($('free-memory-open'))$('free-memory-open').onclick=()=>freeMenu('memory');if($('free-tetris-open'))$('free-tetris-open').onclick=()=>freeMenu('tetris');if($('free-pacman-open'))$('free-pacman-open').onclick=()=>freeMenu('pacman');
$('mini-preview-time')?.addEventListener('change',()=>{close();window.ElfAgentLab?.close();signature='';sync();});
$('mini-preview-reset')?.addEventListener('click',resetPreview);
window.addEventListener('elf-mini-context',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
setInterval(sync,15000);sync();
