export const W=760,H=420,R=7,EDGE=36+R;
export const LEVELS=[
 {name:'Principiante',speed:235,cap:360,paddle:112,target:5},
 {name:'Medio',speed:280,cap:425,paddle:102,target:7},
 {name:'Esperto',speed:325,cap:490,paddle:92,target:7},
 {name:'Maestro',speed:370,cap:565,paddle:82,target:9},
 {name:'Leggenda',speed:415,cap:640,paddle:74,target:11}
];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createMatch(level=0,random=Math.random){
 return {level:clamp(Math.trunc(level)||0,0,LEVELS.length-1),random,points:[0,0],penalties:[0,0],grow:[0,0],slow:0,paddles:[H/2,H/2],ball:{x:W/2,y:H/2,vx:0,vy:0},direction:random()<.5?1:-1,bonus:null,spawnAfter:7,lastHit:null,repeat:[],winner:null,state:'ready',delay:0,notice:'Pronti?'};
}
export function paddleSize(s,i){
 const base=LEVELS[s.level].paddle;
 return Math.max(50,base-s.penalties[i]*8)+(s.grow[i]>0?28:0);
}
export function serve(s,delay=1.5){
 s.direction*=-1;const a=.18+s.random()*.18,v=LEVELS[s.level].speed;
 s.ball={x:W/2,y:H/2,vx:s.direction*v*Math.cos(a),vy:(s.random()<.5?-1:1)*v*Math.sin(a)};
 s.state='countdown';s.delay=delay;s.lastHit=null;s.repeat=[];s.bonus=null;s.spawnAfter=5+s.random()*4;
}
export function award(s,side){
 s.points[side]++;const loser=1-side;
 s.penalties[loser]=Math.min(3,s.penalties[loser]+1);
 // A winner recovers one penalty, so the handicap is temporary, not a runaway disadvantage.
 s.penalties[side]=Math.max(0,s.penalties[side]-1);
 s.grow=[0,0];s.slow=0;
 const target=LEVELS[s.level].target;
 s.notice=(side===0?'Agente M':'Agente C')+' segna! La racchetta avversaria si accorcia.';
 if(s.points[side]>=target&&(s.points[side]-s.points[loser]>=2||s.points[side]>=target+5)){
  s.winner=side;s.state='won';return;
 }serve(s,1.8);
}
export function takeBonus(s,kind,side){
 if(side===null)return;
 if(kind==='grow'){s.grow[side]=7;s.notice=(side?'C':'M')+' · racchetta + per 7 s';}
 else if(kind==='restore'){s.penalties[side]=Math.max(0,s.penalties[side]-1);s.notice=(side?'C':'M')+' · racchetta recuperata';}
 else{s.slow=5;s.notice='Pallina rallentata per 5 s';}
}
function crossed(x0,x1,edge,side){return side===0?x0>=edge&&x1<=edge:x0<=edge&&x1>=edge;}
export function step(s,dt,move=[0,0],target=[null,null]){
 if(s.state!=='playing'&&s.state!=='countdown')return;
 for(let i=0;i<2;i++){
  const half=paddleSize(s,i)/2;
  const delta=target[i]===null?clamp(move[i],-1,1)*490*dt:clamp(target[i]-s.paddles[i],-490*dt,490*dt);
  s.paddles[i]=clamp(s.paddles[i]+delta,half+12,H-half-12);
 }
 if(s.state==='countdown'){s.delay-=dt;if(s.delay<=0){s.state='playing';s.notice='In gioco!'}return;}
 for(let i=0;i<2;i++)s.grow[i]=Math.max(0,s.grow[i]-dt);
 s.slow=Math.max(0,s.slow-dt);
 const b=s.ball,prev={x:b.x,y:b.y},factor=s.slow>0?.67:1;
 b.x+=b.vx*dt*factor;b.y+=b.vy*dt*factor;
 const lo=12+R,hi=H-12-R;
 if(b.y<lo){b.y=2*lo-b.y;b.vy=Math.abs(b.vy);}
 if(b.y>hi){b.y=2*hi-b.y;b.vy=-Math.abs(b.vy);}
 const side=b.vx<0?0:1,edge=side===0?EDGE:W-EDGE,paddle=paddleSize(s,side);
 if(crossed(prev.x,b.x,edge,side)){
  const impact=prev.y+(b.y-prev.y)*(edge-prev.x)/(b.x-prev.x);
  if(Math.abs(impact-s.paddles[side])<=paddle/2+R){
   let a=clamp((impact-s.paddles[side])/(paddle/2),-1,1)*.84;
   if(Math.abs(a)<.14)a=(a<0?-1:1)*.14;
   const last=[...s.repeat].reverse().find(q=>q.side===side);
   if(last&&Math.abs(last.impact-impact)<9&&Math.abs(last.paddle-s.paddles[side])<9){
    const towardCenter=impact<H/2?1:-1;
    a=towardCenter*(Math.abs(a)<.38?.5:.23);
   }
   s.repeat.push({side,impact,paddle:s.paddles[side]});if(s.repeat.length>4)s.repeat.shift();
   const v=Math.min(LEVELS[s.level].cap,Math.hypot(b.vx,b.vy)*1.045);
   b.x=edge;b.y=impact;b.vx=(side===0?1:-1)*v*Math.cos(a);b.vy=v*Math.sin(a);s.lastHit=side;
  }
 }
 if(s.bonus){const q=s.bonus;q.y+=q.vy*dt;q.ttl-=dt;
  if(q.y<38||q.y>H-38)q.vy*=-1;
  if(s.lastHit!==null&&Math.hypot(b.x-q.x,b.y-q.y)<R+15){takeBonus(s,q.kind,s.lastHit);s.bonus=null;s.spawnAfter=7;}
  else if(q.ttl<=0){s.bonus=null;s.spawnAfter=4;}
 }else{
  s.spawnAfter-=dt;if(s.spawnAfter<=0){s.bonus={x:W*.42+s.random()*W*.16,y:42+s.random()*(H-84),vy:28,ttl:9,kind:['grow','restore','slow'][Math.floor(s.random()*3)]};}
 }
 if(b.x<-R||b.x>W+R)award(s,b.x<-R?1:0);
}
