'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, CircleHelp, Home, Menu, Shield, X } from 'lucide-react';
import HowToUseModal from './HowToUseModal';
import { GuideLogo, GuideStripes } from './GuideIdentity';

const guideLinks = [
  ['/hecs-repayment-thresholds-2026-27', 'HECS repayment thresholds', 'blue'],
  ['/why-hecs-repayment-thresholds-rise', 'Why repayment thresholds rise', 'yellow'],
  ['/hecs-indexation-2026', 'HECS indexation in 2026', 'mint'],
  ['/how-hecs-indexation-works', 'How HELP indexation works', 'yellow'],
  ['/hecs-debt-and-home-loans', 'HELP debt and home loans', 'pink'],
  ['/real-cost-of-starting-uni-before-youre-ready', 'The real cost of starting uni early', 'mint'],
  ['/hecs-help-vs-fee-help', 'HECS-HELP vs FEE-HELP', 'yellow'],
  ['/help-borrowing-limit', 'The HELP borrowing limit', 'pink'],
];

function MenuKey({ href, icon: Icon, tone, children, onClick }) {
  const contents = <><span className={`nav-icon tone-${tone}`}><Icon aria-hidden="true" /></span><span>{children}</span><ArrowRight aria-hidden="true" /></>;
  if (!href) return <button type="button" className="nav-key" onClick={onClick}>{contents}</button>;
  if (href.startsWith('https:')) return <a href={href} className="nav-key" onClick={onClick}>{contents}</a>;
  return <Link href={href} className="nav-key" onClick={onClick}>{contents}</Link>;
}

export default function GuideSiteHeader({ currentGuide }) {
  const menu = useRef(null);
  const trigger = useRef(null);
  const closeKey = useRef(null);
  const [helpOpen, setHelpOpen] = useState(false);

  function openMenu() {
    menu.current.showModal();
    closeKey.current.focus();
  }
  function closeMenu() {
    menu.current.close();
    trigger.current?.focus();
  }

  return <>
    <a className="skip" href="#article">Skip to article</a>
    <header className="masthead" data-nosnippet>
      <div className="masthead-inner">
        <a href="https://allthatsnext.com/" className="brand" aria-label="All That’s Next homepage"><GuideLogo /></a>
        <div className="actions">
          <Link href="/" className="key face-mint" aria-label="Calculator"><span className="recess"><Calculator aria-hidden="true" /></span><span className="key-text">Calculator</span></Link>
          <button ref={trigger} className="key icon-only" type="button" aria-label="Menu" aria-haspopup="dialog" aria-controls="guide-site-menu" onClick={openMenu}><span className="recess"><Menu aria-hidden="true" /></span></button>
        </div>
      </div>
    </header>
    <dialog ref={menu} id="guide-site-menu" aria-labelledby="guide-menu-title"
      onCancel={(e) => { e.preventDefault(); closeMenu(); }}
      onClick={(e) => { if (e.target === e.currentTarget) closeMenu(); }}>
      <div className="dialog-shell">
        <span aria-hidden="true" className="article-instrument-face" />
        <div className="dialog-head">
          <span className="nav-icon"><BookOpen aria-hidden="true" /></span>
          <h2 id="guide-menu-title">Explore HECS</h2><GuideStripes />
          <button ref={closeKey} type="button" className="key icon-only" onClick={closeMenu} aria-label="Close menu"><span className="recess"><X aria-hidden="true" /></span></button>
        </div>
        <nav className="dialog-body" aria-label="HECS links">
          <h3>Calculator</h3>
          <MenuKey href="/#calculator" icon={Calculator} tone="mint" onClick={closeMenu}>Open calculator</MenuKey>
          <h3>Guides</h3>
          {guideLinks.map(([href, title, tone]) => (
            <MenuKey key={href} href={href} icon={BookOpen} tone={tone} onClick={closeMenu}>
              <span aria-current={href === currentGuide ? 'page' : undefined}>{title}</span>
            </MenuKey>
          ))}
          <h3>More</h3>
          <MenuKey icon={CircleHelp} tone="yellow" onClick={() => { closeMenu(); setHelpOpen(true); }}>How to use this calculator</MenuKey>
          <MenuKey href="/privacy-policy" icon={Shield} tone="pink" onClick={closeMenu}>Privacy policy</MenuKey>
          <MenuKey href="https://allthatsnext.com/" icon={Home} tone="blue" onClick={closeMenu}>All That&apos;s Next</MenuKey>
        </nav>
      </div>
    </dialog>
    <HowToUseModal open={helpOpen} onClose={() => { setHelpOpen(false); trigger.current?.focus(); }} />
  </>;
}
