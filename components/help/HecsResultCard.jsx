import { useEffect, useRef } from 'react';
import { resultShellUrl } from './hecs-result-shell';
import { renderResultPng } from './render-result-png';
import './hecs-result-card.css';

function fitCard(face) {
  const header = face.querySelector('.topline');
  header.style.removeProperty('--result-header-scale');
  const headerRange = document.createRange();
  headerRange.selectNodeContents(header);
  const headerLeft = header.getBoundingClientRect().left;
  const headerWidth = headerRange.getBoundingClientRect().right - headerLeft;
  const allowedHeaderWidth = face.clientWidth * .65;
  if (headerWidth > allowedHeaderWidth && allowedHeaderWidth > 0) {
    header.style.setProperty('--result-header-scale', String(allowedHeaderWidth / headerWidth));
  }
  for (const element of face.querySelectorAll('[data-fit]')) {
    element.style.fontSize = '';
    const range = document.createRange();
    range.selectNodeContents(element);
    const textWidth = range.getBoundingClientRect().width;
    const limit = element.getBoundingClientRect().width * Number(element.dataset.fit);
    if (textWidth > limit && limit > 0) {
      element.style.fontSize = `${Number(element.dataset.fontSize) * limit / textWidth}cqw`;
    }
  }
}

export function saveResultCard(card) {
  return renderResultPng(card, fitCard);
}

export default function HecsResultCard({ cardRef, result, scenarios }) {
  const faceRef = useRef(null);
  useEffect(() => {
    const face = faceRef.current;
    let active = true;
    const fit = () => { if (active) fitCard(face); };
    fit();
    document.fonts.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(face);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [result]);

  const scenarioCount = scenarios.length;
  return (
    <div className="hecs-result-card" ref={cardRef}>
      <div className="hecs-result-face" ref={faceRef} aria-label="HECS projected repayment result">
        {/* Decorative SVG, identical in the card and exported PNG. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="card-shell" src={resultShellUrl} width="1000" height="1250" alt="" />
        <div className="slot topline">
          <span>ATN-01 // HECS // RESULT FILE</span>
          <span className="divider" aria-hidden="true" />
          <span className="status"><i aria-hidden="true" />PROJECTION GENERATED</span>
        </div>
        <section className="slot payoff" aria-label="Estimated loan payoff">
          <div className="label">Estimated loan payoff</div>
          <div className="duration" data-fit=".98" data-font-size="10.35">{result.duration}</div>
          <div className="description">{result.description}{result.ageLine && <><br />{result.ageLine}</>}</div>
        </section>
        <div className="slot fy">
          <span className="label">{result.yearLabel}</span>
          <hr />
          <strong data-fit=".92" data-font-size="3.85">{result.yearValue}</strong>
        </div>
        {result.figures.map(([key, label, value]) => (
          <div key={key} className={`slot metric metric-${key}`}>
            <span className="label">{label}</span>
            <strong data-fit=".96" data-font-size="5.28">{value}</strong>
          </div>
        ))}
        <div className="slot scenario">
          <span className="scenario-badge">{scenarioCount ? 'Scenario projection' : 'Baseline projection'}</span>
          <span className="scenario-divider" aria-hidden="true" />
          <span className="scenario-copy">{scenarioCount
            ? `${scenarioCount} optional life ${scenarioCount === 1 ? 'event' : 'events'} included`
            : 'No optional life events included'}</span>
        </div>
        <div className="slot footer">
          <div>{result.settings} settings</div>
          <div>Educational estimate only</div>
          <div className="url">allthatsnext.com/hecs-debt-calculator</div>
        </div>
      </div>
      {scenarioCount > 0 && (
        <div className="hecs-result-events">
          <p>Optional events included</p>
          <ul>{scenarios.map((scenario) => <li key={scenario.id}>{scenario.label}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
