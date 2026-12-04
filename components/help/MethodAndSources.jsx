import { PrecisionHeading } from './PrecisionHousing';
import './methodChamfers.css';
import { ChartLine, ExternalLink, FileCheck2, Flag, ShieldCheck, SlidersHorizontal } from 'lucide-react';

import {
  ATO_INDEXATION_URL,
  ATO_RATES_URL,
  FINANCIAL_YEAR,
  REPAYMENT_BANDS,
  STUDY_ASSIST_REPAYMENTS_URL,
} from '../../lib/hecsRates';

const sources = [
  {
    label: 'Study Assist',
    title: 'StudyAssist: Loan repayments',
    href: STUDY_ASSIST_REPAYMENTS_URL,
    detail: '2026-27 threshold and marginal repayment formula',
  },
  {
    label: 'ATO',
    title: 'ATO: Repayment thresholds and rates',
    href: ATO_RATES_URL,
    detail: 'Official current and historical repayment rules',
  },
  {
    label: 'ATO',
    title: 'ATO: Indexation rates',
    href: ATO_INDEXATION_URL,
    detail: 'Official annual study-loan indexation history',
  },
  {
    label: 'Act',
    title: 'HELP repayment threshold legislation',
    href: 'https://www.legislation.gov.au/C2004A01234/latest/text',
    detail: 'Annual threshold adjustments and repayment calculation rules.',
  },
  {
    label: 'ABS',
    title: 'Average Weekly Earnings, Australia',
    href: 'https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/average-weekly-earnings-australia/nov-2025',
    detail: 'Historical earnings data behind our threshold growth assumption.',
  },
  {
    label: 'ATO',
    title: 'When you must repay your loan',
    href: 'https://www.ato.gov.au/individuals-and-families/study-and-training-support-loans/when-must-you-repay-your-loan',
    detail: 'Repayment income and annual threshold adjustments.',
  },
];

function TechnicalDetails() {
  return (
    <details className="mt-4 border-t border-white/10 pt-3 font-instrument text-xs leading-relaxed text-white/75">
      <summary className="cursor-pointer font-bold text-white">More about the assumptions and timing</summary>
      <ul className="mt-3 space-y-2">
        <li>Debt indexation applies on 1 June to eligible debt that has been unpaid for more than 11 months. The actual annual rate is the lower of CPI or the Wage Price Index. The default of 2.8% is the 1 June 2026 rate, not a forecast.</li>
        <li>A financial year runs from 1 July to 30 June. The ATO assesses compulsory repayments after you lodge your tax return. Amounts withheld from your pay do not immediately reduce your HELP balance. A projected payoff financial year is not a guarantee that the balance will be cleared by 30 June.</li>
        <li>Repayment income can include reportable fringe benefits, total net investment losses, reportable super contributions and relevant exempt foreign employment income.</li>
        <li>We estimate future bands using sections 154-20 and 154-25 of the Higher Education Support Act 2003. We use the projected change in average weekly earnings to adjust the original thresholds and round each threshold down to a whole dollar. We do not compound a threshold already rounded in a previous year.</li>
        <li>The 3.1% default uses the original national all-employees total earnings series for persons in ABS Table 3, pinned to the November 2025 release. We average May and November observations: $1,136.90 and $1,145.70 in 2015 (average $1,141.30); $1,542.30 and $1,562.40 in 2025 (average $1,552.35). The ten-year compound annual growth rate is (1,552.35 ÷ 1,141.30) raised to the power of 1/10, minus 1: 3.1238%, rounded to 3.1%. This is a planning assumption, not an official forecast. A new ABS release does not automatically change this default.</li>
      </ul>
    </details>
  );
}

