// Keep ordinary shots unchanged. Break repeated landings only with stationary paddles.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const sign=a=>a<0?-1:1;
function limitAngle(a){return sign(a)*clamp(Math.abs(a),.11,.84);}
export function projectedY(y,angle,{lo,hi,span}){
 const height=hi-lo,period=2*height,offset=y-lo+Math.tan(angle)*span;
 const wrapped=((offset%period)+period)%period;
 return lo+(wrapped<=height?wrapped:period-wrapped);
}
export function createRallyGuard(bounds){
 let previous=null,bySide=[null,null];
 return {
  reset(){previous=null;bySide=[null,null];},
  bounce(side,impact,paddles,ordinary){
   const current={impact,paddles:[...paddles]};
   const stationary=p=>p&&p.paddles.every((y,i)=>Math.abs(y-paddles[i])<=3);
   const repeated=p=>stationary(p)&&Math.abs(p.impact-impact)<=7;
   const locked=stationary(previous)&&(repeated(previous)||repeated(bySide[side]));
   bySide[side]=current;previous=current;
   if(!locked)return ordinary;
   const y=projectedY(impact,ordinary,bounds),middle=(bounds.lo+bounds.hi)/2;
   const towardCenter=y<middle?1:-1;
   let best=null,score=Infinity;
   for(const delta of [-.135,-.105,-.075,.075,.105,.135]){
    const a=limitAngle(ordinary+delta);
    if(Math.abs(a-ordinary)>.145)continue;
    const target=projectedY(impact,a,bounds),shift=target-y;
    if(Math.abs(shift)<24)continue;
    const rank=Math.abs(Math.abs(shift)-36)+(shift*towardCenter<0?21:0);
    if(rank<score){score=rank;best=a;}
   }
   return best??ordinary;
  }
 };
}
