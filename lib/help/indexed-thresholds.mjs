/**
 * Review-only statutory HELP model. The public calculator has not adopted this.
 * FY keys are the calendar year starting on 1 July (2026 means 2026-27).
 * See docs/HELP-THRESHOLD-REVIEW.md for source/rounding evidence and limitations.
 */
export const HELP_REVIEW_RULESET = 'au-help-marginal-fy2026-v1-review';
export const DEFAULT_THRESHOLD_GROWTH_ASSUMPTION = 3.1; // Proposed, not approved.
export const FIRST_MARGINAL_FY = 2025;
export const LAST_PUBLISHED_FY = 2026;
export const LAST_MODELLED_FY = 2149;
const AWE_BASE_CENTS = 299180n; // May 2024 + November 2024, ABS all employees total earnings, original.
const AWE_ANCHOR_CENTS = 310470n; // May 2025 + November 2025, exact observed ratio.

const published = Object.freeze({
  2025: Object.freeze({lower:67000, upper:125000, crossover:179286, status:'published'}),
  2026: Object.freeze({lower:69528, upper:129717, crossover:186051, status:'published'}),
});

const safeNumber = (x, label, min, max) => {
  if ((typeof x !== 'number' && typeof x !== 'string') || (typeof x === 'string' && !x.trim())) {
    throw new TypeError(label + ' is required.');
  }
  const n = Number(x);
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new RangeError(label + ' must be between ' + min + ' and ' + max + '.');
  }
  return n;
};
const whole = (x, label, min, max) => {
  const n = safeNumber(x,label,min,max);
  if (!Number.isInteger(n)) throw new RangeError(label + ' must be a whole number.');
  return n;
};

export function validateThresholdGrowth(value=DEFAULT_THRESHOLD_GROWTH_ASSUMPTION) {
  const growth = safeNumber(value, 'Threshold growth', 0, 10);
  const basisPoints = Math.round(growth * 100);
  if (Math.abs(growth * 100 - basisPoints) > 1e-9) {
    throw new RangeError('Threshold growth allows at most two decimal places.');
  }
  return basisPoints / 100;
}

export function thresholdsForFY(fy, growth=DEFAULT_THRESHOLD_GROWTH_ASSUMPTION) {
  const year = whole(fy,'First year',FIRST_MARGINAL_FY,LAST_MODELLED_FY);
  const bp = Math.round(validateThresholdGrowth(growth)*100);
  if (published[year]) return published[year];
  // Statute indexes the original thresholds by AWE ratio, not last year's
  // rounded thresholds. Only floor the final rational product.
  const years = BigInt(year - LAST_PUBLISHED_FY);
  const numerator = AWE_ANCHOR_CENTS * BigInt(10000 + bp) ** years;
  const denominator = AWE_BASE_CENTS * 10000n ** years;
  const lower = Number((67000n * numerator) / denominator);
  const upper = Number((125000n * numerator) / denominator);
  if (!Number.isSafeInteger(lower) || !Number.isSafeInteger(upper)) {
    throw new RangeError('Thresholds are outside the supported model range.');
  }
  const crossover = Number((15n * BigInt(lower) + 2n * BigInt(upper) + 6n) / 7n);
  if(!Number.isSafeInteger(crossover)) throw new RangeError('Crossover is outside the supported model range.');
  return {lower,upper,crossover,status:'projected'};
}

export function calculateIndexedRepayment(income, thresholds) {
  if (!Number.isFinite(income) || income < 0) throw new RangeError('Repayment income must be finite and non-negative.');
  const {lower,upper} = thresholds;
  const first = Math.max(0, Math.min(income,upper) - lower);
  const second = Math.max(0, income-upper);
  return Math.min(income/10, (15*first+17*second)/100);
}

export function validateIndexedScenario(inputs, events={}) {
  const firstYear=whole(inputs.firstYear,'First year',FIRST_MARGINAL_FY,2100);
  const maxYears=whole(inputs.maxYears ?? 50,'Projection years',1,50);
  if (firstYear+maxYears-1 > LAST_MODELLED_FY) throw new RangeError('Projection extends beyond supported years.');
  const prepared={
    firstYear,maxYears,
    startingDebt:safeNumber(inputs.startingDebt,'Starting debt',0,500000),
    startingIncome:safeNumber(inputs.startingIncome,'Starting repayment income',0,500000),
    startingAge:whole(inputs.startingAge ?? 22,'Starting age',15,100),
    wageGrowth:safeNumber(inputs.wageGrowth ?? 3.1,'Personal repayment income growth',0,10),
    indexationRate:safeNumber(inputs.indexationRate ?? 2.8,'Debt indexation',0,10),
    thresholdGrowth:validateThresholdGrowth(inputs.thresholdGrowth),
  };
  const year=x=>whole(x,'Event year',firstYear,firstYear+maxYears-1);
  const prepare=(name,map)=>{
    const rows=events[name] ?? [];
    if (!Array.isArray(rows) || rows.length>100) throw new RangeError(name + ' must be an array of up to 100 items.');
    return rows.map(map);
  };
  return {inputs:prepared,events:{
    promotions:prepare('promotions',e=>({year:year(e?.year),percent:safeNumber(e?.percent,'Promotion increase',0,100)})),
    reductions:prepare('reductions',e=>({year:year(e?.year),percent:safeNumber(e?.percent,'Income reduction',0,100)})),
    voluntary:prepare('voluntary',e=>({year:year(e?.year),amount:safeNumber(e?.amount,'Voluntary amount',0,500000)})),
    breaks:prepare('breaks',e=>({startYear:year(e?.startYear),duration:whole(e?.duration,'Career break duration',1,50)})),
  }};
}
