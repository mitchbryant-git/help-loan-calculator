import { PrecisionHeading } from './PrecisionHousing';
import { financialYearSuffix } from './financialYear';
import { ChartNoAxesColumnIncreasing, Layers, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import './plannerAssumptions.css';

function InfoHint({ text, label }) {
  const [isOpen, setIsOpen] = useState(false);
  const hintId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleDocumentClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="planner-info-hint">
      <button
        ref={buttonRef}
        type="button"
        className="planner-info-trigger"
        aria-label={`About ${label}`}
        aria-expanded={isOpen}
        aria-controls={hintId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true">?</span>
      </button>
      {isOpen ? (
        <div id={hintId} className="planner-info-panel precision-hint" role="note">
          {text}
        </div>
      ) : null}
    </div>
  );
}

function NumberField({ label, value, onChange, suffix, fiscal, help, nudge }) {
  const id = useId();

  return (
    <div>
      <div className="planner-info-row mb-2">
        <label htmlFor={id} className="font-instrument text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--mb-muted)]">
          {label}
        </label>
        {help ? <InfoHint text={help} label={label} /> : null}
      </div>
      <div className="precision-field-well" data-money={suffix === "$" && value !== "" ? "true" : undefined}>
        {suffix ? <span aria-hidden="true">{suffix}</span> : null}
        <input
          id={id}
          type="number"
          value={value}
          onChange={(event) => {
            const nextValue = event.target.value;
            onChange(nextValue === '' ? '' : Number(nextValue));
          }}
          className="precision-number"
        />
        {suffix === "$" && value !== "" ? <span className="precision-formatted-money" aria-hidden="true">{Number(value).toLocaleString('en-AU')}</span> : null}
        {fiscal && financialYearSuffix(value) ? <span className="precision-fy-suffix" aria-hidden="true">{financialYearSuffix(value)}</span> : null}
      </div>
      {nudge ? (
        <p className={`mt-2 rounded-xl border p-3 font-instrument text-xs leading-relaxed ${nudge.type === 'info' ? 'border-[var(--mb-sky)]/25 bg-[var(--mb-sky)]/8 text-[var(--mb-ink)]' : 'border-[var(--mb-pink)]/25 bg-[var(--mb-pink)]/8 text-[var(--mb-ink)]'}`}>
          {nudge.msg}
        </p>
      ) : null}
    </div>
  );
}

function AssumptionSlider({ label, value, onChange, help, colour, disabled = false, icon: Icon }) {
  const id = useId();
  const [localValue, setLocalValue] = useState(value);
  const debounceTimer = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => () => clearTimeout(debounceTimer.current), []);

  const updateValue = (nextValue) => {
    setLocalValue(nextValue);
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => onChange(nextValue), 120);
  };

  return (
    <div>
      <div className="precision-assumption">
      <span className="precision-small-icon"><Icon size={15} aria-hidden="true" /></span>
      <div className="planner-assumption-heading">
        <label htmlFor={id} className="font-instrument text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--mb-muted)]">
          {label}
        </label>
        <InfoHint text={help} label={label} />
      </div>
      <div className="precision-slider-track">
      <input
        id={id}
        type="range"
        min="0"
        max="10"
        step="0.1"
        value={localValue}
        disabled={disabled}
        aria-valuetext={localValue + '%'}
        onChange={(event) => updateValue(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-black/10 accent-[var(--slider-colour)]"
        style={{ '--slider-colour': colour, '--slider-progress': String(localValue * 10) + '%' }}
      />
      <span className="precision-slider-scale" aria-hidden="true"><span>0%</span><span>10%</span></span>
      </div>
      <output htmlFor={id}>{disabled ? 'Frozen' : localValue + '%'}</output>
      </div>
    </div>
  );
}

export default function PlannerSetup({ inputs, onInputChange, nudge }) {
  return (
    <section
      className="planner-setup precision-housing precision-housing--blue"
      style={{ '--card-accent': 'var(--mb-sky)' }}
      aria-labelledby="planner-setup-title"
    >
      <PrecisionHeading title="Your starting point" id="planner-setup-title" icon={SlidersHorizontal} detail="Set the numbers that apply to you." />
      <div className="precision-insert precision-planner-insert">
      <div className="planner-setup__fields precision-pair">
        <NumberField
          label="HECS debt balance"
          value={inputs.startingDebt}
          onChange={(value) => onInputChange('startingDebt', value)}
          suffix="$"
          nudge={nudge?.field === 'startingDebt' ? nudge : null}
          help="Enter the HELP balance you expect at the start of the first year shown. For a future start, use the estimated balance in that year’s dollars. The loan limit caps new borrowing, not accumulated debt."
        />
        <NumberField
          label="Repayment income"
          value={inputs.startingIncome}
          onChange={(value) => onInputChange('startingIncome', value)}
          suffix="$"
          nudge={nudge?.field === 'startingIncome' ? nudge : null}
          help="Enter expected repayment income in the first year’s dollars, not today’s if starting later. This is broader than salary and can include taxable income and reportable add-backs."
        />
      </div>

      <section className="planner-setup__assumptions" aria-labelledby="hecs-assumptions-title">
        <h3 id="hecs-assumptions-title" className="precision-assumptions-title">Planning assumptions</h3>
        <p className="precision-assumption-caption precision-assumptions-intro">Adjust these to explore a different future.</p>
        <div className="planner-setup__assumption-grid precision-assumption-grid">
          <AssumptionSlider
            label="Annual income growth"
            value={inputs.wageGrowth}
            onChange={(value) => onInputChange('wageGrowth', value)}
            colour="var(--mb-sky)"
            icon={ChartNoAxesColumnIncreasing}
            help="How much you expect your repayment income to rise each year. Use an income change below to model a bigger jump."
          />
          <AssumptionSlider
            label="Annual repayment threshold growth"
            value={inputs.projectionModel === 'legacy' ? 0 : inputs.thresholdGrowth}
            disabled={inputs.projectionModel === 'legacy'}
            onChange={(value) => onInputChange('thresholdGrowth', value)}
            colour="var(--mb-sky)"
            icon={TrendingUp}
            help={inputs.projectionModel === 'legacy'
              ? 'This shared plan uses the old frozen-threshold model. Recalculate with the updated rules to adjust future threshold growth.'
              : 'How fast the income level at which compulsory repayments start rises in future years. The 3.1% starting estimate is based on historical Australian earnings, not a forecast. Published thresholds are used where available; this rate applies to future years only.'}
          />
          <AssumptionSlider
            label="Annual debt indexation"
            value={inputs.indexationRate}
            onChange={(value) => onInputChange('indexationRate', value)}
            colour="var(--mb-sky)"
            icon={Layers}
            help="How much eligible unpaid debt grows each year. Actual indexation is the lower of CPI and WPI. The 2.8% default was the rate on 1 June 2026, not a forecast."
          />
          <p className="precision-assumption-caption">Income growth and repayment threshold growth are separate. All three rates are planning assumptions.</p>
          <div className="grid grid-cols-2 gap-4">
            <NumberField
              label="First financial year"
              fiscal
              value={inputs.firstYear}
              onChange={(value) => onInputChange('firstYear', value)}
              help="The first financial year represented in your plan after finishing study."
            />
            <NumberField
              label="Age in that FY"
              value={inputs.startingAge}
              onChange={(value) => onInputChange('startingAge', value)}
              help="Your age in the first working year so the result can estimate your payoff age."
            />
          </div>
          <p className="precision-assumption-caption">Enter debt and repayment income in dollars for your selected starting year.</p>
        </div>
      </section>
      </div>
    </section>
  );
}
