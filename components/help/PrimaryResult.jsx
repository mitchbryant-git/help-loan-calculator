import { Target } from 'lucide-react';
import { formatCurrency } from '../../lib/hecsRates';
import { formatFinancialYear } from './financialYear';
import { PrecisionHeading } from './PrecisionHousing';
import './payoff-summary.css';

const preciseCurrency = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });
const cents = (value) => preciseCurrency.format(value);

function FirstYearDetail({ row, wageGrowth, thresholdGrowth, clears, firstYearOnly }) {
  const change = row.endBalance - row.startBalance;
  const grows = change > 0.005;
  const falls = change < -0.005;
  const thresholdsMatch = Math.abs(Number(wageGrowth) - Number(thresholdGrowth)) < 0.05;
  let explanation;
  if (grows && row.isBreak) {
    explanation = 'This year is part of a career break. Modelled repayment income is zero, and indexation added more than you repaid.';
  } else if (grows && row.taxableIncome <= row.thresholds.lower) {
    explanation = 'Your first-year repayment income is at or below the threshold, so there is no compulsory repayment. Indexation added more than you repaid.';
  } else if (grows) {
    explanation = 'Your first-year repayments are less than the indexation added.';
  } else if (clears && firstYearOnly) {
    explanation = 'This estimate clears your debt in the first financial year.';
  } else if (falls) {
    explanation = 'Your first-year repayments exceed the indexation added, so your balance falls.';
  } else {
    explanation = 'Your balance stays about the same in the first financial year.';
  }

  return (
    <details className="payoff-detail">
      <summary>How this result was calculated</summary>
      <p>{explanation}{grows && thresholdsMatch ? ' With the same income and future threshold growth rates, the gap stays roughly the same in relative terms unless your income changes separately.' : ''}</p>
      <dl aria-label="First financial year">
        <div><dt>Starting balance</dt><dd>{cents(row.startBalance)}</dd></div>
        <div><dt>Repayment income</dt><dd>{cents(row.taxableIncome)}</dd></div>
        <div><dt>Minimum repayment threshold ({row.thresholds.status === 'published' ? 'published' : 'estimated'})</dt><dd>{formatCurrency(row.thresholds.lower)}</dd></div>
        <div><dt>Compulsory repayment</dt><dd>{cents(row.compulsory)}</dd></div>
        {row.voluntary > 0 ? <div><dt>Voluntary repayment</dt><dd>{cents(row.voluntary)}</dd></div> : null}
        <div><dt>Indexation added</dt><dd>{cents(row.indexation)}</dd></div>
        <div><dt>{grows ? 'Debt increased by' : falls ? 'Debt decreased by' : 'Change in debt'}</dt><dd>{cents(Math.abs(change))}</dd></div>
        <div><dt>Closing balance</dt><dd>{cents(row.endBalance)}</dd></div>
      </dl>
      <p>Future thresholds use your selected <strong>{thresholdGrowth}%</strong> assumption. <a href="#method-title">See assumptions and sources.</a></p>
    </details>
  );
}

function CostFigure({ label, value }) {
  const formatted = formatCurrency(value);
  return <div><dt>{label}</dt><dd data-long-value={formatted.length >= 8 ? '' : undefined} style={{ '--payoff-value-length': formatted.length }}>{formatted}</dd></div>;
}

export default function PrimaryResult({
  isDebtFree, finalYear, firstYear, finalAge, totalPaid, totalIndexation, startingDebt,
  remainingBalance, firstRow, thresholdGrowth, wageGrowth, projectionModel, onUpgradeLegacy, resultError, shareNotice,
}) {
  const years = finalYear - firstYear + 1;
  const debt = Number(startingDebt);
  const horizon = !isDebtFree && debt > 0;
  const showSplit = isDebtFree && debt > 0 && totalPaid > 0 && totalIndexation >= 0
    && Math.abs(totalPaid - debt - totalIndexation) < 0.01;
  const startingShare = showSplit ? Math.min(100, debt / totalPaid * 100) : 0;

  return (
    <section className="primary-result precision-housing precision-housing--mint" aria-labelledby="primary-result-title">
      <PrecisionHeading title="Your payoff summary" id="primary-result-title" icon={Target}
        extra={<span className="precision-projection-chip">Projection</span>} />
      <div className="precision-result-body">
        {shareNotice ? <p className="precision-estimate-note" role="status">{shareNotice}</p> : null}
        {projectionModel === 'legacy' ? <p className="precision-estimate-note">Reference only: this shared plan uses the previous model, with HELP thresholds frozen at 2026-27. Recalculate before relying on or resharing the result. <button type="button" onClick={onUpgradeLegacy} className="font-bold underline">Recalculate with updated rules</button></p> : null}
        {resultError ? <p className="precision-estimate-note" role="alert">Projection not available. {resultError}</p> : <>
        <div className="precision-result-grid">
          <div className="precision-duration"><p>{isDebtFree ? 'Loan paid off in' : horizon ? 'Not paid off within' : 'Projected duration'}</p>
            <strong>{isDebtFree ? years + (years === 1 ? ' year' : ' years') : horizon ? '50 years' : 'No debt'}</strong>
          </div>
          {isDebtFree ? (
            <div className="precision-estimated-fy">
              <span>Estimated payoff:</span>
              <strong>{formatFinancialYear(finalYear)}</strong>
              {finalAge ? <span>at about age <b>{finalAge}</b>.</span> : null}
            </div>
          ) : horizon ? (
            <div className="precision-estimated-fy precision-result-limit payoff-horizon-balance">
              <span>Estimated debt still owing</span>
              <strong>{formatCurrency(remainingBalance)}</strong>
              <span>at the end of FY <b>{formatFinancialYear(finalYear)}</b>.</span>
            </div>
          ) : <p className="precision-estimated-fy precision-result-limit">There is no balance to project.</p>}
          <dl className="precision-cost-readout">
            <CostFigure label="Total repaid" value={totalPaid} />
            <CostFigure label="Indexation" value={totalIndexation} />
          </dl>
        </div>
        {showSplit ? (
          <div className="precision-split">
            <div className="precision-split-track" aria-hidden="true">
              <span style={{ width: startingShare + '%' }} /><span style={{ width: (100 - startingShare) + '%' }} />
            </div>
            <div className="precision-split-labels"><span>Starting debt <b>{formatCurrency(debt)}</b></span><span>Indexation <b>{formatCurrency(totalIndexation)}</b></span></div>
          </div>
        ) : null}
        {isDebtFree ? <p className="precision-result-helper">Change an assumption or life event to see how the path moves.</p> : null}
        <p className="precision-estimate-note">Estimate only. Actual repayment income and future government settings may differ.</p>
        {projectionModel === 'indexed' && firstRow?.thresholds ? (
          <FirstYearDetail row={firstRow} wageGrowth={wageGrowth} thresholdGrowth={thresholdGrowth}
            clears={isDebtFree} firstYearOnly={years === 1} />
        ) : null}
        </>}
      </div>
    </section>
  );
}
