import { Info, Target } from 'lucide-react';
import { formatCurrency } from '../../lib/hecsRates';
import { formatFinancialYear } from './financialYear';
import { PrecisionHeading } from './PrecisionHousing';

const preciseCurrency = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });
const cents = (value) => preciseCurrency.format(value);

function FirstYearInsight({ row, wageGrowth, thresholdGrowth, clears, firstYearOnly }) {
  const change = row.endBalance - row.startBalance;
  const grows = change > 0.005;
  const falls = change < -0.005;
  const thresholdsMatch = Math.abs(Number(wageGrowth) - Number(thresholdGrowth)) < 0.05;
  let explanation;
  if (grows && row.isBreak) {
    explanation = 'This financial year is part of a career break. Modelled repayment income is zero, and indexation added more than you repaid.';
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
    <aside className="precision-threshold-insight" aria-label="Why this result happens">
      <h3><span className="precision-insight-icon"><Info size={13} aria-hidden="true" /></span>{grows ? 'Why your debt grows' : 'How your repayments stack up'}</h3>
      <p>{explanation}{grows && thresholdsMatch ? ' With the same income and future threshold growth rates, the gap stays roughly the same in relative terms unless your income changes separately.' : ''}{grows || falls ? ' Your debt ' + (grows ? 'increases' : 'decreases') + ' by ' + cents(Math.abs(change)) + ' that year.' : ''}{grows && !clears ? ' Under these settings, your debt does not clear within 50 years.' : ''}</p>
      <dl className="precision-insight-figures" aria-label="First financial year">
        <div><dt>First-year compulsory repayment</dt><dd>{cents(row.compulsory)}</dd></div>
        <div className="precision-insight-indexation"><dt>First-year indexation</dt><dd>{cents(row.indexation)}</dd></div>
        {row.voluntary > 0 ? <div><dt>First-year voluntary repayment</dt><dd>{cents(row.voluntary)}</dd></div> : null}
      </dl>
      <details className="precision-insight-details">
        <summary>How repayment thresholds work</summary>
        <p>For your first financial year, compulsory repayments start above <strong>{formatCurrency(row.thresholds.lower)}</strong> ({row.thresholds.status === 'published' ? 'published' : 'estimated'}). Your income and the threshold may grow at different rates. Repayments are based on your repayment income, not simply on your salary.</p>
        <p>Future thresholds use your selected <strong>{thresholdGrowth}%</strong> assumption. <a href="#method-title">See assumptions and sources.</a></p>
      </details>
    </aside>
  );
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
        <div className={horizon ? 'precision-result-grid precision-result-grid--horizon' : 'precision-result-grid'}>
          <div className="precision-duration"><p>{isDebtFree ? 'Loan paid off in' : horizon ? 'Not paid off within' : 'Projected duration'}</p>
            <strong>{isDebtFree ? `${years} ${years === 1 ? 'year' : 'years'}` : horizon ? '50 years' : 'No debt'}</strong>
          </div>
          {isDebtFree ? (
            <div className="precision-estimated-fy">
              <span>Estimated payoff:</span>
              <strong>{formatFinancialYear(finalYear)}</strong>
              {finalAge ? <span>at about age <b>{finalAge}</b>.</span> : null}
            </div>
          ) : (
            horizon ? <div className="precision-estimated-fy precision-result-limit">
              <span>Last financial year modelled</span>
              <strong>{formatFinancialYear(finalYear)}</strong>
              {finalAge ? <span>Age <b>{finalAge}</b> (not a payoff date).</span> : null}
            </div> : <p className="precision-estimated-fy precision-result-limit">There is no balance to project.</p>
          )}
          <dl className="precision-cost-readout">
            <div><dt>Total repaid</dt><dd>{formatCurrency(totalPaid)}</dd></div>
            <div><dt>Indexation</dt><dd>{formatCurrency(totalIndexation)}</dd></div>
          </dl>
        </div>
        {horizon ? (
          <div className="precision-remaining-panel">
            <span>Estimated debt still owing</span><strong>{formatCurrency(remainingBalance)}</strong>
            <small>Future dollars at the end of the 50-year projection</small>
          </div>
        ) : null}
        {showSplit ? (
          <div className="precision-split">
            <div className="precision-split-track" aria-hidden="true">
              <span style={{ width: `${startingShare}%` }} /><span style={{ width: `${100 - startingShare}%` }} />
            </div>
            <div className="precision-split-labels"><span>Starting debt <b>{formatCurrency(debt)}</b></span><span>Indexation <b>{formatCurrency(totalIndexation)}</b></span></div>
          </div>
        ) : null}
        {isDebtFree ? <p className="precision-result-helper">Change an assumption or life event to see how the path moves.</p> : null}
        {projectionModel === 'indexed' && firstRow?.thresholds ? (
          <FirstYearInsight row={firstRow} wageGrowth={wageGrowth} thresholdGrowth={thresholdGrowth}
            clears={isDebtFree} firstYearOnly={years === 1} />
        ) : null}
        <p className="precision-estimate-note">Planning estimate only. Future thresholds, debt indexation and repayment income may differ.</p>
        </>}
      </div>
    </section>
  );
}
