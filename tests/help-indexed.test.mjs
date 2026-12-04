import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndexedProjection, buildProjection } from '../lib/help/projection-engine.mjs';
import { calculateIndexedRepayment, thresholdsForFY, validateThresholdGrowth, DEFAULT_THRESHOLD_GROWTH_ASSUMPTION, HELP_REVIEW_RULESET, HELP_RULESET, findIncomeConflicts } from '../lib/help/indexed-thresholds.mjs';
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
  assert.equal(params.get('v'),'3');
  assert.equal(params.get('r'),HELP_RULESET);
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


test('independently calculated benchmark ledger matches across income-growth relationships',()=>{
  // Expected cents from the Decimal audit, with nominal results and inclusive 50-year horizon.
  const fixtures=[
    [0,2045,0,7301062,2301062],
    [2,2056,0,9081725,4081725],
    [3.1,2075,18417443,822344,14239787],
    [4,2075,19862189,7080,14869269],
  ];
  for(const [thresholdGrowth,lastFY,remaining,totalPaid,totalIndexation] of fixtures){
    const rows=buildIndexedProjection({...example,thresholdGrowth});
    const last=rows.at(-1);
    assert.equal(last.year,lastFY);
    assert.equal(cents(last.endBalance),remaining);
    assert.equal(cents(rows.reduce((a,r)=>a+r.voluntary+r.compulsory,0)),totalPaid);
    assert.equal(cents(rows.reduce((a,r)=>a+r.indexation,0)),totalIndexation);
    for(const row of rows){
      assert.equal(cents(row.startBalance+row.indexation-row.compulsory-row.voluntary),cents(row.endBalance));
    }
  }
});

test('specific income starts on the selected year, and different years compound in chronological order',()=>{
  const rows=buildIndexedProjection({ ...example, startingDebt:450000,wageGrowth:4,indexationRate:0,maxYears:6 },{
    incomeChanges:[{year:2030,income:200000},{year:2027,income:100000}],
    promotions:[{year:2028,percent:20}],
    reductions:[{year:2029,percent:10}],
    voluntary:[{year:2030,amount:1500}],
  });
  // 100000 + ordinary growth in 2028, then a 20% raise;
  // 2029 gets ordinary growth and a 10% reduction;
  // 2030 replaces that trajectory without another 4% until 2031.
  assert.deepEqual(rows.map(r=>cents(r.repaymentIncome)),[7000000,10000000,12480000,11681280,20000000,20800000]);
  assert.equal(rows[4].voluntary,1500);
  // Hand-derived statutory slices: 2030 uses 78,559 / 146,565;
  // 2031 uses 80,994 / 151,109 from the unrounded AWE ratio.
  assert.equal(cents(rows[4].compulsory),1928485);
  assert.equal(cents(rows[5].compulsory),2018872);
  assert.equal(cents(rows[4].startBalance-20784.85),cents(rows[4].endBalance));
});

test('career break gates income while evolving the underlying pay across both boundaries',()=>{
  const rows=buildIndexedProjection({
    ...example,startingDebt:450000,indexationRate:0,wageGrowth:5,maxYears:6,
  }, {
    breaks:[{startYear:2027,duration:2}],
    incomeChanges:[{year:2027,income:100000},{year:2028,income:120000}],
    promotions:[{year:2030,percent:10}],
    voluntary:[{year:2028,amount:2500}],
  });
  assert.deepEqual(rows.map(r=>r.isBreak),[false,true,true,false,false,false]);
  assert.deepEqual(rows.map(r=>cents(r.baselineIncome)),[7000000,10000000,12000000,12600000,14553000,15280650]);
  assert.deepEqual(rows.map(r=>cents(r.repaymentIncome)),[7000000,0,0,12600000,14553000,15280650]);
  assert.deepEqual(rows.slice(1,3).map(r=>r.compulsory),[0,0]);
  assert.equal(rows[2].voluntary,2500);
  const ordinary=buildIndexedProjection({...example,startingDebt:450000,indexationRate:0,wageGrowth:5,maxYears:4},{
    breaks:[{startYear:2027,duration:2}],incomeChanges:[{year:2027,income:100000}]
  });
  assert.deepEqual(ordinary.map(r=>cents(r.baselineIncome)),[7000000,10000000,10500000,11025000]);
  assert.deepEqual(ordinary.map(r=>cents(r.repaymentIncome)),[7000000,0,0,11025000]);
});

test('legacy competing events preserve original results; corrected model never silently picks one',()=>{
  // Independently verified reproduction: 70,000 x 1.20 x .90 = 75,600;
  // 15% x (75,600 - 69,528) = 910.80; 50,000 + 1,400 - 910.80 = 50,489.20.
  const legacy=new URLSearchParams({e:JSON.stringify([
    {t:'p',y:2026,pct:20}, {t:'r',y:2026,pct:10},
  ])});
  const {events,invalid}=getSharedEvents(legacy);
  assert.equal(invalid,0);
  const [oldRow]=buildProjection(example,events);
  assert.equal(oldRow.taxableIncome,75600);
  assert.equal(cents(oldRow.compulsory),91080);
  assert.equal(cents(oldRow.endBalance),5048920);
  assert.deepEqual(findIncomeConflicts(events).map(({year,events})=>[year,events.map(({kind,index})=>[kind,index])]),[
    [2026,[['promotion',0],['reduction',0]]],
  ]);
  assert.throws(()=>buildIndexedProjection(example,events),/Conflicting years.*2026/);
  assert.throws(()=>buildShareUrl({...example,projectionModel:'indexed'},events),/Conflicting years/);
  const [explicitReplacement]=buildIndexedProjection(example,{...events,promotions:[],reductions:[],incomeChanges:[{year:2026,income:90000}]});
  assert.equal(explicitReplacement.repaymentIncome,90000);
  assert.equal(cents(explicitReplacement.compulsory),307080);
  assert.equal(cents(buildIndexedProjection(example,{...events,promotions:[],reductions:[]})[0].compulsory),7080);
});

