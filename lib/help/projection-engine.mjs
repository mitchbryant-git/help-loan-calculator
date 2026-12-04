import { calculateCompulsoryRepayment } from './repayment-engine.mjs';
import { calculateIndexedRepayment, thresholdsForFY, validateIndexedScenario } from './indexed-thresholds.mjs';

const number = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const eventYear = (event, key = 'year') => Number.parseInt(event[key], 10);

// Explicit opt-in so the existing calculator and legacy links are not silently migrated.
export function buildIndexedProjection(inputs, events = {}) {
  const validated = validateIndexedScenario(inputs, events);
  return project(validated.inputs, validated.events, true);
}

export function buildProjection(inputs, events = {}) {
  return project(inputs, events, false);
}

function project(inputs, events, indexed) {
  const promotions = events.promotions || [];
  const reductions = events.reductions || [];
  const incomeChanges = indexed ? events.incomeChanges : [];
  const voluntary = events.voluntary || [];
  const breaks = events.breaks || [];

  const data = [];
  let balance = Math.max(0, number(inputs.startingDebt));
  let baselineIncome = Math.max(0, number(inputs.startingIncome));
  let currentYear = number(inputs.firstYear, 2026);
  const wageGrowth = number(inputs.wageGrowth);
  const indexationRate = number(inputs.indexationRate);
  const startingAge = number(inputs.startingAge, 22);
  const maxYears = number(inputs.maxYears, 50);

  for (let yearsElapsed = 0; balance > (indexed ? 1e-9 : 0.01) && yearsElapsed < maxYears; yearsElapsed += 1) {
    const notes = [];
    // A fixed figure is already the income for this year, so only apply
    // ordinary growth in other years, even while a career break is active.
    const fixedIncome = incomeChanges.find((event) => eventYear(event) === currentYear);
    if (fixedIncome) {
      baselineIncome = fixedIncome.income;
      const formattedIncome = new Intl.NumberFormat('en-AU', {
        maximumFractionDigits: 2,
      }).format(fixedIncome.income);
      notes.push('New income: $' + formattedIncome);
    } else if (yearsElapsed > 0) {
      baselineIncome *= 1 + wageGrowth / 100;
    }

    promotions
      .filter((event) => eventYear(event) === currentYear)
      .forEach((event) => {
        baselineIncome *= 1 + number(event.percent) / 100;
        notes.push(`Promotion: +${event.percent}%`);
      });

    reductions
      .filter((event) => eventYear(event) === currentYear)
      .forEach((event) => {
        baselineIncome *= 1 - number(event.percent) / 100;
        notes.push(`Income Drop: -${event.percent}%`);
      });

    const activeBreak = breaks.find((event) => {
      const start = eventYear(event, 'startYear');
      return currentYear >= start && currentYear < start + number(event.duration);
    });

    const taxableIncome = activeBreak ? 0 : baselineIncome;
    if (activeBreak) notes.push('Work Break');

    const voluntaryRequested = voluntary
      .filter((event) => eventYear(event) === currentYear)
      .reduce((total, event) => total + number(event.amount), 0);

    const startBalance = balance;
    const voluntaryRepayment = indexed ? Math.min(voluntaryRequested, startBalance) : voluntaryRequested;
    let currentBalance = Math.max(0, balance - voluntaryRepayment);
    const thresholds = indexed ? thresholdsForFY(currentYear, inputs.thresholdGrowth) : null;
    const indexation = currentBalance * (indexationRate / 100);
    currentBalance += indexation;

    const compulsory = activeBreak
      ? 0
      : Math.min(thresholds ? calculateIndexedRepayment(taxableIncome, thresholds) : calculateCompulsoryRepayment(taxableIncome), currentBalance);

    currentBalance = Math.max(0, currentBalance - compulsory);

    data.push({
      year: currentYear,
      age: startingAge ? startingAge + yearsElapsed : null,
      baselineIncome,
      taxableIncome,
      compulsory,
      voluntary: voluntaryRepayment,
      indexation,
      startBalance,
      endBalance: currentBalance,
      isBreak: Boolean(activeBreak),
      ...(indexed ? {
        repaymentIncome: taxableIncome,
        thresholds,
        voluntaryRequested,
        voluntaryNotApplied: voluntaryRequested - voluntaryRepayment,
      } : {}),
      notes,
    });

    balance = currentBalance;
    currentYear += 1;
  }

  return data;
}
