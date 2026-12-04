/* eslint-disable react/no-unescaped-entities */
import GuideSchema from '../../components/help/GuideSchema';
import GuideSiteHeader from '../../components/help/GuideSiteHeader';
import { GuideChapter, GuidePageFooter, GuidePageIntro, GuideReading, GuideRelatedGuides } from '../../components/help/GuidePageChrome';

export const metadata = {
  twitter: { card: 'summary_large_image', title: "Starting Uni Before You Are Ready | Costs and Choices", description: "Before you commit to a course, explore the costs of changing direction and what you could test first.", images: ['https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png'] },
  title: "Starting Uni Before You Are Ready | Costs and Choices",
  description: "Before you commit to a course, explore the costs of changing direction and what you could test first.",
  alternates: {
    canonical: 'https://allthatsnext.com/hecs-debt-calculator/real-cost-of-starting-uni-before-youre-ready',
  },
  openGraph: {
    title: "Starting Uni Before You Are Ready | Costs and Choices",
    description: "Before you commit to a course, explore the costs of changing direction and what you could test first.",
    url: 'https://allthatsnext.com/hecs-debt-calculator/real-cost-of-starting-uni-before-youre-ready',
    siteName: 'All That’s Next',
    locale: 'en_AU',
    type: 'article',
    images: [{ url: 'https://allthatsnext.com/hecs-debt-calculator/brand/help/hecs-loaded-social-atn-lettering-v3.png', alt: 'HECS Debt Calculator Life Console' }],
  },
};

const sections = [
  {
    "id": "year-12",
    "title": "Nobody Tells You This in Year 12"
  },
  {
    "id": "degree-cost",
    "title": "How Much Does a Degree Actually Cost?"
  },
  {
    "id": "switch-and-finish",
    "title": "Scenario 1: You Start, Switch, and Finish"
  },
  {
    "id": "drop-out",
    "title": "Scenario 2: You Start and Drop Out"
  },
  {
    "id": "work-first",
    "title": "Scenario 3: You Take a Year to Work, Then Start"
  },
  {
    "id": "run-the-numbers",
    "title": "Run Your Own Numbers"
  },
  {
    "id": "your-call",
    "title": "This Is Your Call"
  }
];
const readout = {
  "label": "One year of Commerce · guide example",
  "value": "~$14,000",
  "note": "Illustrative HECS debt before indexation"
};

