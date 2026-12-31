/**
 * Canonical Structured Character Relationship & Connection Registry.
 *
 * Grounded in the Umamusume Wiki (https://umamusu.wiki/), official Cygames
 * character profiles, and documented real-horse racing rivalries/lineage.
 *
 * Strictly distinguishes:
 *   - friend     (close friends, daily companions)
 *   - rival      (documented racing rivals — used for Training Hub rival frequency!)
 *   - roommate   (confirmed Ritto/Miho dormitory roommates)
 *   - classmate  (same class / cohort / academy year)
 *   - mentor     (respected seniors, upperclassmen, mentors, or juniors they guide)
 *   - family     (sisters, cousins, Mejiro/Gold/Symboli/lineage connections)
 *   - teammate   (shared squad / unit / training group)
 *   - generation (same classic generation / racing era peers)
 */

import { CHARACTER_BY_ID, UMAMUSUME_CHARACTERS } from '../characters.js';

export type ConnectionCategory =
  | 'friend'
  | 'rival'
  | 'roommate'
  | 'classmate'
  | 'mentor'
  | 'family'
  | 'teammate'
  | 'generation';

export interface CharacterConnection {
  targetId: string;
  categories: ConnectionCategory[];
  summary: string;
  source: 'umamusu-wiki' | 'official' | 'rl-history' | 'existing-circle';
}

export const CONNECTION_CATEGORY_META: Record<
  ConnectionCategory,
  { label: string; badgeClass: string }
