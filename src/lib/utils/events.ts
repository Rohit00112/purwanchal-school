/**
 * Returns midnight UTC of the given calendar day so date-only comparisons
 * treat today's events and deadlines as still active/upcoming.
 */
export function getStartOfTodayUTC(referenceDate: Date = new Date()): Date {
  return new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate()
    )
  );
}

/**
 * Determines whether an event belongs to Recent/Past events (explicitly completed
 * or whose effective end/start date is before start of today UTC).
 */
export function isEventRecent(
  event: {
    startDate: Date | string;
    endDate?: Date | string | null;
    isCompleted?: boolean;
  },
  referenceDate: Date = new Date()
): boolean {
  if (event.isCompleted) return true;
  const startOfToday = getStartOfTodayUTC(referenceDate);
  const effectiveEnd = event.endDate ? new Date(event.endDate) : new Date(event.startDate);
  return effectiveEnd.getTime() < startOfToday.getTime();
}

/**
 * Determines whether a vacancy deadline has passed.
 */
export function isVacancyDeadlinePassed(
  deadline?: Date | string | null,
  referenceDate: Date = new Date()
): boolean {
  if (!deadline) return false;
  const startOfToday = getStartOfTodayUTC(referenceDate);
  return new Date(deadline).getTime() < startOfToday.getTime();
}
