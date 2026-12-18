import test from 'node:test';
import assert from 'node:assert/strict';
import {createRallyGuard,projectedY} from './pong-rally.mjs';
const bounds={lo:20,hi:400,span:672};
for(const mirror of [false,true])test('secondo rimbalzo spezza la traiettoria fissa '+(mirror?'in basso':'in alto'),()=>{
 const guard=createRallyGuard(bounds), a=mirror?.11:-.11,y=mirror?400-Math.tan(.11)*336:20+Math.tan(.11)*336,p=mirror?[358,358]:[62,62];
 assert.ok(Math.abs(projectedY(y,a,bounds)-y)<1e-8);
 assert.equal(guard.bounce(0,y,p,a),a);
 const next=guard.bounce(1,y,p,a), landing=projectedY(y,next,bounds);
 assert.ok(Math.abs(next-a)<=.145);assert.ok(Math.abs(landing-y)>=24);
 assert.ok(Math.abs(landing-210)<Math.abs(y-210));
 guard.reset();assert.equal(guard.bounce(1,y,p,a),a);
});
test('racchetta in movimento o impatto diverso: nessuna deviazione',()=>{
 const guard=createRallyGuard(bounds);
 assert.equal(guard.bounce(0,100,[110,90],.21),.21);
 assert.equal(guard.bounce(1,100,[110,98],.21),.21);
 assert.equal(guard.bounce(0,128,[110,98],.21),.21);
});
test('riconosce una sequenza alternata che torna sullo stesso lato',()=>{
 const guard=createRallyGuard(bounds),p=[78,130];
 assert.equal(guard.bounce(0,80,p,.25),.25);
 assert.equal(guard.bounce(1,122,p,-.2),-.2);
 assert.notEqual(guard.bounce(0,81,p,.25),.25);
});
