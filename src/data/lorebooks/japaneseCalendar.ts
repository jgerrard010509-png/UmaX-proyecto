/**
 * Japanese Cultural Calendar & Tracen Academy Seasonal Events Lorebook.
 *
 * Synchronized strictly with Japan Standard Time (Asia/Tokyo, UTC+9).
 * Uses accurate fixed and variable-date calculations (Happy Monday holidays,
 * approximate equinoxes, Setsubun, Tsukimi autumn harvest window, etc.).
 * Distinguishes national holidays from traditional, commercial, seasonal, and
 * original Tracen Academy institutional events.
 */

import { getDualClockContext, getZonedClockSnapshot, TRACEN_TIMEZONE } from '../../utils/realTimeClock.js';
import { buildRacePromptContext } from '../racesLorebook.js';

export type CalendarEventCategory =
  | 'national-holiday'
  | 'traditional'
  | 'commercial'
  | 'season'
  | 'tracen';

export interface JapaneseCalendarEvent {
  id: string;
  name: string;
  jpName: string;
  category: CalendarEventCategory;
  startDate: string; // YYYY-MM-DD (JST)
  endDate: string; // YYYY-MM-DD (JST)
  description: string;
  campusFlavor: string;
}

export interface CalendarStatusReport {
  jstDateKey: string;
  jstFormatted: string;
  jstTimeOfDay: string;
  userFormatted: string;
  userTimeOfDay: string;
  userTimezone: string;
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  ongoing: JapaneseCalendarEvent[];
  upcoming: Array<JapaneseCalendarEvent & { daysUntil: number }>;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Returns the Nth occurrence (1-indexed) of weekday (0=Sun..6=Sat) in a given month. */
function getNthWeekdayOfMonth(year: number, month: number, weekday: number, n: number): number {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const offset = (weekday - first + 7) % 7;
  return 1 + offset + (n - 1) * 7;
}

/** Standard astronomical approximation for Vernal Equinox Day in Japan (valid 1980–2099). */
function getVernalEquinoxDay(year: number): number {
  return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
}

/** Standard astronomical approximation for Autumnal Equinox Day in Japan (valid 1980–2099). */
function getAutumnalEquinoxDay(year: number): number {
  return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
}

/** Setsubun falls on the day before Risshun (Feb 2 in leap-offset years like 2025, otherwise Feb 3). */
function getSetsubunDay(year: number): number {
  const mod = year % 4;
  // Matches 2021, 2025, 2029 (Feb 2) and standard years (Feb 3)
  return mod === 1 && year >= 2021 ? 2 : 3;
}

/**
 * Deterministic Mid-Autumn Tsukimi window (15th day of the 8th lunar month falls
 * in mid-September to early October; uses exact lookup for 2024–2030, mid-Sep fallback otherwise).
 */
const TSUKIMI_DATES: Record<number, [number, number]> = {
  2024: [9, 17],
  2025: [10, 6],
  2026: [9, 25],
  2027: [9, 15],
  2028: [10, 3],
  2029: [9, 22],
  2030: [9, 12],
};

function getCalendarSeason(month: number): 'Spring' | 'Summer' | 'Autumn' | 'Winter' {
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Autumn';
  return 'Winter';
}

export function buildJapaneseCalendarForYear(year: number): JapaneseCalendarEvent[] {
  const seijinDay = getNthWeekdayOfMonth(year, 1, 1, 2); // 2nd Monday of January
  const setsubunDay = getSetsubunDay(year);
  const vernalEquinox = getVernalEquinoxDay(year);
  const autumnalEquinox = getAutumnalEquinoxDay(year);
  const [tsukimiMonth, tsukimiDay] = TSUKIMI_DATES[year] || [9, 21];

  return [
    // --- Japanese Cultural & National Calendar (all 17 core traditions + equinoxes) ---
    {
      id: `shogatsu-${year}`,
      name: 'Shōgatsu & Hatsumōde',
      jpName: '正月・初詣',
      category: 'national-holiday',
      startDate: toDateKey(year, 1, 1),
      endDate: toDateKey(year, 1, 3),
      description: 'Japanese New Year celebrations and first shrine visit of the year (Hatsumōde).',
      campusFlavor: 'Trainees draw omikuji fortunes, eat osechi/ozōni, trade New Year cards (nengajō), and visit the Three Goddesses statue.',
    },
    {
      id: `seijin-${year}`,
      name: 'Seijin no Hi (Coming of Age Day)',
      jpName: '成人の日',
      category: 'national-holiday',
      startDate: toDateKey(year, 1, seijinDay),
      endDate: toDateKey(year, 1, seijinDay),
      description: 'National holiday celebrating young adults reaching maturity (2nd Monday of January).',
      campusFlavor: 'Senior trainees and staff congratulate younger friends stepping into adulthood with formal kimono photos.',
    },
    {
      id: `setsubun-${year}`,
      name: 'Setsubun',
      jpName: '節分',
      category: 'traditional',
      startDate: toDateKey(year, 2, setsubunDay),
      endDate: toDateKey(year, 2, setsubunDay),
      description: 'Day before the traditional start of spring, marked by bean-throwing (mamemaki) and eating ehōmaki rolls.',
      campusFlavor: 'Dorm chaos with roasted soybeans ("Oni wa soto!") — Gold Ship inevitably tries to recruit the oni.',
    },
    {
      id: `valentine-${year}`,
      name: "Valentine's Day (Japan)",
      jpName: 'バレンタインデー',
      category: 'commercial',
      startDate: toDateKey(year, 2, 14),
      endDate: toDateKey(year, 2, 14),
      description: 'In Japan, chocolates (honmei-choco, giri-choco, and tomo-choco) are gifted to friends, crushes, and trainers.',
      campusFlavor: 'Cafeteria kitchens smell like melted cacao all night; shy trainees hide ribboned boxes in lockers.',
    },
    {
      id: `hinamatsuri-${year}`,
      name: 'Hinamatsuri (Doll Festival)',
      jpName: 'ひな祭り',
      category: 'traditional',
      startDate: toDateKey(year, 3, 3),
      endDate: toDateKey(year, 3, 3),
      description: 'Traditional celebration praying for health and happiness with chirashizushi, hina-arare, and peach blossoms.',
      campusFlavor: 'Miho and Ritto lounges display tiered ornaments and share colorful rice crackers after practice.',
    },
    {
      id: `whiteday-${year}`,
      name: 'White Day',
      jpName: 'ホワイトデー',
      category: 'commercial',
      startDate: toDateKey(year, 3, 14),
      endDate: toDateKey(year, 3, 14),
      description: 'Return-gift celebration one month after Valentine’s Day (marshmallows, cookies, white chocolate, ribbons).',
      campusFlavor: 'Playful guessing over who returned thoughtful sweets and who forgot until the convenience store rush.',
    },
    {
      id: `shunbun-${year}`,
      name: 'Vernal Equinox Day',
      jpName: '春分の日',
      category: 'national-holiday',
      startDate: toDateKey(year, 3, vernalEquinox),
      endDate: toDateKey(year, 3, vernalEquinox),
      description: 'National holiday welcoming spring balance between day and night.',
      campusFlavor: 'Classic spring G1 prep ramps up across turf tracks in crisp morning air.',
    },
    {
      id: `hanami-${year}`,
      name: 'Hanami (Cherry Blossom Viewing)',
      jpName: '花見',
      category: 'traditional',
      startDate: toDateKey(year, 3, 25),
      endDate: toDateKey(year, 4, 12),
      description: 'Seasonal picnics beneath blooming sakura petals across parks and riverbanks.',
      campusFlavor: 'Blue tarps under Tracen’s cherry avenue with dango, sakura mochi, and drifting petals during evening jogs.',
    },
    {
      id: `golden-week-${year}`,
      name: 'Golden Week & Kodomo no Hi',
      jpName: 'ゴールデンウィーク・こどもの日',
      category: 'national-holiday',
      startDate: toDateKey(year, 4, 29),
      endDate: toDateKey(year, 5, 5),
      description: 'Cluster of Japanese national holidays culminating in Kodomo no Hi (Children’s Day, May 5) with koinobori carp streamers.',
      campusFlavor: 'Carp streamers flutter over the courtyard; busy holiday races, family calls, and kashiwa mochi trays.',
    },
    {
      id: `tsuyu-${year}`,
      name: 'Tsuyu (Rainy Season)',
      jpName: '梅雨',
      category: 'season',
      startDate: toDateKey(year, 6, 8),
      endDate: toDateKey(year, 7, 18),
      description: 'Japan’s humid early-summer rainy season marked by hydrangeas (ajisai) and indoor conditioning.',
      campusFlavor: 'Clear vinyl umbrellas, drying cleats near dorm doorways, heavy turf drills, and handmade teru teru bōzu dolls.',
    },
    {
      id: `tanabata-${year}`,
      name: 'Tanabata (Star Festival)',
      jpName: '七夕',
      category: 'traditional',
      startDate: toDateKey(year, 7, 7),
      endDate: toDateKey(year, 7, 7),
      description: 'Star festival celebrating Orihime and Hikoboshi by hanging paper wish strips (tanzaku) on bamboo branches.',
      campusFlavor: 'Courtyard bamboo groves covered in earnest G1 wishes, secret crush notes, and carrot-shaped doodles.',
    },
    {
      id: `summer-hanabi-${year}`,
      name: 'Summer Festivals & Hanabi',
      jpName: '夏祭り・花火大会',
      category: 'traditional',
      startDate: toDateKey(year, 7, 20),
      endDate: toDateKey(year, 8, 25),
      description: 'Yukata evenings, festival stalls (yakisoba, shaved ice, goldfish scooping), and firework displays over rivers.',
      campusFlavor: 'Off-duty trainees trade tracksuits for yukata; lantern-lit walks along the Tama River with glowing sparklers.',
    },
    {
      id: `obon-${year}`,
      name: 'Obon',
      jpName: 'お盆',
      category: 'traditional',
      startDate: toDateKey(year, 8, 13),
      endDate: toDateKey(year, 8, 16),
      description: 'Traditional August period honoring ancestors with family homecomings, lanterns, and bon-odori dances.',
      campusFlavor: 'Countryside trainees send nostalgic hometown photos while Tokyo dorms turn unusually quiet and reflective.',
    },
    {
      id: `shubun-${year}`,
      name: 'Autumnal Equinox Day',
      jpName: '秋分の日',
      category: 'national-holiday',
      startDate: toDateKey(year, 9, autumnalEquinox),
      endDate: toDateKey(year, 9, autumnalEquinox),
      description: 'National holiday marking cooler autumn breezes and harvest transition.',
      campusFlavor: 'Autumn Classic training blocks kick into high gear with longer dusk cooldowns.',
    },
    {
      id: `tsukimi-${year}`,
      name: 'Tsukimi (Moon Viewing)',
      jpName: '月見',
      category: 'traditional',
      startDate: toDateKey(year, tsukimiMonth, tsukimiDay),
      endDate: toDateKey(year, tsukimiMonth, tsukimiDay),
      description: 'Autumn harvest moon viewing accompanied by stacked tsukimi dango and pampas grass (susuki).',
      campusFlavor: 'Dorm balconies turn into quiet late-night viewing spots with sweet rice dumplings and warm green tea.',
    },
    {
      id: `halloween-${year}`,
      name: 'Halloween in Japan',
      jpName: 'ハロウィン',
      category: 'commercial',
      startDate: toDateKey(year, 10, 29),
      endDate: toDateKey(year, 10, 31),
      description: 'Creative costume fun, pumpkin sweets, and festive autumn photo posts across Tokyo.',
      campusFlavor: 'Over-the-top dorm costume contests, spooky courtyard rumors, and endless pumpkin pudding debates.',
    },
    {
      id: `culture-day-${year}`,
      name: 'Culture Day (Bunka no Hi)',
      jpName: '文化の日',
      category: 'national-holiday',
      startDate: toDateKey(year, 11, 3),
      endDate: toDateKey(year, 11, 3),
      description: 'National holiday celebrating art, academics, music, and creative pursuits.',
      campusFlavor: 'Student clubs host exhibitions, stage rehearsals, poetry readings, and academy arts showcases.',
    },
    {
      id: `shichigosan-${year}`,
      name: 'Shichi-Go-San',
      jpName: '七五三',
      category: 'traditional',
      startDate: toDateKey(year, 11, 15),
      endDate: toDateKey(year, 11, 15),
      description: 'Traditional shrine day celebrating the growth and health of children (ages 3, 5, and 7) with chitose-ame candy.',
      campusFlavor: 'Trainees laugh warmly sharing embarrassing childhood shrine photos and long striped candy sticks.',
    },
    {
      id: `christmas-${year}`,
      name: 'Christmas in Japan',
      jpName: 'クリスマス',
      category: 'commercial',
      startDate: toDateKey(year, 12, 24),
      endDate: toDateKey(year, 12, 25),
      description: 'Romantic illuminations, strawberry shortcake, festive fried chicken, and cozy winter gift exchanges.',
      campusFlavor: 'Sparkling campus tree lights, bakery cake pickups, warm scarves, and Arima Kinen hype humming through every chat.',
    },
    {
      id: `omisoka-${year}`,
      name: 'Ōmisoka (New Year’s Eve)',
      jpName: '大晦日',
      category: 'traditional',
      startDate: toDateKey(year, 12, 31),
      endDate: toDateKey(year, 12, 31),
      description: 'Final night of the year with Toshikoshi soba noodles, TV music specials, and midnight temple bells (joya no kane).',
      campusFlavor: 'Shared bowls of soba, year-end reflection posts, and counting down the final minutes together in DMs.',
    },

    // --- Tracen Academy-Specific Original Institutional Events ---
    {
      id: `tracen-spring-showcase-${year}`,
      name: 'Tracen Spring Scrimmage & Welcome Showcase',
      jpName: 'トレセン春季合同練習会',
      category: 'tracen',
      startDate: toDateKey(year, 4, 15),
      endDate: toDateKey(year, 4, 22),
      description: 'Academy-wide mock races, club recruitment fairs, and rookie orientation.',
      campusFlavor: 'Student Council booths buzz beside turf lanes while rookies test their nerves in front of veteran mentors.',
    },
    {
      id: `tracen-summer-camp-${year}`,
      name: 'Tracen Coastal Summer Camp',
      jpName: 'トレセン夏合宿',
      category: 'tracen',
      startDate: toDateKey(year, 7, 25),
      endDate: toDateKey(year, 8, 10),
      description: 'Intensive beach-sand stamina runs, curry cookouts, and dusk recovery sessions.',
      campusFlavor: 'Sunscreen, sandy cleats, ocean-breeze rivalries, and late-night dorm storytelling after brutal drills.',
    },
    {
      id: `tracen-fan-fest-${year}`,
      name: 'Tracen Academy Autumn Fan Festival',
      jpName: 'トレセン学園祭・ファン感謝祭',
      category: 'tracen',
      startDate: toDateKey(year, 11, 1),
      endDate: toDateKey(year, 11, 4),
      description: 'Annual campus festival uniting food stalls, mini-lives, talk stages, and open-track exhibitions.',
      campusFlavor: 'Ritto and Miho compete over booth popularity while Team Canopus pitches wildly ambitious attractions.',
    },
    {
      id: `tracen-grand-finale-${year}`,
      name: 'Year-End Grand Prix Week (Arima Kinen Spirit)',
      jpName: '年末グランプリ週間',
      category: 'tracen',
      startDate: toDateKey(year, 12, 20),
      endDate: toDateKey(year, 12, 28),
      description: 'Peak winter excitement leading into Japan’s dream year-end race and Winning Live finale.',
      campusFlavor: 'Every corridor buzzes with race predictions, cold-breath morning gallops, and proud reflection on the year.',
    },
  ];
}

function diffDays(fromKey: string, toKey: string): number {
  const [y1, m1, d1] = fromKey.split('-').map(Number);
  const [y2, m2, d2] = toKey.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86_400_000);
}

