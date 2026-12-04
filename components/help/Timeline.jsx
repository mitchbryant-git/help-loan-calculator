import { PrecisionHeading } from './PrecisionHousing';
import { formatFinancialYear } from './financialYear';
import dynamic from 'next/dynamic';
import { ChartLine } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { formatCurrency } from '../../lib/hecsRates';

const EVENT_TYPES = {
  voluntary: {
    label: 'Extra repayment',
    colour: '#08D8B8',
    symbol: '$',
  },
  promotion: {
    label: 'Promotion or pay rise',
    colour: '#F8D018',
    symbol: '↑',
  },
  break: {
    label: 'Career break',
    colour: '#0068D8',
    symbol: 'II',
  },
  incomeChange: {
    label: 'Set new income',
    colour: '#F8D018',
    symbol: '$',
  },
  reduction: {
    label: 'Pay reduction',
    colour: '#F84878',
    symbol: '↓',
  },
};

function thresholdLabel(status) {
  return status === 'published' ? 'published' : 'estimated';
}

function repaymentFor(row) {
  return (row?.compulsory || 0) + (row?.voluntary || 0);
}

function eventDescription(kind, event) {
  if (kind === 'voluntary') return `${formatCurrency(event.amount)} extra repayment`;
  if (kind === 'incomeChange') return 'New income: ' + formatCurrency(event.income);
  if (kind === 'promotion') return `Income increased ${event.percent}%`;
  if (kind === 'break') {
    const duration = Number(event.duration);
    return `${duration} ${duration === 1 ? 'year' : 'years'} away from work`;
  }
  return `Income reduced ${event.percent}%`;
}

