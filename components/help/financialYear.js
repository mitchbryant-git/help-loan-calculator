// Presentation only: keep projection and link year keys as integers.
export function financialYearSuffix(year) {
  if (!/^\d{4}$/.test(String(year))) return '';
  return '–' + String((Number(year) + 1) % 100).padStart(2, '0');
}

export function formatFinancialYear(year) {
  return String(year ?? '') + financialYearSuffix(year);
}
