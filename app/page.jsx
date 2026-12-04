"use client";

import { ATN_LOGO } from '../lib/brand';
import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Menu, RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_WAGE_GROWTH,
  CURRENT_INDEXATION_RATE,
} from '../lib/hecsRates';
import { buildIndexedProjection, buildProjection } from '../lib/help/projection-engine.mjs';
import { DEFAULT_THRESHOLD_GROWTH_ASSUMPTION, FIRST_MARGINAL_FY, findIncomeConflicts } from '../lib/help/indexed-thresholds.mjs';
import PrimaryResult from '../components/help/PrimaryResult';
import PlannerSetup from '../components/help/PlannerSetup';
import ScenarioBuilder from '../components/help/ScenarioBuilder';
import Timeline from '../components/help/Timeline';
import YearTable from '../components/help/YearTable';
import MethodAndSources from '../components/help/MethodAndSources';
import GuideNavigation from '../components/help/GuideNavigation';
import HelpFaq from '../components/help/HelpFaq';
import ShareResult from '../components/help/ShareResult';
import ShareResultsCard from '../components/help/ShareResultsCard';
import './hecs-precision.css';
import HowToUseModal from '../components/help/HowToUseModal';
import HelpHero from '../components/help/HelpHero';
import HecsSiteMenu from '../components/help/HecsSiteMenu';
import Image from 'next/image';
import { getSharedEvents, getSharedPlanParams, getSharedProjectionSettings } from '../lib/help/share-plan.mjs';

// Helper component to bridge Recharts internal state to React state
const ShareIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
    <polyline points="16 6 12 2 8 6"/>
    <line x1="12" y1="2" x2="12" y2="15"/>
  </svg>
);

const DEFAULT_STARTING_INCOME = 85000;
const incomeKeys = { promotion: 'promotions', reduction: 'reductions', incomeChange: 'incomeChanges' };

function resolveIncomeYear(draft, year, keep, proposed) {
  const next = { ...draft };
  for (const [kind, key] of Object.entries(incomeKeys)) {
    next[key] = draft[key].filter((event, index) => Number(event.year) !== year || (keep?.kind === kind && keep?.index === index));
  }
  if (proposed) next[incomeKeys[proposed.kind]].push(proposed.event);
  return next;
}

// --- MAIN COMPONENT ---

