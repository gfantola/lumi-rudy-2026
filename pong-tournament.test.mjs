import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUNDS,awardPoint,readTournament} from './pong-tournament.mjs';
test('Quarti a 3, semifinale a 5, racchette più corte',()=>{
 assert.equal(awardPoint([2,2],0,ROUNDS[0]).winner,0);
 assert.equal(awardPoint([4,4],1,ROUNDS[1]).winner,1);
 assert.ok(ROUNDS[1].paddle<ROUNDS[0].paddle);
});
test('Finale a 7 con due di vantaggio anche oltre il 7',()=>{
 assert.equal(awardPoint([6,5],0,ROUNDS[2]).winner,0);
 assert.equal(awardPoint([6,6],1,ROUNDS[2]).winner,null);
 assert.equal(awardPoint([6,7],0,ROUNDS[2]).winner,null);
 assert.equal(awardPoint([7,7],0,ROUNDS[2]).winner,null);
 assert.equal(awardPoint([8,7],0,ROUNDS[2]).winner,0);
});
test('Ripristina solo i turni completati',()=>{
 assert.deepEqual(readTournament({wins:[0,1]}),[0,1]);
 assert.deepEqual(readTournament({wins:[1,8,1]}),[1]);
 assert.deepEqual(readTournament({wins:[1,1,0,1]}),[1,1,0]);
 assert.deepEqual(readTournament(null),[]);
});
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createRallyGuard} from './pong-rally.mjs';
function game(search='?libero',stored=new Map()){
 const mk=()=>{const classes=new Set();return {
   hidden:false, textContent:'', style:{}, parentElement:{setAttribute(){}}, getContext(){return {}}, getBoundingClientRect(){return {width:0}}, setAttribute(){}, replaceChildren(){},
   classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k),remove:k=>classes.delete(k)}
 };};
 const elements=new Map(), listeners=new Map(), messages=[];
 const el=id=>{if(!elements.has(id))elements.set(id,mk());return elements.get(id)};
 el('game').hidden=true;
 const win={addEventListener:(k,fn)=>listeners.set(k,fn),parent:{postMessage:m=>messages.push(m)}};
 const src=readFileSync(new URL('./new-york-pong.html',import.meta.url),'utf8').match(/<script type="module">([\s\S]*?)<\/script>/)[1]
  .replace(/^import[^\n]+\n/gm,'').replace(/\}\)\(\);\s*$/,`
  globalThis.testGame={
   miss(side){state='playing';ball.x=side===0?W+R+2:-R-2;ball.vx=side===0?100:-100;step(1/120);},
   tick(){for(let i=0;i<180;i++)step(1/120);}, state:()=>state, points:()=>points.join(':'), paddle, trainingDone:()=>completed
  };
 })();`);
 const doc={getElementById:el,querySelector:mk,querySelectorAll:s=>s.includes('intro')?[mk(),mk()]:[],createElement:mk,addEventListener:(k,fn)=>listeners.set(k,fn)};
 const sandbox={document:doc,window:win, URLSearchParams,location:{search,origin:'https://example.test'},createRallyGuard,ROUNDS,awardPoint,readTournament,
  matchMedia:()=>({addEventListener(){}}),requestAnimationFrame(){},ResizeObserver:class{observe(){}},
  localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)}};
 vm.runInNewContext(src,sandbox);
 return {el,api:sandbox.testGame,doc,listeners,stored,messages};
}
test('Torneo: punti, servizio automatico, salvataggio, ripartenza e coppa',()=>{
 let g=game();
 g.el('tournamentEnter').onclick();g.el('next').onclick();
 assert.equal(g.el('pause').hidden,true);
 g.listeners.get('keydown')({key:'p'});
 g.el('pause').onclick();
 assert.equal(g.api.state(),'countdown');
 g.api.miss(0);assert.equal(g.api.points(),'1:0');
 assert.equal(g.el('countdown').textContent,'Punto Agente M');
 g.api.tick();assert.equal(g.api.state(),'playing');
 g.api.miss(0);g.api.miss(0);
 assert.equal(g.api.state(),'rounddone');
 g=game('?libero',g.stored);
 g.el('tournamentEnter').onclick();g.el('next').onclick();
 assert.equal(g.api.paddle(),82);
 g.api.miss(1);g.doc.hidden=true;g.listeners.get('visibilitychange')();
 assert.equal(g.api.points(),'0:0');
 assert.match(g.el('overlayText').textContent,/interrotta/);
 g.doc.hidden=false;g.el('next').onclick();
 for(let i=0;i<5;i++)g.api.miss(1);
 g.el('next').onclick();g.el('next').onclick();
 for(let i=0;i<7;i++){g.api.miss(0);g.api.miss(1);}
 assert.equal(g.api.points(),'7:7');assert.notEqual(g.api.state(),'cup');
 g.api.miss(1);g.api.miss(1);
 assert.equal(g.api.state(),'cup');assert.match(g.el('overlayText').textContent,/Agente C.*7 : 9/);
 assert.equal(g.api.trainingDone(),0);assert.deepEqual(g.messages,[]);
 g=game('?libero',g.stored);g.el('tournamentEnter').onclick();
 assert.equal(g.api.state(),'cup');assert.match(g.el('overlayText').textContent,/Agente C/);
});
test('L’allenamento e la missione originale conservano le loro regole',()=>{
 const g=game();g.el('enter').onclick();g.el('next').onclick();
 assert.equal(g.el('pause').hidden,false);g.el('pause').onclick();assert.equal(g.api.state(),'paused');
 g.el('pause').onclick();assert.equal(g.api.state(),'countdown');
 const mission=game('');assert.equal(mission.el('tournamentPanel').hidden,true);
 mission.el('tournamentEnter').onclick();assert.equal(mission.el('game').hidden,true);
});
