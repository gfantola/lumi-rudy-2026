import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createRallyGuard} from './pong-rally.mjs';
for(const file of ['new-york-pong.html','wimbledon-pong-test.html']){
 test(file+' spezza il ciclo fisico a entrambi i bordi',()=>{
  let src=readFileSync(new URL(file,import.meta.url),'utf8').match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import[^\n]+\n/gm,'');
  const at=src.indexOf('function frame(t)');
  src=src.slice(0,at)+`
  for(const mirror of [false,true]){
    rallyGuard.reset();state='playing';sound=false;hits=0;level=0;
    const a=mirror?.11:-.11,y=mirror?H-12-R-Math.tan(.11)*336:12+R+Math.tan(.11)*336;
    py=mirror?[358,358]:[62,62];
    ball={x:36+R+.1,y:y-Math.tan(a)*.1,vx:-235,vy:235*Math.tan(a)};
    const result=[];
    for(let i=0;i<1100&&hits<2;i++){
      const before=hits;step(1/120);
      if(hits>before){result.push({a:Math.atan2(ball.vy,Math.abs(ball.vx)),speed:Math.hypot(ball.vx,ball.vy)});}
    }
    globalThis.output.push(result);
  }
  })();`;
  const el={hidden:false,style:{},parentElement:{setAttribute(){}},replaceChildren(){},textContent:'',getContext(){return {}},setAttribute(){},addEventListener(){}};
  const ctx={createRallyGuard,output:[],document:{getElementById:()=>el,createElement:()=>({}),querySelectorAll:()=>[],addEventListener(){}},matchMedia:()=>({matches:false}),window:{addEventListener(){}},URLSearchParams,location:{search:''}};
  vm.runInNewContext(src,ctx);
  for(const result of ctx.output){
   assert.equal(result.length,2);
   assert.ok(Math.abs(result[1].a-result[0].a)>.05);
   assert.ok(Math.abs(result[1].a-result[0].a)<.146);
   assert.ok(Math.abs(result[1].speed/result[0].speed-1.045)<1e-8);
  }
 });
}

