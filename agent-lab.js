// Tastiera libera: strumento permanente, separato dal pianoforte-enigma.
(() => {
 'use strict';
 const names=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','Si♭','Si'];
 const white=[0,2,4,5,7,9,11], black=[1,3,6,8,10];
 let ctx,master,dialog,keys,octaveButton,labelButton,recordButton,replayButton,status;
 let octaves=3,showNames=false,allowed=false,bricksAvailable=false,memoryAvailable=false,tetrisAvailable=false,pongAvailable=false,pacmanAvailable=false,challenge=null,challengeNotes=[],recording=false,recordStart=0,recorded=[],playTimers=[],playing=false;
 const voices=new Map(),pointers=new Map(),computer=new Map();
 const $=id=>document.getElementById(id);
 function audio(){
  if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio non disponibile');ctx=new AC();master=ctx.createGain();master.gain.value=.45;master.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function highlight(midi){const k=keys?.querySelector('[data-midi="'+midi+'"]');if(k)k.classList.toggle('pressed',[...voices.values()].some(v=>v.midi===midi));}
 function noteOn(id,midi,save=true){
  if(voices.has(id))noteOff(id,save);
  try{audio();const t=ctx.currentTime,g=ctx.createGain(),o=ctx.createOscillator(),h=ctx.createOscillator(),hg=ctx.createGain();
   const freq=440*2**((midi-69)/12);o.type='triangle';h.type='sine';o.frequency.value=freq;h.frequency.value=freq*2;hg.gain.value=.18;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.17,t+.016);g.gain.exponentialRampToValueAtTime(.045,t+.45);
   o.connect(g);h.connect(hg);hg.connect(g);g.connect(master);o.start();h.start();
   const event=save&&recording&&recorded.length<500?{midi,start:performance.now()-recordStart,duration:0}:null;if(event)recorded.push(event);
   voices.set(id,{midi,g,o,h,hg,event});highlight(midi);if(save&&challenge&&challengeNotes.length<challenge.expected.length){challengeNotes.push(midi);drawChallengeStatus();}
  }catch{if(status)status.textContent='Audio non disponibile su questo dispositivo.';}
 }
 function noteOff(id,save=true){
  const v=voices.get(id);if(!v)return;voices.delete(id);
  if(save&&v.event&&v.event.duration===0)v.event.duration=Math.max(50,performance.now()-recordStart-v.event.start);
  try{const t=ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(.0001,t,.055);v.o.stop(t+.32);v.h.stop(t+.32);v.o.onended=()=>{v.o.disconnect();v.h.disconnect();v.hg.disconnect();v.g.disconnect();};}catch{}
  highlight(v.midi);
 }
 function release(){for(const id of [...voices.keys()])noteOff(id);pointers.clear();computer.clear();}
 function stopReplay(){playTimers.forEach(clearTimeout);playTimers=[];playing=false;for(const id of [...voices.keys()])if(String(id).startsWith('replay-'))noteOff(id,false);if(replayButton)replayButton.textContent='Riascolta';}
 function stopRecording(){if(!recording)return;recording=false;for(const v of voices.values())if(v.event&&v.event.duration===0)v.event.duration=Math.max(50,performance.now()-recordStart-v.event.start);recordButton.textContent='Registra';replayButton.disabled=!recorded.length;status.textContent=recorded.length?'Registrazione pronta.':'Nessuna nota registrata.';}
 function drawChallengeStatus(){if(!challenge)return;$('free-challenge-count').textContent='Note inserite: '+challengeNotes.length+' / '+challenge.expected.length;$('free-verify').disabled=challengeNotes.length!==challenge.expected.length;}
 function clearChallenge(){challenge=null;challengeNotes=[];if(!$('free-challenge'))return;$('free-challenge').hidden=true;$('free-score').replaceChildren();recordButton.hidden=false;replayButton.hidden=false;labelButton.hidden=false;status.textContent='Modalità libera · nessuna missione in corso';}
 function setOctaves(n){release();stopReplay();stopRecording();octaves=n;draw();}
 function draw(){
  if(!keys)return;keys.replaceChildren();const count=octaves*7+1,first=48;keys.style.setProperty('--white-count',count);
  function key(midi,cls,left){const b=document.createElement('button');b.type='button';b.className='free-key '+cls;b.dataset.midi=midi;b.style.left=left+'%';const name=names[midi%12]+(Math.floor(midi/12)-1);b.setAttribute('aria-label',name);const label=document.createElement('span');label.textContent=names[midi%12]+(midi%12===0?Math.floor(midi/12)-1:'');b.append(label);keys.append(b);return b;}
  for(let o=0;o<octaves;o++)white.forEach((v,i)=>key(first+o*12+v,'white',100*(o*7+i)/count));key(first+octaves*12,'white',100*(count-1)/count);
  for(let o=0;o<octaves;o++)black.forEach((v,i)=>key(first+o*12+v,'black',100*(o*7+[1,2,4,5,6][i])/count));
  keys.classList.toggle('with-labels',showNames);octaveButton.textContent=octaves+' ottave';labelButton.setAttribute('aria-pressed',String(showNames));labelButton.textContent=showNames?'Note: sì':'Note: no';
 }
 function init(){
  if(dialog)return;
  dialog=document.createElement('dialog');dialog.id='free-keyboard-dialog';dialog.setAttribute('aria-labelledby','free-keyboard-title');
  dialog.innerHTML='<div class="free-top"><div><div class="eyebrow">Laboratorio degli agenti</div><h2 id="free-keyboard-title">Tastiera delle Melodie</h2></div><button type="button" class="free-control" id="free-close">Chiudi ✕</button></div><p class="free-hint">Suonate insieme: uno può accompagnare l’altro. Su iPad, ruotate lo schermo in orizzontale.</p><div class="free-tools"><button type="button" class="free-control" id="free-octaves">3 ottave</button><button type="button" class="free-control" id="free-labels" aria-pressed="false">Note: no</button><button type="button" class="free-control" id="free-record">Registra</button><button type="button" class="free-control" id="free-replay" disabled>Riascolta</button></div><section id="free-challenge" hidden><div id="free-score"></div><div class="free-tools"><span id="free-challenge-count" role="status"></span><button type="button" class="free-control" id="free-undo">Cancella ultima</button><button type="button" class="free-control" id="free-clear">Ricomincia</button><button type="button" class="free-control" id="free-verify" disabled>Verifica</button></div></section><div class="free-keyboard" id="free-keys" aria-label="Tastiera musicale a più ottave"></div><p class="free-hint" id="free-status" role="status">Modalità libera · nessuna missione in corso</p>';
  document.body.append(dialog);keys=$('free-keys');octaveButton=$('free-octaves');labelButton=$('free-labels');recordButton=$('free-record');replayButton=$('free-replay');status=$('free-status');draw();
  $('free-close').onclick=close;
  dialog.addEventListener('close',()=>{release();stopReplay();stopRecording();clearChallenge();});
  $('free-undo').onclick=()=>{challengeNotes.pop();drawChallengeStatus();};$('free-clear').onclick=()=>{challengeNotes=[];drawChallengeStatus();};$('free-verify').onclick=()=>{if(!challenge||challengeNotes.length!==challenge.expected.length)return;if(challengeNotes.every((n,i)=>n===challenge.expected[i])){const done=challenge.onComplete;close();done();}else{status.textContent='La melodia non è ancora corretta. Controllate lo spartito insieme e riprovate!';challengeNotes=[];drawChallengeStatus();}};
  octaveButton.onclick=()=>setOctaves(octaves===3?2:3);
  labelButton.onclick=()=>{showNames=!showNames;keys.classList.toggle('with-labels',showNames);labelButton.setAttribute('aria-pressed',String(showNames));labelButton.textContent=showNames?'Note: sì':'Note: no';};
  recordButton.onclick=()=>{if(recording){stopRecording();return;}stopReplay();release();recorded=[];recordStart=performance.now();recording=true;recordButton.textContent='Ferma';replayButton.disabled=true;status.textContent='Registrazione in corso…';};
  replayButton.onclick=()=>{if(playing){stopReplay();return;}if(!recorded.length||recording)return;try{audio();}catch{return;}playing=true;replayButton.textContent='Ferma ascolto';const events=recorded.slice();for(const [i,e] of events.entries()){const id='replay-'+i;playTimers.push(setTimeout(()=>noteOn(id,e.midi,false),e.start),setTimeout(()=>noteOff(id,false),e.start+Math.max(50,e.duration)));}playTimers.push(setTimeout(stopReplay,Math.max(...events.map(e=>e.start+Math.max(50,e.duration)))+350));};
  function hit(e){const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-midi]');return k&&keys.contains(k)?Number(k.dataset.midi):null;}
  keys.addEventListener('pointerdown',e=>{const midi=hit(e);if(midi===null)return;e.preventDefault();try{keys.setPointerCapture(e.pointerId);}catch{}pointers.set(e.pointerId,midi);noteOn('p'+e.pointerId,midi);});
  keys.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const midi=hit(e);if(pointers.get(e.pointerId)===midi)return;noteOff('p'+e.pointerId);pointers.set(e.pointerId,midi);if(midi!==null)noteOn('p'+e.pointerId,midi);});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])keys.addEventListener(name,e=>{noteOff('p'+e.pointerId);pointers.delete(e.pointerId);});
  keys.addEventListener('click',e=>{if(e.detail!==0)return;const k=e.target.closest('[data-midi]');if(!k)return;const id='access-'+k.dataset.midi;noteOn(id,+k.dataset.midi);setTimeout(()=>noteOff(id),300);});
  const mapping='awsedftgyhujkolp';
  window.addEventListener('keydown',e=>{if(!dialog.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target?.tagName==='BUTTON')return;const i=mapping.indexOf(e.key.toLowerCase());if(i<0)return;e.preventDefault();computer.set(e.key,i);noteOn('k'+e.key,60+i);});
  window.addEventListener('keyup',e=>{if(computer.has(e.key)){noteOff('k'+e.key);computer.delete(e.key);}});
  window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden){release();stopReplay();stopRecording();}});
 }
 function open(){if(!allowed)return;init();if(dialog.open)return;clearChallenge();try{dialog.showModal();}catch{return;}try{audio();}catch{};}
 function openChallenge(spec){if(!allowed||!spec||!Array.isArray(spec.expected)||!spec.expected.length||typeof spec.onComplete!=='function')return false;init();if(dialog.open)return false;clearChallenge();release();stopReplay();stopRecording();challenge=spec;challengeNotes=[];showNames=false;octaves=2;draw();recordButton.hidden=true;replayButton.hidden=true;labelButton.hidden=true;$('free-challenge').hidden=false;$('free-score').append(spec.score.cloneNode(true));status.textContent='Uno legge le note, l’altro le suona. Poi scambiatevi!';drawChallengeStatus();try{dialog.showModal();audio();}catch{if(!dialog.open){clearChallenge();return false;}}return true;}
 function close(){if(dialog?.open)dialog.close();release();stopReplay();stopRecording();clearChallenge();}
 function updateLab(){const section=$('agent-lab');if(section)section.hidden=!(allowed||bricksAvailable||memoryAvailable||tetrisAvailable||pongAvailable||pacmanAvailable);const button=$('free-keyboard-open');if(button){button.hidden=!allowed;button.onclick=open;}const bricks=$('free-bricks-open');if(bricks)bricks.hidden=!bricksAvailable;const memory=$('free-memory-open');if(memory)memory.hidden=!memoryAvailable;const tetris=$('free-tetris-open');if(tetris)tetris.hidden=!tetrisAvailable;const pong=$('free-pong-open');if(pong)pong.hidden=!pongAvailable;const pacman=$('free-pacman-open');if(pacman)pacman.hidden=!pacmanAvailable;const count=$('lab-count');const total=[allowed,bricksAvailable,memoryAvailable,tetrisAvailable,pongAvailable,pacmanAvailable].filter(Boolean).length;if(count)count.textContent=total+' '+(total===1?'strumento':'strumenti');}
 function sync(unlocked){allowed=Boolean(unlocked);updateLab();if(!allowed)close();}
 function setBricks(value){bricksAvailable=Boolean(value);updateLab();}
 function setMemory(value){memoryAvailable=Boolean(value);updateLab();}
 function setTetris(value){tetrisAvailable=Boolean(value);updateLab();}
 function setPong(value){pongAvailable=Boolean(value);updateLab();}
 function setPacman(value){pacmanAvailable=Boolean(value);updateLab();}
 window.ElfAgentLab={sync,close,openChallenge,setBricks,setMemory,setTetris,setPong,setPacman};
})();