const TimelineChart = dynamic(
  async () => {
    const {
      Area,
      AreaChart,
      CartesianGrid,
      ReferenceArea,
      ReferenceDot,
      ReferenceLine,
      ResponsiveContainer,
      Tooltip,
      XAxis,
      YAxis,
    } = await import('recharts');

    function ChartTooltip({ active, payload }) {
      if (!active || !payload?.length) return null;
      const row = payload[0].payload;

      return (
        <div className="timeline-tooltip">
          <div className="timeline-tooltip__heading">
            <span>Financial year</span>
            <strong>{formatFinancialYear(row.year)}</strong>
            {row.age ? <i>Age {row.age}</i> : null}
          </div>

          <dl className="timeline-tooltip__metrics">
            <div>
              <dt>Balance</dt>
              <dd>{formatCurrency(row.endBalance)}</dd>
            </div>
            {row.baseBalance !== undefined ? (
              <div>
                <dt>Original path</dt>
                <dd>{formatCurrency(row.baseBalance)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Repayment income</dt>
              <dd>{row.afterPayoff ? 'Not modelled' : formatCurrency(row.taxableIncome || 0)}</dd>
            </div>
            <div>
              <dt>Repaid</dt>
              <dd>{formatCurrency(repaymentFor(row))}</dd>
            </div>
          </dl>

          {row.thresholds ? <p className="timeline-tooltip__events">HELP threshold: {formatCurrency(row.thresholds.lower)} ({thresholdLabel(row.thresholds.status)})</p> : null}
          {row.events?.length ? (
            <ul className="timeline-tooltip__events" aria-label="Life events this year">
              {row.events.map((event) => (
                <li key={event.id} style={{ '--event-colour': event.colour }}>
                  <span>{event.symbol}</span>
                  {event.description}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      );
    }

    function EventMarker({ cx, cy, marker }) {
      if (!Number.isFinite(cx) || !Number.isFinite(cy)) return <g />;

      return (
        <g
          className="timeline-event-marker"
          transform={`translate(${cx + marker.offset}, ${cy})`}
          aria-label={`${marker.label}: ${marker.description} in ${formatFinancialYear(marker.year)}`}
        >
          <circle r="13" fill="#FFFaf1" stroke="#101820" strokeWidth="2" />
          <circle r="10" fill={marker.colour} stroke="#101820" strokeWidth="1" />
          <text
            x="0"
            y="0.5"
            fill="#101820"
            fontFamily="Arial, sans-serif"
            fontSize={marker.symbol.length > 1 ? 7 : 11}
            fontWeight="900"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {marker.symbol}
          </text>
        </g>
      );
    }

    function Chart({
      activeYear,
      breakBands,
      data,
      eventMarkers,
      hasLifeEvents,
      onActiveRow,
    }) {
      const activatePoint = (nextState) => {
        const index = Number(nextState?.activeTooltipIndex);
        if (Number.isInteger(index) && data[index]) onActiveRow(data[index]);
      };

      const maxBalance = Math.max(0, ...data.flatMap((row) => [row.endBalance || 0, row.baseBalance || 0]));
      const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, maxBalance / 5)));
      const interval = [1, 2, 5, 10].find((step) => step * magnitude * 5 >= maxBalance) * magnitude;
      const upper = Math.max(interval, Math.ceil(maxBalance / interval) * interval);
      const ticks = Array.from({ length: Math.round(upper / interval) + 1 }, (_, index) => index * interval);
      const activePoint = data.find((row) => row.year === activeYear);
      return (
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          minHeight={0}
          initialDimension={{ width: 640, height: 232 }}
        >
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 1, bottom: 3 }}
            onClick={activatePoint}
            onMouseMove={activatePoint}
            onTouchMove={activatePoint}
            onTouchStart={activatePoint}
          >
            <defs><linearGradient id="hecs-pink-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F84878" stopOpacity={0.43} /><stop offset="100%" stopColor="#F84878" stopOpacity={0.06} /></linearGradient></defs>
            <CartesianGrid stroke="rgba(255,250,241,0.12)" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="year"
              interval={data.length > 8 ? "preserveStartEnd" : 0}
              tickFormatter={formatFinancialYear}
              tick={{ fontSize: 10, fill: 'rgba(255,250,241,0.62)', fontWeight: 700 }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,250,241,0.18)' }}
              minTickGap={43}
            />
            <YAxis
              tick={{ fontSize: 10, fill: 'rgba(255,250,241,0.62)', fontWeight: 700 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => value < 1000 ? formatCurrency(value) : `$${value / 1000}k`}
              domain={[0, upper]}
              ticks={ticks}
              width={47}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: '#FFFaf1', strokeWidth: 1.5, strokeDasharray: '3 5' }}
              isAnimationActive={false}
              wrapperStyle={{ outline: 'none', zIndex: 20 }}
            />

            {breakBands.map((careerBreak, index) => (
              <ReferenceArea
                key={`${careerBreak.startYear}-${careerBreak.duration}-${index}`}
                x1={Number(careerBreak.startYear)}
                x2={Number(careerBreak.startYear) + Number(careerBreak.duration)}
                fill={EVENT_TYPES.break.colour}
                fillOpacity={0.12}
                stroke={EVENT_TYPES.break.colour}
                strokeOpacity={0.5}
                strokeDasharray="3 5"
              />
            ))}

            {hasLifeEvents ? (
              <Area
                type="monotone"
                dataKey="baseBalance"
                name="Original path"
                stroke="rgba(255,250,241,0.62)"
                strokeWidth={2}
                strokeDasharray="7 6"
                fill="transparent"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            ) : null}

            <Area
              type="monotone"
              dataKey="endBalance"
              name="Current path"
              stroke="#F84878"
              strokeWidth={4}
              fill="url(#hecs-pink-fill)"
              fillOpacity={1}
              dot={false}
              activeDot={{ r: 6, fill: '#FFFaf1', stroke: '#F84878', strokeWidth: 4 }}
              isAnimationActive={false}
            />

            {activeYear ? (
              <ReferenceLine
                x={activeYear}
                stroke="#FFFaf1"
                strokeWidth={1}
                strokeOpacity={0.42}
                strokeDasharray="3 6"
              />
            ) : null}

            {activePoint ? <ReferenceDot x={activePoint.year} y={activePoint.endBalance} r={5}
              fill="#fffaf1" stroke="#F84878" strokeWidth={3} zIndex={900} ifOverflow="visible" /> : null}

            {eventMarkers.map((marker) => (
              <ReferenceDot
                key={marker.id}
                x={marker.year}
                y={marker.balance}
                r={13}
                ifOverflow="extendDomain"
                zIndex={1000}
                shape={(props) => <EventMarker {...props} marker={marker} />}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return { default: Chart };
  },
  {
    ssr: false,
    loading: () => <div className="timeline-console__loading" aria-label="Loading repayment timeline" />,
  },
);

export default function Timeline({
  timelineData,
  baseTimelineData,
  breaks,
  promotions,
  incomeChanges = [],
  reductions,
  voluntary,
  hasLifeEvents,
}) {
  const rawEvents = useMemo(() => [
    ...voluntary.map((event, index) => ({
      ...EVENT_TYPES.voluntary,
      id: `voluntary-${event.year}-${index}`,
      kind: 'voluntary',
      year: Number(event.year),
      description: eventDescription('voluntary', event),
    })),
    ...promotions.map((event, index) => ({
      ...EVENT_TYPES.promotion,
      id: `promotion-${event.year}-${index}`,
      kind: 'promotion',
      year: Number(event.year),
      description: eventDescription('promotion', event),
    })),
    ...incomeChanges.map((event, index) => ({
      ...EVENT_TYPES.incomeChange,
      id: ['income', event.year, index].join('-'),
      kind: 'incomeChange',
      year: Number(event.year),
      description: eventDescription('incomeChange', event),
    })),
    ...breaks.map((event, index) => ({
      ...EVENT_TYPES.break,
      id: `break-${event.startYear}-${index}`,
      kind: 'break',
      year: Number(event.startYear),
      description: eventDescription('break', event),
    })),
    ...reductions.map((event, index) => ({
      ...EVENT_TYPES.reduction,
      id: `reduction-${event.year}-${index}`,
      kind: 'reduction',
      year: Number(event.year),
      description: eventDescription('reduction', event),
    })),
  ], [breaks, incomeChanges, promotions, reductions, voluntary]);

  const eventsByYear = useMemo(() => {
    const grouped = new Map();
    rawEvents.forEach((event) => {
      const existing = grouped.get(event.year) || [];
      grouped.set(event.year, [...existing, event]);
    });
    return grouped;
  }, [rawEvents]);

  const data = useMemo(() => {
    const activeRows = new Map(timelineData.map((row) => [row.year, row]));
    const baselineRows = new Map(baseTimelineData.map((row) => [row.year, row]));
    const years = hasLifeEvents
      ? [...new Set([...activeRows.keys(), ...baselineRows.keys()])].sort((a, b) => a - b)
      : timelineData.map((row) => row.year);

    return years.map((year) => {
      const active = activeRows.get(year);
      const baseline = baselineRows.get(year);
      const events = eventsByYear.get(year) || [];

      if (active) {
        return {
          ...active,
          baseBalance: hasLifeEvents ? (baseline?.endBalance ?? 0) : undefined,
          events,
        };
      }

      return {
        year,
        age: baseline?.age,
        afterPayoff: true,
        thresholds: baseline?.thresholds,
        indexation: 0,
        compulsory: 0,
        voluntary: 0,
        endBalance: 0,
        baseBalance: baseline?.endBalance ?? 0,
        events,
        notes: [],
      };
    });
  }, [baseTimelineData, eventsByYear, hasLifeEvents, timelineData]);

  const eventMarkers = useMemo(() => {
    const rows = new Map(data.map((row) => [row.year, row]));
    const positionsByYear = new Map();

    return rawEvents
      .map((event) => {
        const row = rows.get(event.year);
        if (!row) return null;
        const position = positionsByYear.get(event.year) || 0;
        positionsByYear.set(event.year, position + 1);

        return {
          ...event,
          balance: row.endBalance,
          offset: position === 0 ? 0 : position % 2 === 1 ? 17 * Math.ceil(position / 2) : -17 * Math.ceil(position / 2),
        };
      })
      .filter(Boolean);
  }, [data, rawEvents]);

  const finalRow = timelineData[timelineData.length - 1];
  const [activeYear, setActiveYear] = useState(finalRow?.year);

  const activeRow = data.find((row) => row.year === activeYear) || data.find((row) => row.year === finalRow?.year);
  const activeEvents = activeRow?.events || [];
  const activeRepayment = repaymentFor(activeRow);
  const yearDifference = hasLifeEvents ? baseTimelineData.length - timelineData.length : 0;
  const tolerance = finalRow?.thresholds ? 1e-9 : 0.01;
  const cleared = finalRow?.endBalance <= tolerance;
  const baselineCleared = baseTimelineData.at(-1)?.endBalance <= tolerance;
  const endingBalanceChanged = Math.abs((finalRow?.endBalance ?? 0) - (baseTimelineData.at(-1)?.endBalance ?? 0)) >= 0.01;
  const baselineRepaid = baseTimelineData.reduce((sum, row) => sum + repaymentFor(row), 0);
  const scenarioRepaid = timelineData.reduce((sum, row) => sum + repaymentFor(row), 0);
  const repaymentDifference = baselineRepaid - scenarioRepaid;

  const handleActiveRow = useCallback((row) => {
    setActiveYear((currentYear) => (currentYear === row.year ? currentYear : row.year));
  }, []);

  if (!timelineData.length) return null;

  const legendEvents = Object.entries(EVENT_TYPES)
    .filter(([kind]) => rawEvents.some((event) => event.kind === kind))
    .map(([kind, config]) => ({ kind, ...config }));

  const payoffDate = (className) => (
    <div className={className}>
      <span>{cleared ? 'Payoff FY' : 'Last modelled FY'}</span>
      <strong>{formatFinancialYear(finalRow.year)}</strong>
    </div>
  );

  return (
    <section
      id="repayment-timeline"
      className="timeline-console precision-housing precision-housing--pink"
      style={{ '--card-accent': 'var(--mb-pink)' }}
      aria-labelledby="timeline-title"
    >
      <PrecisionHeading title="Repayment timeline" id="timeline-title" icon={ChartLine}
        detail={<><span className="precision-timeline-desktop-detail">Touch or hover the chart to inspect any financial year.</span><span className="precision-timeline-mobile-detail">Tap the chart to explore a financial year.</span></>}
        extra={payoffDate('precision-payoff-fy precision-timeline-desktop-payoff')} />

      {payoffDate('precision-payoff-fy precision-timeline-mobile-payoff')}

      <div className="timeline-console__body precision-insert precision-chart-insert">
        <dl className="timeline-console__hud precision-chart-readout" aria-label={`Projection details for ${formatFinancialYear(activeRow.year)}`}>
          <div><dt>Selected financial year</dt><dd>{formatFinancialYear(activeRow.year)}</dd>{activeRow.age ? <small>Age {activeRow.age}</small> : null}</div>
          <div><dt>Repaid for this FY</dt><dd>{formatCurrency(activeRepayment)}</dd></div>
          <div><dt>Balance remaining</dt><dd>{formatCurrency(activeRow.endBalance)}</dd></div>
        </dl>

        <dl className="precision-chart-touch-details precision-chart-year-metrics" aria-label="More about the selected year">
          {activeRow.afterPayoff ? <div><dt>Current path</dt><dd>Balance already cleared</dd></div> : (
            <>
              <div><dt>Repayment income</dt><dd>{formatCurrency(activeRow.taxableIncome || 0)}</dd></div>
              {activeRow.thresholds ? <div><dt>Minimum threshold</dt><dd>{formatCurrency(activeRow.thresholds.lower)} <small>({thresholdLabel(activeRow.thresholds.status)})</small></dd></div> : null}
              <div><dt>Indexation</dt><dd>{formatCurrency(activeRow.indexation)}</dd></div>
              <div><dt>Compulsory repayment</dt><dd>{formatCurrency(activeRow.compulsory)}</dd></div>
              {activeRow.voluntary > 0 ? <div><dt>Voluntary repayment</dt><dd>{formatCurrency(activeRow.voluntary)}</dd></div> : null}
              {activeRow.voluntaryNotApplied > 0 ? <div><dt>Extra amount not applied</dt><dd>{formatCurrency(activeRow.voluntaryNotApplied)}</dd></div> : null}
            </>
          )}
          {activeRow.baseBalance !== undefined ? (
            <div><dt>Original path balance</dt><dd>{formatCurrency(activeRow.baseBalance)}</dd></div>
          ) : null}
        </dl>

        {activeEvents.length ? (
          <div className="timeline-console__active-strip">
            <span>Events in {formatFinancialYear(activeRow.year)}</span>
            <ul aria-label="Events in the selected year">
              {activeEvents.map((event) => (
                <li key={event.id} style={{ '--event-colour': event.colour }}>
                  <i>{event.symbol}</i>
                  {event.description}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="timeline-console__chart" onKeyDown={(event) => {
          const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
          if (!step) return;
          const index = data.findIndex((row) => row.year === activeRow.year);
          const next = data[Math.min(data.length - 1, Math.max(0, index + step))];
          if (next) handleActiveRow(next);
        }}>
          <TimelineChart
            activeYear={activeRow.year}
            breakBands={breaks}
            data={data}
            eventMarkers={eventMarkers}
            hasLifeEvents={hasLifeEvents}
            onActiveRow={handleActiveRow}
          />
        </div>

        <footer className="timeline-console__footer">
          <div className="timeline-console__path-legend">
            <span><i className="timeline-console__line timeline-console__line--current" /> Current path</span>
            {hasLifeEvents ? <span><i className="timeline-console__line timeline-console__line--baseline" /> Original path</span> : null}
          </div>

          {legendEvents.length ? (
            <div className="timeline-console__event-legend" aria-label="Life event markers">
              {legendEvents.map((event) => (
                <span key={event.kind} style={{ '--event-colour': event.colour }}>
                  <i>{event.symbol}</i>
                  {event.label}
                </span>
              ))}
            </div>
          ) : null}

          {hasLifeEvents && (yearDifference !== 0 || Math.abs(repaymentDifference) >= 0.01 || endingBalanceChanged) ? (
            <strong className="timeline-console__comparison">
              {!(cleared && baselineCleared)
                ? `Balance at end: ${formatCurrency(finalRow.endBalance)} vs ${formatCurrency(baseTimelineData.at(-1)?.endBalance ?? 0)} original`
                : yearDifference > 0
                ? `${yearDifference} ${yearDifference === 1 ? 'year' : 'years'} sooner`
                : yearDifference < 0
                  ? `${Math.abs(yearDifference)} ${yearDifference === -1 ? 'year' : 'years'} later`
                  : 'Same payoff year'}
              <span>·</span>
              {!(cleared && baselineCleared) ? 'Over the modelled years' : repaymentDifference >= 0
                ? `${formatCurrency(repaymentDifference)} less repaid`
                : `${formatCurrency(Math.abs(repaymentDifference))} more repaid`}
            </strong>
          ) : null}
        </footer>
      </div>
    </section>
  );
}
