import test from 'node:test';
import assert from 'node:assert/strict';
import {createMazeState,chooseDirection,stepMaze,respawnMaze,mountPacman,CAPTURE_MS,shieldExpiring} from './pacman.mjs';

test('cattura, respawn protetto e stelle',()=>{
 const s=createMazeState({snowCount:1,snowEvery:99});s.grace=0;s.snow[0].x=8;s.snow[0].y=13;
 chooseDirection(s,0);stepMaze(s);
 assert.deepEqual(s.hit,{x:8,y:13});assert.equal(s.bumps,1);assert.equal(s.collected,1);
 const step=s.step;stepMaze(s);assert.equal(s.step,step);
 assert.equal(respawnMaze(s),true);assert.equal(respawnMaze(s),false);
 assert.equal(s.player.x,7);assert.equal(s.grace,8);assert.equal(s.collected,1);
 chooseDirection(s,0);stepMaze(s);assert.equal(s.hit,null);
 s.player={x:1,y:2,dir:-1,want:1};s.snow[0].x=1;s.snow[0].y=3;s.grace=0;
 stepMaze(s);assert.equal(s.shield,24);assert.equal(s.hit,null);
});

test('movimento intermedio, dissolvenza, stacco, suono e pausa',()=>{
 class El extends EventTarget{setAttribute(){} replaceChildren(){}}
 const ctx={globalAlpha:1, scale(){},fillRect(){},strokeRect(){},drawImage(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fillText(){},fill(){},stroke(){},arc(x,y,r){if(r===12)player={x,y,alpha:this.globalAlpha};}};
 let player,time=0,nextId=0,pending=new Map(),notes=0;
 const canvas=new El();canvas.width=450;canvas.height=450;canvas.getContext=()=>ctx;
 const nodes=Object.fromEntries(['.pac-status','[data-pause]','[data-audio]','[data-swap]','[data-driver]','[data-guide]'].map(k=>[k,new El()]));
 const root=new El();root.querySelector=k=>k==='canvas'?canvas:nodes[k];root.querySelectorAll=()=>[];
 const gain={setValueAtTime(){},exponentialRampToValueAtTime(){}};
 class Audio{state='running';currentTime=1;createGain(){return {gain,connect(){}};}createOscillator(){return {frequency:gain,connect(){},start(){notes++;},stop(){}};} close(){return Promise.resolve();}}
 globalThis.window=new El();window.AudioContext=Audio;
 globalThis.document=new El();document.createElement=()=>canvas;
 globalThis.requestAnimationFrame=f=>{pending.set(++nextId,f);return nextId;};
 globalThis.cancelAnimationFrame=id=>pending.delete(id);
 function tick(n=1){while(n--){time+=10;const batch=[...pending.values()];pending.clear();for(const f of batch)f(time);}}
 const click=k=>nodes[k].dispatchEvent(new Event('click'));
 function key(key){window.dispatchEvent(Object.assign(new Event('keydown'),{key}));}
 const unmount=mountPacman({root,onComplete(){},config:{playerMs:100,snowCount:1,snowEvery:1,random:()=>0}});
 click('[data-pause]');key('ArrowRight');tick(16);
 assert.ok(player.x>225&&player.x<255);
 click('[data-pause]');const freeze=player.x;tick(40);assert.equal(player.x,freeze);
 unmount();
 const again=mountPacman({root,onComplete(){},config:{playerMs:100,snowCount:1,snowEvery:1,random:()=>0}});
 click('[data-pause]');
 for(let i=0;i<220&&!nodes['.pac-status'].textContent.includes('Preso!');i++)tick();
 assert.match(nodes['.pac-status'].textContent,/Preso!/);assert.equal(notes,3);
 tick(Math.floor(CAPTURE_MS/20));assert.ok(player.alpha<1&&player.alpha>0);
 tick(Math.ceil(CAPTURE_MS/20)+2);
 assert.match(nodes['.pac-status'].textContent,/Ripartenza protetta/);assert.equal(player.x,225);assert.equal(player.y,405);
 again();assert.equal(pending.size,0);
});

test('avviso nell’ultimo tratto della stella, a velocità diverse',()=>{
 for(const playerMs of [95,170,260]){
  const s=createMazeState({playerMs});
  s.shield=24;assert.equal(shieldExpiring(s),false);
  s.shield=Math.ceil(1250/playerMs);
  assert.equal(shieldExpiring(s,s.shield*playerMs-1250),true);
  s.shield=1;assert.equal(shieldExpiring(s),true);
  s.shield=0;assert.equal(shieldExpiring(s),false);
 }
});
