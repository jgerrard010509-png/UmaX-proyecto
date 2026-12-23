/**
 * Independent In-Universe Simulation Calendar.
 *
 * Strictly separate from the user's real-world device clock and Asia/Tokyo JST.
 * New universes start on Day 1 = January 1, 2027 (configurable per universe via
 * `simulationStartDate`). Uses pure UTC arithmetic so browser/server DST changes
 * never skip or repeat a simulation day. Supports full Gregorian leap years.
 */

export type SimulationPeriod = 'morning' | 'afternoon' | 'night';

export const DEFAULT_SIMULATION_START_DATE = '2027-01-01';

export const PERIOD_CANONICAL_HOUR: Record<SimulationPeriod, number> = {
  morning: 9,
  afternoon: 14,
  night: 21,
};

export const PERIOD_LABELS: Record<SimulationPeriod, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  night: 'Night',
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const PERIOD_RANK: Record<SimulationPeriod, number> = {
  morning: 0,
  afternoon: 1,
  night: 2,
};

export interface SimulationDateSnapshot {
  dayNumber: number;
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  monthName: string;
  weekday: string;
  dateKey: string; // YYYY-MM-DD
  formattedMonthDay: string; // e.g. "January 1"
  formattedFull: string; // e.g. "January 1, 2027"
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
}

export interface SimulationClockPayload {
  dayNumber: number;
  dateKey: string;
  period: SimulationPeriod;
  periodLabel: string;
  formattedMonthDay: string;
  formattedFull: string;
}

export interface SkipDestinationOption {
  mode: 'afternoon' | 'night' | 'next-morning';
  label: string;
  sublabel: string;
  targetDayNumber: number;
  targetHour: number;
  targetPeriod: SimulationPeriod;
  crossedDay: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

export function parseDateKey(
  dateKey: string | undefined,
  fallback = DEFAULT_SIMULATION_START_DATE
): { year: number; month: number; day: number } {
  const safe = typeof dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : fallback;
  const [y, m, d] = safe.split('-').map(Number);
  if (
    !Number.isInteger(y) ||
    !Number.isInteger(m) ||
    !Number.isInteger(d) ||
    m < 1 ||
    m > 12 ||
    d < 1 ||
    d > getDaysInMonth(y, m)
  ) {
    const [fy, fm, fd] = fallback.split('-').map(Number);
    return { year: fy, month: fm, day: fd };
  }
  return { year: y, month: m, day: d };
}

export function getSimulationSeason(month: number): 'Spring' | 'Summer' | 'Autumn' | 'Winter' {
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Autumn';
  return 'Winter';
}

export function getSimulationPeriodFromHour(hour = 9): SimulationPeriod {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  return 'night';
}

export function getSimulationPeriodLabel(periodOrHour: SimulationPeriod | number = 9): string {
  const period =
    typeof periodOrHour === 'number'
      ? getSimulationPeriodFromHour(periodOrHour)
      : periodOrHour;
  return PERIOD_LABELS[period] || 'Morning';
}

/**
 * Converts a 1-indexed universe dayNumber into an exact simulated Gregorian date
 * starting from epochDateKey (default: Day 1 = 2027-01-01).
 * Examples (with default epoch 2027-01-01):
 *   Day 1  -> January 1, 2027
 *   Day 20 -> January 20, 2027
 *   Day 32 -> February 1, 2027
 */
export function dayNumberToSimDate(
  dayNumber: number,
  epochDateKey = DEFAULT_SIMULATION_START_DATE
): SimulationDateSnapshot {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(dayNumber) ? dayNumber : 1));
  const epoch = parseDateKey(epochDateKey);
  const utc = new Date(Date.UTC(epoch.year, epoch.month - 1, epoch.day + (safeDay - 1)));
  const year = utc.getUTCFullYear();
  const month = utc.getUTCMonth() + 1;
  const day = utc.getUTCDate();
  const monthName = MONTH_NAMES[month - 1] || 'January';
  const weekday = WEEKDAY_NAMES[utc.getUTCDay()] || 'Friday';
  const dateKey = `${year}-${pad2(month)}-${pad2(day)}`;
  return {
    dayNumber: safeDay,
    year,
    month,
    day,
    monthName,
    weekday,
    dateKey,
    formattedMonthDay: `${monthName} ${day}`,
    formattedFull: `${monthName} ${day}, ${year}`,
    season: getSimulationSeason(month),
  };
}

/**
 * Converts a YYYY-MM-DD simulated date back into a 1-indexed dayNumber relative
 * to epochDateKey (default: 2027-01-01).
 */
export function simDateKeyToDayNumber(
  dateKey: string,
  epochDateKey = DEFAULT_SIMULATION_START_DATE
): number {
  const epoch = parseDateKey(epochDateKey);
  const target = parseDateKey(dateKey, epochDateKey);
  const t0 = Date.UTC(epoch.year, epoch.month - 1, epoch.day);
  const t1 = Date.UTC(target.year, target.month - 1, target.day);
  const diff = Math.round((t1 - t0) / 86_400_000);
  return Math.max(1, diff + 1);
}

/**
 * Builds the canonical display string shown in the top bar:
 * e.g. "Day 1 · Morning · January 1"
 */
