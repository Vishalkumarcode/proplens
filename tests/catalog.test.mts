import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalog,payout,simulate} from '../lib/catalog.ts';

test('cap applies before split and excess is retained',()=>{
  const result=payout(catalog[0],5200,5,1300,14);
  assert.equal(result.received,3600);
  assert.equal(result.retained,1200);
});
test('ineligible scenarios and excess forfeiture',()=>{
  assert.equal(payout(catalog[0],5200,5,3000,14).eligible,false);
  assert.equal(payout(catalog[0],5200,5,1300,13).received,0);
  assert.equal(payout(catalog[2],5000,5,1200,21).forfeited,2500);
});
test('daily failure, trailing failure and two-phase reset',()=>{
  assert.equal(simulate(catalog[0],50000,2,[-2000]).status,'failed');
  assert.equal(simulate(catalog[0],50000,2,[3000,-1500,-1500,-1000]).status,'failed');
  assert.equal(simulate(catalog[0],50000,2,[4000]).balance,50000);
  assert.equal(simulate(catalog[0],50000,2,[4000,2500]).status,'passed');
});

test('the same path triggers different firm rules',()=>{
  const path=[3000,-1500,-1500,-1000];
  assert.deepEqual(simulate(catalog[0],50000,2,path).breach,{day:4,daily:false,overall:true});
  assert.equal(simulate(catalog[1],50000,2,path).status,'active');
});
test('funded practice keeps running without an evaluation reset',()=>{
  const funded=simulate(catalog[0],50000,2,[4000,1000],true);
  assert.equal(funded.status,'active');
  assert.equal(funded.balance,55000);
  assert.equal(funded.phase,1);
});

import {verifiedPrograms} from '../lib/verified-programs.ts';
import {replayEvaluation} from '../lib/verified-replay.ts';

test('four profitable days leave different blocks in the verified replay',()=>{
  const days=Array.from({length:4},()=>({close:1000,low:0}));
  const ftmo=replayEvaluation(verifiedPrograms[0],50000,1,days);
  const fundedNext=replayEvaluation(verifiedPrograms[1],50000,1,days);
  assert.equal(ftmo.remainingProfit,1000);
  assert.equal(ftmo.remainingDays,0);
  assert.equal(fundedNext.remainingProfit,0);
  assert.equal(fundedNext.remainingDays,1);
  assert.equal(replayEvaluation(verifiedPrograms[1],50000,1,[...days,{close:0,low:0}]).goalsMet,true);
});
test('verified replay detects intraday breach despite recovery and distinguishes cumulative loss',()=>{
  const ftmo=verifiedPrograms[0];
  assert.deepEqual(replayEvaluation(ftmo,50000,1,[{close:500,low:-3000}]).breach,{day:1,daily:true,overall:false});
  const days=[-1500,-1500,-1500,-1000].map(close=>({close,low:close}));
  assert.deepEqual(replayEvaluation(ftmo,50000,1,days).breach,{day:4,daily:false,overall:true});
  assert.equal(replayEvaluation(ftmo,50000,1,[{close:0,low:-2500}]).breach,null);
});