> = {
  rival: {
    label: 'Rival',
    badgeClass:
      'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
  roommate: {
    label: 'Roommate',
    badgeClass:
      'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  },
  friend: {
    label: 'Friend',
    badgeClass:
      'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  mentor: {
    label: 'Mentor / Senior',
    badgeClass:
      'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  classmate: {
    label: 'Classmate',
    badgeClass:
      'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  family: {
    label: 'Family / Lineage',
    badgeClass:
      'border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300',
  },
  teammate: {
    label: 'Teammate',
    badgeClass:
      'border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300',
  },
  generation: {
    label: 'Generation Peer',
    badgeClass:
      'border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300',
  },
};

const CONNECTION_MAP = new Map<string, Map<string, CharacterConnection>>();

function upsertOne(
  fromId: string,
  targetId: string,
  categories: ConnectionCategory[],
  summary: string,
  source: CharacterConnection['source']
) {
  if (!fromId || !targetId || fromId === targetId) return;
  let inner = CONNECTION_MAP.get(fromId);
  if (!inner) {
    inner = new Map<string, CharacterConnection>();
    CONNECTION_MAP.set(fromId, inner);
  }
  const existing = inner.get(targetId);
  if (existing) {
    const mergedCats = [...new Set([...existing.categories, ...categories])];
    inner.set(targetId, {
      targetId,
      categories: mergedCats,
      summary: summary.length >= existing.summary.length ? summary : existing.summary,
      source: existing.source === 'existing-circle' ? source : existing.source,
    });
  } else {
    inner.set(targetId, { targetId, categories: [...new Set(categories)], summary, source });
  }
}

function link(
  a: string,
  b: string,
  cats: ConnectionCategory[],
  summaryA: string,
  summaryB?: string,
  source: CharacterConnection['source'] = 'umamusu-wiki',
  catsB?: ConnectionCategory[]
) {
  upsertOne(a, b, cats, summaryA, source);
  upsertOne(b, a, catsB ?? cats, summaryB ?? summaryA, source);
}

// ── Maurice & Newly Integrated Circle (Umamusume Wiki, Dec 2026) ────────────
link(
  'maurice',
  'gran-alegria',
  ['roommate', 'friend'],
  'Miho Dorm roommate; fellow dominant miler (real-life dam of Suprema Reina together in 2024).',
  'Miho Dorm roommate; fellow dominant miler sharing loud enthusiasm and quirky MiRules.',
  'umamusu-wiki'
);
link(
  'maurice',
  'grass-wonder',
  ['mentor', 'family'],
  'Respected upperclassman and mentor at Tracen (real-life grandsire via Screen Hero).',
  'Underclassman who looks up to her earnestly (real-life grandsire connection via Screen Hero).',
  'umamusu-wiki'
);
link(
  'maurice',
  'logotype',
  ['friend', 'rival'],
  'Friend and fierce rival; Logotype upset her streak in the 2016 Yasuda Kinen before Maurice answered in the Tenno Sho (Autumn).',
  'Friend and fierce rival; handed Maurice a famous upset in the 2016 Yasuda Kinen before their autumn rematch.',
  'umamusu-wiki'
);
link(
  'maurice',
  'sounds-of-earth',
  ['classmate', 'generation'],
  'Classmate and fellow member of the same racing generation at Tracen Academy.',
  'Classmate and same-generation peer who shares her era of fierce turf competition.',
  'umamusu-wiki'
);
link(
  'maurice',
  'still-in-love',
  ['classmate'],
  'Classmate at Tracen Academy.',
  'Classmate at Tracen Academy.',
  'umamusu-wiki'
);

// ── Verified Dormitory Roommates (Umamusume Wiki: Ritto & Miho Dorms) ────────
link('special-week', 'silence-suzuka', ['roommate', 'friend', 'mentor'], 'Ritto Dorm roommate, closest confidante, and inspiring role model.', 'Ritto Dorm roommate and cherished junior who brightens her quiet mornings.');
link('vodka', 'daiwa-scarlet', ['roommate', 'rival', 'friend'], 'Ritto Dorm roommate and inseparable eternal rival pushing every stride.', 'Ritto Dorm roommate and stubbornly inseparable rival on and off the track.');
link('tokai-teio', 'mayano-top-gun', ['roommate', 'friend'], 'Ritto Dorm roommate; energetic junior who mirrors her cheerful sparkle.', 'Ritto Dorm roommate; endlessly admiring her bright, soaring race-day charm.');
link('mejiro-mcqueen', 'ikuno-dictus', ['roommate', 'friend'], 'Ritto Dorm roommate and disciplined planning partner who keeps schedules spotless.', 'Ritto Dorm roommate and steady confidante sharing methodical care routines.');
link('el-condor-pasa', 'grass-wonder', ['roommate', 'rival', 'friend'], 'Miho Dorm roommate, close friend, and fierce Golden Generation rival.', 'Miho Dorm roommate, calm foil, and formidable rival from the Golden Generation.');
link('mejiro-ryan', 'ines-fujin', ['roommate', 'friend'], 'Miho Dorm roommate and hardworking friend who supports her training.', 'Miho Dorm roommate and warm friend always trading stamina and budgeting advice.');
link('rice-shower', 'zenno-rob-roy', ['roommate', 'friend'], 'Miho Dorm roommate and fellow gentle book-loving confidante.', 'Miho Dorm roommate and gentle inspiration who shares quiet reading afternoons.');
link('kitasan-black', 'satono-diamond', ['roommate', 'friend', 'rival'], 'Ritto Dorm roommate, lifelong friend, and proud Classic-era rival.', 'Ritto Dorm roommate, childhood friend, and cherished rival driving her dreams.');
link('oguri-cap', 'tamamo-cross', ['roommate', 'rival', 'friend'], 'Ritto Dorm roommate, fellow powerhouse feeder, and legendary gray-coated rival.', 'Ritto Dorm roommate, sharp-tongued friend, and unforgettable gray-coated rival.');
link('winning-ticket', 'tosen-jordan', ['roommate', 'friend'], 'Ritto Dorm roommate bringing lively energy to her emotional days.', 'Ritto Dorm roommate who keeps up with her big-hearted energy and gym routines.');
link('tm-opera-o', 'biwa-hayahide', ['roommate', 'friend'], 'Ritto Dorm roommate and appreciative audience to her grand theatrical speeches.', 'Ritto Dorm roommate who analyzes her eccentric poise with amused respect.');
link('gold-ship', 'stay-gold', ['roommate', 'family'], 'Ritto Dorm roommate and unpredictable chaotic senior from the Stay Gold line.', 'Ritto Dorm roommate whose wild energy matches her own wandering spirit.');
link('manhattan-cafe', 'yukino-bijin', ['roommate', 'friend'], 'Miho Dorm roommate; bright city-dreamer who balances her quiet midnight vibe.', 'Miho Dorm roommate who admires her calm grace and warm coffee routines.');
link('king-halo', 'haru-urara', ['roommate', 'friend'], 'Ritto Dorm roommate who brings out her fierce protective older-sister kindness.', 'Ritto Dorm roommate and beloved supporter cheering loudly at every start.');
link('matikanetannhauser', 'matikanefukukitaru', ['roommate', 'friend'], 'Ritto Dorm roommate sharing the Matikane banner and steady daily laughs.', 'Ritto Dorm roommate sharing lucky charms, laughter, and Matikane camaraderie.');
link('mejiro-bright', 'tsurumaru-tsuyoshi', ['roommate', 'friend'], 'Ritto Dorm roommate who matches her gentle pace with earnest determination.', 'Ritto Dorm roommate offering quiet calm while she rebuilds her delicate strength.');
link('mejiro-dober', 'taiki-shuttle', ['roommate', 'friend'], 'Miho Dorm roommate whose huge cheerful warmth helps ease her shyness.', 'Miho Dorm roommate sharing sunny encouragement and friendly warmth.');
link('mihono-bourbon', 'nishino-flower', ['roommate', 'friend'], 'Ritto Dorm roommate; sweet junior who treats her thoughtful care with warmth.', 'Ritto Dorm roommate who looks up to her calm diligence and quiet kindness.');
link('narita-brian', 'tanino-gimlet', ['roommate', 'friend'], 'Ritto Dorm roommate sharing fierce presence and unbothered individuality.', 'Ritto Dorm roommate who delights in dramatic flair alongside her solitary calm.');
link('meisho-doto', 'air-shakur', ['roommate', 'friend'], 'Ritto Dorm roommate balancing her anxious earnestness with dry blunt realism.', 'Ritto Dorm roommate who quietly softens her sharp edges around earnest clumsiness.');
link('gentildonna', 'buena-vista', ['roommate', 'rival', 'friend'], 'Ritto Dorm roommate and revered champion rival from their unforgettable 2012 Japan Cup clash.', 'Ritto Dorm roommate and fierce successor rival pushing the pinnacle of middle distances.');
link('orfevre', 'dream-journey', ['roommate', 'family', 'mentor'], 'Ritto Dorm roommate and older sister whose razor-sharp composure she fiercely respects.', 'Ritto Dorm roommate and younger sister whose proud sovereign path she quietly guides.');

// ── Golden Generation (1998 Classics) ────────────────────────────────────────
link('special-week', 'el-condor-pasa', ['rival', 'friend', 'generation'], 'Golden Generation rival from their iconic 1999 Japan Cup showdown.', 'Golden Generation rival who inspires her fierce global drive.');
link('special-week', 'grass-wonder', ['rival', 'friend', 'generation'], 'Golden Generation rival; fought neck-and-neck across the 1999 Grand Prix races.', 'Golden Generation rival whose blazing heart keeps her focused.');
link('special-week', 'seiun-sky', ['rival', 'friend', 'generation'], 'Golden Generation rival whose clever front-running tactics keep her on her toes.', 'Golden Generation rival she loves teasing and outsmarting on turf.');
link('special-week', 'king-halo', ['rival', 'friend', 'generation'], 'Golden Generation rival and close friend proud of her first-rate grit.', 'Golden Generation rival sharing deep respect across every Classic stage.');
link('grass-wonder', 'seiun-sky', ['rival', 'generation'], 'Golden Generation Classic-era rival across turf middle distances.');
link('el-condor-pasa', 'silence-suzuka', ['rival', 'generation'], 'Formidable mile/middle-distance rival tested in the 1998 Mainichi Okan.', 'Younger Golden Generation challenger she met in the 1998 Mainichi Okan.');

// ── BNW Trio & Classics ──────────────────────────────────────────────────────
link('biwa-hayahide', 'winning-ticket', ['rival', 'friend', 'generation'], 'BNW Classic rival whose earnest passion balances her analytical poise.');
link('biwa-hayahide', 'narita-taishin', ['rival', 'friend', 'generation'], 'BNW Classic rival; shared all three 1993 Classic podium battles.');
link('winning-ticket', 'narita-taishin', ['rival', 'friend', 'generation'], 'BNW Classic rival and fiercely loyal trio friend.');
link('biwa-hayahide', 'narita-brian', ['family', 'mentor'], 'Older sister watching over her fiercely talented Triple Crown sibling.', 'Younger sister pushing beyond her older sister’s towering shadow.');
link('mejiro-mcqueen', 'tokai-teio', ['rival', 'friend', 'teammate'], 'Defining spring Tenno Sho rival and fellow Team Spica pillar.');
link('mejiro-mcqueen', 'rice-shower', ['rival', 'generation'], 'Historic 1993 Tenno Sho (Spring) rival whose relentless pursuit denied a three-peat.');
link('rice-shower', 'mihono-bourbon', ['rival', 'friend', 'generation'], '1992 Kikuka Sho rival and supportive friend who trains tirelessly together.');
link('tokai-teio', 'symboli-rudolf', ['mentor', 'family'], 'Deeply admired academy legend and inspiration for her Classic dreams (RL sire).', 'Talented protégé carrying forward her unbeaten Classic pride (RL sire).');

// ── Modern Era: Almond Eye / Chrono Genesis / Daring Tact / Gran Alegria ─────
link('gran-alegria', 'almond-eye', ['rival', 'generation'], 'Fierce rival across Japan’s greatest modern mile and 2000m G1 stages (2020 Yasuda Kinen & Tenno Sho Autumn).');
link('gran-alegria', 'chrono-genesis', ['generation', 'friend'], 'Same-era G1 champion peer sharing top-tier mutual respect.');
link('gran-alegria', 'curren-bouquetdor', ['generation', 'friend'], 'Same-generation rival and friend across 2019–2021 turf championships.');
link('almond-eye', 'chrono-genesis', ['rival', 'generation'], 'Memorable 2020 Tenno Sho (Autumn) and Japan Cup rival.');
link('almond-eye', 'daring-tact', ['rival', 'generation'], 'Historic Triple Tiara rival clashed in the iconic 2020 Japan Cup.');
link('almond-eye', 'blast-onepiece', ['generation', 'rival'], 'Classic 2018-generation turf champion peer and Arima Kinen rival.');
link('daring-tact', 'chrono-genesis', ['rival', 'generation'], 'Respected older champion rival faced in major 2020–2021 G1 events.');

// ── 2001 / Jungle Pocket / Tachyon / Cafe / Dantsu Flame ─────────────────────
link('agnes-tachyon', 'manhattan-cafe', ['rival', 'friend', 'generation'], 'Classic 2001 rival and curious fellow Miho/Ritto mystery figure.');
link('agnes-tachyon', 'jungle-pocket', ['rival', 'friend', 'generation'], 'Fierce 2001 Classic rival whose raw speed pushed her experiments.');
link('manhattan-cafe', 'jungle-pocket', ['rival', 'friend', 'generation'], '2001 Derby and Japan Cup rival sharing quiet mutual respect.');
link('jungle-pocket', 'dantsu-flame', ['rival', 'friend', 'generation'], '2001 Classic rival from the fiercely contested Satsuki Sho & Derby.');

// ── Century-End Overlord Era (1999–2001) ─────────────────────────────────────
link('tm-opera-o', 'meisho-doto', ['rival', 'friend', 'generation'], 'Inseparable 2000–2001 rival across six straight G1 runner-up duels.');
link('tm-opera-o', 'admire-vega', ['rival', 'generation'], '1999 Classic rival across the Satsuki Sho, Derby, and Kikuka Sho.');
link('tm-opera-o', 'narita-top-road', ['rival', 'friend', 'generation'], '1999 Classic trio rival across the Derby and Kikuka Sho.');
link('admire-vega', 'narita-top-road', ['rival', 'friend', 'generation'], '1999 Classic rival bound by shared ambition and fierce Derby respect.');

// ── Stay Gold / Gold Ship / Orfevre / Gentildonna / Kitasan Black Era ────────
link('orfevre', 'gentildonna', ['rival', 'generation'], 'Titans of the 2012 Japan Cup nose-to-nose showdown.');
link('orfevre', 'gold-ship', ['family', 'rival', 'generation'], 'Stay Gold-line sister and unpredictable Grand Prix rival.');
link('orfevre', 'win-variation', ['rival', 'generation'], 'Relentless 2011 Classic and Arima Kinen rival finishing second behind her.');
link('stay-gold', 'dream-journey', ['family', 'mentor'], 'Fierce wandering mentor figure (RL sire of Dream Journey & Orfevre).');
link('stay-gold', 'orfevre', ['family', 'mentor'], 'Proud wandering lineage mentor (RL sire of Orfevre).');
link('kitasan-black', 'cheval-grand', ['rival', 'generation'], '2017 Tenno Sho (Spring) and Japan Cup rival across grueling turf routes.');
link('kitasan-black', 'satono-crown', ['rival', 'generation'], 'Fierce 2016–2017 G1 rival across Takarazuka Kinen and Tenno Sho (Autumn).');
link('satono-diamond', 'satono-crown', ['family', 'teammate'], 'Fellow proud Satono-family teammate supporting each other’s G1 crowns.');
link('gold-ship', 'fenomeno', ['rival', 'generation'], '2012 Classic and Tenno Sho (Spring) rival.');

// ── Kitasan / Verxina / Vivlos / Cheval Grand Sisters ────────────────────────
link('verxina', 'cheval-grand', ['family'], 'Eldest sister of the proud Sasaki-family trio.', 'Devoted middle sister honoring Verxina’s proud G1 poise.');
link('verxina', 'vivlos', ['family'], 'Eldest sister lovingly guiding her bright youngest sister.', 'Energetic youngest sister looking up to Verxina’s grace.');
link('cheval-grand', 'vivlos', ['family'], 'Middle sister quietly keeping up with Vivlos’s sparkle.', 'Youngest sister teasingly cheering on her hard-working sister.');
link('verxina', 'gentildonna', ['rival', 'generation'], 'Relentless 2012 Fillies’ Triple Tiara rival finishing second across all three legs.');

// ── Symboli / Air Groove / Admire Groove / Mejiro Family ─────────────────────
link('symboli-rudolf', 'air-groove', ['teammate', 'friend'], 'Student Council President and Vice President running Tracen side by side.');
link('air-groove', 'admire-groove', ['family', 'mentor'], 'Proud mother-daughter legacy figure (RL dam of Admire Groove).', 'Fierce daughter striving to honor and surpass her Empress heritage (RL dam).');
link('air-groove', 'mejiro-dober', ['rival', 'generation'], 'Classic-era rival across the 1997–1998 mares’ turf championships.');
link('mejiro-mcqueen', 'mejiro-ryan', ['family', 'generation'], 'Fellow Mejiro clan stalwart and close cousin-era rival.');
link('mejiro-mcqueen', 'mejiro-palmer', ['family', 'friend'], 'Fellow Mejiro family standout contrasting elegance with wild escapes.');
link('mejiro-mcqueen', 'mejiro-bright', ['family'], 'Proud elder Mejiro role model for her calm junior.');
link('mejiro-mcqueen', 'mejiro-ramonu', ['family', 'mentor'], 'Revered pioneer of the Mejiro Triple Tiara legacy.', 'Dignified Mejiro heir carrying the family’s graceful pride.');
link('mejiro-mcqueen', 'gold-ship', ['family', 'friend'], 'Eccentric younger relative keeping her patience forever tested (RL grandsire line).');

// ── Dirt Stars & Overseas Pioneers ───────────────────────────────────────────
link('forever-young', 'casino-drive', ['friend', 'generation'], 'Fellow trans-Pacific dirt dreamer pushing Japanese sand standards worldwide.');
link('forever-young', 'marche-lorraine', ['mentor', 'generation'], 'Trailblazing Breeders’ Cup champion inspiring global dirt ambitions.', 'Next-generation global dirt conqueror honoring her American breakthrough.');
link('copano-rickey', 'hokko-tarumae', ['rival', 'friend', 'generation'], 'Epic NAR/JRA dirt rival swapping JpnI crowns across 2014–2016.');
link('copano-rickey', 'wonder-acute', ['rival', 'generation'], 'Relentless veteran rival battling across the Teio Sho and Kashiwa Kinen.');
link('hokko-tarumae', 'wonder-acute', ['rival', 'generation'], 'Fierce JpnI dirt rival trading podiums from Kawasaki to Oi.');
link('smart-falcon', 'espoir-city', ['rival', 'generation'], 'Era-defining front-running dirt rivals across JRA and NAR.');
link('furioso', 'smart-falcon', ['rival', 'generation'], 'Proud Funabashi NAR standard-bearer clashing in Teio Sho and Kashiwa Kinen.');
link('el-condor-pasa', 'taiki-shuttle', ['friend', 'generation'], 'American-bred French-touring mile trailblazers sharing overseas pride.');
link('zenno-rob-roy', 'tap-dance-city', ['rival', 'generation'], '2004 Japan Cup and Arima Kinen rival.');
link('symboli-rudolf', 'mr-cb', ['rival', 'mentor'], 'Fellow Triple Crown legend respected across generations.');
link('symboli-rudolf', 'katsuragi-ace', ['rival', 'generation'], 'Iconic 1984 Japan Cup rival who handed her a famous historic defeat.');
link('oguri-cap', 'inari-one', ['rival', 'generation'], 'Heisei Big Three regional-transfer rival across the 1989 Grand Prix.');
link('oguri-cap', 'super-creek', ['rival', 'friend', 'generation'], 'Heisei Big Three rival across the unforgettable 1989–1990 era.');
link('inari-one', 'super-creek', ['rival', 'generation'], 'Heisei Big Three staying rival across the 1989 Tenno Sho & Arima Kinen.');
link('taiki-shuttle', 'seeking-the-pearl', ['rival', 'friend', 'generation'], 'Fellow pioneering 1998 French G1 sprint-mile champions.');
link('kawakami-princess', 'cesario', ['generation', 'friend'], 'Fellow standout turf filly-champion peer.');
link('curren-chan', 'believe', ['generation', 'mentor'], 'Sprint icon inspiring her dazzling 1200m charm.');
link('maruzensky', 'sakura-bakushin-o', ['mentor', 'friend'], 'Blazing speed legend cheered on by her energetic sprint successor.');
link('haru-urara', 'rice-shower', ['friend'], 'Fellow gentle beloved Ritto companion sharing endless smiles.');

// ── Additional Verified Classmates & Rivals ──────────────────────────────────
link('titleholder', 'efforia', ['rival', 'generation'], '2021 Classic-generation rival across the Satsuki Sho, Derby, and Arima Kinen.');
link('sweep-tosho', 'still-in-love', ['generation', 'rival'], 'Early-2000s mares’ G1 turf generation peer.');
link('duramente', 'kitasan-black', ['rival', 'generation'], '2015 Classic-generation rival defining Japan’s middle-distance era.');
link('eishin-flash', 'victoire-pisa', ['rival', 'generation'], '2010 Classic-generation Derby & Arima Kinen rival.');
link('rulership', 'orfevre', ['rival', 'generation'], 'Fierce 2012 turf championship rival across Japan and overseas.');
link('kiseki', 'almond-eye', ['rival', 'generation'], 'Relentless pacemaker rival in the legendary 2018 Japan Cup.');
link('kiseki', 'chrono-genesis', ['rival', 'generation'], 'Frequent Grand Prix rival across 2019–2021 Takarazuka & Arima Kinens.');
link('sakura-laurel', 'mayano-top-gun', ['rival', 'generation'], '1996–1997 Grand Prix and Tenno Sho rival.');
link('sakura-laurel', 'marvelous-sunday', ['rival', 'generation'], '1996–1997 turf powerhouse rival.');
link('mayano-top-gun', 'marvelous-sunday', ['rival', 'generation'], '1997 Tenno Sho (Spring) and Takarazuka Kinen rival.');
link('twin-turbo', 'mejiro-palmer', ['rival', 'friend', 'generation'], 'Fellow fearless all-gas front-running entertainer.');
link('daitaku-helios', 'mejiro-palmer', ['friend', 'rival', 'generation'], 'Best friend and fellow joyful runaway mile-to-middle-distance dynamo.');
link('nice-nature', 'tokai-teio', ['rival', 'friend', 'generation'], '1991 Classic rival who deeply respects her beaming rival’s flair.');
link('nice-nature', 'ikuno-dictus', ['friend', 'generation'], 'Trusted Track-side confidante and steady generation companion.');
link('nice-nature', 'matikanetannhauser', ['friend', 'generation'], 'Warm Team Canopus friend cheering through every underdog race.');
link('nice-nature', 'twin-turbo', ['friend', 'generation'], 'Energetic Team Canopus pal lighting up every practice lap.');
link('buena-vista', 'red-desire', ['rival', 'generation'], '2009 Fillies’ Triple Tiara and Shuka Sho rival.');
link('buena-vista', 'victoire-pisa', ['rival', 'generation'], '2010–2011 Japan Cup and Arima Kinen rival.');
link('loves-only-you', 'chrono-genesis', ['generation', 'rival'], 'Fellow 2019-generation international G1 queen.');
link('loves-only-you', 'marche-lorraine', ['teammate', 'generation'], 'Historic 2021 Breeders’ Cup Japanese double-champion teammate.');
link('lucky-lilac', 'almond-eye', ['rival', 'generation'], '2018 Fillies’ Triple Tiara rival from the Oka Sho onward.');
link('daiichi-ruby', 'ks-miracle', ['rival', 'generation'], '1991 sprint-mile rival across the Yasuda Kinen and Sprinters Stakes.');
link('calstone-light-o', 'durandal', ['rival', 'generation'], '2004 Sprinters Stakes thunder-vs-lightning sprint rival.');
link('believe', 'durandal', ['rival', 'generation'], 'Early-2000s sprint championship rival.');
link('biko-pegasus', 'hishi-akebono', ['friend', 'generation'], 'Warm sprint-era companion and cheerful training buddy.');
link('north-flight', 'sakura-bakushin-o', ['rival', 'generation'], '1994 Mile Championship and Yasuda Kinen rival.');
link('yamanin-zephyr', 'sakura-bakushin-o', ['rival', 'generation'], '1993 sprint-mile rival.');
link('shinko-windy', 'seeking-the-pearl', ['generation', 'friend'], 'Same-era lively mile-sprint peer.');
link('mejiro-ardan', 'oguri-cap', ['rival', 'generation'], '1990 Yasuda Kinen and Tenno Sho rival.');
link('yaeno-muteki', 'oguri-cap', ['rival', 'generation'], '1988–1990 Tenno Sho rival.');
link('sakura-chiyono-o', 'yaeno-muteki', ['rival', 'generation'], '1988 Classic rival across the Satsuki Sho and Derby.');
link('sakura-chiyono-o', 'super-creek', ['generation', 'rival'], '1988 Classic-generation turf peer.');
link('fuji-kiseki', 'hishi-amazon', ['teammate', 'friend'], 'Ritto/Miho dorm leaders managing Tracen Academy side by side.');

export function getCharacterConnections(charId: string): CharacterConnection[] {
  const result = new Map<string, CharacterConnection>();
  const explicit = CONNECTION_MAP.get(charId);
  if (explicit) {
    for (const [tid, conn] of explicit.entries()) {
      if (CHARACTER_BY_ID[tid]) {
        result.set(tid, conn);
      }
    }
  }
  // Gracefully preserve any remaining closeFriends entries without inventing rivalry tags
  const ch = CHARACTER_BY_ID[charId];
  if (ch?.closeFriends?.length) {
    for (const fid of ch.closeFriends) {
      if (fid === charId || !CHARACTER_BY_ID[fid] || result.has(fid)) continue;
      result.set(fid, {
        targetId: fid,
        categories: ['friend'],
        summary: 'Close circle connection at Tracen Academy.',
        source: 'existing-circle',
      });
    }
  }
  return Array.from(result.values());
}

/**
 * Returns ONLY explicitly documented rivals (never ordinary friends,
 * roommates, or classmates unless also tagged 'rival').
 * Used directly by Training Hub race field generation, objectives, and events.
 */
export function getDocumentedRivalsForCharacter(charId: string): string[] {
  return getCharacterConnections(charId)
    .filter((c) => c.categories.includes('rival') && Boolean(CHARACTER_BY_ID[c.targetId]))
    .map((c) => c.targetId);
}

/**
 * Returns confirmed dormitory roommates for a character.
 */
export function getRoommateIdsForCharacter(charId: string): string[] {
  return getCharacterConnections(charId)
    .filter((c) => c.categories.includes('roommate') && Boolean(CHARACTER_BY_ID[c.targetId]))
    .map((c) => c.targetId);
}

export function validateCharacterConnections(): {
  valid: boolean;
  totalCharactersWithConnections: number;
  totalExplicitEdges: number;
  totalRivalEdges: number;
  totalRoommateEdges: number;
  brokenReferences: Array<{ charId: string; targetId: string }>;
  selfLinks: string[];
} {
  const brokenReferences: Array<{ charId: string; targetId: string }> = [];
  const selfLinks: string[] = [];
  let totalExplicitEdges = 0;
  let totalRivalEdges = 0;
  let totalRoommateEdges = 0;

  for (const [charId, inner] of CONNECTION_MAP.entries()) {
    if (!CHARACTER_BY_ID[charId]) {
      brokenReferences.push({ charId, targetId: '<self-missing>' });
    }
    for (const [targetId, conn] of inner.entries()) {
      if (charId === targetId) selfLinks.push(charId);
      if (!CHARACTER_BY_ID[targetId]) {
        brokenReferences.push({ charId, targetId });
      }
      totalExplicitEdges += 1;
      if (conn.categories.includes('rival')) totalRivalEdges += 1;
      if (conn.categories.includes('roommate')) totalRoommateEdges += 1;
    }
  }

  let totalCharactersWithConnections = 0;
  for (const ch of UMAMUSUME_CHARACTERS) {
    if (getCharacterConnections(ch.id).length > 0) {
      totalCharactersWithConnections += 1;
    }
  }

  return {
    valid: brokenReferences.length === 0 && selfLinks.length === 0,
    totalCharactersWithConnections,
    totalExplicitEdges,
    totalRivalEdges,
    totalRoommateEdges,
    brokenReferences,
    selfLinks,
  };
}
