/* eslint-disable react/no-unescaped-entities */
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

export const metadata = {
  twitter: { card: 'summary_large_image', title: "HECS Debt and Home Loans", description: "See how HECS repayments can affect your borrowing power and why each lender's rules matter.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "HECS Debt and Home Loans",
  description: "See how HECS repayments can affect your borrowing power and why each lender's rules matter.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/hecs-debt-and-home-loans',
  },
  openGraph: {
    title: "HECS Debt and Home Loans",
    description: "See how HECS repayments can affect your borrowing power and why each lender's rules matter.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/hecs-debt-and-home-loans',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};

const sections = [
  {
    "id": "mortgage",
    "title": "Your HECS Debt Doesn't Just Disappear When You Want a Mortgage"
  },
  {
    "id": "lender-treatment",
    "title": "How Banks Currently Treat HECS"
  },
  {
    "id": "what-changed",
    "title": "What Changed in 2025"
  },
  {
    "id": "what-to-do",
    "title": "What This Means for You Right Now"
  },
  {
    "id": "sources",
    "title": "Where to Learn More"
  }
];
const readout = {
  "label": "Income example in this guide",
  "value": "$70,000",
  "note": "About $71 in annual HELP repayments in the example"
};

export default function GuideHomeLoans() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/hecs-debt-and-home-loans" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="04"
          readout={readout}
          title="HECS Debt and Home Loans: How Your Student Loan Affects Borrowing Power"
          summary="See how compulsory HELP repayments can reduce borrowing capacity, what lenders assess, and why the size of your balance is only part of the picture."
        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Section: Your HECS Debt Doesn't Just Disappear */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">
              This might feel like a long way off if you're 17 and thinking about uni. But here's why it matters now: compulsory HELP repayments can affect how much a lender will offer when you want to buy a home. There’s no fixed dollar-for-dollar reduction. It depends on the lender and your circumstances.
            </p>
            <p className="leading-relaxed">
              Understanding this upfront gives you the power to plan for it, not get blindsided by it.
            </p>
          </GuideChapter>

          {/* Section: How Banks Currently Treat HECS */}
          <GuideChapter section={sections[1]} index={1}>
            <p className="leading-relaxed">
              When you apply for a home loan, banks look at your <strong>borrowing capacity</strong>, which is basically how much debt they think you can handle based on your income and existing commitments.
            </p>
            <p className="leading-relaxed">
              HECS-HELP repayments reduce your disposable income, which means banks factor them in. Even though HECS isn't a traditional loan with interest rates and monthly bills, compulsory repayments reduce what you have available to spend. Your employer may withhold extra tax during the year, but the ATO works out the actual repayment after you lodge your return.
            </p>
            <p className="leading-relaxed">HECS repayments can affect how much a lender thinks you can afford to borrow. Some lenders may treat them differently when your debt is close to being paid off.</p>

          </GuideChapter>

          {/* Section: What Changed in 2025 */}
          <GuideChapter section={sections[2]} index={2}><p className="leading-relaxed">APRA clarified this flexibility in 2025. Its updated mortgage reporting rules began on 30 September 2025. Your lender&apos;s own assessment still matters.</p></GuideChapter>

          {/* Section: What This Means for You */}
          <GuideChapter section={sections[3]} index={3}>
            <p className="leading-relaxed">
              If you're still deciding whether to go to uni, or how much debt to take on, this is worth thinking about:
            </p>
            <div className="guide-example-note"><ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>On a <strong>$25,000 HELP balance</strong> and $70,000 in repayment income, the 2026-27 compulsory repayment is $70.80. That’s your annual HELP repayment, not a measure of how much less you can borrow.</li>

              <li>A lender may take the <strong>time left until you pay off the debt</strong> into account, as well as your current compulsory repayments.</li>
            </ul></div>
            <p className="leading-relaxed">
              None of this means "don't go to uni." It means go in with your eyes open and understand the downstream effects.
            </p>
            <p className="leading-relaxed">
              <strong>Model your specific scenario:</strong>{' '}
              <a href="https://allthatsnext.com/hecs-debt-calculator" className="transition-colors font-bold underline underline-offset-2">
                Use the HECS Debt Calculator →
              </a>{' '}
              to estimate how long your debt could take to repay based on your expected income. It doesn’t calculate mortgage borrowing power.
            </p>
          </GuideChapter>

          {/* Section: Where to Learn More */}
          <GuideChapter section={sections[4]} index={4}>
            <p className="leading-relaxed">
              This guide summarises publicly available information. For the full details, go straight to the source:
            </p>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>
                <a href="https://www.nab.com.au/personal/life-moments/home-property/buy-first-home/hecs-home-loan" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  NAB: HECS and Home Loans
                </a>
              </li>
              <li>
                <a href="https://www.aussie.com.au/insights/articles/hecs-home-loan-changes/" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  Aussie: HECS Home Loan Changes 2025
                </a>
              </li>
              <li>
                <a href="https://www.sbs.com.au/news/article/how-does-a-hecs-debt-affect-your-home-loan-borrowing-power/htrpoqtpk" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  SBS News: How HECS Affects Borrowing Power
                </a>
              </li>
              <li>
                <a href="https://www.apra.gov.au/practice-guides/apg-223" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  APRA Guidance Updates
                </a>
              </li>
            </ul>
            <p className="text-sm italic leading-relaxed">
              This guide is for educational purposes only. It is not financial, legal, or mortgage advice. Always speak to a licensed mortgage broker or financial adviser about your personal circumstances.
            </p>
          </GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS Repayment Thresholds 2026–27' },
          { href: '/how-hecs-indexation-works', title: 'How HECS Indexation Works' },
          { href: '/real-cost-of-starting-uni-before-youre-ready', title: 'The Real Cost of Starting Uni Early' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
