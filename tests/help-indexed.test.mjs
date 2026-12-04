import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndexedProjection, buildProjection } from '../lib/help/projection-engine.mjs';
import { calculateIndexedRepayment, thresholdsForFY, validateThresholdGrowth, DEFAULT_THRESHOLD_GROWTH_ASSUMPTION, HELP_REVIEW_RULESET } from '../lib/help/indexed-thresholds.mjs';
import { buildShareUrl, getSharedEvents, getSharedPlanParams, getSharedProjectionSettings } from '../lib/help/share-plan.mjs';
const example={startingDebt:50000,startingIncome:70000,firstYear:2026,startingAge:22,wageGrowth:3.1,indexationRate:2.8};
const year2026=thresholdsForFY(2026);
const cents=n=>Math.round(n*100);
const noEvents={promotions:[], reductions:[], breaks:[], voluntary:[]};

test('published threshold registers match ATO and Gazette boundaries',()=>{
  assert.deepEqual(thresholdsForFY(2025),{lower:67000,upper:125000,crossover:179286,status:'published'});
  assert.deepEqual(thresholdsForFY(2026,4),{lower:69528,upper:129717,crossover:186051,status:'published'});
});
test('separate ABS AWE ratio reproduces gazetted FY 2026 thresholds',()=>{
  const underlyingRatio=3104.70/2991.80;
  assert.equal(Math.floor(67000*underlyingRatio),69528);
  assert.equal(Math.floor(125000*underlyingRatio),129717);
});
test('future threshold projection uses the same unrounded AWE anchor, floor and crossover',()=>{
  assert.equal(DEFAULT_THRESHOLD_GROWTH_ASSUMPTION,3.1);
  assert.deepEqual(thresholdsForFY(2030),{lower:78559,upper:146565,crossover:210217,status:'projected'});
  assert.deepEqual(thresholdsForFY(2030,0),{lower:69528,upper:129717,crossover:186051,status:'projected'});
  assert.equal(thresholdsForFY(2027,3.1).lower,71683);
  assert.ok(thresholdsForFY(2030,4).lower>thresholdsForFY(2030,2).lower);
});
test('statutory slice and cap agree with hand calculations at both FY2026 thresholds',()=>{
  const examples=[[69527,0],[69528,0],[69529,15],[129716,902820],[129717,902835],[129718,902852],[137064,1027734],[186049,1860479],[186050,1860496],[186051,1860510],[186052,1860520]];
  for(const [income,expected] of examples)assert.equal(cents(calculateIndexedRepayment(income,year2026)),expected,String(income));
});
test('2025 threshold boundaries and crossover are not lifted from the FY 2026 table',()=>{
  const thresholds=thresholdsForFY(2025);
  for(const [income,value] of [[67000,0],[67001,15],[125000,870000],[125001,870017],[179285,1792845],[179286,1792860]]) {
    assert.equal(cents(calculateIndexedRepayment(income,thresholds)),value,String(income));
  }
});
test('selected FY changes actual endpoint, then publishes projected year status',()=>{
  const rows=buildIndexedProjection({...example,firstYear:2025});
  assert.equal(rows[0].thresholds.lower,67000);
  assert.equal(rows[1].thresholds.lower,69528);
  assert.equal(rows[2].thresholds.status,'projected');
  assert.equal(cents(rows[0].compulsory),45000);
  assert.throws(()=>buildIndexedProjection({...example,firstYear:2024}),/First year/);
});
test('zero debt, penny debt and unpaid final row are distinguished',()=>{
  assert.deepEqual(buildIndexedProjection({...example,startingDebt:0}),[]);
  assert.equal(buildIndexedProjection({...example,startingDebt:.01})[0].endBalance,0);
  const rows=buildIndexedProjection({...example,startingIncome:0,wageGrowth:0,indexationRate:0});
  assert.equal(rows.length,50);
  assert.equal(rows.at(-1).year,2075);
  assert.equal(rows.at(-1).endBalance,50000);
});
test('aggregate voluntary payments cap before indexation and repayable-debt cap',()=>{
  const rows=buildIndexedProjection({...example,startingDebt:1000,startingIncome:180000},{voluntary:[{year:2026,amount:600},{year:2026,amount:900}]});
  assert.equal(rows.length,1);
  assert.equal(rows[0].voluntaryRequested,1500);
  assert.equal(rows[0].voluntary,1000);
  assert.equal(rows[0].voluntaryNotApplied,500);
  assert.equal(rows[0].indexation,0);
  assert.equal(rows[0].compulsory,0);
  assert.equal(rows[0].endBalance,0);
  const [year]=buildIndexedProjection({...example,startingDebt:1000,startingIncome:400000},{voluntary:[{year:2026,amount:100}]});
  assert.equal(cents(year.compulsory),92520);
});
test('negative/nonfinite/invalid UI or shared input cannot increase corrected balance',()=>{
  for(const amount of [-500,NaN,'','3xyz',null]) {
    assert.throws(()=>buildIndexedProjection(example,{voluntary:[{year:2026,amount}]}),/Voluntary amount/);
  }
  assert.throws(()=>validateThresholdGrowth(-1),/Threshold growth/);
  assert.throws(()=>validateThresholdGrowth(10.01),/Threshold growth/);
  assert.throws(()=>validateThresholdGrowth(3.111),/decimal places/);
  assert.throws(()=>buildIndexedProjection({...example,firstYear:2026.5}),/whole number/);
});
test('breaks, promotions and reductions preserve the annual event convention and reconcile each row',()=>{
  const rows=buildIndexedProjection(example,{
    breaks:[{startYear:2026,duration:1}],promotions:[{year:2027,percent:20}],
    reductions:[{year:2028,percent:10}],voluntary:[{year:2029,amount:2000}],
  });
  assert.equal(rows[0].repaymentIncome,0);
  assert.equal(rows[0].compulsory,0);
  assert.equal(cents(rows[1].repaymentIncome),8660400);
  assert.equal(cents(rows[2].repaymentIncome),8035985);
  assert.equal(rows[3].voluntary,2000);
  const same=n=>assert.ok(Math.abs(n)<1e-7,n);
  let ledger=example.startingDebt;
  for(const row of rows){
    ledger+=row.indexation-row.compulsory-row.voluntary;
    same(row.startBalance+row.indexation-row.compulsory-row.voluntary-row.endBalance);
    same(ledger-row.endBalance);
  }
});
test('legacy freeze remains explicitly reproducible; corrected zero growth is a distinct policy',()=>{
  const legacy=buildProjection(example);
  const corrected=buildIndexedProjection(example);
  const correctedFrozen=buildIndexedProjection({...example,thresholdGrowth:0});
  assert.ok(legacy.at(-1).year<corrected.at(-1).year);
  assert.equal(correctedFrozen[4].thresholds.lower,69528);
  assert.equal(legacy[0].thresholds,undefined);
});
test('versioned private links persist rule ID and explicit growth including zero',()=>{
  const url=new URL(buildShareUrl({...example,projectionModel:'indexed',thresholdGrowth:0},noEvents));
  assert.equal(url.search,'');
  const params=getSharedPlanParams(url);
  assert.equal(params.get('r'),HELP_REVIEW_RULESET);
  assert.deepEqual(getSharedProjectionSettings(params),{projectionModel:'indexed',thresholdGrowth:0});
  assert.deepEqual(getSharedProjectionSettings(new URLSearchParams('d=10000')),{projectionModel:'legacy',thresholdGrowth:0});
  assert.equal(getSharedPlanParams({search:'?utm_source=chat'}),null);
  params.set('r','unknown');
  assert.throws(()=>getSharedProjectionSettings(params),/cannot reproduce/);
});
test('unsafe events from older shared URLs are discarded with a count',()=>{
  const {events,invalid}=getSharedEvents(new URLSearchParams({e:JSON.stringify([
    {t:'v',y:2026,amt:-500},{t:'v',y:2026,amt:0},{t:'v',y:2027,amt:600},null
  ])}));
  assert.equal(invalid,3);
  assert.deepEqual(events.voluntary,[{year:2027,amount:600}]);
});
