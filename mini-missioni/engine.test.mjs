import * as api from './engine.mjs';

function runMissionTests(api) {
 const {normalizeMission,buildCatalog,missionState,visibleMissions,createGameRegistry}=api;
 const a={id:'a',game:'bricks',title:'Test',unlockAt:'2026-12-05T14:00+01:00',enabled:true};
 const b={...a,id:'b',requires:['a']};
 const t=Date.parse(a.unlockAt), cat=buildCatalog([b,a]), done=new Set();
 const results=[];
 function check(label, fn){if(!fn())throw new Error(label);results.push(label);}
 function rejects(fn){try{fn();return false;}catch{return true;}}
 check('Prima delle 14:00 invisibile',()=>visibleMissions(cat,done,t-1).length===0);
 check('Alle 14:00 disponibile',()=>missionState(cat[1],done,t)==='available');
 check('Prerequisito blocca',()=>missionState(cat[0],done,t)==='locked');
 check('Completamento sblocca',()=>missionState(cat[0],new Set(['a']),t)==='available');
 check('Completata riconosciuta',()=>missionState(cat[1],new Set(['a']),t)==='completed');
 check('Disattivata invisibile',()=>missionState(normalizeMission({...a,enabled:false}),done,t)==='hidden');
 check('Data senza fuso rifiutata',()=>rejects(()=>normalizeMission({...a,unlockAt:'2026-12-05T14:00'})));
 check('Duplicati rifiutati',()=>rejects(()=>buildCatalog([a,a])));
 check('Dipendenza assente rifiutata',()=>rejects(()=>buildCatalog([b])));
 check('Ciclo rifiutato',()=>rejects(()=>buildCatalog([{...a,requires:['b']},b])));
 check('Nessun premio privato nel catalogo',()=>!('reward' in normalizeMission({...a,reward:'TEST'})));
 const registry=createGameRegistry();let count=0,clean=0,report;
 registry.register('bricks',ctx=>{report=ctx.onComplete;return ()=>clean++;});
 const stop=registry.mount('bricks',{onComplete:()=>count++});
 report();report();stop();stop();report();
 check('Completamento singolo e pulizia idempotente',()=>count===1&&clean===1);
 check('Modulo duplicato rifiutato',()=>rejects(()=>registry.register('bricks',()=>()=>{})));
 check('Modulo mancante rifiutato',()=>rejects(()=>registry.mount('memory',{})));
 return results;
}

for (const label of runMissionTests(api)) console.log('OK:', label);
