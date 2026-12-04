import Link from 'next/link';
import { PrecisionStripes } from './PrecisionHousing';
import { ArrowRight, BookOpen, Database, Percent, TrendingUp, House, GraduationCap, Landmark } from 'lucide-react';

import { hecsGuides as guides } from './hecs-guide-catalog.mjs';
import '../../app/hecs-guide-palette.css';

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
      <div className="precision-guide-grid precision-guide-grid--uniform" style={{ '--guide-column-count': Math.min(selected.length || 1, 4), '--guide-narrow-column-count': Math.min(selected.length || 1, 2) }}>
        {selected.map((guide) => {
          const index = guides.indexOf(guide);
          const Icon = guideIcons[index];
          return (
          <Link
            key={guide.href}
            href={guide.href}
            className="precision-guide-key"
            data-tone={guide.tone}
            style={{ '--card-accent': 'var(--precision-' + guide.tone + ')' }}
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
