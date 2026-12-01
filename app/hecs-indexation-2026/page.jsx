/* eslint-disable react/no-unescaped-entities */
import { INDEXATION_HISTORY, ATO_INDEXATION_URL, STUDY_ASSIST_REPAYMENTS_URL } from '../../lib/hecsRates';
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuidePanel, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

export const metadata = {
  twitter: { card: 'summary_large_image', title: "HECS Indexation 2026 | The 2.8% Rate Explained", description: "See what the 2.8% indexation rate meant for eligible HECS debt on 1 June 2026.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "HECS Indexation 2026 | The 2.8% Rate Explained",
  description: "See what the 2.8% indexation rate meant for eligible HECS debt on 1 June 2026.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/hecs-indexation-2026',
  },
  openGraph: {
    title: "HECS Indexation 2026 | The 2.8% Rate Explained",
    description: "See what the 2.8% indexation rate meant for eligible HECS debt on 1 June 2026.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/hecs-indexation-2026',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};


const sections = [
  {
    "id": "what-happened",
    "title": "What Just Happened"
  },
  {
    "id": "balances",
    "title": "What 2.8% Added to Your Balance"
  },
  {
    "id": "rate-change",
    "title": "Why the Rate Came Down"
  },
  {
    "id": "history",
    "title": "Recent Indexation Rates"
  },
  {
    "id": "next-year",
    "title": "Missed the Window? Here's Next Year's Play"
  },
  {
    "id": "reduction",
    "title": "One More Thing: The 20% Cut"
  },
  {
    "id": "sources",
    "title": "Where This Info Comes From"
  }
];
const readout = {
  "label": "Indexation · 1 June 2026",
  "value": "2.8%",
  "note": "The confirmed 2026 rate"
};

export default function GuideIndexation2026() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/hecs-indexation-2026" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="02"
          readout={readout}
          title="HECS Indexation 2026: The 2.8% Rate and What It Added to Your Debt"
          summary="See what the 2.8% indexation rate added to different HELP balances, why the rate fell, and what the timing means for voluntary repayments."        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Section: What Just Happened */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">
              On 1 June 2026, the ATO indexed every HELP balance that had been outstanding for more than 11 months by <strong>2.8%</strong>. That's the lowest rate since 2021, and it continues the slide from the 7.1% shock of 2023.
            </p>
            <p className="leading-relaxed">
              No interest. No invoice. Your balance just quietly grew. Here's what that actually cost.
            </p>
          </GuideChapter>

          {/* Section: What 2.8% Added to Your Balance */}
          <GuideChapter section={sections[1]} index={1}>
            <GuidePanel kind="example" title="Indexation added at 2.8%">
              <div className="example-figures" aria-hidden="true"><span>$20,000 <b>+$560</b></span><span>$30,000 <b>+$840</b></span><span>$50,000 <b>+$1,400</b></span></div>
              <p className="leading-relaxed">
              A <strong>$20,000</strong> debt grew by <strong>$560</strong>. A <strong>$30,000</strong> debt grew by <strong>$840</strong>. A <strong>$50,000</strong> debt grew by <strong>$1,400</strong>. Check your exact balance in myGov under the ATO section, the indexation line will be itemised.
            </p>
            </GuidePanel>
          </GuideChapter>

          {/* Section: Why the Rate Came Down */}
          <GuideChapter section={sections[2]} index={2}>
            <p className="leading-relaxed">
              Since the Universities Accord reforms, indexation is the <strong>lower of CPI or WPI</strong> for the year, a rule backdated to 1 June 2023. That cap is doing its job: when prices ran ahead of wages in 2023, debts could no longer grow faster than pay packets.
            </p>
          </GuideChapter>

          {/* Section: Recent Indexation Rates */}
          <GuideChapter section={sections[3]} index={3}>

            <GuidePanel title="Recent indexation rates"><table><thead><tr><th scope="col">Year</th><th scope="col">Rate</th><th scope="col">Note</th></tr></thead><tbody>{INDEXATION_HISTORY.map(row => <tr key={row.year}><th scope="row">{row.year}</th><td>{row.finalRate}%</td><td>{row.note || '-'}</td></tr>)}</tbody></table></GuidePanel>

            <p className="text-sm italic leading-relaxed">
              Source: <a href={ATO_INDEXATION_URL} target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">Australian Taxation Office</a>
            </p>
          </GuideChapter>

          {/* Section: Missed the Window? */}
          <GuideChapter section={sections[4]} index={4}>
            <p className="leading-relaxed">
              Voluntary repayments only beat indexation if they <strong>clear</strong> before 1 June. The ATO doesn't count a payment until the money lands, and BPAY can take a few business days. The 2027 rate will be announced in late May 2027 once the March quarter CPI and WPI numbers are in. If you're planning a lump sum, aim for the third week of May at the latest.
            </p>
            <p className="leading-relaxed">
              Want to see what a voluntary repayment actually does to your payoff date?{' '}
              <a href="https://allthatsnext.com/hecs-debt-calculator" className="transition-colors font-bold underline underline-offset-2">
                Model it in the calculator →
              </a>
            </p>
          </GuideChapter>

          {/* Section: One More Thing: The 20% Cut */}
          <GuideChapter section={sections[5]} index={5}>
            <p className="leading-relaxed">
              If your balance looks smaller than you remember, that's the one-off 20% reduction legislated in August 2025, applied automatically to balances as at 1 June 2025. Nothing to claim, but worth confirming in myGov that it landed.
            </p>
          </GuideChapter>

          {/* Section: Where This Info Comes From */}
          <GuideChapter section={sections[6]} index={6}>
            <p className="leading-relaxed">
              Indexation rates are published by the{' '}
              <a href={ATO_INDEXATION_URL} target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Australian Taxation Office
              </a>. Repayment rules are at{' '}
              <a href={STUDY_ASSIST_REPAYMENTS_URL} target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Study Assist
              </a>.
            </p>
            <p className="text-sm italic leading-relaxed">
              This guide is for educational purposes only and is not financial advice. Always verify figures with the ATO.
            </p>
          </GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/how-hecs-indexation-works', title: 'How HECS Indexation Works' },
          { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS Repayment Thresholds 2026–27' },
          { href: '/hecs-debt-and-home-loans', title: 'HECS Debt & Home Loans' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