/**
 * Evaluates ongoing and upcoming Japanese & Tracen Academy events in JST (Asia/Tokyo),
 * while preserving the user's own local clock separately.
 */
export function getJapaneseCalendarStatus(
  now: Date = new Date(),
  userTimezone?: string,
  upcomingWindowDays = 14
): CalendarStatusReport {
  const dual = getDualClockContext(now, userTimezone);
  const jst = dual.tracenJst;
  const events = [
    ...buildJapaneseCalendarForYear(jst.year),
    ...buildJapaneseCalendarForYear(jst.year + 1),
  ];

  const ongoing: JapaneseCalendarEvent[] = [];
  const upcoming: Array<JapaneseCalendarEvent & { daysUntil: number }> = [];

  for (const ev of events) {
    if (jst.dateKey >= ev.startDate && jst.dateKey <= ev.endDate) {
      ongoing.push(ev);
    } else {
      const daysUntil = diffDays(jst.dateKey, ev.startDate);
      if (daysUntil > 0 && daysUntil <= upcomingWindowDays) {
        upcoming.push({ ...ev, daysUntil });
      }
    }
  }

  upcoming.sort((a, b) => a.daysUntil - b.daysUntil);

  return {
    jstDateKey: jst.dateKey,
    jstFormatted: `${jst.formattedDate}, ${jst.formattedTime} JST (${TRACEN_TIMEZONE})`,
    jstTimeOfDay: jst.timeOfDay,
    userFormatted: `${dual.userLocal.formattedDate}, ${dual.userLocal.formattedTime} (${dual.userLocal.timezone})`,
    userTimeOfDay: dual.userLocal.timeOfDay,
    userTimezone: dual.userLocal.timezone,
    season: getCalendarSeason(jst.month),
    ongoing,
    upcoming: upcoming.slice(0, 4),
  };
}

