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
const key=(x,y)=>x+','+y;
export function openTile(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&MAZE[y]?.[x]!==undefined&&MAZE[y][x]!=='#';}
export function createMazeState(config={}){
 const gifts=new Map();for(let y=0;y<MAZE.length;y++)for(let x=0;x<MAZE[y].length;x++)if('.o'.includes(MAZE[y][x])&&(x!==HOME[0]||y!==HOME[1]))gifts.set(key(x,y),MAZE[y][x]==='o'?'star':'cookie');
 const snowCount=Math.max(1,Math.min(4,Number(config.snowCount)||2));
 return {player:{x:HOME[0],y:HOME[1],dir:-1,want:-1},snow:SNOW_HOMES.slice(0,snowCount).map(([x,y],i)=>({x,y,home:[x,y],dir:i%4})),gifts,total:gifts.size,collected:0,shield:0,grace:5,step:0,bumps:0,won:false,playerMs:Math.max(95,Number(config.playerMs)||170),snowEvery:Math.max(1,Number(config.snowEvery)||3),random:config.random||Math.random};
}
export function chooseDirection(s,d){if(Number.isInteger(d)&&d>=0&&d<4)s.player.want=d;}
function options(p){return DIRS.map(([dx,dy],i)=>({x:p.x+dx,y:p.y+dy,dir:i})).filter(q=>openTile(q.x,q.y));}
function advance(p,d){if(d<0)return false;const [dx,dy]=DIRS[d];if(!openTile(p.x+dx,p.y+dy))return false;p.x+=dx;p.y+=dy;p.dir=d;return true;}
function collide(s){
 if(!s.snow.some(g=>g.x===s.player.x&&g.y===s.player.y))return false;
 if(s.shield||s.grace)return false;
 s.bumps++;s.player={x:HOME[0],y:HOME[1],dir:-1,want:-1};s.grace=8;return true;
}
export function stepMaze(s){
 if(s.won)return;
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
 root.innerHTML='<div class="pac-status" role="status"></div><div class="pac-layout"><div class="pac-side"><strong>Agente <span data-driver>M</span> · guida</strong><div class="pac-dpad"><button data-dir="3" aria-label="Su">▲</button><button data-dir="2" aria-label="Sinistra">◀</button><button data-dir="1" aria-label="Giù">▼</button><button data-dir="0" aria-label="Destra">▶</button></div></div><canvas width="450" height="450" aria-label="Labirinto dei biscotti e dei pupazzi di neve"></canvas><div class="pac-side"><strong>Agente <span data-guide>C</span> · osserva</strong><p>Indica la strada al compagno!</p><button data-swap type="button">Scambio ruoli ↔</button><button data-pause type="button">Inizia</button></div></div><p class="mini-muted pac-tip">Raccogli tutti i biscotti e le quattro stelle. Le stelle consentono di attraversare i pupazzi per qualche secondo. Se li incontri, torni alla partenza senza perdere i biscotti. Usa frecce, pulsanti o scorri sul labirinto.</p>';
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),status=root.querySelector('.pac-status'),pause=root.querySelector('[data-pause]'),swap=root.querySelector('[data-swap]');
 let running=false,stopped=false,raf=0,last=0,acc=0,driver=0,reported=false,oldStatus='',touch=null;
 const on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal});
 function paint(){
  const cell=30;ctx.fillStyle='#102c2e';ctx.fillRect(0,0,450,450);
  MAZE.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='#'){ctx.fillStyle='#39666a';ctx.fillRect(x*cell+1,y*cell+1,28,28);ctx.strokeStyle='#8cc6c6';ctx.strokeRect(x*cell+2,y*cell+2,26,26);}}));
  for(const [k,v] of s.gifts){const [x,y]=k.split(',').map(Number);ctx.beginPath();ctx.fillStyle=v==='star'?'#ffde72':'#dfad72';ctx.arc(x*cell+15,y*cell+15,v==='star'?8:4,0,Math.PI*2);ctx.fill();if(v==='star'){ctx.fillStyle='#fff9da';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',x*cell+15,y*cell+15);}}
  for(const g of s.snow){const x=g.x*cell+15,y=g.y*cell+15;ctx.globalAlpha=s.shield?.45:1;ctx.fillStyle='#f4f9fa';ctx.beginPath();ctx.arc(x,y+5,9,0,Math.PI*2);ctx.arc(x,y-5,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#cc7160';ctx.fillRect(x-7,y-1,14,3);ctx.fillStyle='#233b42';ctx.fillRect(x-3,y-7,2,2);ctx.fillRect(x+2,y-7,2,2);ctx.globalAlpha=1;}
  const p=s.player,x=p.x*cell+15,y=p.y*cell+15,angle=(p.dir<0?0:p.dir)*Math.PI/2,mouth=s.step%2?.28:.12;ctx.fillStyle=s.shield?'#fff5ba':'#f1cb62';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,12,angle+mouth,angle+Math.PI*2-mouth);ctx.closePath();ctx.fill();ctx.fillStyle='#b94f4d';ctx.beginPath();ctx.moveTo(x-11,y-6);ctx.lineTo(x+8,y-7);ctx.lineTo(x+1,y-17);ctx.closePath();ctx.fill();ctx.fillStyle='#fff9ea';ctx.beginPath();ctx.arc(x+1,y-17,3,0,Math.PI*2);ctx.fill();
  const text='Biscotti e stelle: '+s.collected+' / '+s.total+(s.shield?' · Stella magica attiva':s.grace&&s.bumps?' · Ripartenza protetta':'')+(s.won?' · Labirinto completato!':running?'':' · In pausa');if(text!==oldStatus){status.textContent=text;oldStatus=text;}pause.textContent=running?'Pausa':s.step?'Riprendi':'Inizia';pause.disabled=s.won;
 }
 function frame(t){if(stopped)return;const dt=last?Math.min(80,t-last):0;last=t;if(running&&!s.won){acc+=dt;while(acc>=s.playerMs&&!s.won){acc-=s.playerMs;stepMaze(s);}}paint();if(s.won&&!reported){reported=true;running=false;onComplete({collected:s.collected});return;}raf=requestAnimationFrame(frame);}
 function direction(d){if(!running||s.won)return;chooseDirection(s,d);}
 for(const b of root.querySelectorAll('[data-dir]'))on(b,'click',()=>direction(Number(b.dataset.dir)));
 on(pause,'click',()=>{running=!running;acc=0;});
 on(swap,'click',()=>{driver=1-driver;root.querySelector('[data-driver]').textContent=driver?'C':'M';root.querySelector('[data-guide]').textContent=driver?'M':'C';running=false;acc=0;});
 on(window,'keydown',e=>{const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);if(d>=0){e.preventDefault();direction(d);}});
 on(canvas,'pointerdown',e=>{touch={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}});
 on(canvas,'pointermove',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;direction(Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3);touch.x=e.clientX;touch.y=e.clientY;});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,()=>touch=null);
 const suspend=()=>{running=false;acc=0;touch=null;};on(window,'blur',suspend);on(document,'visibilitychange',()=>{if(document.hidden)suspend();});
 raf=requestAnimationFrame(frame);return()=>{stopped=true;cancelAnimationFrame(raf);ac.abort();root.replaceChildren();};
}
