/**
 * Complete Alphabetically Ordered (A–Z) Character Chibi & Plushie Asset Registry.
 *
 * Visual Direction:
 *   - Compact 2-head-tall SD/chibi proportions, crisp outlines, expressive eyes,
 *     canonical hair/ear/tail/outfit fidelity across all 146 recruitable Umamusume.
 *   - Replaces all generic floating-ear CSS frame fallbacks cleanly.
 *
 * Asset Provenance & Honesty Tracking:
 *   - `obtained` (136/146): Official in-game SD chibi sprite sheets (`512px` wide,
 *     2-column pose grid: left = calm/idle/serious/tired/sad, right = happy/talking/surprised;
 *     1–3 costume rows per character) sourced from GameTora's official character sheets.
 *   - `created`  (6/146): Custom-generated 2-head-tall SD chibi illustrations matching
 *     canonical colors, ears, accessories, and silhouettes for upcoming trainees without
 *     an official GameTora SD sheet yet (`blast-onepiece`, `efforia`, `forever-young`,
 *     `samson-big`, `titleholder`, `win-marilyn`).
 *   - `pending`  (4/146): `casino-drive`, `logotype`, `marche-lorraine`, `sakura-chitose-o`.
 *     Explicitly flagged `assetStatus: 'pending'` — rendered cleanly with their official
 *     crest headshot (`chr_icon_XXXX.png`) and an honest pending label rather than a fake
 *     generic chibi placeholder.
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { GAMETORA_META } from '../gametoraMeta.js';
import { getCharacterPortraitUrl } from '../../utils/format.js';
import { isRecruitableUma } from './traineeProfiles.js';
import type { UmamusumeCharacter } from '../../types/social.js';

export type SpriteExpression =
  | 'idle'
  | 'neutral'
  | 'talking'
  | 'happy'
  | 'surprised'
  | 'tired'
  | 'serious'
  | 'sad';

export type SpritePresentationStyle = 'sd-chibi' | 'custom-sd-chibi' | 'crest-pending';

export type ChibiAssetStatus = 'obtained' | 'created' | 'pending';

export type ChibiMotionArchetype =
  | 'serene-sway'
  | 'energetic-hop'
  | 'regal-poise'
  | 'shy-flutter'
  | 'chaotic-bob'
  | 'sleepy-nod'
  | 'fierce-focus'
  | 'graceful-glide';

export type EarMotionStyle = 'perk' | 'twitch' | 'droop' | 'calm' | 'alert';
export type TailMotionStyle = 'wag' | 'swish' | 'still' | 'tuck' | 'breeze';

export interface CharacterSpriteAssetEntry {
  charId: string;
  name: string;
  gameId?: number;
  researched: boolean;
  assetStatus: ChibiAssetStatus;
  assetSource:
    | 'gametora-official-sd-sheet'
    | 'custom-generated-sd-chibi'
    | 'official-icon-pending-chibi';
  presentationStyle: SpritePresentationStyle;
  accentColor: string;
  secondaryColor: string;
  earTint: string;
  monogram: string;
  hasCustomChibiRef: boolean;
  styleReferenceNote?: string;
  chibiSheetUrl?: string;
  chibiSheetRows?: number;
  customChibiUrl?: string;
  iconUrl?: string;
  fallbackPortraitUrl?: string;
  pendingReason?: string;
  motionArchetype: ChibiMotionArchetype;
  motionTempoMs: number;
  earMotionStyle: EarMotionStyle;
  tailMotionStyle: TailMotionStyle;
  earTraitSummary: string;
  tailTraitSummary: string;
  visualSignature: string;
  supportedExpressions: SpriteExpression[];
}

interface OfficialSheetMeta {
  filename: string;
  rows: 1 | 2 | 3;
}

const OFFICIAL_GAMETORA_CHIBI_SHEETS: Record<string, OfficialSheetMeta> = {
  'admire-groove': { filename: '1118-047cf94c5894.png', rows: 1 },
  'admire-vega': { filename: '1033-3a1f47689a36.png', rows: 2 },
  'agnes-digital': { filename: '1019-445d5bcc3b51.png', rows: 2 },
  'agnes-tachyon': { filename: '1032-7a07fed9057b.png', rows: 3 },
  'air-groove': { filename: '1018-ddcda820a3bb.png', rows: 3 },
  'air-messiah': { filename: '1111-078b6fc6cc93.png', rows: 2 },
  'air-shakur': { filename: '1036-50798e8f0fb4.png', rows: 2 },
  'almond-eye': { filename: '1129-4df4d9bba710.png', rows: 1 },
  'aston-machan': { filename: '1087-3698f3f01d90.png', rows: 2 },
  'bamboo-memory': { filename: '1053-b9a8cb42cc85.png', rows: 2 },
  'believe': { filename: '1095-08a005593077.png', rows: 1 },
  'biko-pegasus': { filename: '1054-6c3d55e6e109.png', rows: 1 },
  'biwa-hayahide': { filename: '1023-2b3da1fa1882.png', rows: 3 },
  'bubble-gum-fellow': { filename: '1124-22003b284077.png', rows: 2 },
  'buena-vista': { filename: '1114-7930d10e232c.png', rows: 1 },
  'calstone-light-o': { filename: '1120-92ef19c8729a.png', rows: 1 },
  'cesario': { filename: '1110-2084d5add0eb.png', rows: 2 },
  'cheval-grand': { filename: '1089-c898bdd8d7eb.png', rows: 2 },
  'chrono-genesis': { filename: '1133-ce93134dae98.png', rows: 1 },
  'copano-rickey': { filename: '1098-f3471df1cfb9.png', rows: 2 },
  'curren-bouquetdor': { filename: '1134-89d3341e3325.png', rows: 1 },
  'curren-chan': { filename: '1038-a72a482c4f03.png', rows: 2 },
  'daiichi-ruby': { filename: '1085-6b37d5f8ab86.png', rows: 2 },
  'daitaku-helios': { filename: '1065-db74041d2560.png', rows: 2 },
  'daiwa-scarlet': { filename: '1009-99a5d05d2832.png', rows: 3 },
  'dantsu-flame': { filename: '1092-439c19f00782.png', rows: 1 },
  'daring-heart': { filename: '1112-e461fabdab28.png', rows: 1 },
  'daring-tact': { filename: '1075-2f339653ab2c.png', rows: 1 },
  'dream-journey': { filename: '1119-2247b146e121.png', rows: 2 },
  'duramente': { filename: '1108-59350040d91a.png', rows: 2 },
  'durandal': { filename: '1121-bead7b5a0a88.png', rows: 2 },
  'eishin-flash': { filename: '1037-1c08117d2668.png', rows: 3 },
  'el-condor-pasa': { filename: '1014-b9b75552e919.png', rows: 2 },
  'epiphaneia': { filename: '1141-6a3c47db9d00.png', rows: 1 },
  'espoir-city': { filename: '1081-188d472a2884.png', rows: 1 },
  'fenomeno': { filename: '1127-e18e726aed86.png', rows: 2 },
  'fine-motion': { filename: '1022-d2292f4c9e51.png', rows: 3 },
  'fuji-kiseki': { filename: '1005-ba320058dde3.png', rows: 3 },
  'furioso': { filename: '1079-218650d276d0.png', rows: 1 },
  'fusaichi-pandora': { filename: '1113-417d6352708e.png', rows: 2 },
  'gentildonna': { filename: '1116-a9cd5b5c888b.png', rows: 2 },
  'gold-city': { filename: '1040-e3545c28bf95.png', rows: 3 },
  'gold-ship': { filename: '1007-f45e2ec50ddc.png', rows: 3 },
  'gran-alegria': { filename: '1131-7841846b1ea2.png', rows: 1 },
  'grass-wonder': { filename: '1011-89ebb466929d.png', rows: 3 },
  'haru-urara': { filename: '1052-5a78a603392c.png', rows: 2 },
  'hishi-akebono': { filename: '1028-cb4a0ae5a905.png', rows: 2 },
  'hishi-amazon': { filename: '1012-2f8edcfb9a98.png', rows: 2 },
  'hishi-miracle': { filename: '1106-7fe30e6ccf92.png', rows: 2 },
  'hokko-tarumae': { filename: '1099-535f726637d8.png', rows: 2 },
  'ikuno-dictus': { filename: '1063-6f9caa8f11c3.png', rows: 2 },
  'inari-one': { filename: '1034-fc82c53e7723.png', rows: 2 },
  'ines-fujin': { filename: '1031-dd5dca3d772f.png', rows: 3 },
  'jungle-pocket': { filename: '1094-97d87150d730.png', rows: 2 },
  'katsuragi-ace': { filename: '1104-27462ef523d9.png', rows: 2 },
  'kawakami-princess': { filename: '1039-45e7315dba5f.png', rows: 2 },
  'king-halo': { filename: '1061-f24bfdf4f522.png', rows: 3 },
  'kiseki': { filename: '1137-36c9630ec7d9.png', rows: 1 },
  'kitasan-black': { filename: '1068-514fdd4b9ed0.png', rows: 3 },
  'ks-miracle': { filename: '1093-22aadc74016b.png', rows: 2 },
  'loves-only-you': { filename: '1132-e2fed3093962.png', rows: 2 },
  'lucky-lilac': { filename: '1130-2d943e982b60.png', rows: 1 },
  'manhattan-cafe': { filename: '1025-711fa0b5228a.png', rows: 3 },
  'maruzensky': { filename: '1004-e2deb489ff57.png', rows: 3 },
  'marvelous-sunday': { filename: '1055-18b9a0eba2f3.png', rows: 2 },
  'matikanefukukitaru': { filename: '1056-eaa461c8b41b.png', rows: 2 },
  'matikanetannhauser': { filename: '1062-c173667eaa4f.png', rows: 2 },
  'mayano-top-gun': { filename: '1024-38e13fbb0532.png', rows: 3 },
  'meisho-doto': { filename: '1058-2dc5cd0d4227.png', rows: 2 },
  'mejiro-ardan': { filename: '1071-37b91ca7bbb2.png', rows: 2 },
  'mejiro-bright': { filename: '1074-a645476da4fb.png', rows: 3 },
  'mejiro-dober': { filename: '1059-4398785bb967.png', rows: 2 },
  'mejiro-mcqueen': { filename: '1013-b1e2ef8aa043.png', rows: 3 },
  'mejiro-palmer': { filename: '1064-25644c7f4e82.png', rows: 2 },
  'mejiro-ramonu': { filename: '1086-87733c6e19b2.png', rows: 2 },
  'mejiro-ryan': { filename: '1027-474addf668a1.png', rows: 2 },
  'mihono-bourbon': { filename: '1026-da1e6ac6e06a.png', rows: 2 },
  'mr-cb': { filename: '1057-ec7cc632e5cd.png', rows: 2 },
  'nakayama-festa': { filename: '1049-7b30c12a5403.png', rows: 2 },
  'narita-brian': { filename: '1016-16fbee271a2c.png', rows: 2 },
  'narita-taishin': { filename: '1050-5c47bc9a5ddf.png', rows: 3 },
  'narita-top-road': { filename: '1077-1c1d78966a0d.png', rows: 3 },
  'neo-universe': { filename: '1105-823bf9086a15.png', rows: 2 },
  'nice-nature': { filename: '1060-64643b48e629.png', rows: 3 },
  'nishino-flower': { filename: '1051-c63f9c26d362.png', rows: 2 },
  'no-reason': { filename: '1096-5b19b19b536f.png', rows: 1 },
  'north-flight': { filename: '1082-8433e76c4059.png', rows: 2 },
  'oguri-cap': { filename: '1006-2f8f6c7b3605.png', rows: 3 },
  'orfevre': { filename: '1115-31b8bb10175e.png', rows: 1 },
  'phalaenopsis': { filename: '1149-06ac519cf26a.png', rows: 1 },
  'red-desire': { filename: '1136-de005cb5abdc.png', rows: 1 },
  'rhein-kraft': { filename: '1109-9e7f33e197bb.png', rows: 2 },
  'rice-shower': { filename: '1030-5dfc2752ed3e.png', rows: 3 },
  'rose-kingdom': { filename: '1144-acc8c41c9441.png', rows: 1 },
  'royce-and-royce': { filename: '1103-683549e58cb2.png', rows: 1 },
  'rulership': { filename: '1145-859db9342159.png', rows: 1 },
  'sakura-bakushin-o': { filename: '1041-b0a34cd14af8.png', rows: 3 },
  'sakura-chiyono-o': { filename: '1069-8da518bc1f3c.png', rows: 2 },
  'sakura-laurel': { filename: '1076-4b11b327aa45.png', rows: 2 },
  'satono-crown': { filename: '1088-7615213e04cc.png', rows: 2 },
  'satono-diamond': { filename: '1067-52bd61092cf8.png', rows: 3 },
  'seeking-the-pearl': { filename: '1042-9867cd2ecb24.png', rows: 2 },
  'seiun-sky': { filename: '1020-90b333041c18.png', rows: 3 },
  'shinko-windy': { filename: '1043-738d596d0b38.png', rows: 2 },
  'silence-suzuka': { filename: '1002-e699f11de0fb.png', rows: 2 },
  'sirius-symboli': { filename: '1070-64dd6d2c21f5.png', rows: 2 },
  'smart-falcon': { filename: '1046-14f00b87c228.png', rows: 3 },
  'sounds-of-earth': { filename: '1102-a0b71162051c.png', rows: 2 },
  'special-week': { filename: '1001-706c52224366.png', rows: 3 },
  'stay-gold': { filename: '1135-f71ac1efee33.png', rows: 1 },
  'still-in-love': { filename: '1097-4e3de4b3a984.png', rows: 1 },
  'super-creek': { filename: '1045-963bbd92bc27.png', rows: 3 },
  'sweep-tosho': { filename: '1044-b86493abe6fd.png', rows: 2 },
  'symboli-kris-s': { filename: '1083-b86d32b6c0fd.png', rows: 2 },
  'symboli-rudolf': { filename: '1017-6d36470c998b.png', rows: 3 },
  'taiki-shuttle': { filename: '1010-39443f2ce95d.png', rows: 3 },
  'tamamo-cross': { filename: '1021-b04dac9f5380.png', rows: 2 },
  'tanino-gimlet': { filename: '1084-ae81259dca55.png', rows: 2 },
  'tap-dance-city': { filename: '1107-0dcf8cae581d.png', rows: 2 },
  'tm-opera-o': { filename: '1015-55091de8f9ed.png', rows: 2 },
  'tokai-teio': { filename: '1003-93666750ed0c.png', rows: 3 },
  'tosen-jordan': { filename: '1048-340af5736f5b.png', rows: 3 },
  'transcend': { filename: '1080-2e528016c50b.png', rows: 2 },
  'tsurumaru-tsuyoshi': { filename: '1073-2ca75c66a78e.png', rows: 1 },
  'twin-turbo': { filename: '1066-ebfc7cdc3ef4.png', rows: 1 },
  'verxina': { filename: '1090-eda861ec8435.png', rows: 2 },
  'victoire-pisa': { filename: '1143-240cc9054199.png', rows: 1 },
  'vivlos': { filename: '1091-f100b78234a6.png', rows: 2 },
  'vodka': { filename: '1008-4490ca1d0567.png', rows: 2 },
  'win-variation': { filename: '1117-4f1384647dc3.png', rows: 2 },
  'winning-ticket': { filename: '1035-7e3c0fa6b208.png', rows: 3 },
  'wonder-acute': { filename: '1100-d07f6fdd5718.png', rows: 2 },
  'yaeno-muteki': { filename: '1072-ede259993da7.png', rows: 2 },
  'yamanin-zephyr': { filename: '1078-2a5e43ec4f24.png', rows: 2 },
  'yukino-bijin': { filename: '1029-7262dff8b721.png', rows: 3 },
  'zenno-rob-roy': { filename: '1047-b5a10ca985e8.png', rows: 2 },
};

const CUSTOM_GENERATED_CHIBI_ASSETS: Record<
  string,
  { url: string; visualSignature: string; earNote: string; tailNote: string }
> = {
  'blast-onepiece': {
    url: '/src/assets/images/chibi_blast_onepiece_1798675919055.jpg',
    visualSignature:
      'Fluffy chestnut-brown hair with long braid, striped hair clips, bright green ear bows, Tracen sailor uniform.',
    earNote: 'Perks upright with cheerful bright green plush bows whenever greeting humans.',
    tailNote: 'Wags eagerly like a joyful puppy on spotting familiar teammates.',
  },
  efforia: {
    url: '/src/assets/images/chibi_efforia_1798675920581.jpg',
    visualSignature:
      'Warm brown hair with mint inner streaks, golden laurel pins, striped mint bow, teal-and-crimson racing coat.',
    earNote: 'Holds proud vertical posture accented by crisp teal inner markings.',
    tailNote: 'Sweeps steadily with disciplined cadence.',
  },
  'forever-young': {
    url: '/src/assets/images/chibi_forever_young_1798675922365.jpg',
    visualSignature:
      'Tousled chestnut-red hair with white & crimson streaks, tinted pink aviators, burgundy fedora with horseshoe pin.',
    earNote: 'Left ear peeks crisply beneath a tilted burgundy fedora.',
    tailNote: 'Swishes briskly with fearless global swagger.',
  },
  'samson-big': {
    url: '/src/assets/images/chibi_samson_big_1798675923238.jpg',
    visualSignature:
      'Choppy brown hair under a turquoise knit pom-pom beanie with striped pink ear warmers & gold medal pin.',
    earNote: 'Cozy pink-and-white striped ear warmers bounce with every small hop.',
    tailNote: 'Flutters fast with relentless underdog spirit.',
  },
  titleholder: {
    url: '/src/assets/images/chibi_titleholder_1798675922881.jpg',
    visualSignature:
      'Dark charcoal bob with bold white streak & twin silver pins, black ear ring, black-gold-emerald vest.',
    earNote: 'Alert upright ears framed by a white-striped black accessory band.',
    tailNote: 'Taut, poised line matching strict martial conditioning.',
  },
  'win-marilyn': {
    url: '/src/assets/images/chibi_win_marilyn_1798675922528.jpg',
    visualSignature:
      'Wavy honey-blonde hair, navy ears with gingham mesh fascinator & blue flower, cyan teardrop earring.',
    earNote: 'Poised navy ears paired with a crisp gingham mesh fascinator.',
    tailNote: 'Bounces lightly with bright competitive fire.',
  },
};

const PENDING_VISUAL_NOTES: Record<
  string,
  { visualSignature: string; earNote: string; tailNote: string }
> = {
  'casino-drive': {
    visualSignature:
      'Asymmetric caramel bob with crisp white fringe streak, dark red inner ear cuffs & geometric gold pendant.',
    earNote: 'Black ring & beaded cuff adorn her right ear while calculating odds.',
    tailNote: 'Held calm and unhurried during high-stakes briefings.',
  },
  logotype: {
    visualSignature:
      'Dark espresso lob with gold geometric headband & silver barrettes; crimson-gold striped right ear.',
    earNote: 'Striped gold-and-burgundy right ear tracks trackside winds cleanly.',
    tailNote: 'Balanced, controlled sweep reflecting self-produced precision.',
  },
  'marche-lorraine': {
    visualSignature:
      'Fluffy dark-brown curls under a crimson tartan beret with green/white mismatched ears & brass pins.',
    earNote: 'Distinctive emerald-green & cream pinned mismatched ears frame her tartan cap.',
    tailNote: 'Sways shyly behind her easel beside puppet Maru-chan.',
  },
  'maurice': {
    visualSignature:
      'Warm rose-crimson (#B0495A) & pale gold (#F5E2A4) palette; relaxed gentle gaze, occasionally braided tail, unpretentious Miho Dorm styling.',
    earNote: 'Circles and massages her ears softly right after moments of intense race-day concentration.',
    tailNote: 'Occasionally wears a neat braid on calm mornings before track work.',
  },
  'sakura-chitose-o': {
    visualSignature:
      'Wavy plum-brown hair with braided low tails, white fringe streak, and delicate pink sakura-blossom ear comb.',
    earNote: 'Soft plum ears crowned with pale pink sakura petals.',
    tailNote: 'Moves serenely like drifting tea steam.',
  },
};

const CUSTOM_STYLE_REFERENCES: Record<string, string> = {
  'manhattan-cafe':
    'Compact SD chibi style reference (cool dark coat, curved cowlick, serene golden eyes, calm expression).',
  'rice-shower':
    'Compact SD chibi style reference (gentle blue rose hat & ribbon accent, expressive shy eyes).',
  rulership:
    'Compact SD chibi style reference (twin black/white ear pins, silver & black hair clips, composed gaze).',
};

const MOTION_OVERRIDES: Record<string, ChibiMotionArchetype> = {
  'agnes-digital': 'chaotic-bob',
  'agnes-tachyon': 'chaotic-bob',
  'air-groove': 'regal-poise',
  'admire-groove': 'regal-poise',
  'admire-vega': 'serene-sway',
  'aston-machan': 'sleepy-nod',
  'biko-pegasus': 'energetic-hop',
  'blast-onepiece': 'energetic-hop',
  'cheval-grand': 'shy-flutter',
  'curren-chan': 'energetic-hop',
  'daitaku-helios': 'chaotic-bob',
  'daiwa-scarlet': 'regal-poise',
  'duramente': 'fierce-focus',
  'efforia': 'regal-poise',
  'eishin-flash': 'regal-poise',
  'el-condor-pasa': 'energetic-hop',
  'fine-motion': 'graceful-glide',
  'forever-young': 'chaotic-bob',
  'gentildonna': 'regal-poise',
  'gold-ship': 'chaotic-bob',
  'haru-urara': 'energetic-hop',
  'hishi-akebono': 'energetic-hop',
  'jungle-pocket': 'fierce-focus',
  'king-halo': 'regal-poise',
  'kitasan-black': 'energetic-hop',
  'manhattan-cafe': 'serene-sway',
  'marche-lorraine': 'shy-flutter',
  'maruzensky': 'graceful-glide',
  'matikanetannhauser': 'energetic-hop',
  'maurice': 'fierce-focus',
  'mayano-top-gun': 'energetic-hop',
  'meisho-doto': 'shy-flutter',
  'mejiro-bright': 'sleepy-nod',
  'mejiro-dober': 'shy-flutter',
  'mejiro-mcqueen': 'graceful-glide',
  'mihono-bourbon': 'fierce-focus',
  'mr-cb': 'graceful-glide',
  'narita-brian': 'fierce-focus',
  'narita-taishin': 'fierce-focus',
  'nice-nature': 'shy-flutter',
  'oguri-cap': 'serene-sway',
  'orfevre': 'regal-poise',
  'rice-shower': 'shy-flutter',
  'rulership': 'regal-poise',
  'sakura-bakushin-o': 'energetic-hop',
  'sakura-chitose-o': 'serene-sway',
  'samson-big': 'energetic-hop',
  'satono-diamond': 'graceful-glide',
  'seiun-sky': 'sleepy-nod',
  'silence-suzuka': 'graceful-glide',
  'smart-falcon': 'energetic-hop',
  'special-week': 'energetic-hop',
  'still-in-love': 'serene-sway',
  'super-creek': 'serene-sway',
  'sweep-tosho': 'chaotic-bob',
  'symboli-kris-s': 'fierce-focus',
  'symboli-rudolf': 'regal-poise',
  'tamamo-cross': 'chaotic-bob',
  'titleholder': 'fierce-focus',
  'tm-opera-o': 'regal-poise',
  'tokai-teio': 'energetic-hop',
  'tosen-jordan': 'sleepy-nod',
  'twin-turbo': 'chaotic-bob',
  'vodka': 'fierce-focus',
  'win-marilyn': 'energetic-hop',
  'winning-ticket': 'energetic-hop',
  'zenno-rob-roy': 'shy-flutter',
};

const TEMPO_BY_ARCHETYPE: Record<ChibiMotionArchetype, number> = {
  'energetic-hop': 2250,
  'chaotic-bob': 2400,
  'fierce-focus': 2850,
  'shy-flutter': 3100,
  'graceful-glide': 3300,
  'serene-sway': 3500,
  'regal-poise': 3650,
  'sleepy-nod': 4100,
};

function makeMonogram(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function classifyMotionArchetype(c: UmamusumeCharacter): ChibiMotionArchetype {
  if (MOTION_OVERRIDES[c.id]) return MOTION_OVERRIDES[c.id];
  const p = `${c.personality} ${c.bio} ${c.voiceStyle}`.toLowerCase();
  if (/sleep|lazy|relaxed|unhurried|napping|calm/.test(p)) return 'sleepy-nod';
  if (/chaotic|eccentric|loud|wild|mischievous|gyaru|otaku/.test(p)) return 'chaotic-bob';
  if (/shy|anxious|gentle|timid|bookworm|nervous/.test(p)) return 'shy-flutter';
  if (/empress|regal|queen|noble|proud|dignified|royalty|refined/.test(p)) return 'regal-poise';
  if (/fierce|stoic|intense|sharp|serious|rival|warrior|cool/.test(p)) return 'fierce-focus';
  if (/cheerful|energetic|bright|spirited|eager|enthusiastic|peppy/.test(p)) return 'energetic-hop';
  if (/graceful|elegant|poised|serene|gentleman/.test(p)) return 'graceful-glide';
  return 'serene-sway';
}

function classifyEarMotion(earsLore: string | undefined, archetype: ChibiMotionArchetype): EarMotionStyle {
  const l = (earsLore || '').toLowerCase();
  if (/twitch|wiggle|fast|flip|vibrate/.test(l)) return 'twitch';
  if (/bend|droop|flat|fold|hide/.test(l)) return 'droop';
  if (/perk|stand|alert|detect|hear/.test(l)) return 'perk';
  if (archetype === 'energetic-hop' || archetype === 'chaotic-bob') return 'perk';
  if (archetype === 'fierce-focus') return 'alert';
  if (archetype === 'sleepy-nod') return 'droop';
  return 'calm';
}

function classifyTailMotion(tailLore: string | undefined, archetype: ChibiMotionArchetype): TailMotionStyle {
  const l = (tailLore || '').toLowerCase();
  if (/still|doesn't move|never moves|frozen/.test(l)) return 'still';
  if (/tuck|wrap|hug/.test(l)) return 'tuck';
  if (/wag|swing|happy|emotion/.test(l)) return 'wag';
  if (/swish|whip|fast|speed/.test(l)) return 'swish';
  if (archetype === 'energetic-hop' || archetype === 'chaotic-bob') return 'wag';
  if (archetype === 'fierce-focus') return 'swish';
  return 'breeze';
}

function buildVisualSignature(c: UmamusumeCharacter): string {
  const meta = GAMETORA_META[c.id];
  const parts: string[] = [];
  if (meta?.lore?.dorm) parts.push(meta.lore.dorm);
  if (meta?.lore?.class) parts.push(meta.lore.class);
  if (c.tags?.length) parts.push(c.tags.slice(0, 3).join(' / '));
  return `${c.name} — ${parts.join(' · ') || 'Tracen Academy SD Chibi'}`;
}

export const CHARACTER_SPRITE_ASSETS_LIST: CharacterSpriteAssetEntry[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const meta = GAMETORA_META[c.id];
    const primaryColor = c.primaryColor || meta?.colorMain || '#334155';
    const secondaryColor = c.secondaryColor || meta?.colorSub || '#94a3b8';
    const officialSheet = OFFICIAL_GAMETORA_CHIBI_SHEETS[c.id];
    const customGen = CUSTOM_GENERATED_CHIBI_ASSETS[c.id];
    const pendingNote = PENDING_VISUAL_NOTES[c.id];
    const motionArchetype = classifyMotionArchetype(c);
    const earTraitSummary =
      meta?.lore?.ears ||
      customGen?.earNote ||
      pendingNote?.earNote ||
      'Expressive Tracen Umamusume ears reacting gently to mood and focus.';
    const tailTraitSummary =
      meta?.lore?.tail ||
      customGen?.tailNote ||
      pendingNote?.tailNote ||
      'Signature tail motion matching her racing cadence.';

    let assetStatus: ChibiAssetStatus = 'pending';
    let assetSource: CharacterSpriteAssetEntry['assetSource'] = 'official-icon-pending-chibi';
    let presentationStyle: SpritePresentationStyle = 'crest-pending';
    let chibiSheetUrl: string | undefined;
    let chibiSheetRows: number | undefined;
    let customChibiUrl: string | undefined;
    let pendingReason: string | undefined;

    if (officialSheet) {
      assetStatus = 'obtained';
      assetSource = 'gametora-official-sd-sheet';
      presentationStyle = 'sd-chibi';
      chibiSheetUrl = `https://media.gametora.com/umamusume/characters/chibi/sheet/${officialSheet.filename}`;
      chibiSheetRows = officialSheet.rows;
    } else if (customGen) {
      assetStatus = 'created';
      assetSource = 'custom-generated-sd-chibi';
      presentationStyle = 'custom-sd-chibi';
      customChibiUrl = customGen.url;
    } else {
      assetStatus = 'pending';
      assetSource = 'official-icon-pending-chibi';
      presentationStyle = 'crest-pending';
      pendingReason =
        'Official SD chibi sheet not yet released; showing verified crest icon cleanly until bespoke SD chibi art is completed.';
    }

    const iconUrl =
      meta?.iconUrl ||
      (c.gameId ? `https://gametora.com/images/umamusume/characters/icons/chr_icon_${c.gameId}.png` : undefined);

    return {
      charId: c.id,
      name: c.name,
      gameId: meta?.charId || c.gameId,
      researched: true,
      assetStatus,
      assetSource,
      presentationStyle,
      accentColor: primaryColor,
      secondaryColor,
      earTint: primaryColor,
      monogram: makeMonogram(c.name),
      hasCustomChibiRef: Boolean(CUSTOM_STYLE_REFERENCES[c.id] || customGen),
      styleReferenceNote: CUSTOM_STYLE_REFERENCES[c.id],
      chibiSheetUrl,
      chibiSheetRows,
      customChibiUrl,
      iconUrl,
      fallbackPortraitUrl: getCharacterPortraitUrl(c.id, 'uniform') || iconUrl || undefined,
      pendingReason,
      motionArchetype,
      motionTempoMs: TEMPO_BY_ARCHETYPE[motionArchetype],
      earMotionStyle: classifyEarMotion(meta?.lore?.ears, motionArchetype),
      tailMotionStyle: classifyTailMotion(meta?.lore?.tail, motionArchetype),
      earTraitSummary,
      tailTraitSummary,
      visualSignature:
        customGen?.visualSignature || pendingNote?.visualSignature || buildVisualSignature(c),
      supportedExpressions: [
        'idle',
        'neutral',
        'talking',
        'happy',
        'surprised',
        'tired',
        'serious',
        'sad',
      ] as SpriteExpression[],
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const CHARACTER_SPRITE_ASSET_BY_ID: Record<string, CharacterSpriteAssetEntry> =
  Object.fromEntries(CHARACTER_SPRITE_ASSETS_LIST.map((e) => [e.charId, e]));

export function getCharacterSpriteAsset(charId: string): CharacterSpriteAssetEntry | undefined {
  return CHARACTER_SPRITE_ASSET_BY_ID[charId];
}

export function getChibiAssetCoverageSummary() {
  const total = CHARACTER_SPRITE_ASSETS_LIST.length;
  const researched = CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.researched).length;
  const obtained = CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'obtained').length;
  const created = CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'created').length;
  const pending = CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'pending').length;
  return {
    total,
    researched,
    obtained,
    created,
    pending,
    completedAssets: obtained + created,
    pendingIds: CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'pending').map((e) => e.charId),
    createdIds: CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'created').map((e) => e.charId),
  };
}