/**
 * Compact prompt directive injected into Gemini routes so characters naturally know
 * BOTH Tracen Academy's Japanese local time/season/events AND the user's local time
 * without confusing or overwriting either timezone.
 */
export function buildRealTimeCalendarPromptContext(
  now: Date = new Date(),
  userTimezone?: string
): string {
  const status = getJapaneseCalendarStatus(now, userTimezone, 12);
  const lines: string[] = [
    `[REAL-TIME CLOCK & CULTURAL CALENDAR]`,
    `- Tracen Academy local time (Japan / JST): ${status.jstFormatted} — ${status.jstTimeOfDay}, ${status.season}.`,
    `- User's local time: ${status.userFormatted} — ${status.userTimeOfDay}.`,
    `- Keep these two timezones distinct; characters live in Japan (JST) and only mention the time/season when natural (do NOT announce timestamps robotically).`,
  ];
  if (status.ongoing.length > 0) {
    lines.push(
      `- Ongoing right now in Japan / Tracen: ${status.ongoing
        .map((e) => `${e.name} (${e.jpName}, ${e.category}) — ${e.campusFlavor}`)
        .join(' | ')}`
    );
  }
  if (status.upcoming.length > 0) {
    lines.push(
      `- Coming up soon: ${status.upcoming
        .map((e) => `${e.name} in ${e.daysUntil} day${e.daysUntil === 1 ? '' : 's'} (${e.category})`)
        .join(' | ')}`
    );
  }
  lines.push(
    '- Only reference cultural/seasonal events organically if it fits THIS character’s personality and topic (avoid identical holiday greetings across everyone).'
  );
  return lines.join('\n');
}

