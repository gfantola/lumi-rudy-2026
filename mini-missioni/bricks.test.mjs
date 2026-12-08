import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BRICK_COLORS,NEW_BRICKS_LEVELS} from './bricks-boards.mjs';
import {createBricksState, stepBricks} from './bricks.mjs';
import {LEVELS, unlockedLevel, finishLevel, visibleArcadeLevels} from './free-levels.mjs';

test('cinque livelli originali, missione e controlli di configurazione intatti',()=>{
 assert.deepEqual(LEVELS.bricks.slice(0,5).map(x=>Object.values(x.config)),[[4,1,116],[5,1.10,108],[5,1.22,96],[6,1.35,86],[6,1.50,76]]);
 const s=createBricksState(); assert.equal(s.bricks.length,32);assert.equal(s.custom,false);
 assert.deepEqual(s.bricks[0],{x:16,y:36,w:70,h:19,live:true,row:0});
 for(const game of ['memory','tetris','pacman'])assert.equal(LEVELS[game].length,5);
});

test('dieci disegni unici, tutti nel campo, nuovi livelli via via più rapidi',()=>{
 assert.equal(NEW_BRICKS_LEVELS.length,10);
 assert.equal(new Set(NEW_BRICKS_LEVELS.map(x=>x.config.art.join('\n'))).size,10);
 let prev=0;
 for(const {config} of NEW_BRICKS_LEVELS){
  const s=createBricksState(4,8,config);
  assert.ok(s.custom&&s.bricks.length>=25);
  assert.ok(config.art.every(line=>line.length===13&&Array.from(line).every(t=>t==='.'||BRICK_COLORS[t.toLowerCase()])));
  for(const k of s.bricks)assert.ok(k.x>=0&&k.x+k.w<=640&&k.y+k.h<250);
  assert.ok(s.scale>prev);prev=s.scale;
 }
});

test('un blocco rinforzato non si rompe due volte nello stesso contatto',()=>{
 const s=createBricksState(4,8,NEW_BRICKS_LEVELS[3].config), k=s.bricks.find(k=>k.hp===2);
 s.bricks=[k];s.ready=false;
 function hit(){Object.assign(s.ball,{x:k.x+k.w/2,y:k.y+k.h+7.5,vx:0,vy:-240});stepBricks(s,1/120);}
 hit();assert.equal(k.hp,1);assert.equal(k.live,true);assert.equal(k.cracked,true);
 stepBricks(s,1/120);assert.equal(k.live,true);
 hit();assert.equal(k.live,false);assert.equal(s.won,true);
});

test('rilancio conserva i blocchi liberati e i danni',()=>{
 const s=createBricksState(4,8,NEW_BRICKS_LEVELS.at(-1).config);
 s.bricks[0].live=false;const k=s.bricks[1];k.hp=1;k.cracked=true;
 s.ready=false;Object.assign(s.ball,{y:389,vy:240});stepBricks(s,1/120);
 assert.equal(s.ready,true);assert.equal(s.misses,1);assert.equal(s.won,false);assert.equal(s.bricks[0].live,false);assert.equal(k.cracked,true);
});

test('salvataggio precedente preservato, sblocco sequenziale, altri giochi intatti',()=>{
 let p={bricks:6,memory:3};assert.equal(unlockedLevel('bricks',p),6);
 assert.deepEqual(finishLevel('bricks',7,p),p);
 assert.deepEqual(finishLevel('bricks',4,p),p);
 for(let i=6;i<=15;i++)p=finishLevel('bricks',i,p);
 assert.deepEqual(p,{bricks:16,memory:3});assert.equal(unlockedLevel('bricks',p),16);
});

test('espansione invisibile fino alle 14:00 di Roma senza alterare i salvataggi',()=>{
 const before=Date.parse('2026-12-09T13:59:59.999+01:00'),after=Date.parse('2026-12-09T14:00:00+01:00');
 const saved={bricks:9,memory:3};
 assert.equal(visibleArcadeLevels('bricks',before).length,5);
 assert.equal(visibleArcadeLevels('bricks',after).length,15);
 assert.equal(unlockedLevel('bricks',saved),9);
 assert.equal(visibleArcadeLevels('memory',before),visibleArcadeLevels('memory',after));
 assert.deepEqual(saved,{bricks:9,memory:3});
});
