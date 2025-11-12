import {
  startOfDay,
  endOfDay,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
  parse,
  isValid,
  isBefore,
  isAfter,
} from 'date-fns';

// Minimum date constraint for Google Ads data availability (Story 8.1)
export const MIN_DATE = new Date('2025-06-05');

/**
 * Calculate date range for "Today" preset
 * Returns start and end of current day
 */
export function calculateToday(): { startDate: Date; endDate: Date } {
  const today = new Date();
  return {
    startDate: startOfDay(today),
    endDate: endOfDay(today),
  };
}

/**
 * Calculate date range for "Yesterday" preset
 * Returns start and end of previous day
 */
export function calculateYesterday(): { startDate: Date; endDate: Date } {
  const yesterday = subDays(new Date(), 1);
  return {
    startDate: startOfDay(yesterday),
    endDate: endOfDay(yesterday),
  };
}

/**
 * Calculate date range for "Last N Days" presets
 * @param n - Number of days to look back (inclusive of today)
 * Returns date range from N days ago (start of day) to end of today
 */
export function calculateLastNDays(n: number): { startDate: Date; endDate: Date } {
  const today = new Date();
  const startDate = startOfDay(subDays(today, n - 1));
  return {
    startDate,
    endDate: endOfDay(today),
  };
}

/**
 * Calculate date range for "This Month" preset
 * Returns start of current month to end of today
 */
export function calculateThisMonth(): { startDate: Date; endDate: Date } {
  const today = new Date();
  return {
    startDate: startOfMonth(today),
    endDate: endOfDay(today),
  };
}

/**
 * Calculate date range for "Last Month" preset
 * Returns full previous month range
 */
export function calculateLastMonth(): { startDate: Date; endDate: Date } {
  const today = new Date();
  const lastMonthDate = subMonths(today, 1);
  return {
    startDate: startOfMonth(lastMonthDate),
    endDate: endOfMonth(lastMonthDate),
  };
}

/**
 * Calculate date range for "All Available Data" preset
 * Returns MIN_DATE (June 5, 2025) to end of today
 */
export function calculateAllAvailable(): { startDate: Date; endDate: Date } {
  const today = new Date();
  return {
    startDate: startOfDay(MIN_DATE),
    endDate: endOfDay(today),
  };
}

/**
 * Validate a date range
 * Checks that:
 * - Start date is before or equal to end date
 * - Both dates are >= MIN_DATE
 * - Both dates are <= today
 * @returns true if valid, false otherwise
 */
export function isValidDateRange(start: Date, end: Date): boolean {
  const today = endOfDay(new Date());

  // Check if dates are valid Date objects
  if (!isValid(start) || !isValid(end)) {
    return false;
  }

  // Start date must be before or equal to end date
  if (isAfter(start, end)) {
    return false;
  }

  // Both dates must be >= MIN_DATE
  if (isBefore(start, startOfDay(MIN_DATE)) || isBefore(end, startOfDay(MIN_DATE))) {
    return false;
  }

  // Both dates must be <= today
  if (isAfter(start, today) || isAfter(end, today)) {
    return false;
  }

  return true;
}

/**
 * Format a date for display in the UI
 * @param date - Date to format
 * @returns Date string in MM/DD/YYYY format (e.g., "6/5/2025")
 */
export function formatDateForDisplay(date: Date): string {
  if (!isValid(date)) {
    return '';
  }
  return format(date, 'M/d/yyyy');
}

/**
 * Format a date for API requests
 * @param date - Date to format
 * @returns Date string in YYYY-MM-DD format (e.g., "2025-06-05")
 */
export function formatDateForAPI(date: Date): string {
  if (!isValid(date)) {
    return '';
  }
  return format(date, 'yyyy-MM-dd');
}

/**
 * Parse a date input string in MM/DD/YYYY format
 * @param input - Date string to parse (e.g., "6/5/2025" or "06/05/2025")
 * @returns Date object if valid, null otherwise
 */
export function parseDateInput(input: string): Date | null {
  if (!input || typeof input !== 'string') {
    return null;
  }

  // Try parsing with date-fns
  const parsed = parse(input, 'M/d/yyyy', new Date());

  if (!isValid(parsed)) {
    return null;
  }

  return parsed;
}
