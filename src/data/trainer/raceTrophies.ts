/**
 * Official GameTora Race Trophy Artwork Registry (Japanese G3 / G2 / G1 ONLY).
 *
 * Source: https://gametora.com/umamusume/races
 * Resolution verified against GameTora trophies.json & live HTTP 200 checks:
 *   - original === true  -> https://media.gametora.com/umamusume/races/trophies/race/{trophyId}.png
 *   - original === false -> https://media.gametora.com/umamusume/races/trophies/course/{trackId}.png
 *
 * STRICT RULES:
 *   - Japanese domestic G1, G2, and G3 races ONLY.
 *   - Debut, OP, Pre-OP, and international races NEVER receive a trophy image.
 *   - Races without an exact GameTora trophy entry return undefined (never invented or borrowed).
 *
 * Verified without GameTora trophy entry (explicitly omitted):
 *   - kokura-himba-stakes (G3)
 *   - breeders-gold-cup (G3)
 *   - nippon-tv-hai (G2)
 *   - jbc-nisai-yushun (G3)
 */

export interface OfficialRaceTrophyEntry {
  url: string;
  kind: "race" | "course";
  gameToraRaceId: number;
  grade: "G1" | "G2" | "G3";
}

export const JAPANESE_OFFICIAL_RACE_TROPHIES: Record<string, OfficialRaceTrophyEntry> = {
  "nakayama-kimpai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 300201, grade: "G3" },
  "kyoto-kimpai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 300101, grade: "G3" },
  "fairy-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 300401, grade: "G3" },
  "shinzan-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 300301, grade: "G3" },
  "nikkei-shinshun-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 200101, grade: "G2" },
  "keisei-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 300601, grade: "G3" },
  "american-jcc": { url: "https://media.gametora.com/umamusume/races/trophies/race/2003.png", kind: "race", gameToraRaceId: 200301, grade: "G2" },
  "negishi-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/3008.png", kind: "race", gameToraRaceId: 300801, grade: "G3" },
  "silk-road-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 300701, grade: "G3" },
  "tokyo-shimbun-hai": { url: "https://media.gametora.com/umamusume/races/trophies/race/3010.png", kind: "race", gameToraRaceId: 301001, grade: "G3" },
  "kisaragi-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 300901, grade: "G3" },
  "queen-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/3011.png", kind: "race", gameToraRaceId: 301101, grade: "G3" },
  "kyodo-news-hai": { url: "https://media.gametora.com/umamusume/races/trophies/race/3012.png", kind: "race", gameToraRaceId: 301201, grade: "G3" },
  "february-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/1001.png", kind: "race", gameToraRaceId: 100101, grade: "G1" },
  "tulip-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 301801, grade: "G2" },
  "yayoi-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/2006.png", kind: "race", gameToraRaceId: 200601, grade: "G2" },
  "fillies-revue": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 200801, grade: "G2" },
  "spring-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 201001, grade: "G2" },
  "hanshin-daishoten": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 200901, grade: "G2" },
  "nikkei-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 201101, grade: "G2" },
  "takamatsunomiya-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/1002.png", kind: "race", gameToraRaceId: 100201, grade: "G1" },
  "osaka-hai": { url: "https://media.gametora.com/umamusume/races/trophies/race/1003.png", kind: "race", gameToraRaceId: 100301, grade: "G1" },
  "oka-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/1004.png", kind: "race", gameToraRaceId: 100401, grade: "G1" },
  "satsuki-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/1005.png", kind: "race", gameToraRaceId: 100501, grade: "G1" },
  "aoba-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/2016.png", kind: "race", gameToraRaceId: 201601, grade: "G2" },
  "tenno-sho-spring": { url: "https://media.gametora.com/umamusume/races/trophies/race/1006.png", kind: "race", gameToraRaceId: 100601, grade: "G1" },
  "nhk-mile-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/1007.png", kind: "race", gameToraRaceId: 100701, grade: "G1" },
  "keio-hai-spring-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/2018.png", kind: "race", gameToraRaceId: 201801, grade: "G2" },
  "victoria-mile": { url: "https://media.gametora.com/umamusume/races/trophies/race/1008.png", kind: "race", gameToraRaceId: 100801, grade: "G1" },
  "yushun-himba": { url: "https://media.gametora.com/umamusume/races/trophies/race/1009.png", kind: "race", gameToraRaceId: 100901, grade: "G1" },
  "tokyo-yushun": { url: "https://media.gametora.com/umamusume/races/trophies/race/1010.png", kind: "race", gameToraRaceId: 101001, grade: "G1" },
  "meguro-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10006.png", kind: "course", gameToraRaceId: 201901, grade: "G2" },
  "yasuda-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/1011.png", kind: "race", gameToraRaceId: 101101, grade: "G1" },
  "naruo-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 303001, grade: "G3" },
  "takarazuka-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/1012.png", kind: "race", gameToraRaceId: 101201, grade: "G1" },
  "tanabata-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10004.png", kind: "course", gameToraRaceId: 303801, grade: "G3" },
  "hakodate-nisai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10002.png", kind: "course", gameToraRaceId: 304101, grade: "G3" },
  "queen-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10001.png", kind: "course", gameToraRaceId: 304301, grade: "G3" },
  "sekiya-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10003.png", kind: "course", gameToraRaceId: 304601, grade: "G3" },
  "sapporo-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10001.png", kind: "course", gameToraRaceId: 202001, grade: "G2" },
  "niigata-nisai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10003.png", kind: "course", gameToraRaceId: 304901, grade: "G3" },
  "rose-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 202201, grade: "G2" },
  "all-comers": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 202501, grade: "G2" },
  "st-lite-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/2023.png", kind: "race", gameToraRaceId: 202301, grade: "G2" },
  "kobe-shimbun-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 202401, grade: "G2" },
  "sprinters-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/1013.png", kind: "race", gameToraRaceId: 101301, grade: "G1" },
  "mainichi-okan": { url: "https://media.gametora.com/umamusume/races/trophies/race/2026.png", kind: "race", gameToraRaceId: 202601, grade: "G2" },
  "kyoto-daishoten": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 202701, grade: "G2" },
  "shuka-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/1014.png", kind: "race", gameToraRaceId: 101401, grade: "G1" },
  "kikuka-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/1015.png", kind: "race", gameToraRaceId: 101501, grade: "G1" },
  "tenno-sho-autumn": { url: "https://media.gametora.com/umamusume/races/trophies/race/1016.png", kind: "race", gameToraRaceId: 101601, grade: "G1" },
  "queen-elizabeth-ii-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/1017.png", kind: "race", gameToraRaceId: 101701, grade: "G1" },
  "mile-championship": { url: "https://media.gametora.com/umamusume/races/trophies/race/1018.png", kind: "race", gameToraRaceId: 101801, grade: "G1" },
  "japan-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/1019.png", kind: "race", gameToraRaceId: 101901, grade: "G1" },
  "stayers-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 203301, grade: "G2" },
  "champions-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/1020.png", kind: "race", gameToraRaceId: 102001, grade: "G1" },
  "hanshin-juvenile-fillies": { url: "https://media.gametora.com/umamusume/races/trophies/race/1021.png", kind: "race", gameToraRaceId: 102101, grade: "G1" },
  "asahi-hai-futurity-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/1022.png", kind: "race", gameToraRaceId: 102201, grade: "G1" },
  "hopeful-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/1024.png", kind: "race", gameToraRaceId: 102401, grade: "G1" },
  "hanshin-cup": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 203401, grade: "G2" },
  "arima-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/1023.png", kind: "race", gameToraRaceId: 102301, grade: "G1" },
  "procyon-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 303701, grade: "G2" },
  "kyoto-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 200401, grade: "G2" },
  "diamond-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10006.png", kind: "course", gameToraRaceId: 301401, grade: "G3" },
  "hankyu-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 301701, grade: "G3" },
  "kokura-daishoten": { url: "https://media.gametora.com/umamusume/races/trophies/race/3015.png", kind: "race", gameToraRaceId: 301501, grade: "G3" },
  "ocean-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 301901, grade: "G3" },
  "nakayama-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 200501, grade: "G2" },
  "nakayama-himba-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/3020.png", kind: "race", gameToraRaceId: 302001, grade: "G3" },
  "flower-cup": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 302201, grade: "G3" },
  "falcon-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 302101, grade: "G3" },
  "mainichi-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 302301, grade: "G3" },
  "march-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 302401, grade: "G3" },
  "lord-derby-challenge-trophy": { url: "https://media.gametora.com/umamusume/races/trophies/race/3025.png", kind: "race", gameToraRaceId: 302501, grade: "G3" },
  "arlington-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/3016.png", kind: "race", gameToraRaceId: 301601, grade: "G3" },
  "new-zealand-trophy": { url: "https://media.gametora.com/umamusume/races/trophies/race/2013.png", kind: "race", gameToraRaceId: 201301, grade: "G2" },
  "antares-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 302601, grade: "G3" },
  "flora-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/2015.png", kind: "race", gameToraRaceId: 201501, grade: "G2" },
  "unicorn-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/3033.png", kind: "race", gameToraRaceId: 303301, grade: "G3" },
  "kyoto-shimbun-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 201701, grade: "G2" },
  "niigata-daishoten": { url: "https://media.gametora.com/umamusume/races/trophies/course/10003.png", kind: "course", gameToraRaceId: 302801, grade: "G3" },
  "heian-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 302901, grade: "G3" },
  "aoi-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 405001, grade: "G3" },
  "epsom-cup": { url: "https://media.gametora.com/umamusume/races/trophies/race/3032.png", kind: "race", gameToraRaceId: 303201, grade: "G3" },
  "mermaid-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 303101, grade: "G3" },
  "hakodate-sprint-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10002.png", kind: "course", gameToraRaceId: 303401, grade: "G3" },
  "radio-nikkei-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10004.png", kind: "course", gameToraRaceId: 303601, grade: "G3" },
  "cbc-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 303501, grade: "G3" },
  "ibis-summer-dash": { url: "https://media.gametora.com/umamusume/races/trophies/course/10003.png", kind: "course", gameToraRaceId: 304201, grade: "G3" },
  "chukyo-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 304001, grade: "G3" },
  "elm-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10001.png", kind: "course", gameToraRaceId: 304701, grade: "G3" },
  "kitakyushu-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10010.png", kind: "course", gameToraRaceId: 304801, grade: "G3" },
  "keeneland-cup": { url: "https://media.gametora.com/umamusume/races/trophies/course/10001.png", kind: "course", gameToraRaceId: 305001, grade: "G3" },
  "niigata-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10003.png", kind: "course", gameToraRaceId: 305301, grade: "G3" },
  "shion-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 305401, grade: "G2" },
  "centaur-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 202101, grade: "G2" },
  "sirius-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 305601, grade: "G3" },
  "saudi-arabia-royal-cup": { url: "https://media.gametora.com/umamusume/races/trophies/course/10006.png", kind: "course", gameToraRaceId: 305701, grade: "G3" },
  "fuchu-himba-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/2028.png", kind: "race", gameToraRaceId: 202801, grade: "G2" },
  "artemis-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10006.png", kind: "course", gameToraRaceId: 305901, grade: "G3" },
  "fuji-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10006.png", kind: "course", gameToraRaceId: 305801, grade: "G2" },
  "swan-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 202901, grade: "G2" },
  "fantasy-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 306001, grade: "G3" },
  "keio-hai-nisai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/2030.png", kind: "race", gameToraRaceId: 203001, grade: "G2" },
  "musashino-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10006.png", kind: "course", gameToraRaceId: 306201, grade: "G3" },
  "daily-hai-nisai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 203201, grade: "G2" },
  "fukushima-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10004.png", kind: "course", gameToraRaceId: 306301, grade: "G3" },
  "tokyo-sports-hai-nisai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/3064.png", kind: "race", gameToraRaceId: 306401, grade: "G2" },
  "keihan-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10008.png", kind: "course", gameToraRaceId: 306601, grade: "G3" },
  "challenge-cup": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 306701, grade: "G3" },
  "chunichi-shimbun-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 306801, grade: "G3" },
  "capella-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/race/3069.png", kind: "race", gameToraRaceId: 306901, grade: "G3" },
  "turquoise-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10005.png", kind: "course", gameToraRaceId: 307001, grade: "G3" },
  "tck-jo-o-hai": { url: "https://media.gametora.com/umamusume/races/trophies/race/3071.png", kind: "race", gameToraRaceId: 307101, grade: "G3" },
  "kawasaki-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/1107.png", kind: "race", gameToraRaceId: 110701, grade: "G1" },
  "diolite-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/2040.png", kind: "race", gameToraRaceId: 204001, grade: "G2" },
  "kinko-sho": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 200701, grade: "G2" },
  "aichi-hai": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 300501, grade: "G3" },
  "hanshin-himba-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10009.png", kind: "course", gameToraRaceId: 201201, grade: "G2" },
  "kashiwa-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/race/1109.png", kind: "race", gameToraRaceId: 110901, grade: "G1" },
  "empress-hai": { url: "https://media.gametora.com/umamusume/races/trophies/race/2038.png", kind: "race", gameToraRaceId: 203801, grade: "G2" },
  "teio-sho": { url: "https://media.gametora.com/umamusume/races/trophies/race/1101.png", kind: "race", gameToraRaceId: 110101, grade: "G1" },
  "hakodate-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10002.png", kind: "course", gameToraRaceId: 303901, grade: "G3" },
  "tokai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10007.png", kind: "course", gameToraRaceId: 200201, grade: "G3" },
  "kokura-kinen": { url: "https://media.gametora.com/umamusume/races/trophies/course/10010.png", kind: "course", gameToraRaceId: 304401, grade: "G3" },
  "sapporo-nisai-stakes": { url: "https://media.gametora.com/umamusume/races/trophies/course/10001.png", kind: "course", gameToraRaceId: 305101, grade: "G3" },
  "japan-dirt-classic": { url: "https://media.gametora.com/umamusume/races/trophies/race/1102.png", kind: "race", gameToraRaceId: 110201, grade: "G1" },
  "ladies-prelude": { url: "https://media.gametora.com/umamusume/races/trophies/race/2036.png", kind: "race", gameToraRaceId: 203601, grade: "G2" },
  "mile-championship-nambu-hai": { url: "https://media.gametora.com/umamusume/races/trophies/race/1110.png", kind: "race", gameToraRaceId: 103001, grade: "G1" },
  "jbc-ladies-classic": { url: "https://media.gametora.com/umamusume/races/trophies/race/1103.png", kind: "race", gameToraRaceId: 110301, grade: "G1" },
  "jbc-sprint": { url: "https://media.gametora.com/umamusume/races/trophies/race/1104.png", kind: "race", gameToraRaceId: 110401, grade: "G1" },
  "jbc-classic": { url: "https://media.gametora.com/umamusume/races/trophies/race/1105.png", kind: "race", gameToraRaceId: 110501, grade: "G1" },
  "zen-nippon-nisai-yushun": { url: "https://media.gametora.com/umamusume/races/trophies/race/1108.png", kind: "race", gameToraRaceId: 110801, grade: "G1" },
  "tokyo-daishoten": { url: "https://media.gametora.com/umamusume/races/trophies/race/1106.png", kind: "race", gameToraRaceId: 110601, grade: "G1" },
};

const GRADED_ELIGIBLE = new Set(["G1", "G2", "G3"]);

/**
 * Returns verified official GameTora trophy artwork for Japanese G3, G2, and G1 races only.
 * Always returns undefined for Debut, OP, Pre-OP, international races, or unmapped entries.
 */
export function getOfficialRaceTrophy(
  raceId: string,
  grade: string,
  country = "Japan"
): OfficialRaceTrophyEntry | undefined {
  if (!raceId || !GRADED_ELIGIBLE.has(grade)) return undefined;
  if (country && country !== "Japan") return undefined;
  return JAPANESE_OFFICIAL_RACE_TROPHIES[raceId];
}
