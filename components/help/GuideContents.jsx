'use client';

import { useEffect, useRef, useState } from 'react';

export default function GuideContents({ sections }) {
  const [active, setActive] = useState(sections[0]?.id);
  const clickTarget = useRef(null);
  const clickUntil = useRef(0);

  useEffect(() => {
    const ids = sections.map(({ id }) => id);
    const getHash = () => window.location.hash.slice(1);
    const onHash = () => {
      const id = getHash();
      if (ids.includes(id)) {
        clickTarget.current = id;
        clickUntil.current = performance.now() + 750;
        setActive(id);
      }
    };
    const clearTarget = () => { clickTarget.current = null; };
    const update = () => {
      if (clickTarget.current && performance.now() < clickUntil.current) return;
      const current = ids.filter(id => document.getElementById(id)?.getBoundingClientRect().top <= 115).at(-1);
      const last = document.getElementById(ids.at(-1));
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      setActive(atBottom && last?.getBoundingClientRect().bottom <= window.innerHeight ? ids.at(-1) : (current ?? ids[0]));
    };
    onHash();
    update();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('wheel', clearTarget, { passive: true });
    window.addEventListener('touchstart', clearTarget, { passive: true });
    window.addEventListener('keydown', clearTarget);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('wheel', clearTarget);
      window.removeEventListener('touchstart', clearTarget);
      window.removeEventListener('keydown', clearTarget);
    };
  }, [sections]);

  return <nav aria-label="Article contents" className="contents">
    {sections.map(({ id, title }) => (
      <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
        onClick={() => {
          clickTarget.current = id;
          clickUntil.current = performance.now() + 900;
          setActive(id);
        }}>
        <span aria-hidden="true" className="nav-mark" />{title}
      </a>
    ))}
  </nav>;
}
