import {NEW_BRICKS_LEVELS} from './bricks-boards.mjs?v=243';
// Shared free-play progression. Official mission completion is independent.
export const LEVELS=Object.freeze({
 bricks:Object.freeze([
  {name:'Apprendisti',config:{rows:4,speedScale:1,paddleW:116}},
  {name:'Esploratori',config:{rows:5,speedScale:1.10,paddleW:108}},
  {name:'Esperti',config:{rows:5,speedScale:1.22,paddleW:96}},
  {name:'Maestri',config:{rows:6,speedScale:1.35,paddleW:86}},
  {name:'Leggende',config:{rows:6,speedScale:1.50,paddleW:76}},
  ...NEW_BRICKS_LEVELS
 ]),
 memory:Object.freeze([
  {name:'Apprendisti',config:{pairs:10,revealMs:1000}},
  {name:'Esploratori',config:{pairs:12,revealMs:950}},
  {name:'Esperti',config:{pairs:15,revealMs:900}},
  {name:'Maestri',config:{pairs:15,revealMs:700}},
  {name:'Leggende',config:{pairs:15,revealMs:550}}
 ]),
 tetris:Object.freeze([
  {name:'Apprendisti',config:{goal:5,interval:850}},
  {name:'Esploratori',config:{goal:7,interval:720}},
  {name:'Esperti',config:{goal:9,interval:600}},
  {name:'Maestri',config:{goal:12,interval:480}},
  {name:'Leggende',config:{goal:15,interval:360}}
 ]),
 pacman:Object.freeze([
  {name:'Apprendisti',config:{snowCount:1,playerMs:180,snowEvery:4}},
  {name:'Esploratori',config:{snowCount:2,playerMs:170,snowEvery:3}},
  {name:'Esperti',config:{snowCount:2,playerMs:150,snowEvery:2}},
  {name:'Maestri',config:{snowCount:3,playerMs:135,snowEvery:2}},
  {name:'Leggende',config:{snowCount:4,playerMs:120,snowEvery:2}}
 ])
});
export function unlockedLevel(game,progress){
 const max=LEVELS[game]?.length;if(!max)throw Error('Gioco sconosciuto');
 const n=progress?.[game];return Number.isInteger(n)?Math.max(1,Math.min(max+1,n)):1;
}
export function finishLevel(game,level,progress){
 const current=unlockedLevel(game,progress),max=LEVELS[game].length;
 if(!Number.isInteger(level)||level<1||level>max||level>current)return {...progress};
 return {...progress,[game]:Math.min(max+1,Math.max(current,level+1))};
}

// Reveal in Rome time; never rewrite saved progress.
export const BRICKS_EXPANSION_AT=Date.parse('2026-12-09T14:00:00+01:00');
export function visibleArcadeLevels(game,now){
 const levels=LEVELS[game];
 return game==='bricks'&&!(now>=BRICKS_EXPANSION_AT)?levels.slice(0,5):levels;
}
