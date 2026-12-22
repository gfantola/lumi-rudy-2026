// Special missions share the existing treasure register; no individual agent accounts.
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const preview=new URLSearchParams(location.search).has('anteprima');
 const archived=()=>!preview&&new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())>='2026-12-26';
 const puzzles=[['★','❄','●','◆'],['◆','★','●','❄','★'],['●','◆','❄','●','★','◆']];
 const symbols=['★','❄','●','◆'];
 const names={'★':'stella','❄':'fiocco','●':'luna','◆':'diamante'};
 let dialog,body,title,frame=null,mode=null,day=0,stage=0,entered=[],phase='observe';
 function button(text,fn){const b=document.createElement('button');b.type='button';b.className='special-button';b.textContent=text;b.onclick=fn;return b;}
 function p(text,cls){const n=document.createElement('p');n.textContent=text;if(cls)n.className=cls;return n;}
 function context(){return window.ElfSpecialContext?.()||{active:false,n:0,selected:0,pong:false,lanterns:false};}
 function setup(){if(dialog)return;dialog=document.createElement('dialog');dialog.id='special-dialog';dialog.setAttribute('aria-labelledby','special-title');const header=document.createElement('header');header.className='special-head';title=document.createElement('h2');title.id='special-title';header.append(title,button('Chiudi ✕',close));body=document.createElement('div');body.className='special-body';dialog.append(header,body);document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>{if(!dialog.open){body.replaceChildren();frame=null;mode=null;}});}
 function close(){if(dialog?.open)dialog.close();body?.replaceChildren();frame=null;mode=null;}
 function open(name,m){setup();close();title.textContent=name;mode=m;try{dialog.showModal();return true;}catch{mode=null;return false;}}
 function launchPong(free=false){const c=context();if(!c.active||c.n<15||(free&&!c.pong))return;if(!open(free?'New York Pong · Allenamento e torneo':'Missione 02 · Sfera dell’Intesa',free?'pong-free':'pong'))return;frame=document.createElement('iframe');frame.title='New York Pong';frame.allow='fullscreen';frame.setAttribute('allowfullscreen','');frame.src='new-york-pong.html?v=263'+(preview?'&anteprima':'')+(free?'&libero':'')+(archived()?'&archivio':'');body.append(frame);}
 function done(id){const c=context();if(!c.active||c.n<(id==='intesa'?15:21))return;window.ElfSpecialComplete?.(id);sync();}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow||!e.data||e.data.preview!==preview)return;const d=e.data;if(d.free!==(mode==='pong-free'))return;if(d.type==='elf-pong-progress'&&mode==='pong'&&d.missionComplete===true&&d.completed===3)done('intesa');if(d.type==='elf-pong-return')close();});
 function startLanterns(){const c=context();if(!c.active||c.n<21)return;if(!open('Missione 03 · Sentiero delle lanterne','lanterns'))return;stage=0;entered=[];phase='observe';draw();}
 function draw(){
  body.replaceChildren();
  if(stage===puzzles.length){body.append(p('⭐ Stella della Meraviglia ritrovata!','special-win'),p('Avete ritrovato il sentiero grazie alla fiducia reciproca.'),button('Torna alla centrale',close));done('meraviglia');return;}
  const guide=stage%2?'C':'M',builder=stage%2?'M':'C',sequence=puzzles[stage];
  body.append(p('Percorso '+(stage+1)+' / '+puzzles.length,'special-progress'),p('Agente '+guide+' guida · Agente '+builder+' ricostruisce','special-roles'));
  if(phase==='observe'){
   body.append(p('Agente '+guide+', osserva il percorso. L’altro agente aspetta: quando sei pronto nascondi le lanterne e guidalo a voce.'));
   const row=document.createElement('div');row.className='lantern-row';sequence.forEach(x=>{const el=document.createElement('span');el.textContent=x;el.setAttribute('aria-label',names[x]);row.append(el);});body.append(row,button('Nascondi il percorso',()=>{phase='build';entered=[];draw();}));return;
  }
  body.append(p('Agente '+builder+', scegli le lanterne seguendo le indicazioni del compagno.'));
  const row=document.createElement('div');row.className='lantern-row';sequence.forEach((_,i)=>{const el=document.createElement('span');el.textContent=entered[i]||'·';row.append(el);});body.append(row);
  const controls=document.createElement('div');controls.className='lantern-buttons';
  symbols.forEach(x=>{const b=button(x,()=>{if(entered.length<sequence.length){entered.push(x);draw();}});b.setAttribute('aria-label',names[x]);b.disabled=entered.length===sequence.length;controls.append(b);});body.append(controls);
  const verify=button('Verifica percorso',()=>{if(entered.join('')===sequence.join('')){stage++;phase='observe';entered=[];draw();}else{entered=[];draw();const feedback=p('Non è ancora il sentiero giusto. Riprovate con le indicazioni di chi guida.','special-progress');feedback.setAttribute('role','status');body.prepend(feedback);}});verify.disabled=entered.length!==sequence.length;
  body.append(button('Cancella ultima',()=>{entered.pop();draw();}),verify);
 }
 function mount(selected,n){const c=context();day=selected;const slot=$('special-slot');if(!slot)return;slot.replaceChildren();if(!c.active||selected>n||![15,21].includes(selected))return;const pong=selected===15,won=pong?c.pong:c.lanterns;
  const panel=document.createElement('section');panel.className='special-panel';panel.append(p(won?'Tesoro recuperato ✓':'Missione speciale · '+(pong?'12 / 20 / 30 palleggi':'Tre percorsi di fiducia'),'special-progress'),button(won?'Rigioca la prova':pong?'Entra in campo':'Apri il sentiero',()=>pong?launchPong():startLanterns()));slot.append(panel);}
 function sync(){const c=context();if(!c.active){close();window.ElfAgentLab?.setPong(false);return;}window.ElfAgentLab?.setPong(c.n>=15&&c.pong);if($('special-slot'))mount(c.selected,c.n);}
 function resetPreview(){if(!preview||!confirm('Azzerare solo le prove speciali di New York e Kyoto?'))return;close();try{for(const key of ['lumi-rudy:new-york-pong:preview:mission','lumi-rudy:new-york-pong:preview:free','lumi-rudy:new-york-pong:preview:free:torneo:v1'])localStorage.removeItem(key);}catch{}window.ElfSpecialReset?.();sync();}
 $('special-preview-reset')?.addEventListener('click',resetPreview);
 $('free-pong-open')?.addEventListener('click',()=>launchPong(true));
 window.ElfSpecial={mount,sync,close};
})();