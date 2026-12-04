import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Calculator } from 'lucide-react';
import { GuideBook, GuideBrief, GuideContentsIcon, GuideDataIcon, GuideExampleIcon, GuideLogo, GuideStripes } from './GuideIdentity';
import GuideContents from './GuideContents';
import { hecsGuides } from './hecs-guide-catalog.mjs';
import { GuideKeys } from './GuideNavigation';
import '../../app/hecs-precision.css';
import '../../app/hecs-guide-rollout.css';

const chapterColours = ['blue', 'blue', 'mint', 'blue', 'pink', 'yellow'];

export function GuideAction({ href, icon: Icon = ArrowRight, mint = true, children }) {
  return (
    <Link href={href} className={`key guide-key${mint ? ' face-mint' : ''}`}>
      <span>{children}</span><span className="recess"><Icon aria-hidden="true" /></span>
    </Link>
  );
}

function Face() {
  return <span aria-hidden="true" className="article-instrument-face" />;
}

export function GuidePageIntro({ code, title, summary, updated, readout }) {
  const tone = hecsGuides.find((guide) => guide.code === code)?.tone ?? 'blue';
  return (
    <>
      <div className="bread">
        <Link href="/"><ArrowLeft aria-hidden="true" /> Back to calculator</Link>
        <span>HELP guide <i className="bread-dot" aria-hidden="true" /> {updated ? `Updated ${updated}` : '2026 edition'}</span>
      </div>
      <section className="guide-hero shell" aria-labelledby="guide-title" data-tone={tone}>
        <Face />
        <div className="hero-face">
          <div className="guide-top">
            <div className="guide-tag">
              <span className="hero-icon"><GuideBook /></span>
              <span>HECS Debt Calculator<br /><b>Resource library</b><small className="sr-only">ATN-01 // GUIDE FILE {code}</small></span>
            </div>
            <GuideStripes />
          </div>
          <div className="hero-grid">
            <div className="hero-title">
              <p className="guide-kicker">Know the system. Plan your move.</p>
              <h1 id="guide-title">{title}</h1>
            </div>
            <aside className="threshold-readout">
              <span className="readout-label">{readout.label}</span>
              <strong>{readout.value}</strong>
              <div className="readout-foot"><i aria-hidden="true" />{readout.note}</div>
            </aside>
          </div>
        </div>
        <div className="hero-insert">
          <div className="briefing">
            <span className="brief-icon"><GuideBrief /></span>
            <div><h2>Quick briefing</h2><p>{summary}</p></div>
          </div>
          <span className="education">Educational only</span>
        </div>
      </section>
    </>
  );
}

export function GuideReading({ sections, children }) {
  return (
    <div className="reading-layout">
      <aside className="rail">
        <div className="rail-panel shell" data-guide-tint="">
          <Face />
          <div className="rail-head"><span className="mini-recess"><GuideContentsIcon /></span><h2>In this guide</h2><GuideStripes /></div>
          <GuideContents sections={sections} />
        </div>
        <div className="rail-cta">
          <span className="rail-cta-icon"><Calculator size={19} aria-hidden="true" /></span>
          <h2>Make it your own.</h2>
          <p>See what your numbers could mean for your repayment timeline.</p>
          <GuideAction href="/#calculator">Open calculator</GuideAction>
        </div>
      </aside>
      <article id="article" tabIndex={-1} aria-labelledby="guide-title">{children}</article>
    </div>
  );
}

export function GuideChapter({ section, index, children }) {
  return (
    <section id={section.id} className="chapter" aria-labelledby={`${section.id}-heading`}>
      <div className="chapter-heading" style={{ '--chapter': `var(--${chapterColours[index % chapterColours.length]})` }}>
        <span className="chapter-mark" aria-hidden="true" /><h2 id={`${section.id}-heading`}>{section.title}</h2>
      </div>
      {children}
    </section>
  );
}

export function GuidePanel({ title, detail, kind = 'table', children }) {
  const isTable = kind === 'table';
  const Icon = isTable ? GuideDataIcon : GuideExampleIcon;
  return (
    <div className={`shell ${isTable ? 'data-shell' : 'example-shell'}`} style={{ '--accent': isTable ? 'var(--blue)' : 'var(--mint)' }}>
      <Face />
      <div className="data-head"><span className="mini-recess"><Icon aria-hidden="true" /></span><h3>{title}</h3>
        {detail && <span className="data-year">{detail}</span>}<GuideStripes />
      </div>
      <div className={isTable ? 'table-insert' : 'example-insert'}>{children}</div>
    </div>
  );
}

export function GuideNumbers({ rows }) {
  return <div className="shell catch-instrument" style={{ '--accent': 'var(--pink)' }}>
    <Face /><div className="catch-top"><span>{rows.title}</span><GuideStripes /></div>
    <dl className="catch-readout">
      {rows.items.map(([name, value]) => <div key={name}><dt><span>{name}</span></dt><dd><strong>{value}</strong></dd></div>)}
    </dl>
  </div>;
}

export function GuideRelatedGuides({ guides }) {
  return (
    <section className="related" aria-labelledby="related-title">
      <div className="related-heading">
        <div><p className="small-kicker">Resource library</p><h2 id="related-title">Keep exploring</h2></div>
        <GuideAction href="/#guides" icon={ArrowUpRight} mint={false}>See all guides</GuideAction>
      </div>
      <GuideKeys paths={guides.map(({ href }) => href)} />
    </section>
  );
}

export function GuidePageFooter() {
  return (
    <footer className="rollout-footer">
      <a href="https://allthatsnext.com/" aria-label="All That’s Next home"><GuideLogo /></a>
      <p><strong>HECS Debt Calculator</strong><br />Prepared by All That&apos;s Next<br />Educational information only · Not financial advice</p>
      <GuideAction href="/#calculator">Open calculator</GuideAction>
    </footer>
  );
}
