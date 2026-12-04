/* eslint-disable react/no-unescaped-entities */
import Link from 'next/link';
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuideNumbers, GuidePanel, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

const route = '/why-hecs-repayment-thresholds-rise';
const canonical = 'https://allthatsnext.com/hecs-debt-calculator' + route;
const title = 'Why a pay rise might not help you pay off your HECS';
const seoTitle = "Why HECS Repayment Thresholds Rise | All That's Next";
const description = 'Understand why HECS repayment thresholds increase, how they interact with your income and debt indexation, and what this could mean for your repayment timeline.';
const socialImage = 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png';
const verificationDate = '2026-12-04';

export const metadata = {
  title: seoTitle,
  description,
  alternates: { canonical },
  openGraph: {
    title: seoTitle,
    description,
    url: canonical,
    siteName: "All That's Next",
    locale: 'en_AU',
    type: 'article',
    images: [{ url: socialImage, alt: 'HECS Debt Calculator Life Console' }],
  },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [socialImage] },
};

const sections = [
  { id: 'pay-and-threshold', title: 'Your pay goes up. So does the threshold.' },
  { id: 'three-percentages', title: 'Three percentages. Very different jobs.' },
  { id: 'why-it-matters', title: 'Why this matters' },
  { id: 'sources', title: 'Official sources' },
];

const sources = [
  ['ATO repayment thresholds and rates', 'https://www.ato.gov.au/tax-rates-and-codes/study-and-training-loan-minimum-repayment-income-and-rates'],
  ['ABS Average Weekly Earnings', 'https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/average-weekly-earnings-australia/nov-2025'],
  ['Higher Education Support Act 2003, section 154-25', 'https://www.legislation.gov.au/C2004A01234/latest/text'],
  ['ATO debt indexation rates', 'https://www.ato.gov.au/tax-rates-and-codes/study-and-training-loan-indexation-rates'],
];

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  '@id': canonical + '#article',
  mainEntityOfPage: { '@id': canonical + '#webpage' },
  headline: title,
  description,
  image: [socialImage],
  inLanguage: 'en-AU',
  author: { '@id': 'https://allthatsnext.com/#organization' },
  publisher: { '@id': 'https://allthatsnext.com/#organization' },
};

export default function GuideThresholdGrowth() {
  return (
    <div className="atn-guide">
      <GuideSchema metadata={metadata} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, '\\u003c') }} />
      <GuideSiteHeader currentGuide={route} />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="08"
          title={title}
          summary="See what happens when your income and the repayment threshold rise together."
          readout={{
            label: 'Default future threshold growth',
            value: '3.1%',
            note: 'Based on historical ABS earnings data. Not a forecast.',
          }}
        />

        <GuideReading sections={sections}>
          <div className="chapter">
            <p className="lede leading-relaxed">Your income isn't the only thing increasing each year.</p>
            <p className="leading-relaxed">The amount you can earn before compulsory HECS repayments begin is also adjusted annually.</p>
            <p className="leading-relaxed">In 2025–26, the threshold was $67,000. In 2026–27, it increased to $69,528.</p>
            <p className="leading-relaxed">That's a <strong>3.77% increase.</strong></p>
          </div>

          <GuideChapter section={sections[0]} index={0}>
            <p className="leading-relaxed">Imagine you're earning $70,000 and receive a 3.1% pay rise. If the repayment threshold also grows by approximately 3.1%, here's what could happen:</p>
            <GuidePanel title="Repayment comparison">
              <div tabIndex={0} role="region" aria-label="Repayment comparison table">
                <table>
                  <thead>
                    <tr><th scope="col"><span className="sr-only">Measure</span></th><th scope="col">2026–27</th><th scope="col">2027–28 (estimated)</th></tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Your income</th><td>$70,000</td><td>$72,170</td></tr>
                    <tr><th scope="row">Repayment threshold</th><td>$69,528</td><td>$71,683</td></tr>
                    <tr><th scope="row">Annual HECS repayment</th><td>$70.80</td><td>$73.05</td></tr>
                  </tbody>
                </table>
              </div>
            </GuidePanel>
            <GuidePanel kind="example" title="The difference">
              <p className="leading-relaxed"><strong>You got a $2,170 pay rise. Your annual HECS repayment increased by just $2.25.</strong></p>
            </GuidePanel>
            <p className="leading-relaxed">Now imagine you've got $50,000 in HECS debt.</p>
            <p className="leading-relaxed">At 2.8% indexation, assuming the entire starting balance is eligible, your first modelled year could look like this:</p>
            <GuideNumbers rows={{
              title: 'First modelled year',
              items: [
                ['Indexation added:', '$1,400'],
                ['Compulsory repayment:', '$70.80'],
                ['Your debt grows by:', '$1,329.20'],
              ],
            }} />
            <p className="leading-relaxed">You're making compulsory repayments, yet your debt is getting bigger.</p>
          </GuideChapter>

          <GuideChapter section={sections[1]} index={1}>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li><strong>Income growth:</strong> How quickly your income increases.</li>
              <li><strong>Repayment threshold growth:</strong> How quickly the income thresholds for compulsory repayments change, based on national Average Weekly Earnings.</li>
              <li><strong>Debt indexation:</strong> How much is added to your eligible outstanding debt, based on the lower of CPI or the Wage Price Index.</li>
            </ul>
            <p className="leading-relaxed">Our calculator uses 3.1% as the default future threshold growth assumption, based on ten years of historical ABS earnings data. It's an assumption, not a forecast.</p>
          </GuideChapter>

          <GuideChapter section={sections[2]} index={2}>
            <p className="leading-relaxed">Your starting salary is only one part of the picture. How your income progresses throughout your career can make an enormous difference to your HECS repayment timeline.</p>
            <p className="leading-relaxed">If your income is already well above the repayment threshold, you may still make substantial progress even when both grow at the same rate.</p>
            <p className="leading-relaxed">That doesn't mean you need to chase the highest-paying job. It means understanding the financial consequences of your choices.</p>
            <p className="leading-relaxed"><strong><Link href="/" className="underline underline-offset-2">Explore your own numbers with the HECS Debt Calculator</Link>.</strong></p>
            <p className="leading-relaxed">Adjust all three percentages, explore different future salaries and see what changes.</p>
          </GuideChapter>

          <GuideChapter section={sections[3]} index={3}>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              {sources.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{label}</a></li>)}
            </ul>
            <p className="text-sm italic leading-relaxed">Illustrative projections only, not guaranteed outcomes. Repayment income can include more than salary.</p>
            <p className="text-sm leading-relaxed">Financial figures verified: <time dateTime={verificationDate}>4 December 2026</time>.</p>
          </GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/hecs-repayment-thresholds-2026-27' },
          { href: '/how-hecs-indexation-works' },
          { href: '/hecs-indexation-2026' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
