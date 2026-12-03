// Cooperative falling gifts. Pure game state is independent of UI and persistence.
const SHAPES=[
 [[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],
 [[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]
];
export function rotateShape(a){return a[0].map((_,x)=>a.map(row=>row[x]).reverse());}
export function createTetrisState(config={},random=Math.random){
 const s={w:10,h:18,board:Array.from({length:18},()=>Array(10).fill(0)),piece:null,bag:[],next:null,lines:0,goal:Math.max(1,Math.min(40,Number(config.goal)||5)),interval:Math.max(180,Number(config.interval)||850),random,won:false,overflow:false,swaps:0,placed:0};
 s.next=take(s);spawn(s);return s;
}
function take(s){if(!s.bag.length){s.bag=SHAPES.map((_,i)=>i);for(let i=s.bag.length-1;i>0;i--){const j=Math.floor(s.random()*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]];}}return s.bag.pop();}
function spawn(s){const id=s.next;s.next=take(s);const shape=SHAPES[id].map(r=>r.slice());s.piece={id,shape,x:Math.floor((s.w-shape[0].length)/2),y:0};if(collides(s,s.piece))s.overflow=true;}
export function collides(s,p){return p.shape.some((r,y)=>r.some((v,x)=>v&&(p.x+x<0||p.x+x>=s.w||p.y+y>=s.h||(p.y+y>=0&&s.board[p.y+y][p.x+x]))));}
export function moveTetris(s,dx,dy){if(s.won||s.overflow)return false;const p={...s.piece,x:s.piece.x+dx,y:s.piece.y+dy};if(collides(s,p))return false;s.piece=p;return true;}
export function rotateTetris(s){if(s.won||s.overflow)return false;const shape=rotateShape(s.piece.shape);for(const dx of [0,-1,1,-2,2]){const p={...s.piece,shape,x:s.piece.x+dx};if(!collides(s,p)){s.piece=p;return true;}}return false;}
export function clearRows(s){const remain=s.board.filter(r=>!r.every(Boolean)),n=s.h-remain.length;s.board=[...Array.from({length:n},()=>Array(s.w).fill(0)),...remain];s.lines+=n;return n;}
function lock(s){const p=s.piece;for(let y=0;y<p.shape.length;y++)for(let x=0;x<p.shape[y].length;x++)if(p.shape[y][x]){if(p.y+y<0){s.overflow=true;return;}s.board[p.y+y][p.x+x]=p.id+1;}s.placed++;if(s.placed%5===0)s.swaps++;clearRows(s);if(s.lines>=s.goal){s.won=true;return;}spawn(s);}
export function tickTetris(s){if(s.won||s.overflow)return;if(!moveTetris(s,0,1))lock(s);}
export function dropTetris(s){if(s.won||s.overflow)return;while(moveTetris(s,0,1)){}lock(s);}
export function recoverTetris(s){if(!s.overflow||s.won)return;s.board=Array.from({length:s.h},()=>Array(s.w).fill(0));s.overflow=false;spawn(s);}
export function ghostY(s){let p={...s.piece};while(!collides(s,{...p,y:p.y+1}))p.y++;return p.y;}
export function mountTetris({root,onComplete,config={}}){
 const s=createTetrisState(config),ac=new AbortController(),signal=ac.signal;
 root.innerHTML='<div class="tetris-status" role="status"></div><div class="tetris-layout"><div class="tetris-side"><strong data-role="move"></strong><button type="button" data-action="left" aria-label="Sposta a sinistra">◀</button><button type="button" data-action="right" aria-label="Sposta a destra">▶</button></div><div class="tetris-field"><canvas width="240" height="432" aria-label="Magazzino di Tetris"></canvas><div class="tetris-next"><span>Prossimo regalo</span><canvas width="100" height="65" aria-label="Prossimo blocco"></canvas></div></div><div class="tetris-side"><strong data-role="rotate"></strong><button type="button" data-action="rotate" aria-label="Ruota il blocco">↻</button><button type="button" data-action="drop" aria-label="Posiziona il blocco">▼</button></div></div><div class="tetris-footer"><button type="button" data-action="pause">Inizia</button><button type="button" data-action="recover" hidden>Riordina il magazzino</button></div><p class="mini-muted tetris-tip">Un agente sposta i regali, l’altro li ruota e li posa. Ogni cinque pezzi scambiatevi i ruoli. Frecce e spazio su PC.</p>';
 const [canvas,nextCanvas]=root.querySelectorAll('canvas'),ctx=canvas.getContext('2d'),nc=nextCanvas.getContext('2d'),status=root.querySelector('.tetris-status'),pause=root.querySelector('[data-action="pause"]'),recover=root.querySelector('[data-action="recover"]');
 const colors=['#d9aa56','#b95658','#6aa88b','#6c9ebd','#b28dc2','#d18455','#9ab75c'];
 let running=false,stopped=false,raf=0,last=0,acc=0,reported=false,held=new Map(),lastStatus='';
 const on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal});
 function box(c,x,y,size,id,ghost=false){c.globalAlpha=ghost?.22:1;c.fillStyle=colors[id-1];c.fillRect(x+1,y+1,size-2,size-2);if(!ghost){c.fillStyle='#ffebae';c.fillRect(x+size*.43,y+1,size*.14,size-2);c.fillRect(x+1,y+size*.43,size-2,size*.14);}c.globalAlpha=1;}
 function paint(){
  ctx.fillStyle='#112e30';ctx.fillRect(0,0,240,432);ctx.strokeStyle='#ffffff12';for(let x=0;x<=10;x++){ctx.beginPath();ctx.moveTo(x*24,0);ctx.lineTo(x*24,432);ctx.stroke();}for(let y=0;y<=18;y++){ctx.beginPath();ctx.moveTo(0,y*24);ctx.lineTo(240,y*24);ctx.stroke();}
  s.board.forEach((r,y)=>r.forEach((v,x)=>{if(v)box(ctx,x*24,y*24,24,v);}));
  if(!s.won&&!s.overflow){const p=s.piece,gy=ghostY(s);for(let y=0;y<p.shape.length;y++)for(let x=0;x<p.shape[y].length;x++)if(p.shape[y][x]){box(ctx,(p.x+x)*24,(gy+y)*24,24,p.id+1,true);box(ctx,(p.x+x)*24,(p.y+y)*24,24,p.id+1);}}
  nc.fillStyle='#173d3c';nc.fillRect(0,0,100,65);const a=SHAPES[s.next];a.forEach((r,y)=>r.forEach((v,x)=>{if(v)box(nc,Math.floor((100-a[0].length*20)/2)+x*20,Math.floor((65-a.length*20)/2)+y*20,20,s.next+1);}));
  const text='Scaffali completati: '+Math.min(s.lines,s.goal)+' / '+s.goal+(s.overflow?' · Magazzino pieno: potete riordinarlo senza perdere gli scaffali completati.':s.won?' · Missione compiuta!':running?'':' · In pausa');
  if(text!==lastStatus){status.textContent=text;lastStatus=text;}
  root.querySelector('[data-role="move"]').textContent='Agente '+(s.swaps%2?'C':'M')+' · sposta';
  root.querySelector('[data-role="rotate"]').textContent='Agente '+(s.swaps%2?'M':'C')+' · ruota e posa';
  pause.textContent=running?'Pausa':s.placed?'Riprendi':'Inizia';pause.disabled=s.overflow||s.won;recover.hidden=!s.overflow;
 }
 function action(a){if(!running||s.overflow||s.won)return;if(a==='left')moveTetris(s,-1,0);else if(a==='right')moveTetris(s,1,0);else if(a==='rotate')rotateTetris(s);else if(a==='drop'){dropTetris(s);acc=0;}else if(a==='down'){tickTetris(s);acc=0;}}
 function frame(t){if(stopped)return;const dt=last?Math.min(80,t-last):0;last=t;if(running&&!s.overflow&&!s.won){acc+=dt;while(acc>=s.interval&&!s.won&&!s.overflow){acc-=s.interval;tickTetris(s);}for(const h of held.values())if(t>=h.next){action(h.action);h.next=t+105;}}if(s.overflow||s.won){running=false;held.clear();}paint();if(s.won&&!reported){reported=true;onComplete({lines:s.lines});return;}raf=requestAnimationFrame(frame);}
 for(const b of root.querySelectorAll('[data-action]')){const a=b.dataset.action;if(a==='pause'){on(b,'click',()=>{running=!running;held.clear();acc=0;});continue;}if(a==='recover'){on(b,'click',()=>{recoverTetris(s);acc=0;running=false;});continue;}on(b,'pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}action(a);if(a==='left'||a==='right')held.set(e.pointerId,{action:a,next:performance.now()+240});});for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(b,ev,e=>held.delete(e.pointerId));on(b,'click',e=>{if(e.detail===0)action(a);});}
 const keyMap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',' ':'drop'};
 on(window,'keydown',e=>{if(!(e.key in keyMap)||e.target?.tagName==='INPUT'||(e.key===' '&&e.target?.tagName==='BUTTON'))return;e.preventDefault();if(e.repeat&&['rotate','drop'].includes(keyMap[e.key]))return;action(keyMap[e.key]);});
 const suspend=()=>{running=false;held.clear();acc=0;};on(window,'blur',suspend);on(document,'visibilitychange',()=>{if(document.hidden)suspend();});
 raf=requestAnimationFrame(frame);return()=>{stopped=true;cancelAnimationFrame(raf);ac.abort();root.replaceChildren();};
}