export function formatSimulationClock(
  dayNumber: number,
  hour = 9,
  epochDateKey = DEFAULT_SIMULATION_START_DATE
): string {
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const periodLabel = getSimulationPeriodLabel(hour);
  return `Day ${sim.dayNumber} · ${periodLabel} · ${sim.formattedMonthDay}`;
}

export function buildSimulationClockPayload(
  dayNumber: number,
  hour = 9,
  epochDateKey = DEFAULT_SIMULATION_START_DATE
): SimulationClockPayload {
  const sim = dayNumberToSimDate(dayNumber, epochDateKey);
  const period = getSimulationPeriodFromHour(hour);
  return {
    dayNumber: sim.dayNumber,
    dateKey: sim.dateKey,
    period,
    periodLabel: PERIOD_LABELS[period],
    formattedMonthDay: sim.formattedMonthDay,
    formattedFull: sim.formattedFull,
  };
}

/**
 * Returns ONLY valid future time-period destinations based on the current
 * simulation period:
 *   Morning   -> Afternoon, Night
 *   Afternoon -> Night, Next Day / Morning
 *   Night     -> Next Day / Morning
 */
export function getValidSkipPeriodOptions(
  dayNumber: number,
  hour = 9,
  epochDateKey = DEFAULT_SIMULATION_START_DATE
): SkipDestinationOption[] {
  const currentPeriod = getSimulationPeriodFromHour(hour);
  const today = dayNumberToSimDate(dayNumber, epochDateKey);
  const tomorrow = dayNumberToSimDate(dayNumber + 1, epochDateKey);

  if (currentPeriod === 'morning') {
    return [
      {
        mode: 'afternoon',
        label: 'Afternoon',
        sublabel: `${today.formattedMonthDay} · Same day`,
        targetDayNumber: dayNumber,
        targetHour: PERIOD_CANONICAL_HOUR.afternoon,
        targetPeriod: 'afternoon',
        crossedDay: false,
      },
      {
        mode: 'night',
        label: 'Night',
        sublabel: `${today.formattedMonthDay} · Same day`,
        targetDayNumber: dayNumber,
        targetHour: PERIOD_CANONICAL_HOUR.night,
        targetPeriod: 'night',
        crossedDay: false,
      },
    ];
  }

  if (currentPeriod === 'afternoon') {
    return [
      {
        mode: 'night',
        label: 'Night',
        sublabel: `${today.formattedMonthDay} · Same day`,
        targetDayNumber: dayNumber,
        targetHour: PERIOD_CANONICAL_HOUR.night,
        targetPeriod: 'night',
        crossedDay: false,
      },
      {
        mode: 'next-morning',
        label: 'Next Day · Morning',
        sublabel: `Day ${tomorrow.dayNumber} · ${tomorrow.formattedMonthDay}`,
        targetDayNumber: dayNumber + 1,
        targetHour: PERIOD_CANONICAL_HOUR.morning,
        targetPeriod: 'morning',
        crossedDay: true,
      },
    ];
  }

  return [
    {
      mode: 'next-morning',
      label: 'Next Day · Morning',
      sublabel: `Day ${tomorrow.dayNumber} · ${tomorrow.formattedMonthDay}`,
      targetDayNumber: dayNumber + 1,
      targetHour: PERIOD_CANONICAL_HOUR.morning,
      targetPeriod: 'morning',
      crossedDay: true,
    },
  ];
}

/**
 * Compares two simulation moments.
 * Returns -1 if A is before B, 0 if equal, +1 if A is after B.
 */
export function compareSimMoments(
  aDay: number,
  aPeriod: SimulationPeriod,
  bDay: number,
  bPeriod: SimulationPeriod
): -1 | 0 | 1 {
  if (aDay < bDay) return -1;
  if (aDay > bDay) return 1;
  const ra = PERIOD_RANK[aPeriod] ?? 0;
  const rb = PERIOD_RANK[bPeriod] ?? 0;
  if (ra < rb) return -1;
  if (ra > rb) return 1;
  return 0;
}

/**
 * Human-readable relative timing label for a Scheduled Plan against the
 * current universe simulation clock.
 */
export function describePlanTiming(params: {
  scheduledDay?: number;
  scheduledPeriod?: SimulationPeriod;
  currentDay: number;
  currentHour?: number;
  epochDateKey?: string;
}): { label: string; state: 'unscheduled' | 'due' | 'approaching' | 'upcoming' | 'overdue' } {
  const { scheduledDay, scheduledPeriod, currentDay, currentHour = 9, epochDateKey } = params;
  if (!scheduledDay || !scheduledPeriod) {
    return { label: 'Flexible time', state: 'unscheduled' };
  }
  const currentPeriod = getSimulationPeriodFromHour(currentHour);
  const sim = dayNumberToSimDate(scheduledDay, epochDateKey);
  const base = `${sim.formattedMonthDay} · ${PERIOD_LABELS[scheduledPeriod]}`;
  const cmp = compareSimMoments(scheduledDay, scheduledPeriod, currentDay, currentPeriod);
  if (cmp < 0) return { label: `${base} · Ready`, state: 'overdue' };
  if (cmp === 0) return { label: `${base} · Now`, state: 'due' };
  const dayDiff = scheduledDay - currentDay;
  if (dayDiff === 0) return { label: `${base} · Later today`, state: 'approaching' };
  if (dayDiff === 1) return { label: `${base} · Tomorrow`, state: 'approaching' };
  return { label: `${base} · In ${dayDiff}d`, state: 'upcoming' };
}
