/* eslint-disable react/no-unescaped-entities */
import Link from 'next/link';
import { INDEXATION_HISTORY, REPAYMENT_THRESHOLD } from '../../lib/hecsRates';
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuidePanel, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

const RECENT_HISTORY = [...INDEXATION_HISTORY].reverse().map((row) => [
  String(row.year),
  row.appliedRate !== row.finalRate ? `${row.finalRate}% (reduced from ${row.appliedRate}%)` : `${row.finalRate}%`,
]);
const OLDER_HISTORY = [
  ['2020', '1.8%'],
  ['2019', '1.8%'],
  ['2018', '1.9%'],
  ['2017', '1.5%'],
  ['2016', '1.5%'],
  ['2015', '2.1%'],
  ['2014', '2.6%'],
  ['2013', '2.0%'],
];
const FULL_HISTORY = [...RECENT_HISTORY, ...OLDER_HISTORY];

export const metadata = {
  twitter: { card: 'summary_large_image', title: "How HECS Indexation Works", description: "Find out when indexation applies, how the rate is set and why your balance can grow.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "How HECS Indexation Works",
  description: "Find out when indexation applies, how the rate is set and why your balance can grow.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/how-hecs-indexation-works',
  },
  openGraph: {
    title: "How HECS Indexation Works",
    description: "Find out when indexation applies, how the rate is set and why your balance can grow.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/how-hecs-indexation-works',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};

const sections = [
  {
    "id": "indexation",
    "title": "HECS Doesn't Charge Interest. But Your Debt Still Grows."
  },
  {
    "id": "why-it-matters",
    "title": "Why This Hits Harder Than You Think"
  },
  {
    "id": "calculation",
    "title": "How the Rate Is Calculated"
  },
  {
    "id": "wages",
    "title": "\"Your Debt Won't Outgrow Your Wages\": Not Quite"
  },
  {
    "id": "history",
    "title": "Historical Indexation Rates"
  },
  {
    "id": "what-you-can-do",
    "title": "What You Can Actually Do About It"
  },
  {
    "id": "sources",
    "title": "Where This Info Comes From"
  }
];
const readout = {
  "label": "Indexation · 1 June 2026",
  "value": "2.8%",
  "note": "Based on the lower of CPI or WPI"
};

export default function GuideIndexation() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/how-hecs-indexation-works" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="03"
          readout={readout}
          title="How HECS Indexation Works: What It Is, Why It Matters, and What's Changed"
          summary="Understand when indexation is applied, how the CPI/WPI safeguard works, what historical rates looked like, and why a national wage measure may not match your own pay."
        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Dated callout */}
          <div className="source-note">
            <strong className="text-white">1 June 2026 update:</strong> this year's rate was 2.8%.{' '}
            <Link href="/hecs-indexation-2026" className="text-[#0081CB] hover:text-[#62FFDA] transition-colors font-bold underline underline-offset-2">
              Full breakdown →
            </Link>
          </div>

          {/* Section: HECS Doesn't Charge Interest */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">
              This is the part that catches people off guard. HECS-HELP loans are technically "interest-free," but they're not cost-free. On 1 June each year, the part of your debt that has been unpaid for more than 11 months is <strong>indexed</strong>. The rate uses the lower of two national measures: prices or wages.
            </p>
            <p className="leading-relaxed">
              Think of it this way: if you have $30,000 of eligible debt and the indexation rate is 2.8% (the confirmed 1 June 2026 rate), your debt grows by $840 that year, even if you haven't spent a cent more on uni. If your repayment income is below the threshold and you make no voluntary repayments, positive indexation can grow the balance.
            </p>
          </GuideChapter>

          {/* Section: Why This Hits Harder */}
          <GuideChapter section={sections[1]} index={1}>
            <p className="leading-relaxed">
              Here's where it gets real. The 2026-27 repayment threshold is ${REPAYMENT_THRESHOLD.toLocaleString('en-AU')}. It changes separately from the rate applied to your debt. That's often framed as a positive: “you don’t have to make compulsory repayments until your repayment income passes that amount” And in the short term, it's true. Less pressure on your pay while you're getting established.
            </p>
            <p className="leading-relaxed"><Link href="/why-hecs-repayment-thresholds-rise" className="underline underline-offset-2">See how rising repayment thresholds can affect your debt.</Link></p>
            <p className="leading-relaxed">
              If you earn below the threshold, there’s no compulsory repayment. Eligible debt can still grow when indexation is positive and you don’t make voluntary repayments.
            </p>
            <p className="leading-relaxed">Let's look at what that actually means:</p>
            <div className="guide-example-note"><p className="leading-relaxed">
              <strong>A $40,000 debt with no repayments for 3 years (at 3% indexation):</strong>
            </p>
            <ul className="list-disc list-inside leading-relaxed space-y-1 pl-2">
              <li>After Year 1: $41,200</li>
              <li>After Year 2: $42,436</li>
              <li>After Year 3: $43,709</li>
            </ul>
            <p className="leading-relaxed">
              That's <strong>$3,709 added</strong> to your balance before you've repaid a single dollar.
            </p></div>
            <div className="guide-example-note"><p className="leading-relaxed">
              <strong>A $50,000 debt with no repayments for 3 years (at 3% indexation):</strong>
            </p>
            <ul className="list-disc list-inside leading-relaxed space-y-1 pl-2">
              <li>After Year 1: $51,500</li>
              <li>After Year 2: $53,045</li>
              <li>After Year 3: $54,636</li>
            </ul>
            <p className="leading-relaxed">
              That's <strong>$4,636 added</strong>. Your degree just became almost $5,000 more expensive while you were simply getting your career off the ground.
            </p></div>
            <p className="leading-relaxed">
              And if indexation runs at 4% (which it did in 2024)? A $50,000 debt grows to <strong>$56,243</strong> over three years. That's more than $6,000 in growth, with zero missed payments.
            </p>
            <p className="leading-relaxed">
              This isn't a flaw in the system. It's just how it works. But most people don't understand this when they sign up, and that's the problem.
            </p>
          </GuideChapter>

          {/* Section: How the Rate Is Calculated */}
          <GuideChapter section={sections[2]} index={2}>
            <p className="leading-relaxed">
              Indexation used to be based purely on the <strong>Consumer Price Index (CPI)</strong>, which measures how much everyday prices have gone up. When inflation spiked in 2022-23, HECS indexation spiked with it, and a lot of people saw their debt jump by thousands of dollars overnight.
            </p>
            <p className="leading-relaxed">
              That caused a massive backlash, and in late 2024, the government passed new legislation. Now, the indexation rate is the <strong>lower of CPI or the Wage Price Index (WPI)</strong>. That links debt indexation to national price and wage measures, not to your own income growth.
            </p>
            <p className="leading-relaxed">
              This change was <strong>backdated to 1 June 2023</strong>, which meant the 7.1% rate from that year was retroactively reduced to 3.2%. The 2024 rate dropped from 4.7% to 4.0%.
            </p>
          </GuideChapter>

          {/* Section: "Your Debt Won't Outgrow Your Wages" */}
          <GuideChapter section={sections[3]} index={3}>
            <p className="leading-relaxed">
              You'll hear this line a lot now that the WPI cap is in place. And on paper, it sounds reassuring. But it deserves a closer look.
            </p>
            <p className="leading-relaxed">
              The Wage Price Index is calculated by the{' '}
              <a href="https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/wage-price-index-australia/latest-release" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Australian Bureau of Statistics
              </a>. The ABS surveys around 3,000 businesses across Australia and tracks price changes for approximately 20,000 individual jobs each quarter. The WPI measures the average change in the price of labour across the entire economy, covering both private and public sectors, across all industries and all states.
            </p>
            <p className="leading-relaxed">
              Here's what that means for you: <strong>the WPI is a national average. It doesn't reflect your pay.</strong>
            </p>
            <p className="leading-relaxed">
              If the WPI rises 3.4% in a given year, that doesn't mean you got a 3.4% pay rise. You might have received nothing. You might have changed jobs and taken a pay cut. You might be in an industry where wages are flat. You might be working part-time, freelancing, or just starting out in a role where pay rises aren't on the table yet.
            </p>
            <p className="leading-relaxed">Indexation can add to your HECS debt on 1 June. It applies to the part that is more than 11 months old.</p>
            <p className="leading-relaxed">
              So while the cap is a genuine improvement over the old system (where debt could grow at 7.1% in a single year), the idea that "your debt can't outgrow your wages" only holds true if your personal wage growth keeps pace with the national average. For plenty of people, especially in the early years of their career, it won't.
            </p>
          </GuideChapter>

          {/* Section: Historical Indexation Rates */}
          <GuideChapter section={sections[4]} index={4}>
            <p className="leading-relaxed">Here's what indexation has looked like over the past decade:</p>

            <GuidePanel title="Historical indexation rates"><table><thead><tr><th scope="col">Year</th><th scope="col">Rate</th></tr></thead><tbody>{FULL_HISTORY.map(([year, rate]) => <tr key={year}><th scope="row">{year}</th><td>{rate}</td></tr>)}</tbody></table></GuidePanel>

            <p className="text-sm italic leading-relaxed">
              Source:{' '}
              <a href="https://www.ato.gov.au/tax-rates-and-codes/study-and-training-loan-indexation-rates" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Australian Taxation Office
              </a>
            </p>
            <p className="leading-relaxed">The rate uses the lower of CPI, which tracks prices, and WPI, which tracks wages. That can limit the increase, but it does not follow your own pay or guarantee a low rate.</p>
          </GuideChapter>

          {/* Section: What You Can Actually Do About It */}
          <GuideChapter section={sections[5]} index={5}>
            <p className="leading-relaxed">Understanding indexation isn't about stressing over it. It's about making informed decisions:</p>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li><strong>Know what your degree will cost</strong>, not just the sticker price, but the real cost after years of indexation before and during repayment.</li>
              <li><strong>Understand that time below the threshold has a price</strong>: the longer your debt sits without repayments, the more it grows.</li>
              <li><strong>Don't take the "won't outgrow wages" line at face value</strong>: it's based on a national average, not your personal situation.</li>
              <li><strong>Model your own scenario</strong>: your income path, your debt size, and your repayment timeline are unique to you.</li>
            </ul>
            <p className="leading-relaxed">
              <strong>See how indexation affects your specific debt over time:</strong>{' '}
              <a href="https://allthatsnext.com/hecs-debt-calculator" className="transition-colors font-bold underline underline-offset-2">
                Use the HECS Debt Calculator →
              </a>{' '}
              Adjust debt indexation, your starting repayment income or estimated future threshold growth to see how the projection changes year by year.
            </p>
          </GuideChapter>

          {/* Section: Where This Info Comes From */}
          <GuideChapter section={sections[6]} index={6}>
            <p className="leading-relaxed">
              Indexation rates are published by the{' '}
              <a href="https://www.ato.gov.au/tax-rates-and-codes/study-and-training-loan-indexation-rates" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Australian Taxation Office
              </a>. Information on the CPI/WPI cap is from the{' '}
              <a href="https://www.education.gov.au/helpestimator" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Department of Education
              </a>{' '}and{' '}
              <a href="https://www.studyassist.gov.au/managing-and-repaying-your-loan/loan-increases-and-indexation" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Study Assist
              </a>. WPI methodology and data are published by the{' '}
              <a href="https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/wage-price-index-australia/latest-release" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Australian Bureau of Statistics
              </a>.
            </p>
            <p className="text-sm italic leading-relaxed">
              This guide is for educational purposes only and is not financial advice. Always verify figures with the ATO.
            </p>
          </GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/hecs-indexation-2026', title: 'HECS Indexation 2026' },
          { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS Repayment Thresholds 2026–27' },
          { href: '/hecs-debt-and-home-loans', title: 'HECS Debt & Home Loans' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
