import { usePrecisionDialog } from './usePrecisionDialog';
import { useRef } from 'react';
import { PrecisionHeading } from './PrecisionHousing';
import { ListChecks, X } from 'lucide-react';

const steps = [
  ['Enter your starting point', 'Add your current HELP debt and repayment income. Repayment income can be different from salary, so use your best annual estimate.'],
  ['Set the assumptions', 'Income growth is how fast your income rises. Threshold growth estimates how fast the repayment starting point rises. Debt indexation changes the debt itself. Each can be adjusted separately.'],
  ['Read the baseline result', 'Check whether the debt clears in the 50 years shown, and look at the repayment and indexation amounts to see why.'],
  ['Test real-life changes', 'Use What could change? to add an extra repayment, percentage pay rise, specific future income, career break or pay reduction.'],
  ['Inspect the path', 'Compare the timeline, then open the financial year breakdown when you want the annual detail.'],
  ['Check the evidence', 'Read the method, assumptions and official sources before using the estimate to support a decision.'],
];

export default function HowToUseModal({ open, onClose }) {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);

  usePrecisionDialog(open, onClose, dialogRef, closeButtonRef);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[var(--mb-ink)]/72 p-3 sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="precision-dialog precision-help-dialog precision-housing precision-housing--blue" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="how-to-title">
        <PrecisionHeading id="how-to-title" title="How to use the calculator" detail="Six simple steps" icon={ListChecks}
          extra={<button ref={closeButtonRef} type="button" onClick={onClose} className="precision-dialog-close" aria-label="Close instructions"><X size={20} aria-hidden="true" /></button>} />
        <div className="precision-insert precision-help-insert">
        <ol className="precision-help-steps">
          {steps.map(([title, copy], index) => (
            <li key={title} className="precision-help-step">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--mb-ink)] font-mono text-xs font-bold text-white">{index + 1}</span>
              <div>
                <h3 className="font-impact text-[10px] uppercase tracking-[0.08em] text-[var(--mb-ink)]">{title}</h3>
                <p className="mt-1 font-instrument text-sm leading-relaxed text-[var(--mb-muted)]">{copy}</p>
              </div>
            </li>
          ))}
        </ol>

        <button type="button" onClick={onClose} className="precision-key precision-help-cta">
          Start planning
        </button>
        </div>
      </div>
    </div>
  );
}
