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
import { useId } from 'react';

import { formatCurrency } from '../../lib/hecsRates';

const PANELS = {
  voluntary: {
    title: 'Extra repayment',
    description: 'Test what happens if you pay an extra amount before indexation.',
    icon: DollarSign,
    colour: 'var(--mb-mint)',
  },
  promotion: {
    title: 'Promotion or pay rise',
    description: 'Add a larger one-off income increase in a future year.',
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

function CompactField({ label, value, onChange, suffix, fiscal, width = 'flex-1' }) {
  const id = useId();

  return (
    <div className={width}>
      <label htmlFor={id} className="mb-1.5 block font-instrument text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--mb-muted)]">
        {label}
      </label>
      <div className="precision-field-well">
        <input
          id={id}
          type="number"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="precision-number"
        />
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
          <span className="rounded-full bg-[var(--mb-ink)] px-2.5 py-1 font-mono text-[10px] font-bold text-white">{count}</span>
        ) : null}
        <ChevronDown size={18} className="shrink-0 text-[var(--mb-muted)] transition-transform group-open:rotate-180" />
      </summary>
      <div className="precision-event-body">{children}</div>
    </details>
  );
}

function AddButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="precision-add-event"
    >
      <Plus size={15} aria-hidden="true" /> Add event
    </button>
  );
}

function ItemList({ items, renderItem, onRemove }) {
  if (items.length === 0) return null;

  return (
    <ul className="mt-4 space-y-2">
      {items.map((item, index) => (
        <li key={`${JSON.stringify(item)}-${index}`} className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-[var(--mb-cream)] px-3 py-2.5">
          <span className="font-instrument text-xs font-semibold text-[var(--mb-ink)]">{renderItem(item)}</span>
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="rounded-lg p-2 text-[var(--mb-muted)] transition hover:bg-[var(--mb-pink)]/10 hover:text-[var(--mb-pink)]"
            aria-label="Remove scenario"
          >
            <Trash2 size={15} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function ScenarioBuilder({
  voluntary,
  promotion,
  careerBreak,
  reduction,
}) {
  return (
    <section className="precision-housing precision-housing--yellow" aria-labelledby="scenario-builder-title">
      <PrecisionHeading title="What could change?" id="scenario-builder-title" icon={Sparkles} detail="Add only the life events you want to test." />
      <div className="precision-insert precision-events-insert">
        <ScenarioPanel kind="voluntary" count={voluntary.items.length}>
          <div className="precision-event-form">
            <CompactField label="Financial year" fiscal value={voluntary.temp.year} onChange={(year) => voluntary.setTemp({ ...voluntary.temp, year })}  />
            <CompactField label="Amount" value={voluntary.temp.amount} onChange={(amount) => voluntary.setTemp({ ...voluntary.temp, amount })} suffix="$" />
            <AddButton onClick={() => voluntary.add()} />
          </div>
          {voluntary.error ? <p role="alert" className="mt-2 text-sm text-[var(--mb-ink)]">{voluntary.error}</p> : null}
          <ItemList items={voluntary.items} renderItem={(item) => `${formatCurrency(item.amount)} in ${formatFinancialYear(item.year)}`} onRemove={voluntary.remove} />
        </ScenarioPanel>

        <ScenarioPanel kind="promotion" count={promotion.items.length}>
          <div className="precision-event-form">
            <CompactField label="Financial year" fiscal value={promotion.temp.year} onChange={(year) => promotion.setTemp({ ...promotion.temp, year })}  />
            <CompactField label="Increase" value={promotion.temp.percent} onChange={(percent) => promotion.setTemp({ ...promotion.temp, percent })} suffix="%" />
            <AddButton onClick={() => promotion.add()} />
          </div>
          <ItemList items={promotion.items} renderItem={(item) => `+${item.percent}% income in ${formatFinancialYear(item.year)}`} onRemove={promotion.remove} />
        </ScenarioPanel>

        <ScenarioPanel kind="break" count={careerBreak.items.length}>
          <div className="precision-event-form">
            <CompactField label="Start FY" fiscal value={careerBreak.temp.startYear} onChange={(startYear) => careerBreak.setTemp({ ...careerBreak.temp, startYear })}  />
            <CompactField label="Duration" value={careerBreak.temp.duration} onChange={(duration) => careerBreak.setTemp({ ...careerBreak.temp, duration })} suffix="yrs" />
            <AddButton onClick={() => careerBreak.add()} />
          </div>
          <ItemList items={careerBreak.items} renderItem={(item) => `${item.duration} ${Number(item.duration) === 1 ? 'year' : 'years'} from ${formatFinancialYear(item.startYear)}`} onRemove={careerBreak.remove} />
        </ScenarioPanel>

        <ScenarioPanel kind="reduction" count={reduction.items.length}>
          <div className="precision-event-form">
            <CompactField label="Financial year" fiscal value={reduction.temp.year} onChange={(year) => reduction.setTemp({ ...reduction.temp, year })}  />
            <CompactField label="Decrease" value={reduction.temp.percent} onChange={(percent) => reduction.setTemp({ ...reduction.temp, percent })} suffix="%" />
            <AddButton onClick={() => reduction.add()} />
          </div>
          <ItemList items={reduction.items} renderItem={(item) => `-${item.percent}% income in ${formatFinancialYear(item.year)}`} onRemove={reduction.remove} />
        </ScenarioPanel>
        <p className="precision-events-note">Your original path remains available for comparison.</p>
        <a className="precision-see-impact" href="#repayment-timeline">See the impact <span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}
