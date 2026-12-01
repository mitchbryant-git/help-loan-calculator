import Image from 'next/image';
import logo from '../../public/brand/atn-approved-navigation-lockup.png';

export function GuideLogo() {
  return <Image src={logo} alt="All That’s Next" width={650} height={113} unoptimized priority />;
}

export function GuideStripes() {
  return <span className="stripes" aria-hidden="true"><i /><i /><i /><i /></span>;
}


export function GuideBook() {
  return <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewbox="0 0 24 24" width="22"><path d="M12 6C8 3 4 4 3 5v15c4-2 7-2 9 0 2-2 5-2 9 0V5c-4-2-7-2-9 1Zm0 0v14"></path></svg>;
}

export function GuideBrief() {
  return <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewbox="0 0 24 24" width="22"><path d="M12 6C8 3 4 4 3 5v15c4-2 7-2 9 0 2-2 5-2 9 0V5c-4-2-7-2-9 1Zm0 0v14"></path></svg>;
}

export function GuideContentsIcon() {
  return <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewbox="0 0 24 24" width="22"><path d="M12 6C8 3 4 4 3 5v15c4-2 7-2 9 0 2-2 5-2 9 0V5c-4-2-7-2-9 1Zm0 0v14"></path></svg>;
}

export function GuideDataIcon() {
  return <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewbox="0 0 24 24" width="22"><path d="M4 4v16h16M8 15v-4m4 4V8m4 7V5"></path></svg>;
}

export function GuideExampleIcon() {
  return <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewbox="0 0 24 24" width="22"><rect height="18" rx="2" width="14" x="5" y="3"></rect><path d="M8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2"></path></svg>;
}
