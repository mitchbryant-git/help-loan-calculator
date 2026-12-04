import { PrecisionHeading } from './PrecisionHousing';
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
    label: 'Act',
    title: 'Higher Education Support Act 2003',
    href: 'https://www.legislation.gov.au/C2004A01234/latest/text',
    detail: 'HELP repayment and threshold indexation, sections 154-20 and 154-25',
  },
  {
    label: 'ABS',
    title: 'ABS: Average Weekly Earnings',
    href: 'https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/average-weekly-earnings-australia/nov-2025',
    detail: 'Table 3 earnings series used to estimate future threshold growth',
  },
  {
    label: 'Study Assist',
    title: 'Study Assist: Loan repayments',
    href: STUDY_ASSIST_REPAYMENTS_URL,
    detail: '2026–27 threshold and marginal repayment formula',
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
];

export default function MethodAndSources({ indexationRate, wageGrowth, thresholdGrowth, projectionModel }) {
  return (
    <section className="precision-housing precision-housing--mint precision-method" style={{ '--card-accent': 'var(--mb-mint)' }} aria-labelledby="method-title">
      <PrecisionHeading title="How this estimate works" id="method-title" icon={FileCheck2} detail="Transparent by design" />
      <div className="precision-insert precision-method-insert">
      <div className="grid gap-6 p-4 lg:grid-cols-[1.05fr_0.95fr] lg:p-5">
        <div>
          <h3 className="precision-method-subheading">From your numbers to your projection</h3>
          <ol className="precision-method-steps">
            {[
              [SlidersHorizontal, 'Start with your inputs', 'Start with the HELP balance and repayment income you expect in your chosen first financial year.'],
              [ChartLine, 'Project each financial year', `Income grows by your chosen ${wageGrowth}% assumption. Extra repayments and life events are applied, then ${indexationRate}% indexation and the estimated compulsory repayment.`],
              [Flag, 'Stop when the balance reaches zero', 'The table and timeline show the resulting annual path for up to 50 years. Totals are shown to the nearest dollar; first-year detail can show cents.'],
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

        <aside className="rounded-3xl bg-[var(--mb-readout)] p-5 text-white sm:p-6" aria-label="Model assumptions">
          <div className="flex items-center gap-2 text-[var(--mb-yellow)]">
            <ShieldCheck size={18} aria-hidden="true" />
            <h3 className="font-impact text-[10px] uppercase tracking-[0.12em]">Important assumptions</h3>
          </div>
          <ul className="mt-4 space-y-3 font-instrument text-sm leading-relaxed text-white/68">
            {projectionModel === 'legacy'
              ? <li>The original shared plan holds the {FINANCIAL_YEAR} thresholds and rates constant.</li>
              : <li>Published ATO thresholds are used for 2025–26 and 2026–27. After that, we model threshold growth of {thresholdGrowth}% a year using the current statutory method, not future ATO figures. The current marginal rates are assumed to continue.</li>}
            <li>Income growth applies to your repayment income. Threshold growth moves the income cut-offs. Debt indexation applies to the remaining eligible loan balance. These are separate assumptions.</li>
            <li>Use the debt and income you expect in your chosen first year. The calculator does not adjust those starting figures for earlier years or show today’s-dollar values.</li>
            <li>The 3.1% default for projected thresholds is based on Australian average weekly earnings growth from 2015 to 2025, not a forecast. Debt indexation has its own adjustable assumption. The actual rate changes each year.</li>
            <li>Timing is simplified to one annual cycle. Real balances, withholding and tax assessments can differ. A financial year runs from 1 July to 30 June. The ATO assesses compulsory repayments after you lodge your tax return; amounts withheld from your pay do not directly reduce your loan during the year. Debt outstanding for more than 11 months is indexed on 1 June. The estimated payoff FY is the modelled income year, not a promise that the debt is cleared by 30 June.</li>
            <li>Repayment income can include more than salary, including reportable benefits, investment losses and reportable super contributions.</li>
          </ul>
          <p className="mt-5 border-t border-white/10 pt-4 font-instrument text-xs leading-relaxed text-white/48">
            Educational estimate only—not personal financial, legal or tax advice. Confirm your position with the ATO or a qualified professional before acting.
          </p>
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
