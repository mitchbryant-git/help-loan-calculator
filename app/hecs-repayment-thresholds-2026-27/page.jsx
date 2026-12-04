/* eslint-disable react/no-unescaped-entities */
import { ArrowRight, Info } from 'lucide-react';
import { REPAYMENT_BANDS, ATO_RATES_URL, STUDY_ASSIST_REPAYMENTS_URL, ATO_INDEXATION_URL } from '../../lib/hecsRates';
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuideAction, GuideNumbers, GuidePanel, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

export const metadata = {
  twitter: { card: 'summary_large_image', title: "HECS Repayment Thresholds 2026-27", description: "See when HECS repayments start, how the rates work and what they could mean for you.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "HECS Repayment Thresholds 2026-27",
  description: "See when HECS repayments start, how the rates work and what they could mean for you.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/hecs-repayment-thresholds-2026-27',
  },
  openGraph: {
    title: "HECS Repayment Thresholds 2026-27",
    description: "See when HECS repayments start, how the rates work and what they could mean for you.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/hecs-repayment-thresholds-2026-27',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};


const sections = [
  {
    "id": "short",
    "title": "The Short Version"
  },
  {
    "id": "rates",
    "title": "The 2026-27 Repayment Rates"
  },
  {
    "id": "examples",
    "title": "What This Looks Like in Real Money"
  },
  {
    "id": "threshold",
    "title": "Why the Threshold Moved"
  },
  {
    "id": "catch",
    "title": "The Catch"
  },
  {
    "id": "sources",
    "title": "Where This Info Comes From"
  }
];
const readout = {
  "label": "Repayment threshold · FY 2026–27",
  "value": "$69,528",
  "note": "Compulsory repayments start above this"
};

export default function GuideRepaymentThresholds2026() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/hecs-repayment-thresholds-2026-27" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="01"
          readout={readout}
          title="HECS-HELP Repayment Thresholds 2026–27: What You Pay This Year"
          summary="Understand the $69,528 starting threshold, the new marginal repayment formula, and how much compulsory repayment different incomes produce."        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Section: The Short Version */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">In 2026-27, compulsory repayments start when your repayment income goes above <strong>$69,528</strong>. Marginal rates apply above the threshold, with a 10% cap on total repayment income at higher incomes.</p>
          </GuideChapter>

          {/* Section: The 2026-27 Repayment Rates */}
          <GuideChapter section={sections[1]} index={1}>

            <GuidePanel title="Repayment rates" detail="FY 2026–27"><table><thead><tr><th scope="col">Repayment Income</th><th scope="col">Rate</th></tr></thead><tbody>{REPAYMENT_BANDS.map(band => <tr key={band.id}><th scope="row">{band.rangeLabel}</th><td>{band.calcLabel}</td></tr>)}</tbody></table></GuidePanel>

            <p className="leading-relaxed">
              Your repayment income isn't just your salary. The ATO uses your taxable income plus reportable fringe benefits, total net investment losses, reportable super contributions and exempt foreign employment income. Worth remembering if you salary package.
            </p>
          </GuideChapter>

          {/* Section: What This Looks Like in Real Money */}
          <GuideChapter section={sections[2]} index={2}>
            <GuidePanel kind="example" title="Three repayment incomes. Three repayments.">
              <div className="example">
                <div className="example-income">Earning <strong>$72,000:</strong></div>
                <div className="example-numbers" aria-hidden="true"><div><span>For the year</span><b>$370.80</b></div><div><span>About per month</span><b>$31</b></div></div>
                <p>You're $2,472 over the threshold. 15c per dollar on that = <strong>$370.80 for the year</strong>. About $31 a month.</p>
              </div>
              <div className="example">
                <div className="example-income">Earning <strong>$80,000:</strong></div>
                <div className="example-numbers" aria-hidden="true"><div><span>For the year</span><b>$1,570.80</b></div><div><span>About per month</span><b>$131</b></div></div>
                <p>$10,472 over. 15c x $10,472 = <strong>$1,570.80 for the year</strong>. About $131 a month.</p>
              </div>
              <div className="example">
                <div className="example-income">Earning <strong>$100,000:</strong></div>
                <div className="example-numbers" aria-hidden="true"><div><span>For the year</span><b>$4,570.80</b></div><div><span>About per month</span><b>$381</b></div></div>
                <p>$30,472 over. 15c x $30,472 = <strong>$4,570.80 for the year</strong>. About $381 a month.</p>
              </div>
            </GuidePanel>
          </GuideChapter>

          {/* Section: Why the Threshold Moved */}
          <GuideChapter section={sections[3]} index={3}>
            <p className="leading-relaxed">
              The repayment threshold is indexed using national average weekly earnings, not your own pay or the rate added to your debt. It moved from $67,000 in 2025-26 to $69,528 in 2026-27. At the same $80,000 repayment income, that means $379.20 less in compulsory repayments for 2026-27.
            </p>
            <div className="threshold-compare" aria-hidden="true"><div><span>2025–26</span><strong>$67,000</strong></div><div className="compare-arrow"><ArrowRight size={18} /></div><div><span>2026–27</span><strong>$69,528</strong></div></div>
            <p className="leading-relaxed">
              Feels like a win, and short term it is. But there's a flip side.
            </p>
            <p className="leading-relaxed"><a href="/hecs-debt-calculator/why-hecs-repayment-thresholds-rise" className="underline underline-offset-2">See what happens when your income and the repayment threshold rise together.</a></p>
          </GuideChapter>

          {/* Section: The Catch */}
          <GuideChapter section={sections[4]} index={4}>
            <p className="leading-relaxed">
              Smaller compulsory repayments mean your balance hangs around longer. Indexation applies on 1 June to debt that has been unpaid for more than 11 months. At the confirmed 1 June 2026 rate of 2.8%, a $30,000 eligible balance would grow by $840. Lower repayments now can quietly mean more indexation over the life of the loan.
            </p>
            <GuideNumbers rows={{ title: "1 June 2026 indexation", items: [["Starting balance", "$30,000"], ["Indexation rate", "2.8%"], ["Added to debt", "+$840"]] }} />
            <p className="leading-relaxed">
              That's not a reason to panic. It's a reason to know your timeline. <strong>Want to estimate when you might be debt free?</strong>{' '}
              <a href="https://allthatsnext.com/hecs-debt-calculator" className="transition-colors font-bold underline underline-offset-2">
                Use the HECS Debt Calculator →
              </a>{' '}
              Model a pay rise, a voluntary repayment or a gap year. The calculator uses published thresholds where available and lets you adjust estimated threshold growth for future years.
            </p>
            <div className="article-cta"><div><h3>See what changes when life changes.</h3><p>Explore your own HECS repayment timeline.</p></div><GuideAction href="/#calculator">Start planning</GuideAction></div>
          </GuideChapter>

          {/* Section: Where This Info Comes From */}
          <GuideChapter section={sections[5]} index={5}>
            <p className="leading-relaxed">
              The 2026-27 thresholds are published by the{' '}
              <a href={ATO_RATES_URL} target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Australian Taxation Office
              </a>{' '}and{' '}
              <a href={STUDY_ASSIST_REPAYMENTS_URL} target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Study Assist
              </a>. The table uses the statutory calculation, which keeps the $9,028.35 carried into the second marginal band. The ATO table displays $9,028, so its worked examples can differ by 35 cents in that band. Indexation rates are published by the{' '}
              <a href={ATO_INDEXATION_URL} target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                ATO here
              </a>.
            </p>
            <div className="source-note"><span className="mini-recess"><Info size={18} aria-hidden="true" /></span><p>This guide is for educational purposes only and is not financial advice. Always verify figures with the ATO.</p></div>

        <p className="leading-relaxed">Repayment income can include more than your salary. Check the ATO rules if you have other income or salary packaging.</p></GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/hecs-indexation-2026', title: 'HECS Indexation 2026' },
          { href: '/how-hecs-indexation-works', title: 'How HECS Indexation Works' },
          { href: '/hecs-debt-and-home-loans', title: 'HECS Debt & Home Loans' },
          { href: '/real-cost-of-starting-uni-before-youre-ready', title: 'The Real Cost of Starting Uni Early' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