export default function GuideStartingEarly() {
  return (
    <div className="atn-guide">

      <GuideSchema metadata={metadata} />
      <GuideSiteHeader currentGuide="/real-cost-of-starting-uni-before-youre-ready" />

      <main className="guide-main" id="main">
        <GuidePageIntro
          code="05"
          readout={readout}
          title="The Real Cost of Starting Uni Before You're Ready"
          summary="Compare the financial consequences of switching degrees, leaving early, or taking time before enrolling—without pretending there is one correct path for everyone."
        />

        {/* Article */}
        <GuideReading sections={sections}>
          {/* Section: Nobody Tells You This in Year 12 */}
          <GuideChapter section={sections[0]} index={0}>
            <p className="lede leading-relaxed">
              Every year, thousands of students accept a uni offer because it feels like the next logical step. The pressure to "figure it out" at 17 is real, whether it's coming from school, parents, or just the fear of being left behind while everyone else moves on.
            </p>
            <p className="leading-relaxed">
              But here's a question worth sitting with: <strong>what does it actually cost if you start a degree and realise it's not right?</strong>
            </p>
            <p className="leading-relaxed">
              Not in a vague "it'll be fine" way. In actual dollars, added to your HELP debt and eligible for indexation before you’ve repaid it.
            </p>
            <p className="leading-relaxed">
              This guide isn't here to tell you whether to go to uni or take a gap year. That's your call. It's here to show you what the numbers look like so you can make that call with full visibility.
            </p>
          </GuideChapter>

          {/* Section: How Much Does a Degree Actually Cost? */}
          <GuideChapter section={sections[1]} index={1}>
            <p className="leading-relaxed">
              For Australian students in a Commonwealth Supported Place (CSP), the government covers a portion of your tuition. You pay the rest, known as the "student contribution." This amount depends on what you study.
            </p>
            <p className="leading-relaxed">
              The maximum student contribution depends on the subjects you take. Here are examples of 2026 maximum rates for one equivalent full-time year of units in the same band:
            </p>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li><strong>Education or nursing units:</strong> $4,738</li>
              <li><strong>Science, engineering or computing units:</strong> $9,537</li>
              <li><strong>Medicine, dentistry or veterinary science units:</strong> $13,558</li>
              <li><strong>Commerce, law or many society and culture units:</strong> $17,399</li>
            </ul>
            <p className="text-sm italic leading-relaxed">
              These are unit-based caps, not quotes for a whole degree. Your cost depends on the units you choose, your study load and your provider’s fees. Check{' '}
              <a href="https://www.studyassist.gov.au/financial-and-study-support/commonwealth-supported-places/student-contribution-amounts" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Study Assist
              </a>{' '}
              for current rates.
            </p>
          </GuideChapter>

          {/* Scenario 1 */}
          <GuideChapter section={sections[2]} index={2}>
            <p className="leading-relaxed">
              You start a degree, do a year, realise it's not for you, and switch to something else.
            </p>
            <p className="leading-relaxed">
              Let's say you do one year of a Commerce degree (an illustrative $14,000 in HELP debt) before switching to IT. Depending on how many credits transfer, you might get some units recognised. But often, you're starting close to scratch.
            </p>
            <p className="leading-relaxed"><strong>The cost of that detour:</strong></p>
            <div className="guide-example-note"><ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>an illustrative $14,000 in HELP debt from Year 1 that didn't contribute to your final degree</li>
              <li>That $14,000 can be indexed while you finish your new degree and start earning, once the debt is eligible for indexation</li>
              <li>At an assumed 3% per year, five rounds of indexation on $14,000 with no repayments would bring it to about $16,230</li>
              <li>Plus your actual degree cost on top</li>
            </ul></div>
            <p className="leading-relaxed">
              You’re now carrying a larger debt, which can take longer to pay off even if your income follows the same path.
            </p>
          </GuideChapter>

          {/* Scenario 2 */}
          <GuideChapter section={sections[3]} index={3}>
            <p className="leading-relaxed">
              Some students don't switch. They stop entirely. The government’s cohort data shows that some students leave without completing an award, and the proportion varies with the group and period tracked. That doesn't make them failures. It means the degree wasn't right, or the timing wasn't right. But the HECS debt from the subjects they completed doesn't disappear.
            </p>
            <p className="leading-relaxed">
              If you built up $14,000 of HELP debt in that year and then left, you’d still owe it. Eligible debt can be indexed annually. Compulsory repayments begin when your repayment income exceeds the threshold for that financial year ($69,528 in 2026-27), whether or not you finished the degree.
            </p>
          </GuideChapter>

          {/* Scenario 3 */}
          <GuideChapter section={sections[4]} index={4}>
            <p className="leading-relaxed">
              What if you took a gap year, worked, saved some money, and figured out what you actually wanted to study? Turning 19 doesn’t by itself make you ineligible for a Commonwealth supported place or HECS-HELP. Check your offer, eligibility and fees for the year you’d start.
            </p>
            <p className="leading-relaxed">What you gain:</p>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li><strong>A year to earn and possibly save money</strong>, depending on your work and living costs</li>
              <li><strong>Time to research</strong> what degree actually aligns with how you want to live</li>
              <li><strong>Clarity</strong> that reduces the chance of switching or dropping out</li>
              <li><strong>A later start to your HECS debt</strong>. It can also mean a later start to repayments, so it does not guarantee fewer years of indexation</li>
            </ul>
            <p className="leading-relaxed">What you trade off:</p>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>You enter the workforce with a degree one year later</li>
              <li>You may start earning at a graduate-level salary one year later</li>
            </ul>
            <p className="leading-relaxed">
              Whether that trade-off is worth it depends entirely on your situation. But it's not the disaster some people make it out to be.
            </p>
          </GuideChapter>

          {/* Section: Run Your Own Numbers */}
          <GuideChapter section={sections[5]} index={5}>
            <p className="leading-relaxed">
              These scenarios are generalisations. Your degree, your income path, and your timeline will be different. That's exactly why we built the calculator.
            </p>
            <p className="leading-relaxed">
              <a href="https://allthatsnext.com/hecs-debt-calculator" className="transition-colors font-bold underline underline-offset-2">
                Use the HECS Debt Calculator →
              </a>{' '}
              to model your specific situation:
            </p>
            <ul className="list-disc list-inside leading-relaxed space-y-2 pl-2">
              <li>Enter different debt amounts to compare a 3-year vs 4-year path</li>
              <li>Use the <strong>career break feature</strong> to model a year with no repayment income after the projection starts</li>
              <li>Adjust your expected income and future repayment threshold growth to see how they change the payoff estimate</li>
              <li>Add voluntary repayments to see how you could clear it faster</li>
            </ul>
            <p className="leading-relaxed">
              The point isn't to scare you off uni. It's to make sure you go in knowing exactly what you're signing up for, so you can own the decision.
            </p>
          </GuideChapter>

          {/* Section: This Is Your Call */}
          <GuideChapter section={sections[6]} index={6}>
            <p className="leading-relaxed">
              Going to uni straight out of school is the right move for a lot of people. So is taking time to figure things out first. Neither path is wrong. The wrong move is making a $30,000-$50,000 decision without understanding the numbers behind it.
            </p>
            <p className="text-sm italic leading-relaxed">
              This guide is for educational purposes only. It is not financial or career advice. The example contribution amounts are based on 2026 unit rates. Check fee guidance from{' '}
              <a href="https://www.studyassist.gov.au" target="_blank" rel="noopener noreferrer" className="transition-colors underline underline-offset-2">
                Study Assist
              </a>. Always check with your specific university for exact fees.
            </p>
          </GuideChapter>
        </GuideReading>

        <GuideRelatedGuides guides={[
          { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS Repayment Thresholds 2026–27' },
          { href: '/how-hecs-indexation-works', title: 'How HECS Indexation Works' },
          { href: '/hecs-debt-and-home-loans', title: 'HECS Debt & Home Loans' },
        ]} />
        <GuidePageFooter />
      </main>
    </div>
  );
}
