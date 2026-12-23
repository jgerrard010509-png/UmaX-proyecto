/**
 * Real-Time Clock & Dual-Timezone Context (User Local Time + Tracen Academy JST / Asia/Tokyo).
 *
 * Strictly keeps the user's detected device timezone separate from Japan Standard Time
 * so neither overwrites the other. Handles DST transitions and midnight rollovers via
 * standard Intl.DateTimeFormat parts.
 */

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface ZonedClockSnapshot {
  timezone: string;
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  weekday: string; // e.g. 'Wednesday'
  hour: number; // 0..23
  minute: number; // 0..59
  dateKey: string; // YYYY-MM-DD
  formattedDate: string;
  formattedTime: string;
  timeOfDay: TimeOfDay;
}

export interface DualClockContext {
  isoNow: string;
  userLocal: ZonedClockSnapshot;
  tracenJst: ZonedClockSnapshot;
}

export const TRACEN_TIMEZONE = 'Asia/Tokyo';

export function detectUserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && isValidTimezone(tz)) return tz;
  } catch {
    // ignore
  }
  return 'UTC';
}

export function isValidTimezone(tz: string): boolean {
  if (!tz || typeof tz !== 'string') return false;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function classifyTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function getZonedClockSnapshot(date: Date, requestedTz: string): ZonedClockSnapshot {
  const timezone = isValidTimezone(requestedTz) ? requestedTz : 'UTC';
  const partsFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = partsFmt.formatToParts(date);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value || '';
  const year = Number(pick('year')) || date.getUTCFullYear();
  const month = Number(pick('month')) || date.getUTCMonth() + 1;
  const day = Number(pick('day')) || date.getUTCDate();
  const rawHour = Number(pick('hour'));
  // Some ICU implementations return 24 for midnight with hour12: false
  const hour = Number.isFinite(rawHour) ? rawHour % 24 : date.getUTCHours();
  const minute = Number(pick('minute')) || 0;
  const weekday = pick('weekday') || 'Monday';
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateKey = `${year}-${pad(month)}-${pad(day)}`;
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);

  return {
    timezone,
    year,
    month,
    day,
    weekday,
    hour,
    minute,
    dateKey,
    formattedDate,
    formattedTime,
    timeOfDay: classifyTimeOfDay(hour),
  };
}

export function getDualClockContext(
  now: Date = new Date(),
  userTimezone?: string
): DualClockContext {
  const safeUserTz =
    userTimezone && isValidTimezone(userTimezone) ? userTimezone : detectUserTimezone();
  return {
    isoNow: now.toISOString(),
    userLocal: getZonedClockSnapshot(now, safeUserTz),
    tracenJst: getZonedClockSnapshot(now, TRACEN_TIMEZONE),
  };
}

export function getClientClockPayload(): {
  clientIso: string;
  userTimezone: string;
} {
  return {
    clientIso: new Date().toISOString(),
    userTimezone: detectUserTimezone(),
  };
}
