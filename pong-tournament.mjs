export const ROUNDS=Object.freeze([
  {name:'Quarti',goal:3,paddle:100,speed:255,rate:1.027,cap:400},
  {name:'Semifinale',goal:5,paddle:82,speed:290,rate:1.028,cap:470},
  {name:'Finale',goal:7,margin:2,paddle:82,speed:330,rate:1.062,cap:635},
].map(Object.freeze));
export function awardPoint(scores,side,round){
  const next=[...scores]; next[side]++;
  return {scores:next,winner:next[side]>=round.goal&&next[side]-next[1-side]>=(round.margin??1)?side:null};
}
export function readTournament(value){
  const wins=[];
  if(Array.isArray(value?.wins)) for(const side of value.wins.slice(0,ROUNDS.length)){
    if(side!==0&&side!==1)break;
    wins.push(side);
  }
  return wins;
}
