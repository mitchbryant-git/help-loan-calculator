import { useEffect } from 'react';

const focusable = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled])',
  'select:not([disabled])', 'textarea:not([disabled])', '[tabindex="0"]',
].join(',');

export function usePrecisionDialog(open, close, dialogRef, closeRef) {
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { close(); return; }
      if (event.key !== 'Tab') return;
      const items = Array.from(dialogRef.current?.querySelectorAll(focusable) || [])
        .filter((item) => item.getClientRects().length > 0);
      if (!items.length) return;
      if (event.shiftKey && (document.activeElement === items[0] || !items.includes(document.activeElement))) {
        event.preventDefault();
        items.at(-1).focus();
      } else if (!event.shiftKey && (document.activeElement === items.at(-1) || !items.includes(document.activeElement))) {
        event.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (opener instanceof HTMLElement && opener !== document.body && opener.isConnected) opener.focus({ preventScroll: true });
      else document.querySelector('.hecs-header-actions button[aria-controls="hecs-site-menu"]')?.focus({ preventScroll: true });
    };
  }, [open, close, dialogRef, closeRef]);
}