export function getJstDateKey(now: Date = new Date()): string {
  return getZonedClockSnapshot(now, TRACEN_TIMEZONE).dateKey;
}

/**
 * Evaluates Japanese cultural & Tracen Academy seasonal events strictly for an
 * arbitrary in-universe simulated YYYY-MM-DD date (independent from real clock).
 */
export function getJapaneseEventsForSimDate(
  simDateKey: string,
  upcomingWindowDays = 10
): {
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  ongoing: JapaneseCalendarEvent[];
  upcoming: Array<JapaneseCalendarEvent & { daysUntil: number }>;
} {
  const [yStr, mStr] = simDateKey.split('-');
  const year = Number(yStr) || 2027;
  const month = Number(mStr) || 1;
  const events = [
    ...buildJapaneseCalendarForYear(year),
    ...buildJapaneseCalendarForYear(year + 1),
  ];

  const ongoing: JapaneseCalendarEvent[] = [];
  const upcoming: Array<JapaneseCalendarEvent & { daysUntil: number }> = [];

  for (const ev of events) {
    if (simDateKey >= ev.startDate && simDateKey <= ev.endDate) {
      ongoing.push(ev);
    } else {
      const daysUntil = diffDays(simDateKey, ev.startDate);
      if (daysUntil > 0 && daysUntil <= upcomingWindowDays) {
        upcoming.push({ ...ev, daysUntil });
      }
    }
  }
  upcoming.sort((a, b) => a.daysUntil - b.daysUntil);

  return {
    season: getCalendarSeason(month),
    ongoing,
    upcoming: upcoming.slice(0, 4),
  };
}

