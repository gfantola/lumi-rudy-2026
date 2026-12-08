import {BRICK_COLORS} from './bricks-boards.mjs?v=243';
export function createBricksState(rows=4,cols=8,options={}) {
 const W=640,H=380; const bricks=[];
 const art=options.art, custom=Array.isArray(art)&&art.some(line=>/[glrybwpGLRYBWPoO]/.test(line));
 if(custom){
  const cell=46,gap=4,left=(W-13*cell+gap)/2;
  art.forEach((line,row)=>Array.from(line).forEach((tile,col)=>{
   const color=BRICK_COLORS[tile.toLowerCase()];if(!color)return;
   bricks.push({x:left+col*cell,y:36+row*21,w:cell-gap,h:17,live:true,row,color,hp:tile===tile.toUpperCase()?2:1});
  }));
 }else for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)bricks.push({x:16+c*76,y:36+r*25,w:70,h:19,live:true,row:r});
 const scale=Number.isFinite(options.speedScale)?Math.max(1,Math.min(1.7,options.speedScale)):1;
 const paddleW=Number.isFinite(options.paddleW)?Math.max(68,Math.min(116,options.paddleW)):116;
 return {W,H,bricks,custom,paddle:320,paddleW,scale,ball:{x:320,y:337,vx:150*scale,vy:-240*scale},ready:true,won:false,misses:0};
}

export function stepBricks(s,dt) {
 if(s.ready||s.won)return;
 const b=s.ball,r=7,py=352;
 const ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(b.x<r){b.x=r;b.vx=Math.abs(b.vx);}if(b.x>s.W-r){b.x=s.W-r;b.vx=-Math.abs(b.vx);}
 if(b.y<r){b.y=r;b.vy=Math.abs(b.vy);}
 if(b.vy>0&&oy+r<=py&&b.y+r>=py&&Math.abs(b.x-s.paddle)<=s.paddleW/2+r){
   b.y=py-r;const t=Math.max(-1,Math.min(1,(b.x-s.paddle)/(s.paddleW/2)));
   const speed=Math.min(440*s.scale,Math.hypot(b.vx,b.vy)+4*s.scale);const a=t*1.04;b.vx=speed*Math.sin(a);b.vy=-speed*Math.cos(a);
   if(Math.abs(b.vx)<35)b.vx=(t<0?-1:1)*35;
 }
 for(const k of s.bricks){
   if(!k.live||b.x+r<k.x||b.x-r>k.x+k.w||b.y+r<k.y||b.y-r>k.y+k.h)continue;
   if(k.hp>1){k.hp--;k.cracked=true;}else k.live=false;
   const hitY=oy+r<=k.y||oy-r>=k.y+k.h,hitX=ox+r<=k.x||ox-r>=k.x+k.w;
   if(hitY||!hitX){
    if(s.custom)b.y=b.vy<0?k.y+k.h+r+.01:k.y-r-.01;
    b.vy=-b.vy;
   }else{
    if(s.custom)b.x=b.vx<0?k.x+k.w+r+.01:k.x-r-.01;
    b.vx=-b.vx;
   }
   break;
 }
 if(s.bricks.every(k=>!k.live)){s.won=true;return;}
 if(b.y>s.H+r){s.ready=true;s.misses++;b.x=s.paddle;b.y=337;b.vx=150*s.scale;b.vy=-240*s.scale;}
}

