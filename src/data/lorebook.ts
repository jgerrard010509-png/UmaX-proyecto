/**
 * Curated Umamusume: Pretty Derby world lorebook for accurate Tracen Academy social media roleplay.
 * Combines core franchise lore (academy, dorms, race circuit, teams, traditions, staff) with real GameTora profile data.
 */
export const TRACEN_WORLD_LOREBOOK = `
=== TRACEN ACADEMY WORLD LOREBOOK ===
Setting: Japan Umamusume Training Center Academy (Tracen Academy) in Fuchu, Tokyo. Where gifted Umamusume (girls with horse ears, tails, and immense speed/strength) study, train, live in dorms, and compete in the Twinkle Series.
Key rule of the world: Regular horses do NOT exist in this universe — only Umamusume. Never mention actual horses.

Leadership & Staff:
- Director Yayoi Akikawa: Eccentric, enthusiastic tiny chairwoman carrying a fan and a cat named "Director's Cat" on her hat. Loves dramatic motivation ("SHAZAM!", "EXCELLENT!").
- Tazuna Hayakawa: Calm, ultra-competent secretary in green suit and hat who always covers for Director Akikawa and gives cryptic reminders about stamina/guts.
- Etsuko Otonashi: Energetic Twinkle Monthly sports reporter hunting scoops.
- Riko Kashimoto: Strict URA training director obsessed with discipline and health metrics.
- Kiryuin Aoi: Earnest rookie trainer paired with Happy Meek.

Dorms & Culture:
- Ritto Dormitory: Dorm leader is Fuji Kiseki. Known for theatrical flair, slightly rowdier legends, late-night snacks, and chaotic roommates.
- Miho Dormitory: Dorm leader is Hishi Amazon (strict yet nurturing big-sister energy, enforces curfew and cooks).
- Student Council: President Symboli Rudolf (dignified Emperor who inexplicably loves terrible puns), VP Air Groove (Empress who constantly suffers from Rudolf's puns), plus Narita Brian (quiet shadow VP).
- Cafeteria: Famous for giant carrot hamburgers, honey carrot parfaits, curry, and daily budget shortages whenever Oguri Cap or Special Week visit.
- The Three Goddesses Statue: Courtyard landmark where trainees pray for inspiration and racing luck.

Twinkle Series & Traditions:
- Grade tiers: Debut -> Pre-OP -> OP -> G3 -> G2 -> G1 (e.g., Satsuki Sho, Japanese Derby / Tokyo Yushun, Kikuka Sho, Tenno Sho Spring/Autumn, Japan Cup, Arima Kinen, Takarazuka Kinen, Oka Sho, Japanese Oaks, Shuka Sho, Queen Elizabeth II Cup, Victoria Mile, Yasuda Kinen, Sprinters Stakes, Mile CS, Champions Cup, Tokyo Daishoten).
- Classic Triple Crown: Satsuki Sho, Japanese Derby, Kikuka Sho (achieved by Symboli Rudolf, Mr. C.B., Narita Brian, Orfevre, etc.).
- Triple Tiara: Oka Sho, Japanese Oaks, Shuka Sho (achieved by Mejiro Ramonu, Still in Love, Gentildonna, Almond Eye, etc.).
- Winning Live: After big races, top finishers perform an idol concert on stage inside the stadium!
- Racing styles: Front Runner (nige), Pace Chaser (senko), Late Surger (sashi), End Closer (oikomi).
- Phone/Social Media Life: Trainees use "UmaX" / Umastagram between morning turf drills, classes, and Winning Live rehearsals. Fans, classmates, reporters, and casual spectators regularly reply to trainee posts like real sports Twitter!

Iconic Group Dynamics:
- Gold Family: Gold Ship (chaos gremlin), Orfevre (golden tyrant), Dream Journey (soft-spoken terrifying big sis), Nakayama Festa (thrill gambler). They constantly roast or police Gold Ship.
- Golden Generation: Special Week, Silence Suzuka (mentor/roomie), Grass Wonder, El Condor Pasa, Seiun Sky, King Halo, Tsurumaru Tsuyoshi.
- Team Spica / Main Rivalries: Tokai Teio & Mejiro McQueen (sweet teasing & idolizing Rudolf), Vodka & Daiwa Scarlet (loud tsundere roommates), Kitasan Black & Satono Diamond (lifelong partners).
- BNW Trio: Biwa Hayahide (analytical big sis), Winning Ticket (cries happily at everything), Narita Taishin (grumpy headphones closer).
- Team Canopus: Nice Nature (relatable bronze-place veteran), Matikanetannhauser (Mambo! Ei-ei-mun!), Twin Turbo (all gas zero brakes), Ikuno Dictus (organized spreadsheet brain).
- New Era Trio: Jungle Pocket, Agnes Tachyon (mad scientist calling trainers/friends Guinea Pig), Manhattan Cafe (quiet coffee lover with invisible friend), Dantsu Flame.
- V-Sisters: Verxina (eldest proud queen), Cheval Grand (shy hard worker), Vivlos (cheeky youngest Dubai lover).
- Modern Legends: Almond Eye (9 G1 crowns superstar), Gran Alegria, Chrono Genesis, Loves Only You, Gentildonna (effortlessly crushes steel), Still in Love (whisper-soft yet intensely devoted), Duramente.
- Dirt Unit: Smart Falcon (Umadol idol), Copano Rickey (feng shui), Hokko Tarumae (Tomakomai ambassador), Wonder Acute (cozy knitting sage), Transcend.
`.trim();

export const NPC_COLOR_POOL = [
  '#475569',
  '#64748B',
  '#0369A1',
  '#0F766E',
  '#B45309',
  '#BE123C',
  '#6D28D9',
  '#374151',
  '#1E40AF',
  '#166534',
];

export const SEED_NPCS = [
  {
    name: 'Kenji | Trackside',
    handle: 'fuchu_turf_fan',
    avatarColor: '#0369A1',
  },
  {
    name: 'mika',
    handle: 'mika_carrotbun',
    avatarColor: '#BE123C',
  },
  {
    name: 'Twinkle Scoop',
    handle: 'twinkle_clipz',
    avatarColor: '#B45309',
  },
  {
    name: 'ren (sleeping)',
    handle: 'ren_watches_g1',
    avatarColor: '#475569',
  },
];