/**
 * Builds combined prompt context strictly separating:
 *   1) In-universe Simulation Date & Period (drives seasonal holidays & campus events!)
 *   2) Real-world User Local Time & Japan Standard Time (Asia/Tokyo)
 */
export function buildSimulationCalendarPromptContext(params: {
  simClock?: {
    dayNumber: number;
    dateKey: string;
    period: string;
    periodLabel: string;
    formattedFull: string;
  };
  now?: Date;
  userTimezone?: string;
  recordedRaceResultsSummary?: string;
}): string {
  const now = params.now || new Date();
  const realStatus = getJapaneseCalendarStatus(now, params.userTimezone, 12);

  if (!params.simClock?.dateKey) {
    return buildRealTimeCalendarPromptContext(now, params.userTimezone);
  }

  const simStatus = getJapaneseEventsForSimDate(params.simClock.dateKey, 10);
  const [, mStr, dStr] = params.simClock.dateKey.split('-');
  const simMonth = Number(mStr) || 1;
  const simDay = Number(dStr) || 1;
  const raceContext = buildRacePromptContext(
    simMonth,
    simDay,
    params.recordedRaceResultsSummary
  );

  const lines: string[] = [
    `[IN-UNIVERSE SIMULATION CALENDAR — PRIMARY FOR ROLEPLAY]`,
    `- Current in-universe date: Day ${params.simClock.dayNumber} — ${params.simClock.formattedFull} (${params.simClock.periodLabel}, ${simStatus.season}).`,
    `- Characters live inside THIS simulated date (separate from the player's real-world date).`,
  ];
  if (simStatus.ongoing.length > 0) {
    lines.push(
      `- Ongoing today in-universe: ${simStatus.ongoing
        .map((e) => `${e.name} (${e.jpName}, ${e.category}) — ${e.campusFlavor}`)
        .join(' | ')}`
    );
  }
  if (simStatus.upcoming.length > 0) {
    lines.push(
      `- Coming up soon in-universe: ${simStatus.upcoming
        .map((e) => `${e.name} in ${e.daysUntil} day${e.daysUntil === 1 ? '' : 's'} (${e.category})`)
        .join(' | ')}`
    );
  }
  lines.push(
    `- Only reference cultural/seasonal events organically if it fits THIS character's personality and topic (avoid identical holiday greetings across everyone).`
  );
  if (raceContext) {
    lines.push(raceContext);
  }
  lines.push(
    `[REAL-WORLD REFERENCE — KEEP SEPARATE FROM IN-UNIVERSE DATE]`,
    `- Real-world Tracen/Japan clock (JST): ${realStatus.jstFormatted} (${realStatus.jstTimeOfDay}).`,
    `- Player's real-world local time: ${realStatus.userFormatted} (${realStatus.userTimeOfDay}).`
  );
  return lines.join('\n');
}

