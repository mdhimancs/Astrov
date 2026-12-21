/**
 * Vedic Date Formatter Utility
 * Formats dates into the standard: "05/2026 to 07/2031" (MM/YYYY)
 */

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

const MONTHS_LOWER = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
];

/**
 * Format a single date into "MM/YYYY" format (e.g., "05/2026")
 */
export function formatVedicDate(dateInput: Date | string | number | undefined | null, isEnd: boolean = false): string {
  if (!dateInput) return '';

  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return '';
    const mm = String(dateInput.getMonth() + 1).padStart(2, '0');
    const yyyy = String(dateInput.getFullYear());
    return `${mm}/${yyyy}`;
  }

  const str = String(dateInput).trim();
  if (!str) return '';

  // Already in "MM/YYYY" or "MM-YYYY" format
  const mmYyyyMatch = str.match(/^(\d{1,2})[-/](\d{2,4})$/);
  if (mmYyyyMatch) {
    const m = String(mmYyyyMatch[1]).padStart(2, '0');
    const rawY = parseInt(mmYyyyMatch[2], 10);
    const yyyy = rawY < 100 ? (rawY > 50 ? String(1900 + rawY) : String(2000 + rawY)) : String(rawY);
    return `${m}/${yyyy}`;
  }

  // Already in "02 jan '26" or similar format
  const alreadyFormatted = str.match(/^(\d{1,2})\s+([a-zA-Z]{3})\s+'?(\d{2,4})$/);
  if (alreadyFormatted) {
    const mName = alreadyFormatted[2].toLowerCase();
    const mNum = MONTH_MAP[mName] !== undefined ? MONTH_MAP[mName] + 1 : 1;
    const mm = String(mNum).padStart(2, '0');
    const rawY = parseInt(alreadyFormatted[3], 10);
    const yyyy = rawY < 100 ? (rawY > 50 ? String(1900 + rawY) : String(2000 + rawY)) : String(rawY);
    return `${mm}/${yyyy}`;
  }

  // ISO format: "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm:ss"
  const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const yyyy = isoMatch[1];
    const mm = String(isoMatch[2]).padStart(2, '0');
    return `${mm}/${yyyy}`;
  }

  // "DD-MM-YYYY" or "DD/MM/YYYY" format
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  if (dmyMatch) {
    const mm = String(dmyMatch[2]).padStart(2, '0');
    const rawY = parseInt(dmyMatch[3], 10);
    const yyyy = rawY < 100 ? (rawY > 50 ? String(1900 + rawY) : String(2000 + rawY)) : String(rawY);
    return `${mm}/${yyyy}`;
  }

  // "Month YYYY" or "Mmm YYYY" (e.g. "Jan 2026", "Jul 2031")
  const monthYearMatch = str.match(/^([a-zA-Z]+)\s+(\d{2,4})$/);
  if (monthYearMatch) {
    const mName = monthYearMatch[1].toLowerCase();
    const rawY = parseInt(monthYearMatch[2], 10);
    const yyyy = rawY < 100 ? (rawY > 50 ? String(1900 + rawY) : String(2000 + rawY)) : String(rawY);
    const mNum = (MONTH_MAP[mName] ?? 0) + 1;
    const mm = String(mNum).padStart(2, '0');
    return `${mm}/${yyyy}`;
  }

  // Native Date parsing fallback
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = String(parsed.getFullYear());
    return `${mm}/${yyyy}`;
  }

  return str;
}

/**
 * Format a start and end date into the standard:
 * "05/2026 to 07/2031"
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
 * Clean existing text range into "05/2026 to 07/2031"
 */
export function parseAndFormatRangeString(rangeStr: string): string {
  if (!rangeStr) return '';
  const parts = rangeStr.split(/\s*(?:to|–|-)\s*/i);
  if (parts.length >= 2) {
    return formatVedicDateRange(parts[0], parts[1]);
  }
  return formatVedicDate(rangeStr);
}
