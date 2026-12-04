/* eslint-disable react/no-unescaped-entities */
import Link from 'next/link';
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuidePanel, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

export const metadata = {
  twitter: { card: 'summary_large_image', title: "HECS-HELP vs FEE-HELP | What's the Difference?", description: "Know which loan applies to your study, what it covers and whether extra loan fees could apply.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "HECS-HELP vs FEE-HELP | What's the Difference?",
  description: "Know which loan applies to your study, what it covers and whether extra loan fees could apply.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/hecs-help-vs-fee-help',
  },
  openGraph: {
    title: "HECS-HELP vs FEE-HELP | What's the Difference?",
    description: "Know which loan applies to your study, what it covers and whether extra loan fees could apply.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/hecs-help-vs-fee-help',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};

const sections = [
  {
    "id": "loan-types",
    "title": "There's More Than One Type of Student Loan"
  },
  {
    "id": "hecs-help",
    "title": "HECS-HELP"
  },
  {
    "id": "fee-help",
    "title": "FEE-HELP"
  },
  {
    "id": "different-debt",
    "title": "Same Degree, Very Different Debt"
  },
  {
    "id": "comparison",
    "title": "The Quick Comparison"
  },
  {
    "id": "repayment",
    "title": "Both Get Repaid the Same Way"
  },
  {
    "id": "bottom-line",
    "title": "The Bottom Line"
  },
  {
    "id": "sources",
    "title": "Where This Info Comes From"
  }
];
const readout = {
  "label": "Comparing student loan types",
  "value": "2",
  "note": "HECS-HELP and FEE-HELP"
};

export default function GuideHecsVsFeeHelp() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/hecs-help-vs-fee-help" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="06"
          readout={readout}
          title="HECS-HELP vs FEE-HELP: What's the Difference?"
          summary="Understand which loan applies to which kind of university place, why course prices can differ dramatically, and what both loans have in common once repayment begins."
        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Section: More Than One Type */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">
              When people say "HECS," they usually mean any student loan from the government. There are several HELP loans. Two cover higher-education course fees, and which one you can use depends on the type of place you’re offered.
            </p>
          </GuideChapter>

          {/* Section: HECS-HELP */}
          <GuideChapter section={sections[1]} index={1}>
            <p className="leading-relaxed">
              This is what most students get. It’s for eligible students in <strong>Commonwealth Supported Places (CSPs)</strong>, where the government subsidises a large chunk of your tuition. You only pay the leftover portion, called the "student contribution."
            </p>
            <p className="leading-relaxed">Check the student contribution for your actual course before you enrol.</p>
          </GuideChapter>

          {/* Section: FEE-HELP */}
          <GuideChapter section={sections[2]} index={2}>
            <p className="leading-relaxed">
              This is for students who <strong>don't</strong> have a Commonwealth Supported Place. That usually means you're at a private university (like Bond or Torrens) or doing a postgraduate degree at a public uni that doesn't offer CSPs for that course.
            </p>
            <p className="leading-relaxed">There’s no Commonwealth tuition subsidy for a full-fee place. If you’re eligible, FEE-HELP can cover all or part of those fees, subject to your available HELP balance. Check the fees for your actual course.</p>
          </GuideChapter>

          {/* Section: Same Degree, Very Different Debt */}
          <GuideChapter section={sections[3]} index={3}><p className="leading-relaxed">You need enough available HELP balance to cover your study. Check it before you commit, especially if the course costs more than you can borrow.</p><Link href="/help-borrowing-limit" className="underline underline-offset-2">Check the HELP borrowing limit</Link></GuideChapter>

          {/* Section: Quick Comparison Table */}
          <GuideChapter section={sections[4]} index={4}>
            <GuidePanel title="HECS-HELP and FEE-HELP"><div tabIndex={0} role="region" aria-label="HECS-HELP and FEE-HELP comparison table"><table>
                <thead>
                  <tr>
                    <th scope="col"></th>
                    <th scope="col">HECS-HELP</th>
                    <th scope="col">FEE-HELP</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Who it\'s for', hecs: 'Students in Commonwealth Supported Places', fee: 'Full fee-paying students (no CSP)' },
                    { label: 'Where', hecs: 'Most undergrad degrees at public unis', fee: 'Private unis, most postgrad degrees' },
                    { label: 'Government subsidy', hecs: 'Yes', fee: 'No' },                    { label: 'Repayment rules', hecs: 'Same', fee: 'Same' },
                    { label: 'Indexation', hecs: 'Same', fee: 'Same' },
                  ].map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.hecs}</td>
                      <td>{row.fee}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div></GuidePanel>
          </GuideChapter>

          {/* Section: Both Get Repaid the Same Way */}
          <GuideChapter section={sections[5]} index={5}>
            <p className="leading-relaxed">HECS-HELP helps cover your student contribution in a Commonwealth supported place. FEE-HELP helps cover eligible full-fee study. Some undergraduate FEE-HELP study has a loan fee, with exemptions.</p>
          </GuideChapter>

          {/* Section: The Bottom Line */}
          <GuideChapter section={sections[6]} index={6}>
            <p className="leading-relaxed">
              If you're weighing up a private uni vs a public uni, make sure you understand the cost difference. Going private isn't wrong, but it's a decision worth tens of thousands of dollars. Make sure the specific program offers something genuinely worth the premium, not just a nicer campus.
            </p>
            <p className="leading-relaxed">
              <strong>Compare the numbers yourself:</strong>{' '}
              <a href="https://allthatsnext.com/hecs-debt-calculator" className="transition-colors font-bold underline underline-offset-2">
                Use the HECS Debt Calculator →
              </a>{' '}
              Use the actual balance you expect to borrow and explore how the repayment timeline changes.
            </p>
          </GuideChapter>

          {/* Section: Sources */}
          <GuideChapter section={sections[7]} index={7}>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>
                <a href="https://www.studyassist.gov.au/financial-and-study-support/hecs-help" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  Study Assist: HECS-HELP
                </a>
              </li>
              <li>
                <a href="https://www.studyassist.gov.au/financial-and-study-support/fee-help" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  Study Assist: FEE-HELP
                </a>
              </li>
              <li>
                <a href="https://bond.edu.au/program/bachelor-of-laws/fees" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                  Bond University: Bachelor of Laws Fees
                </a>
              </li>
            </ul>
            <p className="text-sm italic leading-relaxed">
              This guide is for educational purposes only. It is not financial or career advice. Always check current fees with your chosen university.
            </p>

        <p className="leading-relaxed">Both become part of your HELP debt and use the same repayment system. Check your course fees and loan eligibility before you enrol.</p></GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/help-borrowing-limit', title: 'The HELP Borrowing Limit 2026' },
          { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS Repayment Thresholds 2026–27' },
          { href: '/hecs-debt-and-home-loans', title: 'HECS Debt & Home Loans' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
