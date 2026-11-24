/**
 * Vedic Date Formatter Utility
 * Formats dates into the standard: "02 jan '26 to 31 jul '31"
 */

const MONTHS_LOWER = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
];

const MONTH_MAP: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

/**
 * Format a single date into "02 jan '26" format
 */
export function formatVedicDate(dateInput: Date | string | number | undefined | null, isEnd: boolean = false): string {
  if (!dateInput) return '';

  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return '';
    const day = String(dateInput.getDate()).padStart(2, '0');
    const mmm = MONTHS_LOWER[dateInput.getMonth()] || 'jan';
    const yy = String(dateInput.getFullYear()).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  const str = String(dateInput).trim();
  if (!str) return '';

  // Already in "02 jan '26" or "02 Jan '26" format
  const alreadyFormatted = str.match(/^(\d{1,2})\s+([a-zA-Z]{3})\s+'?(\d{2,4})$/);
  if (alreadyFormatted) {
    const day = alreadyFormatted[1].padStart(2, '0');
    const mmm = alreadyFormatted[2].toLowerCase();
    const yy = alreadyFormatted[3].slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  // ISO format: "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm:ss"
  const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    const day = String(d).padStart(2, '0');
    const mmm = MONTHS_LOWER[m] || 'jan';
    const yy = String(y).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  // "DD-MM-YYYY" or "DD/MM/YYYY" format
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  if (dmyMatch) {
    const d = parseInt(dmyMatch[1], 10);
    const m = parseInt(dmyMatch[2], 10) - 1;
    const rawY = parseInt(dmyMatch[3], 10);
    const y = rawY < 100 ? (rawY > 50 ? 1900 + rawY : 2000 + rawY) : rawY;
    const day = String(d).padStart(2, '0');
    const mmm = MONTHS_LOWER[m] || 'jan';
    const yy = String(y).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  // "MM-YY" or "MM/YY" format (e.g., "05-24", "07-31")
  const myMatch = str.match(/^(\d{1,2})[-/](\d{2,4})$/);
  if (myMatch) {
    const m = parseInt(myMatch[1], 10) - 1;
    const rawY = parseInt(myMatch[2], 10);
    const y = rawY < 100 ? (rawY > 50 ? 1900 + rawY : 2000 + rawY) : rawY;
    const lastDay = new Date(y, m + 1, 0).getDate();
    const day = isEnd ? String(lastDay).padStart(2, '0') : '01';
    const mmm = MONTHS_LOWER[m] || 'jan';
    const yy = String(y).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  // "Month YYYY" or "Mmm YYYY" (e.g. "Jan 2026", "Jul 2031", "August 2036")
  const monthYearMatch = str.match(/^([a-zA-Z]+)\s+(\d{2,4})$/);
  if (monthYearMatch) {
    const mName = monthYearMatch[1].toLowerCase();
    const rawY = parseInt(monthYearMatch[2], 10);
    const y = rawY < 100 ? (rawY > 50 ? 1900 + rawY : 2000 + rawY) : rawY;
    const m = MONTH_MAP[mName] ?? 0;
    const lastDay = new Date(y, m + 1, 0).getDate();
    const day = isEnd ? String(lastDay).padStart(2, '0') : '01';
    const mmm = MONTHS_LOWER[m] || 'jan';
    const yy = String(y).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  // "DD Month YYYY" (e.g. "01 Jan 2026")
  const fullDmyMatch = str.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{2,4})$/);
  if (fullDmyMatch) {
    const d = parseInt(fullDmyMatch[1], 10);
    const mName = fullDmyMatch[2].toLowerCase();
    const rawY = parseInt(fullDmyMatch[3], 10);
    const y = rawY < 100 ? (rawY > 50 ? 1900 + rawY : 2000 + rawY) : rawY;
    const m = MONTH_MAP[mName] ?? 0;
    const day = String(d).padStart(2, '0');
    const mmm = MONTHS_LOWER[m] || 'jan';
    const yy = String(y).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  // Native Date parsing fallback
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, '0');
    const mmm = MONTHS_LOWER[parsed.getMonth()] || 'jan';
    const yy = String(parsed.getFullYear()).slice(-2);
    return `${day} ${mmm} '${yy}`;
  }

  return str;
}

/**
 * Format a start and end date into the standard:
 * "02 jan '26 to 31 jul '31"
 */
export function formatVedicDateRange(
  startInput: Date | string | number | undefined | null,
  endInput: Date | string | number | undefined | null
): string {
  if (!startInput && !endInput) return '';
  if (!startInput) return formatVedicDate(endInput, true);
  if (!endInput) return formatVedicDate(startInput, false);

  const startFormatted = formatVedicDate(startInput, false);
  const endFormatted = formatVedicDate(endInput, true);

  return `${startFormatted} to ${endFormatted}`;
}

/**
 * Clean existing text like "18-05-1990 to 22-07-2006" or "05-90 – 07-06"
 * or "Jan 2026 – Jul 2031" into "02 jan '26 to 31 jul '31"
 */
export function parseAndFormatRangeString(rangeStr: string): string {
  if (!rangeStr) return '';
  const parts = rangeStr.split(/\s*(?:to|–|-)\s*/i);
  if (parts.length >= 2) {
    return formatVedicDateRange(parts[0], parts[1]);
  }
  return formatVedicDate(rangeStr);
}
