import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CircleHelp, ExternalLink, Shield, X } from 'lucide-react';
import { PrecisionStripes } from './PrecisionHousing';

const guides = [
  ['/hecs-repayment-thresholds-2026-27', 'HECS Repayment Thresholds 2026-27', 'blue', '01'],
  ['/why-hecs-repayment-thresholds-rise', 'Why repayment thresholds rise', 'yellow', '08'],
  ['/hecs-indexation-2026', 'HECS Indexation 2026', 'mint', '02'],
  ['/how-hecs-indexation-works', 'How HECS Indexation Works', 'yellow', '03'],
  ['/hecs-debt-and-home-loans', 'HECS Debt & Home Loans', 'pink', '04'],
  ['/real-cost-of-starting-uni-before-youre-ready', 'The Real Cost of Starting Uni Early', 'mint', '05'],
  ['/hecs-help-vs-fee-help', 'HECS-HELP vs FEE-HELP', 'yellow', '06'],
  ['/help-borrowing-limit', 'The HELP Borrowing Limit 2026', 'pink', '07'],
];

export default function HecsSiteMenu({ open, onClose, onOpenHelp }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="hecs-menu"
      id="hecs-site-menu"
      aria-labelledby="hecs-menu-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="hecs-menu__frame">
        <header className="hecs-menu__header">
          <span className="hecs-menu__module" aria-hidden="true"><BookOpen size={19} /></span>
          <h2 id="hecs-menu-title">Explore HECS</h2>
          <PrecisionStripes />
          <button ref={closeRef} type="button" className="hecs-menu__close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </header>
        <nav aria-label="HECS links" className="hecs-menu__body">
          <h3>Guides</h3>
          <ul>
            {guides.map(([href, label, tone, code]) => (
              <li key={href}>
                <Link href={href} onClick={onClose} className="hecs-menu__key" data-tone={tone}>
                  <span className="hecs-menu__icon" aria-hidden="true">{code}</span>
                  <span>{label}</span><ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <h3>More</h3>
          <ul>
            <li>
              <button type="button" className="hecs-menu__key" data-tone="yellow" onClick={() => {
                ref.current.close();
                onClose();
                onOpenHelp();
              }}>
                <span className="hecs-menu__icon"><CircleHelp size={16} aria-hidden="true" /></span>
                <span>How to use this calculator</span><ArrowRight size={16} aria-hidden="true" />
              </button>
            </li>
            <li>
              <Link href="/privacy-policy" onClick={onClose} className="hecs-menu__key" data-tone="pink">
                <span className="hecs-menu__icon"><Shield size={16} aria-hidden="true" /></span>
                <span>Privacy policy</span><ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <a href="https://allthatsnext.com" target="_blank" rel="noopener noreferrer" onClick={onClose} className="hecs-menu__key" data-tone="blue">
                <span className="hecs-menu__icon" aria-hidden="true">ATN</span>
                <span>All That&apos;s Next</span><ExternalLink size={16} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </dialog>
  );
}