export default function App() {
  const [inputs, setInputs] = useState({
    startingDebt: 50000,
    startingIncome: DEFAULT_STARTING_INCOME,
    indexationRate: CURRENT_INDEXATION_RATE,
    wageGrowth: DEFAULT_WAGE_GROWTH,
    thresholdGrowth: DEFAULT_THRESHOLD_GROWTH_ASSUMPTION,
    projectionModel: 'indexed',
    firstYear: 2026,
    startingAge: 22
  });

  const [tempVoluntary, setTempVoluntary] = useState({ year: 2027, amount: 5000 });
  const [tempPromo, setTempPromo] = useState({ year: 2028, percent: 20 });
  const [tempIncome, setTempIncome] = useState({ year: 2028, income: 100000 });
  const [tempBreak, setTempBreak] = useState({ startYear: 2029, duration: 1 });
  const [tempReduction, setTempReduction] = useState({ year: 2031, percent: 20 });
  const [tempReductionIncome, setTempReductionIncome] = useState({ year: 2031, income: 65000 });

  const [promotions, setPromotions] = useState([]);
  const [incomeChanges, setIncomeChanges] = useState([]);
  const [incomeConflict, setIncomeConflict] = useState(null);
  const [incomeError, setIncomeError] = useState('');
  const [reductions, setReductions] = useState([]);
  const [voluntary, setVoluntary] = useState([]);
  const [breaks, setBreaks] = useState([]);

  const [nudge, setNudge] = useState(null);
  const [shareNotice, setShareNotice] = useState('');
  const [shareError, setShareError] = useState('');
  const [voluntaryError, setVoluntaryError] = useState('');
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const closeMenu = useCallback(() => setShowMenu(false), []);
  const closeHelp = useCallback(() => setShowHelpModal(false), []);
  const closeShare = useCallback(() => setShowShareModal(false), []);

  useEffect(() => {
    // These are draft form defaults, synchronised after the user changes the projection start year.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTempVoluntary(prev => ({ ...prev, year: inputs.firstYear + 1 }));
    setTempPromo(prev => ({ ...prev, year: inputs.firstYear + 2 }));
    setTempIncome(prev => ({ ...prev, year: inputs.firstYear + 2 }));
    setTempBreak(prev => ({ ...prev, startYear: inputs.firstYear + 3 }));
    setTempReduction(prev => ({ ...prev, year: inputs.firstYear + 5 }));
    setTempReductionIncome(prev => ({ ...prev, year: inputs.firstYear + 5 }));
  }, [inputs.firstYear]);

  // Shared plans use the URL fragment so calculator figures are not included in
  // analytics page locations or server requests. Legacy query-string links
  // remain readable and are cleaned from the address bar after hydration.
  useEffect(() => {
    const params = getSharedPlanParams(window.location);
    if (!params) return;

    const safe = (val, fallback, min, max) => {
      const n = parseFloat(val);
      return (!isNaN(n) && n >= min && n <= max) ? n : fallback;
    };
    let overrides;
    try { overrides = getSharedProjectionSettings(params); }
    catch (error) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShareError(error.message);
      window.history.replaceState({}, '', window.location.pathname + '#calculator');
      return;
    }
    if (params.has('d')) overrides.startingDebt   = safe(params.get('d'), 50000, 0, 500000);
    if (params.has('i')) overrides.startingIncome  = safe(params.get('i'), DEFAULT_STARTING_INCOME, 0, 500000);
    if (params.has('g')) overrides.wageGrowth      = safe(params.get('g'), DEFAULT_WAGE_GROWTH,   0, 10);
    if (params.has('x')) overrides.indexationRate  = safe(params.get('x'), CURRENT_INDEXATION_RATE,   0, 10);
    if (params.has('y')) overrides.firstYear       = Math.trunc(safe(params.get('y'), 2026, overrides.projectionModel === 'indexed' ? FIRST_MARGINAL_FY : 2020, 2100));
    if (params.has('a')) overrides.startingAge     = Math.trunc(safe(params.get('a'), 22, 15, 80));
    // Hydrate the calculator once from an external shared URL.
    if (Object.keys(overrides).length) setInputs(prev => ({ ...prev, ...overrides }));
    const { events, invalid } = getSharedEvents(params);
    if (events.promotions.length) setPromotions(events.promotions);
    if (events.incomeChanges?.length) setIncomeChanges(events.incomeChanges);
    if (events.voluntary.length) setVoluntary(events.voluntary);
    if (events.breaks.length) setBreaks(events.breaks);
    if (events.reductions.length) setReductions(events.reductions);
    if (invalid) setShareNotice('This link included invalid life events. Those events were not applied.');
    if (window.location.search) window.history.replaceState({}, '', `${window.location.pathname}#plan?${params.toString()}`);
    window.requestAnimationFrame(() => {
      document.getElementById('calculator')?.scrollIntoView({ block: 'start' });
    });
  }, []);

  // --- CALCULATION ENGINE ---
  const projectionEngine = inputs.projectionModel === 'legacy' ? buildProjection : buildIndexedProjection;
  const projection = useMemo(() => {
    try { return { rows: projectionEngine(inputs, { promotions, reductions, voluntary, breaks, incomeChanges }), error: '' }; }
    catch (error) {
      const message = error.message.startsWith('Event year') ? error.message + ' Edit or remove life events outside your revised dates.' : error.message;
      return {rows: [], error: message};
    }
  }, [inputs, promotions, reductions, breaks, voluntary, incomeChanges, projectionEngine]);
  const timelineData = projection.rows;
  const resultError = shareError || projection.error;

  const isLegacy = inputs.projectionModel === 'legacy';
  const hasLifeEvents = incomeChanges.length > 0 || promotions.length > 0 || reductions.length > 0 || voluntary.length > 0 || breaks.length > 0;

  // Base projection — same engine but no life events, for dual-line chart comparison
  const baseTimelineData = useMemo(
    () => (hasLifeEvents && !resultError ? projectionEngine(inputs) : []),
    [inputs, hasLifeEvents, projectionEngine, resultError]
  );

  const handleInputChange = (field, rawValue) => {
    if (shareError) setShareError('');
    if (rawValue === '') {
      setInputs(prev => ({ ...prev, [field]: '' }));
      setNudge(null);
      return;
    }
    let value = rawValue;
    let newNudge = null;

    if (field === 'startingDebt') {
      value = Math.min(500000, Math.max(0, value));
      if (value === 0) {
        newNudge = { field, type: 'info', msg: "Lucky you! Nothing to repay." };
      } else if (value > 129883) {
        newNudge = {
          field,
          type: 'info',
          msg: 'That can be valid. The HELP loan limit caps new borrowing, not the accumulated balance shown in myGov.',
        };
      }
    }
    if (field === 'startingIncome') {
      value = Math.max(0, value);
      if (value > 500000) {
        value = 500000;
        newNudge = { field, type: 'warning', msg: "This tool is capped at $500,000." };
      }
    }
    if (field === 'wageGrowth') {
      if (value > 10) {
        value = 10;
        newNudge = { field, type: 'warning', msg: "Capped at 10% (averaged over life). Try 3-4%." };
      }
    }
    if (field === 'indexationRate') {
      if (value > 10) {
        value = 10;
        newNudge = { field, type: 'warning', msg: "Capped at 10%. Try 3-4%." };
      }
    }
    if (field === 'thresholdGrowth') value = Math.max(0, Math.min(10, Number(value)));
    if (field === 'firstYear') {
      if (value.toString().length >= 4) value = Math.min(2100, Math.max(inputs.projectionModel === 'legacy' ? 2020 : FIRST_MARGINAL_FY, Math.trunc(value)));
    }
    if (field === 'startingAge') {
      if (value.toString().length >= 2) value = Math.min(80, Math.max(17, Math.trunc(value)));
    }

    setInputs(prev => ({ ...prev, [field]: value }));
    setNudge(newNudge);
  };

  const handleReset = () => {
    setShareError('');
    setShareNotice('');
    setVoluntaryError('');
    setInputs({
      startingDebt: 50000,
      startingIncome: DEFAULT_STARTING_INCOME,
      indexationRate: CURRENT_INDEXATION_RATE,
      wageGrowth: DEFAULT_WAGE_GROWTH,
      thresholdGrowth: DEFAULT_THRESHOLD_GROWTH_ASSUMPTION,
      projectionModel: 'indexed',
      firstYear: 2026,
      startingAge: 22
    });
    setIncomeConflict(null);
    setIncomeError('');
    setIncomeChanges([]);
    setTempIncome({ year: 2028, income: 100000 });
    setPromotions([]);
    setReductions([]);
    setVoluntary([]);
    setBreaks([]);
    setNudge(null);

    // Reset Temp Inputs
    setTempVoluntary({ year: 2027, amount: 5000 });
    setTempPromo({ year: 2028, percent: 20 });
    setTempBreak({ startYear: 2029, duration: 1 });
    setTempReduction({ year: 2031, percent: 20 });
    setTempReductionIncome({ year: 2031, income: 65000 });
  };

  const readIncome = () => ({ promotions, reductions, incomeChanges });
  const writeIncome = (draft) => {
    setPromotions(draft.promotions);
    setReductions(draft.reductions);
    setIncomeChanges(draft.incomeChanges);
  };

  const advanceIncomeForm = (kind, year, source) => {
    const next = Math.min(Number(inputs.firstYear) + 49, year + 1);
    if (kind === 'promotion' || (kind === 'incomeChange' && source !== 'reduction')) {
      setTempPromo(current => ({ ...current, year: next }));
      setTempIncome(current => ({ ...current, year: next }));
    } else {
      setTempReduction(current => ({ ...current, year: next }));
      setTempReductionIncome(current => ({ ...current, year: next }));
    }
  };

  const addIncome = (kind, raw, source) => {
    if (isLegacy) {
      setIncomeError('Recalculate with the updated model before adding an income change.');
      return;
    }
    if (incomeConflict) return;
    const year = Number(raw.year);
    const amountKey = kind === 'incomeChange' ? 'income' : 'percent';
    const value = Number(raw[amountKey]);
    const min = kind === 'incomeChange' ? 0 : 1;
    const max = kind === 'incomeChange' ? 500000 : 100;
    if (raw[amountKey] === '' || !Number.isFinite(value) || value < min || value > max ||
        !Number.isInteger(year) || !inputs.firstYear || year < Number(inputs.firstYear) || year > Number(inputs.firstYear) + 49) {
      setIncomeError(kind === 'incomeChange'
        ? 'Enter an annual income from $0 to $500,000 and a financial year within your plan.'
        : 'Enter a valid percentage and a financial year within your plan.');
      return;
    }
    setIncomeError('');
    const draft = readIncome();
    const proposed = { kind, event: {year, [amountKey]: value, ...(source === 'reduction' ? { source } : {})} };
    const key = incomeKeys[kind];
    const candidate = { ...draft, [key]: [...draft[key], proposed.event] };
    const conflict = findIncomeConflicts(candidate).find(item => item.year === year);
    if (conflict) {
      setIncomeConflict({
        year,
        existing: conflict.events.filter(item => !(item.kind === kind && item.index === draft[key].length)),
        proposed,
        draft,
      });
      return;
    }
    writeIncome(candidate);
    advanceIncomeForm(kind, year, source);
  };

  const finishLegacyUpgrade = () => {
    const adjusted = Number(inputs.firstYear) < FIRST_MARGINAL_FY;
    setInputs(prev => ({ ...prev, firstYear: Math.max(FIRST_MARGINAL_FY, Number(prev.firstYear) || 2026), projectionModel: 'indexed', thresholdGrowth: DEFAULT_THRESHOLD_GROWTH_ASSUMPTION }));
    setIncomeError('');
    setShareNotice(adjusted
      ? 'The first financial year changed to 2025-26, the earliest year supported by the updated model. Review any earlier life events.'
      : 'This plan now uses the updated repayment thresholds.');
  };

  const upgradeLegacy = () => {
    const draft = readIncome();
    const conflict = findIncomeConflicts(draft)[0];
    if (!conflict) {
      finishLegacyUpgrade();
      return;
    }
    setIncomeConflict({ year: conflict.year, existing: conflict.events, proposed: null, draft });
    window.requestAnimationFrame(() => document.getElementById('hecs-income-events')?.scrollIntoView({ block: 'center' }));
  };

  const resolveIncomeConflict = (choice) => {
    if (!incomeConflict) return;
    const { draft, year, proposed, existing } = incomeConflict;
    if (choice === 'proposed' && !proposed) return;
    if (choice !== 'proposed' && !existing.some(item => item.kind === choice?.kind && item.index === choice?.index)) return;
    const next = resolveIncomeYear(draft, year, typeof choice === 'object' ? choice : null, choice === 'proposed' ? proposed : null);
    if (!proposed) {
      const conflict = findIncomeConflicts(next)[0];
      if (conflict) {
        setIncomeConflict({ year: conflict.year, existing: conflict.events, proposed: null, draft: next });
        return;
      }
      finishLegacyUpgrade();
    } else if (choice === 'proposed') {
      advanceIncomeForm(proposed.kind, year, proposed.event.source);
    }
    writeIncome(next);
    setIncomeConflict(null);
  };

  const removeIncome = (kind, index) => {
    if (incomeConflict) return;
    const key = incomeKeys[kind];
    const draft = readIncome();
    writeIncome({ ...draft, [key]: draft[key].filter((_, itemIndex) => itemIndex !== index) });
  };

  const finalYear = timelineData.length > 0 ? timelineData[timelineData.length - 1].year : inputs.firstYear;
  const totalPaid = timelineData.reduce((acc, curr) => acc + curr.compulsory + curr.voluntary, 0);
  const totalIndexation = timelineData.reduce((acc, curr) => acc + curr.indexation, 0);
  const isDebtFree = timelineData.length > 0 && timelineData[timelineData.length - 1].endBalance <= (inputs.projectionModel === 'indexed' ? 1e-9 : 0.01);
  const finalAge = timelineData.length > 0 ? timelineData[timelineData.length - 1].age : inputs.startingAge;

  return (
    <div className="hecs-calculator-page hecs-precision min-h-screen bg-[var(--mb-cream)] pb-20 font-instrument text-[var(--mb-ink)] selection:bg-[var(--mb-mint)] selection:text-[var(--mb-ink)] relative overflow-x-hidden">

      {/* --- HEADER --- */}
      <header className="site-header" aria-label="HECS Debt Calculator" data-nosnippet>
        <div className="site-header__inner">
          <a className="hecs-atn-lockup" href="https://allthatsnext.com" aria-label="All That's Next home">
            <Image src={ATN_LOGO} unoptimized alt="All That's Next" width={1651} height={324} priority />
          </a>


          <div className="hecs-header-actions">
            {!isLegacy && <button
              onClick={() => setShowShareModal(true)}
              disabled={Boolean(resultError)}
              className="precision-key precision-masthead-key"
              aria-label="Share results"
            >
              <span className="precision-key-icon"><ShareIcon size={17} color="var(--mb-sky)" /></span>
              <span className="hidden md:inline text-xs font-bold uppercase tracking-wider font-montserrat">Share</span>
            </button>}

            <button
              onClick={handleReset}
              className="precision-key precision-masthead-key"
              aria-label="Reset calculator"
            >
              <span className="precision-key-icon"><RotateCcw size={17} aria-hidden="true" /></span>
              <span className="hidden md:inline text-xs font-bold uppercase tracking-wider font-montserrat">Reset</span>
            </button>

            <button type="button" onClick={() => setShowMenu(true)}
              className="precision-key precision-masthead-key" aria-label="Menu"
              aria-haspopup="dialog" aria-expanded={showMenu} aria-controls="hecs-site-menu">
              <span className="precision-key-icon"><Menu size={17} aria-hidden="true" /></span>
            </button>
          </div>
        </div>
      </header>

      <HecsSiteMenu open={showMenu} onClose={closeMenu} onOpenHelp={() => setShowHelpModal(true)} />

      <main className="relative z-10 app-fade-in">
        <HelpHero onOpenHelp={() => setShowHelpModal(true)} />
        <div className="precision-page-inner">

        <div id="calculator" className="precision-workspace">
          <aside className="precision-planner-slot" data-nosnippet>
            <PlannerSetup inputs={inputs} onInputChange={handleInputChange} nudge={nudge} />
          </aside>

          <div className="precision-result-slot">
            <PrimaryResult
              isDebtFree={isDebtFree}
              finalYear={finalYear}
              firstYear={inputs.firstYear}
              finalAge={finalAge}
              totalPaid={totalPaid}
              totalIndexation={totalIndexation}
              startingDebt={inputs.startingDebt}
              remainingBalance={timelineData.at(-1)?.endBalance ?? 0}
              firstRow={timelineData[0]}
              thresholdGrowth={inputs.thresholdGrowth}
              wageGrowth={inputs.wageGrowth}
              indexationRate={inputs.indexationRate}
              projectionModel={inputs.projectionModel}
              onUpgradeLegacy={upgradeLegacy}
              resultError={resultError}
              shareNotice={shareNotice}
            />
          </div>

          <div className="precision-timeline-slot">
            <Timeline
              timelineData={timelineData}
              baseTimelineData={baseTimelineData}
              breaks={breaks}
              promotions={promotions}
              reductions={reductions}
              incomeChanges={incomeChanges}
              voluntary={voluntary}
              hasLifeEvents={hasLifeEvents}
            />
          </div>

          <aside className="precision-events-slot" data-nosnippet>
            <ScenarioBuilder
              voluntary={{
                items: voluntary,
                temp: tempVoluntary,
                setTemp: (value) => { setVoluntaryError(''); setTempVoluntary(value); },
                error: voluntaryError,
                add: () => {
                  if (!Number.isInteger(Number(tempVoluntary.year)) || Number(tempVoluntary.year) < Number(inputs.firstYear) || Number(tempVoluntary.year) > Number(inputs.firstYear) + 49 || !Number.isFinite(Number(tempVoluntary.amount)) || Number(tempVoluntary.amount) <= 0 || Number(tempVoluntary.amount) > 500000) {
                    setVoluntaryError('Enter a positive amount up to $500,000 and a year within your plan.');
                    return;
                  }
                  setVoluntaryError('');
                  setVoluntary([...voluntary, { year: tempVoluntary.year, amount: tempVoluntary.amount }]);
                  setTempVoluntary((current) => ({ ...current, year: Number(current.year) + 1 }));
                },
                remove: (index) => setVoluntary(voluntary.filter((_, itemIndex) => itemIndex !== index)),
              }}
              promotion={{
                items: promotions,
                temp: tempPromo,
                setTemp: value => {
                  setIncomeError('');
                  setTempPromo(value);
                  setTempIncome(current => ({ ...current, year: value.year }));
                },
                add: () => addIncome('promotion', tempPromo),
                remove: index => removeIncome('promotion', index),
              }}
              incomeChange={{
                items: incomeChanges.filter(event => event.source !== 'reduction'),
                temp: tempIncome,
                setTemp: value => {
                  setIncomeError('');
                  setTempIncome(value);
                  setTempPromo(current => ({ ...current, year: value.year }));
                },
                add: () => addIncome('incomeChange', tempIncome),
                remove: item => removeIncome('incomeChange', incomeChanges.indexOf(item)),
              }}
              incomeConflict={incomeConflict}
              onResolveIncomeConflict={resolveIncomeConflict}
              onCancelIncomeConflict={() => setIncomeConflict(null)}
              incomeError={incomeError}
              isLegacy={isLegacy}
              careerBreak={{
                items: breaks,
                temp: tempBreak,
                setTemp: setTempBreak,
                add: () => {
                  if (!tempBreak.startYear || !tempBreak.duration) return;
                  setBreaks([...breaks, { startYear: tempBreak.startYear, duration: tempBreak.duration }]);
                  setTempBreak((current) => ({ ...current, startYear: Number(current.startYear) + Number(current.duration) }));
                },
                remove: (index) => setBreaks(breaks.filter((_, itemIndex) => itemIndex !== index)),
              }}
              reduction={{
                items: reductions,
                temp: tempReduction,
                setTemp: value => {
                  setIncomeError('');
                  setTempReduction(value);
                  setTempReductionIncome(current => ({ ...current, year: value.year }));
                },
                add: () => addIncome('reduction', tempReduction),
                remove: index => removeIncome('reduction', index),
              }}
              reductionIncome={{
                items: incomeChanges.filter(event => event.source === 'reduction'),
                temp: tempReductionIncome,
                setTemp: value => { setIncomeError(''); setTempReductionIncome(value); },
                add: () => addIncome('incomeChange', tempReductionIncome, 'reduction'),
                remove: item => removeIncome('incomeChange', incomeChanges.indexOf(item)),
              }}
            />

            {!isLegacy && !resultError ? <ShareResultsCard onOpen={() => setShowShareModal(true)} /> : null}
          </aside>
        </div>

        <div className="precision-support">
          <YearTable timelineData={timelineData} />

          <GuideNavigation />

          <HelpFaq />

          <MethodAndSources indexationRate={inputs.indexationRate} wageGrowth={inputs.wageGrowth} thresholdGrowth={inputs.thresholdGrowth} projectionModel={inputs.projectionModel} />

          {/* --- STRUCTURED FOOTER --- */}
          <div className="col-span-full px-0 md:px-4 w-full" style={{ marginTop: 24 }}>
            <div
              className="max-w-[640px] mx-auto px-6 text-[var(--mb-ink)]"
              style={{
                border: '1px solid rgba(16,24,32,0.12)',
                borderRadius: 16,
                background: 'rgba(255,250,241,0.78)',
                paddingTop: 20,
                paddingBottom: 16,
              }}
            >
              {/* Decorative gradient line */}
              <div style={{
                width: '60%', height: 1, margin: '0 auto 20px',
                background: 'linear-gradient(90deg, transparent 0%, var(--mb-sky) 25%, var(--mb-pink) 55%, var(--mb-mint) 85%, transparent 100%)',
                opacity: 0.5,
              }} />

              {/* Link columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-x-8 gap-y-5" style={{ marginBottom: 16 }}>
                {/* Column 1: Guides */}
                <div>
                  <div className="font-impact text-[10px] uppercase tracking-widest text-[var(--mb-muted)]" style={{ marginBottom: 14 }}>Guides</div>
                  {[
                    { href: '/hecs-repayment-thresholds-2026-27', label: 'HECS Repayment Thresholds 2026-27' },
                    { href: '/why-hecs-repayment-thresholds-rise', label: 'Why repayment thresholds rise' },
                    { href: '/hecs-indexation-2026', label: 'HECS Indexation 2026' },
                    { href: '/how-hecs-indexation-works', label: 'How HECS Indexation Works' },
                    { href: '/hecs-debt-and-home-loans', label: 'HECS Debt & Home Loans' },
                    { href: '/real-cost-of-starting-uni-before-youre-ready', label: 'The Real Cost of Starting Uni Early' },
                    { href: '/hecs-help-vs-fee-help', label: 'HECS-HELP vs FEE-HELP' },
                    { href: '/help-borrowing-limit', label: 'The HELP Borrowing Limit 2026' },
                  ].map(({ href, label }) => (
                    <Link
                      key={href}
                      href={href}
                      className="block font-instrument text-[12px] text-[var(--mb-muted)] no-underline hover:text-[var(--mb-sky)] transition-colors"
                      style={{ marginBottom: 10, lineHeight: 1.5 }}
                    >
                      {label}
                    </Link>
                  ))}
                </div>

                {/* Column 2: Links + Connect stacked */}
                <div>
                  <div className="font-impact text-[10px] uppercase tracking-widest text-[var(--mb-muted)]" style={{ marginBottom: 14 }}>Links</div>
                  <Link href="/privacy-policy" className="block font-instrument text-[12px] text-[var(--mb-muted)] no-underline hover:text-[var(--mb-sky)] transition-colors" style={{ marginBottom: 10, lineHeight: 1.5 }}>
                    Privacy Policy
                  </Link>
                  <a href="https://allthatsnext.com" target="_blank" rel="noopener noreferrer" className="block font-instrument text-[12px] text-[var(--mb-muted)] no-underline hover:text-[var(--mb-sky)] transition-colors" style={{ marginBottom: 10, lineHeight: 1.5 }}>
                    All That&apos;s Next
                  </a>

                  <div style={{ marginTop: 24 }}>
                    <div className="font-impact text-[10px] uppercase tracking-widest text-[var(--mb-muted)]" style={{ marginBottom: 14 }}>Connect</div>
                    <a href="https://www.tiktok.com/@itsmitchbryant" target="_blank" rel="noopener noreferrer" className="block font-instrument text-[12px] text-[var(--mb-muted)] no-underline hover:text-[var(--mb-sky)] transition-colors" style={{ marginBottom: 10, lineHeight: 1.5 }}>
                      TikTok @itsmitchbryant
                    </a>
                    <a href="https://www.instagram.com/itsmitchbryant" target="_blank" rel="noopener noreferrer" className="block font-instrument text-[12px] text-[var(--mb-muted)] no-underline hover:text-[var(--mb-sky)] transition-colors" style={{ marginBottom: 10, lineHeight: 1.5 }}>
                      Instagram @itsmitchbryant
                    </a>
                    <a href="mailto:hello@mitchbryant.com" className="flex items-center gap-1.5 font-instrument text-[12px] text-[var(--mb-muted)] no-underline hover:text-[var(--mb-sky)] transition-colors" style={{ marginBottom: 10, lineHeight: 1.5 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                      hello@mitchbryant.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Bottom bar */}
              <div
                className="text-center pt-4"
                style={{ borderTop: '1px solid rgba(16,24,32,0.10)', marginTop: 8 }}
              >
                <span className="font-instrument text-[11px] text-[var(--mb-muted)]">
                  © 2026 All That&apos;s Next · allthatsnext.com
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </main>

      <ShareResult
        open={showShareModal && !resultError && !isLegacy}
        onClose={closeShare}
        inputs={inputs}
        promotions={promotions}
        incomeChanges={incomeChanges}
        voluntary={voluntary}
        breaks={breaks}
        reductions={reductions}
        timelineData={timelineData}
        totalPaid={totalPaid}
        totalIndexation={totalIndexation}
        isDebtFree={isDebtFree}
        finalYear={finalYear}
        finalAge={finalAge}
      />

      <HowToUseModal open={showHelpModal} onClose={closeHelp} />
    </div>
  );
}
