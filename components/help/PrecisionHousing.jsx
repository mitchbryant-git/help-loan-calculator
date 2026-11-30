export function PrecisionStripes() {
  return <span className="precision-stripes" aria-hidden="true"><i /><i /><i /><i /></span>;
}

export function PrecisionHeading({ title, detail, id, icon: Icon, extra }) {
  return (
    <header className={`precision-heading${extra ? ' precision-heading--extra' : ''}`}>
      <span className="precision-section-icon"><Icon size={20} aria-hidden="true" /></span>
      <div className="precision-heading-copy">
        <h2 id={id}>{title}</h2>
        {detail ? <p>{detail}</p> : null}
      </div>
      {extra}
      <PrecisionStripes />
    </header>
  );
}
