import { PrecisionHeading } from './PrecisionHousing';
import { formatFinancialYear, financialYearSuffix } from './financialYear';
import {
  ArrowUp,
  ArrowDown,
  DollarSign,
  ChevronDown,
  Pause,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import './scenarioBuilder.css';

import { formatCurrency } from '../../lib/hecsRates';

const PANELS = {
  voluntary: {
    title: 'Extra repayment',
    description: 'Test what happens if you pay an extra amount before indexation.',
    icon: DollarSign,
    colour: 'var(--mb-mint)',
  },
  promotion: {
    title: 'Promotion or income change',
    description: 'Increase by a percentage or choose a new income.',
    icon: ArrowUp,
    colour: 'var(--mb-yellow)',
  },
  break: {
    title: 'Career break',
    description: 'Model travel, caregiving or another period without income.',
    icon: Pause,
    colour: 'var(--mb-sky)',
  },
  reduction: {
    title: 'Pay reduction',
    description: 'Test part-time work, a career change or another income drop.',
    icon: ArrowDown,
    colour: 'var(--mb-pink)',
  },
};

function CompactField({ label, value, onChange, suffix, fiscal, money, describedBy, width = 'flex-1' }) {
  const id = useId();

  return (
    <div className={width}>
      <label htmlFor={id} className="mb-1.5 block font-instrument text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--mb-muted)]">
        {label}
      </label>
      <div className="precision-field-well" data-money={money && value !== '' ? true : undefined}>
        {money ? <span aria-hidden="true">$</span> : null}
        <input
          id={id}
          type="number"
          step={fiscal ? 1 : 'any'}
          value={value}
          inputMode={fiscal ? 'numeric' : 'decimal'}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className="precision-number"
        />
        {money && value !== '' ? <span aria-hidden="true" className="precision-formatted-money">{Number(value).toLocaleString('en-AU')}</span> : null}
        {fiscal ? <span className="precision-fy-suffix" aria-hidden="true">{financialYearSuffix(value)}</span> : suffix ? <span aria-hidden="true">{suffix}</span> : null}
      </div>
    </div>
  );
}

function ScenarioPanel({ kind, count, children }) {
  const panel = PANELS[kind];
  const Icon = panel.icon;

  return (
    <details className="group precision-event">
      <summary className="precision-event-summary">
        <span className="precision-event-icon" style={{ '--panel-colour': panel.colour }}>
          <Icon size={19} className="text-[var(--mb-ink)]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-anybody text-sm font-bold text-[var(--mb-ink)]">{panel.title}</span>
          <span className="mt-0.5 block font-instrument text-xs leading-relaxed text-[var(--mb-muted)]">{panel.description}</span>
        </span>
        {count > 0 ? (
          <span className="precision-event-count rounded-full bg-[var(--mb-ink)] px-2.5 py-1 font-mono text-[10px] font-bold text-white">{count}</span>
        ) : null}
        <ChevronDown size={18} className="shrink-0 text-[var(--mb-muted)] transition-transform group-open:rotate-180" />
      </summary>
      <div className="precision-event-body">{children}</div>
    </details>
  );
}

function AddButton({ onClick, children = 'Add event', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="precision-add-event"
    >
      <Plus size={15} aria-hidden="true" /> {children}
    </button>
  );
}

function ItemList({ items, renderItem, onRemove }) {
  if (items.length === 0) return null;

  return (
    <ul className="mt-4 space-y-2">
      {items.map((item, index) => (
        <li key={`${JSON.stringify(item)}-${index}`} className="precision-event-entry flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-[var(--mb-cream)] px-3 py-2.5">
          <span className="font-instrument text-xs font-semibold text-[var(--mb-ink)]">{renderItem(item)}</span>
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="precision-event-remove rounded-lg p-2 text-[var(--mb-muted)] transition hover:bg-[var(--mb-pink)]/10 hover:text-[var(--mb-pink)]"
            aria-label={'Remove ' + renderItem(item)}
          >
            <Trash2 size={15} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function adjustmentLabel(kind, event) {
  if (kind === 'incomeChange') return 'Set income to ' + formatCurrency(event.income);
  if (kind === 'promotion') return 'Increase income by ' + event.percent + '%';
  return 'Reduce income by ' + event.percent + '%';
}

function IncomeConflict({ conflict, onResolve, onCancel }) {
  const titleId = useId();
  const descriptionId = useId();
  const heading = useRef(null);

  useEffect(() => {
    if (!conflict) return;
    const previous = document.activeElement;
    heading.current?.focus();
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [conflict]);

  if (!conflict) return null;
  const { year, existing, proposed } = conflict;

  return (
    <section className="precision-income-conflict" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <h3 id={titleId} tabIndex={-1} ref={heading}>One income change in {formatFinancialYear(year)}</h3>
      <p id={descriptionId}>
        {proposed
          ? 'You already have an income change in this financial year. Keep the existing change or replace it with the new one.'
          : 'This old scenario has competing income changes in this financial year. Choose which one to keep before recalculating.'}
      </p>
      <div className="precision-income-conflict__actions">
        {existing.map(({ kind, index, event }) => (
          <button key={kind + '-' + index} type="button" onClick={() => onResolve({ kind, index })}>
            Keep: {adjustmentLabel(kind, event)}
          </button>
        ))}
        {proposed ? (
          <button type="button" data-primary onClick={() => onResolve('proposed')}>
            Replace with: {adjustmentLabel(proposed.kind, proposed.event)}
          </button>
        ) : null}
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </section>
  );
}
export default function ScenarioBuilder({
  voluntary,
  promotion,
  careerBreak,
  reduction,
  incomeChange,
  reductionIncome,
  incomeConflict,
  onResolveIncomeConflict,
  onCancelIncomeConflict,
  incomeError,
}) {
  const [incomeMode, setIncomeMode] = useState('percent');
  const [reductionMode, setReductionMode] = useState('percent');
  const reductionFixed = reductionMode === 'amount';
  const reductionNoteId = useId();
  const reductionBreakNoteId = useId();
  const [lastIncomePanel, setLastIncomePanel] = useState('promotion');
  const incomeNoteId = useId();
  const careerNoteId = useId();
  const fixedMode = incomeMode === 'amount';
  const incomeYear = promotion.temp.year;
  const duringBreak = (year) => careerBreak.items.some(({ startYear, duration }) => (
    Number(year) >= Number(startYear) && Number(year) < Number(startYear) + Number(duration)
  ));
  return (
    <section className="precision-housing precision-housing--yellow" aria-labelledby="scenario-builder-title">
      <PrecisionHeading title="What could change?" id="scenario-builder-title" icon={Sparkles} detail="Add only the life events you want to test." />
      <div id="hecs-income-events" className="precision-insert precision-events-insert">
        <IncomeConflict conflict={incomeConflict} onResolve={onResolveIncomeConflict} onCancel={onCancelIncomeConflict} />
        <ScenarioPanel kind="voluntary" count={voluntary.items.length}>
          <div className="precision-event-form">
            <CompactField label="Financial year" fiscal value={voluntary.temp.year} onChange={(year) => voluntary.setTemp({ ...voluntary.temp, year })}  />
            <CompactField label="Amount" value={voluntary.temp.amount} onChange={(amount) => voluntary.setTemp({ ...voluntary.temp, amount })} suffix="$" />
            <AddButton onClick={() => voluntary.add()} />
          </div>
          {voluntary.error ? <p role="alert" className="mt-2 text-sm text-[var(--mb-ink)]">{voluntary.error}</p> : null}
          <ItemList items={voluntary.items} renderItem={(item) => `${formatCurrency(item.amount)} in ${formatFinancialYear(item.year)}`} onRemove={voluntary.remove} />
        </ScenarioPanel>

        <ScenarioPanel kind="promotion" count={promotion.items.length + (incomeChange?.items.length ?? 0)}>
          <form onSubmit={(event) => { event.preventDefault(); setLastIncomePanel('promotion'); if (fixedMode) incomeChange?.add(); else promotion.add(); }}>
            {incomeChange ? (
              <div className="precision-income-mode" role="group" aria-label="Income change method">
                <button type="button" aria-pressed={!fixedMode} onClick={() => setIncomeMode('percent')}>Increase by %</button>
                <button type="button" aria-pressed={fixedMode} onClick={() => setIncomeMode('amount')}>Set new income</button>
              </div>
            ) : null}
            <p className="precision-income-note" id={incomeNoteId}>
              {fixedMode
                ? 'Enter the income you expect to earn in that financial year. Annual income growth continues from this amount.'
                : 'Increase the projected income for this financial year.'}
            </p>
            {duringBreak(incomeYear) ? (
              <p className="precision-income-note" id={careerNoteId}>
                During a career break, repayment income stays at $0. This changes the income your projection resumes after the break.
              </p>
            ) : null}
            <div className="precision-event-form">
              <CompactField label="Financial year" fiscal value={incomeYear} onChange={(year) => {
                promotion.setTemp({ ...promotion.temp, year });
              }} />
              {fixedMode ? (
                <CompactField label="New annual repayment income" money value={incomeChange.temp.income}
                  describedBy={duringBreak(incomeYear) ? incomeNoteId + ' ' + careerNoteId : incomeNoteId}
                  onChange={(income) => incomeChange.setTemp({ ...incomeChange.temp, income })} />
              ) : (
                <CompactField label="Increase" value={promotion.temp.percent} suffix="%"
                  describedBy={duringBreak(incomeYear) ? incomeNoteId + ' ' + careerNoteId : incomeNoteId}
                  onChange={(percent) => promotion.setTemp({ ...promotion.temp, percent })} />
              )}
              <AddButton type="submit">{fixedMode ? 'Add income change' : 'Add event'}</AddButton>
            </div>
          </form>
          {incomeError && lastIncomePanel === 'promotion' ? <p role="alert" className="precision-income-note">{incomeError}</p> : null}
          <ItemList items={promotion.items} renderItem={(item) => '+' + item.percent + '% income in ' + formatFinancialYear(item.year)} onRemove={promotion.remove} />
          {incomeChange ? (
            <ItemList items={incomeChange.items}
              renderItem={(item) => formatCurrency(item.income) + ' income from ' + formatFinancialYear(item.year)}
              onRemove={index => incomeChange.remove(incomeChange.items[index])} />
          ) : null}
        </ScenarioPanel>

        <ScenarioPanel kind="break" count={careerBreak.items.length}>
          <div className="precision-event-form">
            <CompactField label="Start FY" fiscal value={careerBreak.temp.startYear} onChange={(startYear) => careerBreak.setTemp({ ...careerBreak.temp, startYear })}  />
            <CompactField label="Duration" value={careerBreak.temp.duration} onChange={(duration) => careerBreak.setTemp({ ...careerBreak.temp, duration })} suffix="yrs" />
            <AddButton onClick={() => careerBreak.add()} />
          </div>
          <ItemList items={careerBreak.items} renderItem={(item) => `${item.duration} ${Number(item.duration) === 1 ? 'year' : 'years'} from ${formatFinancialYear(item.startYear)}`} onRemove={careerBreak.remove} />
        </ScenarioPanel>

        <ScenarioPanel kind="reduction" count={reduction.items.length + reductionIncome.items.length}>
          <form onSubmit={(event) => { event.preventDefault(); setLastIncomePanel('reduction'); if (reductionFixed) reductionIncome.add(); else reduction.add(); }}>
            <div className="precision-income-mode" role="group" aria-label="Pay reduction method">
              <button type="button" aria-pressed={!reductionFixed} onClick={() => setReductionMode('percent')}>Decrease by %</button>
              <button type="button" aria-pressed={reductionFixed} onClick={() => setReductionMode('amount')}>Set new income</button>
            </div>
            <p className="precision-income-note" id={reductionNoteId}>
              {reductionFixed
                ? 'Enter the income you expect to earn in that financial year. Annual income growth continues from this amount.'
                : 'Decrease the projected income for this financial year.'}
            </p>
            {duringBreak(reduction.temp.year) ? (
              <p className="precision-income-note" id={reductionBreakNoteId}>
                During a career break, repayment income stays at $0. This changes the income your projection resumes after the break.
              </p>
            ) : null}
            <div className="precision-event-form">
              <CompactField label="Financial year" fiscal value={reduction.temp.year} onChange={(year) => reduction.setTemp({ ...reduction.temp, year })} />
              {reductionFixed ? (
                <CompactField label="New annual repayment income" money value={reductionIncome.temp.income}
                  describedBy={duringBreak(reduction.temp.year) ? reductionNoteId + ' ' + reductionBreakNoteId : reductionNoteId}
                  onChange={(income) => reductionIncome.setTemp({ ...reductionIncome.temp, income })} />
              ) : (
                <CompactField label="Decrease" value={reduction.temp.percent} suffix="%"
                  describedBy={duringBreak(reduction.temp.year) ? reductionNoteId + ' ' + reductionBreakNoteId : reductionNoteId}
                  onChange={(percent) => reduction.setTemp({ ...reduction.temp, percent })} />
              )}
              <AddButton type="submit">{reductionFixed ? 'Add income change' : 'Add event'}</AddButton>
            </div>
          </form>
          {incomeError && lastIncomePanel === 'reduction' ? <p role="alert" className="precision-income-note">{incomeError}</p> : null}
          <ItemList items={reduction.items} renderItem={(item) => `-${item.percent}% income in ${formatFinancialYear(item.year)}`} onRemove={reduction.remove} />
          <ItemList items={reductionIncome.items}
            renderItem={(item) => formatCurrency(item.income) + ' income from ' + formatFinancialYear(item.year)}
            onRemove={index => reductionIncome.remove(reductionIncome.items[index])} />
        </ScenarioPanel>
        <p className="precision-events-note">Your original path remains available for comparison.</p>
        <a className="precision-see-impact" href="#repayment-timeline">See the impact <span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}
