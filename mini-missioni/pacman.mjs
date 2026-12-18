// Original Christmas maze arcade. Pure model, no network or persistent data.
export const MAZE=[
 '###############',
 '#.............#',
 '#.###.#.#.###.#',
 '#o#...#.#...#o#',
 '#.#.###.###.#.#',
 '#.............#',
 '###.#.###.#.###',
 '#...#.....#...#',
 '#.#.###.###.#.#',
 '#.............#',
 '#.###.#.#.###.#',
 '#o....#.#....o#',
 '#.###.....###.#',
 '#.............#',
 '###############'
];
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]],HOME=[7,13],SNOW_HOMES=[[7,7],[1,1],[13,1],[7,1]];
export const CAPTURE_MS=780;
export const SHIELD_WARNING_MS=1250;
export function shieldExpiring(s,acc=0){return s.shield>0&&s.shield*s.playerMs-acc<=SHIELD_WARNING_MS;}
const key=(x,y)=>x+','+y;
const xy=({x,y})=>({x,y});
export function openTile(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&MAZE[y]?.[x]!==undefined&&MAZE[y][x]!=='#';}
export function createMazeState(config={}){
 const gifts=new Map();for(let y=0;y<MAZE.length;y++)for(let x=0;x<MAZE[y].length;x++)if('.o'.includes(MAZE[y][x])&&(x!==HOME[0]||y!==HOME[1]))gifts.set(key(x,y),MAZE[y][x]==='o'?'star':'cookie');
 const snowCount=Math.max(1,Math.min(4,Number(config.snowCount)||2));
 return {player:{x:HOME[0],y:HOME[1],dir:-1,want:-1},snow:SNOW_HOMES.slice(0,snowCount).map(([x,y],i)=>({x,y,home:[x,y],dir:i%4})),gifts,total:gifts.size,collected:0,shield:0,grace:5,step:0,bumps:0,hit:null,won:false,playerMs:Math.max(95,Number(config.playerMs)||170),snowEvery:Math.max(1,Number(config.snowEvery)||3),random:config.random||Math.random};
}
export function chooseDirection(s,d){if(Number.isInteger(d)&&d>=0&&d<4)s.player.want=d;}
function options(p){return DIRS.map(([dx,dy],i)=>({x:p.x+dx,y:p.y+dy,dir:i})).filter(q=>openTile(q.x,q.y));}
function advance(p,d){if(d<0)return false;const [dx,dy]=DIRS[d];if(!openTile(p.x+dx,p.y+dy))return false;p.x+=dx;p.y+=dy;p.dir=d;return true;}
function collide(s){
 if(!s.snow.some(g=>g.x===s.player.x&&g.y===s.player.y))return false;
 if(s.shield||s.grace)return false;
 s.bumps++;s.hit=xy(s.player);return true;
}
export function respawnMaze(s){
 if(!s.hit)return false;
 s.player={x:HOME[0],y:HOME[1],dir:-1,want:-1};s.hit=null;s.grace=8;return true;
}
export function stepMaze(s){
 if(s.won||s.hit)return;
 s.step++;if(s.shield>0)s.shield--;if(s.grace>0)s.grace--;
 const p=s.player;if(!advance(p,p.want))advance(p,p.dir);
 const k=key(p.x,p.y),gift=s.gifts.get(k);
 if(gift){s.gifts.delete(k);s.collected++;if(gift==='star')s.shield=24;if(!s.gifts.size){s.won=true;return;}}
 if(collide(s))return;
 if(s.step%s.snowEvery===0){
  for(const g of s.snow){
   let choices=options(g);const forward=choices.filter(q=>q.dir!==(g.dir+2)%4);if(forward.length)choices=forward;
   if(!choices.length)continue;
   const near=choices.slice().sort((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)-Math.abs(b.x-p.x)-Math.abs(b.y-p.y));
   const q=s.random()<.30?near[0]:choices[Math.floor(s.random()*choices.length)];Object.assign(g,q);
  }
  collide(s);
 }
}
export function mountPacman({root,onComplete,config={}}){
 const s=createMazeState(config),ac=new AbortController(),signal=ac.signal;
 root.innerHTML='<div class="pac-status" role="status"></div><div class="pac-layout"><div class="pac-side"><strong>Agente <span data-driver>M</span> · guida</strong><div class="pac-dpad"><button data-dir="3" aria-label="Su">▲</button><button data-dir="2" aria-label="Sinistra">◀</button><button data-dir="1" aria-label="Giù">▼</button><button data-dir="0" aria-label="Destra">▶</button></div></div><canvas width="900" height="900" aria-label="Labirinto dei biscotti e dei pupazzi di neve"></canvas><div class="pac-side"><strong>Agente <span data-guide>C</span> · osserva</strong><p>Indica la strada al compagno!</p><button data-swap type="button">Scambio ruoli ↔</button><button data-pause type="button">Inizia</button><button data-audio type="button" aria-pressed="true">Audio</button></div></div><p class="mini-muted pac-tip">Raccogli tutti i biscotti e le quattro stelle. Le stelle consentono di attraversare i pupazzi per qualche secondo. Se li incontri, torni alla partenza senza perdere i biscotti. Usa frecce, pulsanti o scorri sul labirinto.</p>';
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),status=root.querySelector('.pac-status'),pause=root.querySelector('[data-pause]'),swap=root.querySelector('[data-swap]');
 const audioButton=root.querySelector('[data-audio]'),reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let running=false,stopped=false,raf=0,last=null,acc=0,clock=0,hitAt=null,driver=0,reported=false,oldStatus='',touch=null,audio=null,sound=true;
 const fixed=p=>({from:xy(p),to:xy(p),start:clock,duration:1});
 let playerMotion=fixed(s.player),snowMotion=s.snow.map(fixed);
 const drawBoard=document.createElement('canvas');drawBoard.width=canvas.width;drawBoard.height=canvas.height;
 const board=drawBoard.getContext('2d'),cell=30;
 ctx.scale(canvas.width/450,canvas.height/450);board.scale(drawBoard.width/450,drawBoard.height/450);
 board.fillStyle='#102c2e';board.fillRect(0,0,450,450);
 MAZE.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='#'){board.fillStyle='#39666a';board.fillRect(x*cell+1,y*cell+1,28,28);board.strokeStyle='#8cc6c6';board.strokeRect(x*cell+2,y*cell+2,26,26);}}));
 function point(m){const t=Math.max(0,Math.min(1,(clock-m.start)/m.duration));return {x:m.from.x+(m.to.x-m.from.x)*t,y:m.from.y+(m.to.y-m.from.y)*t};}
 function move(m,p,duration){return m.to.x===p.x&&m.to.y===p.y?m:{from:point(m),to:xy(p),start:clock,duration};}
 function enableAudio(){
  if(!sound)return;
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!audio&&Audio)audio=new Audio();if(audio?.state==='suspended')audio.resume().catch(()=>{});}catch{}
 }
 function captureSound(){
  if(!sound||audio?.state!=='running')return;
  try{[620,440,260].forEach((hz,i)=>{const a=audio.currentTime+i*.095,o=audio.createOscillator(),v=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(hz*.75,a+.10);v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(.085,a+.016);v.gain.exponentialRampToValueAtTime(.0001,a+.12);o.connect(v);v.connect(audio.destination);o.start(a);o.stop(a+.13);});}catch{}
 }
 const on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal});
 function paint(){
  ctx.drawImage(drawBoard,0,0,450,450);
  const warning=shieldExpiring(s,acc),blink=warning&&!reduce&&Math.floor((s.shield*s.playerMs-acc)/200)%2===0;
  for(const [k,v] of s.gifts){const [x,y]=k.split(',').map(Number);ctx.beginPath();ctx.fillStyle=v==='star'?'#ffde72':'#dfad72';ctx.arc(x*cell+15,y*cell+15,v==='star'?8:4,0,Math.PI*2);ctx.fill();if(v==='star'){ctx.fillStyle='#fff9da';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',x*cell+15,y*cell+15);}}
  for(const m of snowMotion){const g=point(m),x=g.x*cell+15,y=g.y*cell+15;ctx.globalAlpha=s.shield?(blink?.91:.45):1;if(warning){ctx.strokeStyle='#ffdc78';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;}ctx.fillStyle='#f4f9fa';ctx.beginPath();ctx.arc(x,y+5,9,0,Math.PI*2);ctx.arc(x,y-5,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#cc7160';ctx.fillRect(x-7,y-1,14,3);ctx.fillStyle='#233b42';ctx.fillRect(x-3,y-7,2,2);ctx.fillRect(x+2,y-7,2,2);ctx.globalAlpha=1;}
  const p=s.player,visual=point(playerMotion),x=visual.x*cell+15,y=visual.y*cell+15,angle=(p.dir<0?0:p.dir)*Math.PI/2,hitAge=hitAt===null?null:clock-hitAt,fade=hitAge===null?0:Math.max(0,Math.min(1,(hitAge-95)/500)),mouth=hitAge!==null?.18+fade*2.7:(p.dir<0||reduce)?.18:.16+.18*(.5+.5*Math.sin(clock/45));
  ctx.globalAlpha=hitAge!==null?1-fade:(s.grace&&s.bumps&&!reduce)?.68+.32*(.5+.5*Math.cos(clock/65)):1;ctx.fillStyle=s.shield?'#fff5ba':'#f1cb62';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,12,angle+mouth,angle+Math.PI*2-mouth);ctx.closePath();ctx.fill();ctx.fillStyle='#b94f4d';ctx.beginPath();ctx.moveTo(x-11,y-6);ctx.lineTo(x+8,y-7);ctx.lineTo(x+1,y-17);ctx.closePath();ctx.fill();ctx.fillStyle='#fff9ea';ctx.beginPath();ctx.arc(x+1,y-17,3,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=1;
  if(hitAge!==null){
   const hx=s.hit.x*cell+15,hy=s.hit.y*cell+15;
   ctx.strokeStyle='#ffe27e';ctx.lineWidth=2;ctx.globalAlpha=.95-.55*fade;
   ctx.beginPath();ctx.arc(hx,hy,reduce?17:13+fade*15,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;
  }
  const text='Biscotti e stelle: '+s.collected+' / '+s.total+(s.hit?' · Preso! Si riparte…':warning?' · La stella sta per finire!':s.shield?' · Stella magica attiva':s.grace&&s.bumps?' · Ripartenza protetta':'')+(s.won?' · Labirinto completato!':running?'':' · In pausa');if(text!==oldStatus){status.textContent=text;oldStatus=text;}pause.textContent=running?'Pausa':s.step?'Riprendi':'Inizia';pause.disabled=s.won;
 }
 function frame(t){
  raf=0;if(stopped||!running)return;
  const dt=last===null?0:Math.min(50,t-last);last=t;clock+=dt;
  if(s.hit){
   if(clock-hitAt>=CAPTURE_MS){respawnMaze(s);playerMotion=fixed(s.player);hitAt=null;acc=0;}
  }else if(!s.won){
   acc+=dt;
   if(acc>=s.playerMs){
    acc-=s.playerMs;stepMaze(s);
    playerMotion=move(playerMotion,s.player,s.hit?90:s.playerMs);
    snowMotion=s.snow.map((g,i)=>move(snowMotion[i],g,s.hit?90:s.playerMs*s.snowEvery));
    if(s.hit){
     hitAt=clock;acc=0;
     snowMotion=snowMotion.map((m,i)=>{
      const g=s.snow[i];
      if(g.x===s.hit.x&&g.y===s.hit.y)return {from:point(m),to:xy(g),start:clock,duration:90};
      const current=point(m);
      return {...m,from:current,start:clock,duration:Math.max(1,m.duration-(clock-m.start))};
     });
     captureSound();
    }
   }
  }
  if(s.won&&!reported){reported=true;running=false;playerMotion=fixed(s.player);paint();onComplete({collected:s.collected});return;}
  paint();raf=requestAnimationFrame(frame);
 }
 function setRunning(value){running=value;last=null;if(running&&!raf)raf=requestAnimationFrame(frame);if(!running&&raf){cancelAnimationFrame(raf);raf=0;}paint();}
 function direction(d){if(!running||s.won||s.hit)return;chooseDirection(s,d);}
 for(const b of root.querySelectorAll('[data-dir]'))on(b,'click',()=>direction(Number(b.dataset.dir)));
 on(pause,'click',()=>{if(!running)enableAudio();setRunning(!running);});
 on(audioButton,'click',()=>{sound=!sound;audioButton.setAttribute('aria-pressed',String(sound));audioButton.textContent=sound?'Audio':'Audio spento';if(sound)enableAudio();});
 on(swap,'click',()=>{driver=1-driver;root.querySelector('[data-driver]').textContent=driver?'C':'M';root.querySelector('[data-guide]').textContent=driver?'M':'C';setRunning(false);});
 on(window,'keydown',e=>{const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);if(running&&d>=0){e.preventDefault();direction(d);}});
 on(canvas,'pointerdown',e=>{touch={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}});
 on(canvas,'pointermove',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;direction(Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3);touch.x=e.clientX;touch.y=e.clientY;});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,()=>touch=null);
 const suspend=()=>{touch=null;setRunning(false);};on(window,'blur',suspend);on(document,'visibilitychange',()=>{if(document.hidden)suspend();});
 paint();return()=>{stopped=true;cancelAnimationFrame(raf);ac.abort();try{audio?.close().catch(()=>{});}catch{}root.replaceChildren();};
}
