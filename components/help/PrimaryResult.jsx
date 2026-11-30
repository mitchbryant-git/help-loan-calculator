import { Target } from 'lucide-react';
import { formatCurrency } from '../../lib/hecsRates';
import { formatFinancialYear } from './financialYear';
import { PrecisionHeading } from './PrecisionHousing';

export default function PrimaryResult({
  isDebtFree, finalYear, firstYear, finalAge, totalPaid, totalIndexation, startingDebt,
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
        <div className="precision-result-grid">
          <div className="precision-duration"><p>{isDebtFree ? 'Loan paid off in' : 'Projected duration'}</p>
            <strong>{isDebtFree ? `${years} ${years === 1 ? 'year' : 'years'}` : debt > 0 ? '50+ years' : 'No debt'}</strong>
          </div>
          {isDebtFree ? (
            <div className="precision-estimated-fy">
              <span>Estimated payoff:</span>
              <strong>{formatFinancialYear(finalYear)}</strong>
              {finalAge ? <span>at about age <b>{finalAge}</b>.</span> : null}
            </div>
          ) : (
            <p className="precision-estimated-fy precision-result-limit">{debt > 0
              ? 'The model does not clear the loan within 50 years. Try adjusting income growth or exploring life-event scenarios.'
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
        <p className="precision-estimate-note">Estimate only. Actual repayment income and future government settings may differ.</p>
      </div>
    </section>
  );
}
