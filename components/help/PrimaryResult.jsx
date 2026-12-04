import { Target } from 'lucide-react';
import { formatCurrency } from '../../lib/hecsRates';
import { formatFinancialYear } from './financialYear';
import { PrecisionHeading } from './PrecisionHousing';

export default function PrimaryResult({
  isDebtFree, finalYear, firstYear, finalAge, totalPaid, totalIndexation, startingDebt,
  remainingBalance, firstRow, thresholdGrowth, wageGrowth, indexationRate, projectionModel, onUpgradeLegacy, resultError, shareNotice,
}) {
  const years = finalYear - firstYear + 1;
  const debt = Number(startingDebt);
  const showSplit = isDebtFree && debt > 0 && totalPaid > 0 && totalIndexation >= 0
    && Math.abs(totalPaid - debt - totalIndexation) < 0.01;
  const startingShare = showSplit ? Math.min(100, debt / totalPaid * 100) : 0;

  return (
    <section className="primary-result precision-housing precision-housing--mint" aria-labelledby="primary-result-title">
      <PrecisionHeading title="Your payoff summary" id="primary-result-title" icon={Target}
        extra={<span className="precision-projection-chip">Projection</span>} />
      <div className="precision-result-body">
        {shareNotice ? <p className="precision-estimate-note" role="status">{shareNotice}</p> : null}
        {projectionModel === 'legacy' ? <p className="precision-estimate-note">Original shared plan: HELP thresholds are frozen at 2026–27. <button type="button" onClick={onUpgradeLegacy} className="font-bold underline">Recalculate with updated rules</button></p> : null}
        {resultError ? <p className="precision-estimate-note" role="alert">Projection not available. {resultError}</p> : <>
        <div className="precision-result-grid">
          <div className="precision-duration"><p>{isDebtFree ? 'Loan paid off in' : debt > 0 ? 'Last year modelled' : 'Projected duration'}</p>
            <strong>{isDebtFree ? `${years} ${years === 1 ? 'year' : 'years'}` : debt > 0 ? formatFinancialYear(finalYear) : 'No debt'}</strong>
          </div>
          {isDebtFree ? (
            <div className="precision-estimated-fy">
              <span>Estimated payoff:</span>
              <strong>{formatFinancialYear(finalYear)}</strong>
              {finalAge ? <span>at about age <b>{finalAge}</b>.</span> : null}
            </div>
          ) : (
            <p className="precision-estimated-fy precision-result-limit">{debt > 0
              ? `Not cleared in the modelled period. About ${formatCurrency(remainingBalance)} remains${finalAge ? ` at age ${finalAge}` : ''}.`
              : 'There is no balance to project.'}</p>
          )}
          <dl className="precision-cost-readout">
            <div><dt>Total repaid</dt><dd>{formatCurrency(totalPaid)}</dd></div>
            <div><dt>Indexation</dt><dd>{formatCurrency(totalIndexation)}</dd></div>
          </dl>
        </div>
        {showSplit ? (
          <div className="precision-split">
            <div className="precision-split-track" aria-hidden="true">
              <span style={{ width: `${startingShare}%` }} /><span style={{ width: `${100 - startingShare}%` }} />
            </div>
            <div className="precision-split-labels"><span>Starting debt <b>{formatCurrency(debt)}</b></span><span>Indexation <b>{formatCurrency(totalIndexation)}</b></span></div>
          </div>
        ) : null}
        {isDebtFree ? <p className="precision-result-helper">Change an assumption or life event to see how the path moves.</p> : null}
        {projectionModel === 'indexed' ? <p className="precision-estimate-note">Annual assumptions: income +{wageGrowth}%, thresholds +{thresholdGrowth}%, debt indexation {indexationRate}%. {firstRow?.thresholds ? <>The first-year repayment threshold is {formatCurrency(firstRow.thresholds.lower)} ({firstRow.thresholds.status}).</> : null}</p> : null}
        <p className="precision-estimate-note">Estimate only. Actual repayment income and future government settings may differ. Figures are in the dollars of each modelled year, not today’s dollars.</p>
        </>}
      </div>
    </section>
  );
}
