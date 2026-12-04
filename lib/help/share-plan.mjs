import { HELP_REVIEW_RULESET, validateThresholdGrowth } from './indexed-thresholds.mjs';

const DEFAULT_ORIGIN = 'https://allthatsnext.com/hecs-debt-calculator';
const PLAN_KEYS = ['d','i','g','x','y','a','e','v'];

export function buildShareUrl(inputs, events, origin = DEFAULT_ORIGIN) {
  const params = new URLSearchParams();
  params.set('d', String(inputs.startingDebt));
  params.set('i', String(inputs.startingIncome));
  params.set('g', String(inputs.wageGrowth));
  params.set('x', String(inputs.indexationRate));
  params.set('y', String(inputs.firstYear));
  params.set('a', String(inputs.startingAge));
  if(inputs.projectionModel==='indexed'){
    params.set('v','2');
    params.set('m','indexed');
    params.set('r',HELP_REVIEW_RULESET);
    params.set('t',String(validateThresholdGrowth(inputs.thresholdGrowth)));
  }

  const encodedEvents = [
    ...events.promotions.map((event) => ({ t: 'p', y: Number(event.year), pct: Number(event.percent) })),
    ...events.voluntary.map((event) => ({ t: 'v', y: Number(event.year), amt: Number(event.amount) })),
    ...events.breaks.map((event) => ({ t: 'b', sy: Number(event.startYear), d: Number(event.duration) })),
    ...events.reductions.map((event) => ({ t: 'r', y: Number(event.year), pct: Number(event.percent) })),
  ];

  if (encodedEvents.length) params.set('e', JSON.stringify(encodedEvents));
  return `${origin}/#plan?${params.toString()}`;
}

export function getSharedPlanParams({ hash = '', search = '' }) {
  const fragment = hash.startsWith('#plan?') ? hash.slice('#plan?'.length) : '';
  const encodedPlan = fragment || search;
  if (!encodedPlan) return null;

  const params = new URLSearchParams(encodedPlan);
  return PLAN_KEYS.some(key=>params.has(key)) ? params : null;
}

export function getSharedProjectionSettings(params) {
  if (!params.has('v')) return {projectionModel:'legacy', thresholdGrowth:0};
  if (params.get('v') !== '2' || params.get('m') !== 'indexed' || params.get('r') !== HELP_REVIEW_RULESET || !params.has('t')) {
    throw new RangeError('This link uses a calculation version this calculator cannot reproduce.');
  }
  return {projectionModel:'indexed', thresholdGrowth:validateThresholdGrowth(params.get('t'))};
}

export function getSharedEvents(params) {
  const events={promotions:[],reductions:[],voluntary:[],breaks:[]};
  if(!params.has('e'))return {events,invalid:0};
  let records;
  try{records=JSON.parse(params.get('e'));}catch{return{events,invalid:1};}
  if(!Array.isArray(records)||records.length>400)return{events,invalid:1};
  const valid=(x,min,max,integer=false)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max&&(!integer||Number.isInteger(x));
  let invalid=0;
  for(const e of records){
    if(e?.t==='v'&&valid(e.y,2020,2149,true)&&valid(e.amt,.01,500000)&&events.voluntary.length<100)events.voluntary.push({year:e.y,amount:e.amt});
    else if(e?.t==='p'&&valid(e.y,2020,2149,true)&&valid(e.pct,.01,100)&&events.promotions.length<100)events.promotions.push({year:e.y,percent:e.pct});
    else if(e?.t==='r'&&valid(e.y,2020,2149,true)&&valid(e.pct,.01,100)&&events.reductions.length<100)events.reductions.push({year:e.y,percent:e.pct});
    else if(e?.t==='b'&&valid(e.sy,2020,2149,true)&&valid(e.d,1,50,true)&&events.breaks.length<100)events.breaks.push({startYear:e.sy,duration:e.d});
    else invalid++;
  }
  return {events,invalid};
}