test('every competing event pairing is rejected at calculation validation, including same type',()=>{
  const year=2027;
  const p={year,percent:15},r={year,percent:22},i={year,income:90000},i2={year,income:80000};
  for(const events of [
    {promotions:[p,p]},{reductions:[r,r]},{incomeChanges:[i,i2]},
    {promotions:[p],reductions:[r]}, {incomeChanges:[i],promotions:[p]}, {incomeChanges:[i],reductions:[r]},
  ]) assert.throws(()=>buildIndexedProjection(example,events),/Conflicting years.*2027/);
  assert.deepEqual(findIncomeConflicts({
    incomeChanges:[{year:2031,income:90000},i,{year:2031,income:30000}],
    promotions:[p],
  }).map(group=>group.year),[2027,2031]);
  for(const income of ['','3xyz',-1,NaN,500001,null])
    assert.throws(()=>buildIndexedProjection(example,{incomeChanges:[{year,income}]}),/New annual repayment income/);
});

test('specific zero income and a future first year do not receive hidden growth',()=>{
  const rows=buildIndexedProjection({...example,firstYear:2030,maxYears:4},{
    incomeChanges:[{year:2031,income:0},{year:2032,income:100000}],
  });
  assert.deepEqual(rows.map(r=>cents(r.repaymentIncome)),[7000000,0,10000000,10310000]);
  assert.equal(rows[0].thresholds.lower,78559);
  assert.equal(rows[0].compulsory,0);
  assert.equal(rows[1].compulsory,0);
  assert.throws(()=>buildIndexedProjection(example,{incomeChanges:[{year:2076,income:60000}]}),/Event year/);
});

test('release scenario roundtrips through a private fragment including specific years, cents and zero',()=>{
  const inputs={...example,projectionModel:'indexed',thresholdGrowth:2.75};
  const originalEvents={
    ...noEvents,
    incomeChanges:[{year:2028,income:0},{year:2035,income:200000.5}],
    promotions:[{year:2027,percent:20}],
    reductions:[{year:2026,percent:0}],
    breaks:[{startYear:2034,duration:2}],
    voluntary:[{year:2035,amount:1000},{year:2036,amount:0}],
  };
  const url=new URL(buildShareUrl(inputs,originalEvents));
  assert.equal(url.search,'');
  const params=getSharedPlanParams(url);
  const {events,invalid}=getSharedEvents(params);
  assert.equal(invalid,0);
  assert.deepEqual(events,originalEvents);
  assert.deepEqual(buildIndexedProjection({...example,...getSharedProjectionSettings(params)},events),buildIndexedProjection(inputs,originalEvents));
  assert.deepEqual(getSharedProjectionSettings(new URLSearchParams({v:'2',m:'indexed',r:HELP_REVIEW_RULESET,t:'3.1'})),{projectionModel:'indexed',thresholdGrowth:3.1});
  assert.throws(()=>buildShareUrl(example,originalEvents),/Recalculate/);
  params.set('v','2');
  assert.equal(getSharedEvents(params).events.incomeChanges.length,0);
  assert.throws(()=>getSharedProjectionSettings(params),/cannot reproduce/);
});

test('uncapped legacy overspend remains historical only, and corrected v3 caps the same scenario',()=>{
  const inputs={...example,startingDebt:1000};
  const events={voluntary:[{year:2026,amount:1500}]};
  assert.equal(buildProjection(inputs,events)[0].voluntary,1500);
  const [row]=buildIndexedProjection(inputs,events);
  assert.equal(row.voluntary,1000);
  assert.equal(row.voluntaryNotApplied,500);
  assert.equal(row.endBalance,0);
});

test('new guide example independently reconciles with the audited engine', () => {
  const lower=Number(67000n*310470n*1031n/(299180n*1000n));
  const expectedFirst=15*(70000-69528);
  const expectedNext=15*(72170-lower);
  const data=buildIndexedProjection({...example,thresholdGrowth:3.1}, noEvents);
  assert.equal(((69528-67000)/67000*100).toFixed(2),'3.77');
  assert.equal(lower,71683);
  assert.equal((Math.pow((1542.30+1562.40)/(1136.90+1145.70),1/10)*100-100).toFixed(1),'3.1');
  assert.equal(cents(data[0].compulsory),expectedFirst);
  assert.equal(cents(data[1].compulsory),expectedNext);
  assert.equal(expectedNext-expectedFirst,225);
  assert.equal(cents(data[0].indexation),140000);
  assert.equal(cents(data[0].endBalance-data[0].startBalance),132920);
});