export default function MethodAndSources({ indexationRate, wageGrowth, thresholdGrowth, projectionModel }) {
  const legacy = projectionModel === 'legacy';
  const incomeRate = Number.isFinite(wageGrowth) ? ' (' + wageGrowth + '% annually)' : '';
  const thresholdRate = Number.isFinite(thresholdGrowth) ? ' (' + thresholdGrowth + '% annually)' : '';
  const debtRate = Number.isFinite(indexationRate) ? ' (' + indexationRate + '% annually)' : '';
  const thresholdMethod = legacy
    ? 'This old shared estimate uses the 2026–27 bands for every year. Recalculate to use the updated method.'
    : 'Published repayment thresholds are used where available, with future thresholds estimated using your selected threshold growth rate' + thresholdRate + '.';
  return (
    <section className="precision-housing precision-housing--mint precision-method" style={{ '--card-accent': 'var(--mb-mint)' }} aria-labelledby="method-title">
      <PrecisionHeading title="How this estimate works" id="method-title" icon={FileCheck2} detail="Transparent by design" />
      <div className="precision-insert precision-method-insert">
      <div className="grid gap-6 p-4 lg:grid-cols-[1.05fr_0.95fr] lg:p-5">
        <div>
          <h3 className="precision-method-subheading">From your numbers to your projection</h3>
          <ol className="precision-method-steps">
            {[
              [SlidersHorizontal, 'Start with your inputs', 'The projection begins with your expected HELP balance, repayment income, first working financial year and age.'],
              [ChartLine, 'Project each financial year', 'Your income changes according to your selected income growth rate' + incomeRate + ' and life events. ' + thresholdMethod + ' The model applies voluntary repayments, debt indexation' + debtRate + ' and estimated compulsory repayments.'],
              [Flag, 'Follow your repayment timeline', 'The projection continues until your balance reaches zero or the 50-year model limit is reached. Results show your estimated repayment journey, including any balance remaining at the end.'],
            ].map(([Icon, title, copy]) => (
              <li key={title} className="flex gap-3">
                <span className="precision-method-step-key"><Icon size={17} aria-hidden="true" /></span>
                <div>
                  <h3 className="precision-method-step-title">{title}</h3>
                  <p className="mt-1 font-instrument text-sm leading-relaxed text-[var(--mb-muted)]">{copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="precision-method-assumptions p-5 text-white sm:p-6" aria-label="Model assumptions">
          <div className="flex items-center gap-2 text-[var(--mb-yellow)]">
            <ShieldCheck size={18} aria-hidden="true" />
            <h3 className="font-impact text-[10px] uppercase tracking-[0.12em]">Important assumptions</h3>
          </div>
          <ul className="mt-4 space-y-3 font-instrument text-sm leading-relaxed text-white/68">
            <li>{legacy ? thresholdMethod : 'Published repayment thresholds are used for supported known financial years. Future thresholds are estimated using your selected annual threshold growth rate.'}</li>
            <li>{legacy ? 'Income growth and debt indexation are separate, adjustable planning assumptions. Actual rates will vary over time.' : 'Income growth, repayment threshold growth and debt indexation are separate, adjustable planning assumptions. Actual rates will vary over time.'}</li>
            <li>The projection assumes the current repayment system continues. Government policy and repayment rates may change.</li>
            <li>All amounts are shown in the dollars of the financial year being modelled, without adjusting for purchasing power.</li>
            <li>Timing is simplified to one annual cycle. Voluntary repayments are modelled before indexation, followed by estimated compulsory repayments. Actual repayment and credit dates may differ.</li>
            <li>Repayment income can include more than your salary.</li>
            <li>Projections cover a maximum of 50 years. Any remaining balance at the end does not establish when, or whether, your debt will ultimately be cleared.</li>
          </ul>
          <p className="mt-5 border-t border-white/10 pt-4 font-instrument text-xs leading-relaxed text-white/72">
            Educational estimate only. Not personal financial, legal or tax advice. Confirm your circumstances and the latest rules with the ATO.
          </p>
          <TechnicalDetails />
        </aside>
      </div>

      <div className="border-t border-black/10 p-5 sm:p-6 lg:p-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-impact text-[9px] uppercase tracking-[0.12em] text-[var(--mb-sky-deep)]">Current calculation rules</p>
            <h3 className="mt-1 font-anybody text-xl font-extrabold tracking-[-0.03em] text-[var(--mb-ink)]">{FINANCIAL_YEAR} repayment bands</h3>
          </div>
          <span className="font-instrument text-xs text-[var(--mb-muted)]">Checked 4 December 2026</span>
        </div>

        <div className="precision-band-frame">
          <table className="precision-band-table">
            <thead><tr><th scope="col">Repayment income</th><th scope="col">Repayment calculation</th></tr></thead>
            <tbody>{REPAYMENT_BANDS.map((band) => (
              <tr key={band.id}><th scope="row">{band.rangeLabel}</th><td>{band.calcLabel}</td></tr>
            ))}</tbody>
          </table>
        </div>

        <p className="mt-3 font-instrument text-xs text-[var(--mb-muted)]">The table uses the statutory marginal slices. The ATO’s published 2026–27 example uses a $9,028 base; the statutory calculation retains $9,028.35. This model is an estimate, not an ATO assessment.</p>
        <div className="precision-sources-title"><h3>Official sources</h3><p>Check the latest rules directly.</p></div>
        <div className="precision-source-grid">
          {sources.map((source) => (
            <a
              key={source.href}
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="precision-source-key"
            >
              <span className="precision-source-label" aria-hidden="true">{source.label === 'Study Assist' ? <span>Study<br />Assist</span> : source.label}</span>
              <span className="precision-guide-copy"><strong>{source.title}</strong><span>{source.detail}</span></span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ))}
        </div>

        <p className="mt-6 font-instrument text-[11px] leading-relaxed text-[var(--mb-muted)]">
          To the extent permitted by law, Mitch Bryant accepts no responsibility for loss arising from reliance on this estimate. Actual compulsory repayments are determined by the ATO after your tax return is lodged.
        </p>
      </div>
      </div>
    </section>
  );
}
