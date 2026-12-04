/* eslint-disable react/no-unescaped-entities */
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

export const metadata = {
  twitter: { card: 'summary_large_image', title: "HELP Loan Limit 2026 | What You Can Borrow", description: "Check what counts towards your HELP limit and how repayments can restore your available balance.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "HELP Loan Limit 2026 | What You Can Borrow",
  description: "Check what counts towards your HELP limit and how repayments can restore your available balance.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/help-borrowing-limit',
  },
  openGraph: {
    title: "HELP Loan Limit 2026 | What You Can Borrow",
    description: "Check what counts towards your HELP limit and how repayments can restore your available balance.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/help-borrowing-limit',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};

const sections = [
  {
    "id": "borrowing-cap",
    "title": "There's a Cap on How Much You Can Borrow"
  },
  {
    "id": "cost-above-cap",
    "title": "What Happens When the Degree Costs More"
  },
  {
    "id": "renewable-limit",
    "title": "Your Limit Is Renewable"
  },
  {
    "id": "check-balance",
    "title": "How to Check Your Available Balance"
  },
  {
    "id": "sources",
    "title": "Where This Info Comes From"
  }
];
const readout = {
  "label": "Standard HELP borrowing limit · 2026",
  "value": "$129,883",
  "note": "For most students"
};

export default function GuideBorrowingLimit() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/help-borrowing-limit" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="07"
          readout={readout}
          title="The HELP Borrowing Limit: How Much Can You Actually Borrow?"
          summary="Learn the 2026 borrowing limits, which HELP loans count toward them, how repayments restore available balance, and what happens when course fees exceed your remaining limit."
        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Section: There's a Cap */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">Your HELP loan limit caps your available borrowing balance. Repayments can restore that balance, so it is not a fixed lifetime total.</p>
            <p className="leading-relaxed">In 2026, the limits are:</p>
            <div className="guide-example-note"><ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li><strong>$129,883</strong> for most students</li>
              <li><strong>$186,544</strong> for eligible courses in medicine, dentistry, veterinary science or aviation</li>
            </ul></div>
            <p className="leading-relaxed">For 2027 census dates, the published limits are $134,558 for most students and $193,259 for eligible higher-limit courses. The limit includes FEE-HELP, VET loans and HECS-HELP study with a census date from 1 January 2020. Some loans and fees do not count. Check your available balance on myHELPbalance before you enrol.</p>
          </GuideChapter>

          {/* Section: What Happens When the Degree Costs More */}
          <GuideChapter section={sections[1]} index={1}>
            <p className="leading-relaxed">
              Some degrees, particularly at private universities, cost more than the limit. When that happens, you need to pay the difference out of pocket during the course.
            </p>

            <p className="leading-relaxed">
              This isn't uncommon at private institutions. If you're considering one, check the total degree cost against the current loan limit before you enrol so you know what you'll need to fund independently.
            </p>
          </GuideChapter>

          {/* Section: Your Limit Is Renewable */}
          <GuideChapter section={sections[2]} index={2}>
            <p className="leading-relaxed">
              One thing most people don't realise: the HELP loan limit is <strong>renewable</strong>. When you make repayments (compulsory or voluntary) toward your HELP debt, that amount gets added back to your available balance.
            </p>
            <p className="leading-relaxed">
              For example, under the 2026 general limit of $129,883, if you’ve borrowed $50,000 that counts towards the limit and repaid $10,000, your available balance goes back up to $89,883 once the repayment is reported. This means if you want to study again later in life, you can re-access that borrowing capacity.
            </p>
            <p className="leading-relaxed">
              This only applies to repayments made from the 2019-20 income year onward.
            </p>
          </GuideChapter>

          {/* Section: How to Check */}
          <GuideChapter section={sections[3]} index={3}>
            <p className="leading-relaxed">
              You can check your current HELP loan limit and available balance through{' '}
              <a href="https://myhelpbalance.gov.au" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                myHELPbalance
              </a>
              . You'll need to log in with your myGov credentials.
            </p>
          </GuideChapter>

          {/* Section: Sources */}
          <GuideChapter section={sections[4]} index={4}>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>
                <a href="https://www.studyassist.gov.au/loan-eligibility/your-borrowing-limit" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  Study Assist: HELP Loan Limit
                </a>
              </li>
              <li>
                <a href="https://myhelpbalance.gov.au" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  myHELPbalance
                </a>
              </li>
              <li>
                <a href="https://bond.edu.au/program/bachelor-of-laws/fees" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  Bond University: Bachelor of Laws Fees
                </a>
              </li>
            </ul>
            <p className="text-sm italic leading-relaxed">
              This guide is for educational purposes only. Limits are indexed annually. Always check the current limit on Study Assist.
            </p>
          </GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/hecs-help-vs-fee-help', title: 'HECS-HELP vs FEE-HELP' },
          { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS Repayment Thresholds 2026–27' },
          { href: '/how-hecs-indexation-works', title: 'How HECS Indexation Works' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