export function mountBricks({root,onComplete,config={}}) {
 const s=createBricksState(config.rows===6?6:config.rows===5?5:4,8,config);
 root.innerHTML='<p class="game-tip">Libera tutti i blocchi di ghiaccio. Trascina la racchetta o usa i pulsanti. Se la sfera cade, i blocchi già liberati restano tali.</p><div class="game-status" aria-live="polite"></div><canvas class="bricks-canvas" width="640" height="380" aria-label="Campo di Bricks"></canvas><div class="controls"><button type="button" data-dir="-1" aria-label="Sinistra">◀</button><button type="button" data-launch>Inizia</button><button type="button" data-dir="1" aria-label="Destra">▶</button></div>';
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),status=root.querySelector('.game-status'),launch=root.querySelector('[data-launch]');
 if(s.custom&&config.tip)root.querySelector('.game-tip').prepend(document.createTextNode(config.tip+' '));
 let stopped=false,raf=0,last=0,held=0,drag=null,previous=-1;const ac=new AbortController(),signal=ac.signal;
 const listen=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal});
 function move(x){s.paddle=Math.max(s.paddleW/2,Math.min(s.W-s.paddleW/2,x));if(s.ready)s.ball.x=s.paddle;}
 function start(){if(s.won)return;s.ready=false;launch.textContent='In gioco';launch.disabled=true;}
 function render(){
  ctx.fillStyle='#102c2e';ctx.fillRect(0,0,s.W,s.H);
  ctx.strokeStyle='#5e9187';ctx.lineWidth=1;ctx.strokeRect(1,1,s.W-2,s.H-2);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 17px system-ui';ctx.fillStyle='#d5c899';ctx.fillText(s.custom?config.boardName.toLocaleUpperCase('it-IT'):'✦  TRASMISSIONE CIFRATA  ✦',320,17);
  for(const k of s.bricks){
   if(k.live){ctx.fillStyle=k.color??['#a4d8db','#83bdc9','#6aa6ba','#4b879e','#b4d7e2','#6595a9'][k.row];ctx.fillRect(k.x,k.y,k.w,k.h);ctx.strokeStyle='#d4f0ef';ctx.strokeRect(k.x+.5,k.y+.5,k.w-1,k.h-1);ctx.fillStyle='#ffffff80';ctx.fillRect(k.x+4,k.y+3,k.w-8,2);
    if(k.hp>1||k.cracked){ctx.strokeStyle='#263438';ctx.lineWidth=2;ctx.beginPath();
     if(k.hp>1){for(const offset of [-4,4]){ctx.moveTo(k.x+k.w/2+offset-2,k.y+6);ctx.lineTo(k.x+k.w/2+offset+2,k.y+12);}}
     else{ctx.moveTo(k.x+k.w/2-5,k.y+3);ctx.lineTo(k.x+k.w/2+1,k.y+7);ctx.lineTo(k.x+k.w/2-2,k.y+10);ctx.lineTo(k.x+k.w/2+5,k.y+15);}
     ctx.stroke();ctx.lineWidth=1;}
   }
   else{ctx.strokeStyle='#ffffff12';ctx.strokeRect(k.x+.5,k.y+.5,k.w-1,k.h-1);}
  }
  ctx.fillStyle='#d7bd75';ctx.fillRect(s.paddle-s.paddleW/2,352,s.paddleW,11);
  ctx.beginPath();ctx.arc(s.ball.x,s.ball.y,7,0,Math.PI*2);ctx.fillStyle='#fff5cd';ctx.fill();
  const remaining=s.bricks.filter(k=>k.live).length;
  if(remaining!==previous){status.textContent='Blocchi da liberare: '+remaining;previous=remaining;}
  if(s.won){status.textContent='Trasmissione recuperata!';launch.textContent='Completato';launch.disabled=true;}
  else if(s.ready){launch.textContent=s.misses?'Rilancia':'Inizia';launch.disabled=false;ctx.fillStyle='#d8e6e1';ctx.font='16px system-ui';ctx.fillText(s.misses?'Nessun problema! Rilancia la sfera.':'Pronti, agenti?',320,250);}
 }
 function frame(t){
   if(stopped)return;let dt=last?Math.min(.04,(t-last)/1000):0;last=t;
   if(held)move(s.paddle+held*425*dt);
   while(dt>0){const step=Math.min(dt,1/120);stepBricks(s,step);dt-=step;}
   render();if(s.won){onComplete({blocks:s.bricks.length});return;}raf=requestAnimationFrame(frame);
 }
 const coord=e=>{const rect=canvas.getBoundingClientRect();return (e.clientX-rect.left)*s.W/rect.width;};
 listen(canvas,'pointerdown',e=>{if(drag!==null)return;drag=e.pointerId;canvas.setPointerCapture(e.pointerId);move(coord(e));});
 listen(canvas,'pointermove',e=>{if(e.pointerId===drag)move(coord(e));});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,type,e=>{if(e.pointerId===drag)drag=null;});
 for(const button of root.querySelectorAll('[data-dir]')){
  listen(button,'pointerdown',e=>{button.setPointerCapture(e.pointerId);held=Number(button.dataset.dir);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(button,type,()=>{held=0;});
  listen(button,'click',e=>{if(e.detail===0)move(s.paddle+Number(button.dataset.dir)*42);});
 }
 listen(launch,'click',start);
 listen(window,'keydown',e=>{if(e.target instanceof HTMLElement&&['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();held=e.key==='ArrowLeft'?-1:1;}if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();start();}});
 listen(window,'keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')held=0;});
 listen(window,'blur',()=>{held=0;drag=null;});
 listen(document,'visibilitychange',()=>{held=0;drag=null;last=0;});
 raf=requestAnimationFrame(frame);
 return ()=>{stopped=true;cancelAnimationFrame(raf);ac.abort();root.replaceChildren();};
}
