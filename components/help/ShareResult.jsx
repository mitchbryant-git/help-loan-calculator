import HecsResultCard, { saveResultCard } from './HecsResultCard';
import { usePrecisionDialog } from './usePrecisionDialog';
import { PrecisionStripes } from './PrecisionHousing';
import { formatFinancialYear } from './financialYear';
import { useCallback, useRef, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';

import { formatCurrency } from '../../lib/hecsRates';
import { buildShareUrl } from '../../lib/help/share-plan.mjs';

function scenarioLabels(events) {
  return [
    ...events.promotions.map((event, index) => ({
      id: `promotion-${event.year}-${index}`,
      label: `Income +${event.percent}% in ${formatFinancialYear(event.year)}`,
    })),
    ...(events.incomeChanges ?? []).map((event, index) => ({
      id: ['income', event.year, index].join('-'),
      label: 'Income set to ' + formatCurrency(event.income) + ' in ' + formatFinancialYear(event.year),
    })),
    ...events.voluntary.map((event, index) => ({
      id: `voluntary-${event.year}-${index}`,
      label: `${formatCurrency(event.amount)} extra in ${formatFinancialYear(event.year)}`,
    })),
    ...events.breaks.map((event, index) => ({
      id: `break-${event.startYear}-${index}`,
      label: `${event.duration}-year break from ${formatFinancialYear(event.startYear)}`,
    })),
    ...events.reductions.map((event, index) => ({
      id: `reduction-${event.year}-${index}`,
      label: `Income −${event.percent}% in ${formatFinancialYear(event.year)}`,
    })),
  ];
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export default function ShareResult({
  open,
  onClose,
  inputs,
  promotions,
  voluntary,
  breaks,
  reductions,
  incomeChanges = [],
  timelineData,
  totalPaid,
  totalIndexation,
  isDebtFree,
  finalYear,
  finalAge,
}) {
  const [status, setStatus] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const cardRef = useRef(null);
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const events = { promotions, voluntary, breaks, reductions, incomeChanges };
  const scenarios = scenarioLabels(events);
  const handleClose = useCallback(() => {
    setStatus('');
    onClose();
  }, [onClose]);

  const canShare = open && inputs.projectionModel !== 'legacy';
  usePrecisionDialog(canShare, handleClose, dialogRef, closeButtonRef);

  if (!canShare) return null;

  const url = buildShareUrl(inputs, events);
  const noDebt = Number(inputs.startingDebt) === 0;
  const year = noDebt ? '' : formatFinancialYear(finalYear);
  const remaining = timelineData.at(-1)?.endBalance ?? 0;
  const result = {
    duration: noDebt ? 'No debt' : isDebtFree ? `${timelineData.length} ${timelineData.length === 1 ? 'year' : 'years'}` : 'Not paid off',
    description: noDebt ? 'There is no balance to project.' : isDebtFree
      ? `Estimated payoff in FY ${year}${finalAge ? ',' : '.'}`
      : `About ${formatCurrency(remaining)} remains at the end of the 50-year projection.`,
    ageLine: isDebtFree && finalAge ? `around age ${finalAge}.` : '',
    yearLabel: isDebtFree ? 'Payoff FY' : noDebt ? 'Projection' : 'Last modelled FY',
    yearValue: noDebt ? 'Not needed' : year,
    figures: [
      ['a', 'Starting debt', formatCurrency(inputs.startingDebt)],
      ['b', 'Repayment income', formatCurrency(inputs.startingIncome)],
      ['c', 'Total repaid', formatCurrency(totalPaid)],
      ['d', 'Indexation added', formatCurrency(totalIndexation)],
    ],
    settings: 'Threshold growth ' + inputs.thresholdGrowth + '%',
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My HECS debt estimate',
          text: isDebtFree ? `My estimated HECS debt payoff financial year is ${formatFinancialYear(finalYear)}.` : 'See my HECS debt projection.',
          url,
        });
        setStatus('Shared');
      } else {
        await copyText(url);
        setStatus('Link copied');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') setStatus('Could not share');
    }
  };

  const handleCopy = async () => {
    try {
      await copyText(url);
      setStatus('Link copied');
    } catch {
      setStatus('Could not copy');
    }
  };

  const handleSave = async () => {
    if (!cardRef.current || isSaving) return;
    setIsSaving(true);
    setStatus('');
    try {
      const blob = await saveResultCard(cardRef.current);

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'my-hecs-debt-estimate.png';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
      setStatus('Image saved');
    } catch {
      setStatus('Could not save image');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="share-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="share-centre precision-dialog precision-housing precision-housing--mint" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="share-result-title">
        <header className="share-centre__header precision-dialog-header">
          <div className="share-centre__heading">
            <span className="precision-section-icon" aria-hidden="true"><Share2 size={20} /></span>
            <div>
              <h2 id="share-result-title">Share your HECS debt estimate</h2>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="share-centre__close precision-dialog-close"
            aria-label="Close share centre"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <PrecisionStripes />
        </header>

        <div className="share-centre__body">
          <p className="share-centre__intro">
            Send someone a live, editable calculator link or save this result card as an image.
          </p>

          <HecsResultCard cardRef={cardRef} result={result} scenarios={scenarios} />

          <div className="share-centre__actions">
            <button type="button" onClick={handleShare} className="share-action share-action--mint">
              <Share2 size={18} aria-hidden="true" />
              <span><small>Send it</small>Share result</span>
            </button>
            <button type="button" onClick={handleCopy} className="share-action share-action--yellow">
              <Copy size={18} aria-hidden="true" />
              <span><small>Keep it live</small>Copy link</span>
            </button>
            <button type="button" onClick={handleSave} disabled={isSaving} className="share-action share-action--sky">
              <Download size={18} aria-hidden="true" />
              <span><small>Make it visual</small>{isSaving ? 'Saving…' : 'Save image'}</span>
            </button>
          </div>

          <p className="share-centre__status" role="status" aria-live="polite">
            {status ? (
              <span><Check size={15} aria-hidden="true" />{status}</span>
            ) : (
              'Anyone with the link can see the figures and optional events included in this plan.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
