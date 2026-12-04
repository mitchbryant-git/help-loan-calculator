import Link from 'next/link';
import { PrecisionStripes } from './PrecisionHousing';
import { ArrowRight, BookOpen, Database, Percent, TrendingUp, House, GraduationCap, Landmark } from 'lucide-react';

const guides = [
  { href: '/hecs-repayment-thresholds-2026-27', title: 'HECS repayment thresholds', detail: 'The 2026–27 marginal rates explained' },
  { href: '/why-hecs-repayment-thresholds-rise', title: 'Why repayment thresholds rise', detail: 'How rising thresholds affect your HECS debt' },
  { href: '/hecs-indexation-2026', title: 'HECS indexation in 2026', detail: 'What the 2.8% rate means for your balance' },
  { href: '/how-hecs-indexation-works', title: 'How HELP indexation works', detail: 'Timing, calculation and common misconceptions' },
  { href: '/hecs-debt-and-home-loans', title: 'HELP debt and home loans', detail: 'How lenders may treat your repayments' },
  { href: '/real-cost-of-starting-uni-before-youre-ready', title: 'The real cost of starting uni early', detail: 'The debt risk of choosing before you are ready' },
  { href: '/hecs-help-vs-fee-help', title: 'HECS-HELP vs FEE-HELP', detail: 'Understand the different loan types' },
  { href: '/help-borrowing-limit', title: 'The HELP borrowing limit', detail: 'The 2026 cap and what counts towards it' },
];

const guideAccents = ['var(--precision-blue)', 'var(--precision-yellow)', 'var(--precision-mint)', 'var(--precision-mint)', 'var(--precision-pink)', 'var(--precision-pink)', 'var(--precision-yellow)', 'var(--precision-blue)'];
const guideIcons = [Database, TrendingUp, Percent, TrendingUp, House, GraduationCap, BookOpen, Landmark];

export default function GuideNavigation() {
  return (
    <section id="guides" className="scroll-mt-28" aria-labelledby="guides-title">
      <div className="precision-guide-editorial">
        <div>
          <p className="precision-guide-kicker">Go deeper</p>
          <h2 id="guides-title" className="mt-1 font-anybody text-2xl font-extrabold tracking-[-0.03em] text-[var(--mb-ink)]">Understand what is behind the numbers</h2>
        </div>
        <p>Useful reading before your next decision.</p>
      </div>

      <GuideKeys />
    </section>
  );
}

export function GuideKeys({ paths }) {
  const selected = paths ? paths.map(path => guides.find(guide => guide.href === path)).filter(Boolean) : guides;
  return (
      <div className="precision-guide-grid">
        {selected.map((guide) => {
          const index = guides.indexOf(guide);
          const Icon = guideIcons[index];
          return (
          <Link
            key={guide.href}
            href={guide.href}
            className="precision-guide-key"
            data-tone={guideAccents[index].match(/precision-(\w+)/)[1]}
            style={{ '--card-accent': guideAccents[index % guideAccents.length] }}
          >
            <span className="precision-guide-cap">
              <span className="precision-guide-icon"><Icon size={18} aria-hidden="true" /></span>
              <PrecisionStripes />
              <span className="precision-guide-arrow"><ArrowRight size={16} aria-hidden="true" /></span>
            </span>
            <span className="precision-guide-copy"><strong>{guide.title}</strong><span>{guide.detail}</span></span>
          </Link>
          );
        })}
      </div>
  );
}
