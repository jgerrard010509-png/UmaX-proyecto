# 🏇 UmaX — Tracen Academy AI Social Simulator

**UmaX** is an AI-powered social media and campus life simulator set in the world of *Umamusume: Pretty Derby*.

This project started out of genuine frustration with **Status AI's energy system**. I enjoyed the idea of interacting with characters through a social-media-style experience, but I got tired of daily energy limits and arbitrary cooldowns that could stop users from enjoying the app and force them to wait before continuing. I wanted to build the kind of experience I wished I could use: one where people can interact freely, without an energy bar deciding when they have had enough.

Inspired by **Status AI**, UmaX brings the social side of Tracen Academy to life. Create posts, reply to your favorite Umas, build friendships and rivalries, exchange messages, manage campus plans and events, explore a 14-dimensional relationship engine, or step into the boots of a licensed Tracen Trainer—all with **no in-game energy or stamina limits**.

The goal is to make character interactions feel personal, grounded, and alive: each Uma has her own personality, speech quirks, canon dorm and roommate ties, long-term memories, personal boundaries, and place in the Tracen community.

## 💡 Why I Built This

UmaX also began during a difficult period in my life. When my university cycle ended, I suddenly lost the daily routine that had been giving my days structure: attending classes, working on projects, and spending time with friends. Without that routine, I went through a period of depression, low motivation, and days when even getting out of bed or sitting at my PC felt difficult.

As a **Computer Systems Engineering student**, I wanted to give myself something meaningful to work on. What started as an attempt to build the kind of character-interaction experience I wished existed gradually became a project that gave me a new sense of direction. Working with **Google AI Studio**, testing its output, finding bugs, refining features, and bringing the world of Tracen Academy to life helped me regain some of the motivation I had been missing.

I'm sharing UmaX because I hope other *Umamusume* fans can enjoy it too. More than anything, I want it to be a fun, welcoming experience that people can explore freely. This project is personal to me, and every improvement is another reason to keep learning and building.

---

## ✨ What It Does

* **🚫 No In-Game Energy Limits:** Browse the timeline, interact with characters, send messages, host multi-Uma events, and enjoy activities freely without waiting for an energy bar to recharge.
* **🐎 175-Character Roster:** Interact with **146 Umamusume** (trainees, legends, overseas runners, and upcoming racers) plus **29 Tracen staff, rivals, and scenario NPCs**—each with custom handles, profiles, personalities, speech quirks, dorm/roommate lore, and live follower counts. All **175 characters** are unlocked from Day 1 in every universe.
* **📰 Living Social Timeline:** Explore the **For You** and **Following** feeds, publish multi-image posts (up to 4 photos + clipboard image paste), reply inside AI-generated comment threads, quote-post, like, repost, bookmark, browse trending Tracen hashtags, and search posts or characters.
* **🎙️ Official Sports, Gossip & Academy Media:** Follow **7 read-only verified media accounts** (`ESPN Turf`, `Sky Sports Racing`, `Turf Pulse`, `Tracen Tea`, `Spotted at Fuchu`, `URA Official`, and `Tracen Academy`) posting breaking splits, paddock previews, dorm rumors, and official notices.
* **😂 Humor, Aura & Outcome Feedback:** Every social interaction can trigger Status AI–inspired **Outcome Popups** tracking changes to your **Humor**, **Aura**, **Followers**, **Bond**, and individual relationship dimensions—complete with explanatory summaries and exact trigger quotes.
* **🔔 Grouped Notifications & Activity Log:** Stay updated with multi-actor grouped notifications (`+N` counters), filterable Activity Log views (*All, Posts, Stories, Activities, Events, Relations*), and per-dimension shift breakdowns.
* **👗 Outfit & Portrait Switcher:** Switch character portraits globally or per character across **Racing**, **Tracen Uniform**, **Casual 3D**, and **Icon** styles, with clean fallbacks whenever an asset variant is unavailable.
* **📸 Stories Bar & Story Studio:** Watch character stories with fullscreen viewer controls, publish your own text/gradient or visual stories, browse community fanart stories, leave comments, and earn realistic reaction likes.
* **💬 Personality-Driven DMs, Memory & Custom Nicknames:** Chat one-on-one with full unlimited scrollback, salient long-term memory recall, emoji reactions, swipe/click reply-to threading, up to 4 attached images, Bond-gated Custom Nicknames, character-specific welcome messages, and cooldown-aware Auto-Texts.
* **👥 Multi-Uma Group Chats:** Spin up group conversations with **2–5 Umas** (or pick canon squad presets), where every member responds in character with isolated personal knowledge and independent Bond/dimension changes.
* **🗓️ Interactive 1-on-1 Plans & Dynamic Campus Events:** Launch structured multi-turn **Plans** on the **Independent Simulation Calendar** or direct multi-character **Events** (2–4 Umas) featuring `AI Idea / Re-roll`, rotating Quick Scenarios, Feed Blasts, and personalized post-outing follow-up DMs.
* **❤️ 14-Dimensional Relationship System:** Track **Bond (-100 to +100)** alongside **14 independent dimensions (0–100)** grouped across *Emotional Core*, *Connection & Spirit*, and *Longing & Tension*—backed by **146 individual A–Z character relationship profiles**.
* **🛡️ Boundaries, Blocking & 5-Method Reconciliation:** Protected Junior Division safeguards, a contextual **0–100 Boundary & Deterioration Meter**, character-initiated blocking, a **5-Method Reconciliation Engine** with temperament-based acceptance/refusal, plus independent User Block/Mute controls.
* **🏅 Tracen Trainer Hub & Career Simulation:** Roleplay as an official **Tracen Trainer** with **Tazuna Hayakawa** onboarding, rotating scouting pools, personality-aware recruitment pitches, 5-stat training, Infirmary care, **31 base skills & 7 evolved skills (38 total)**, **Recreation / Shrine / Crane Game / Lottery** (including rare Hot Spring Tickets), **146 individually authored career objective sets**, and **Race Days**.
* **🏆 Global Racing Calendar & Historical Archive:** Experience a **435-race** global season (**129** chronological JRA & Twinkle Series races plus **306** international races across **11 countries** and **14 multi-month overseas campaigns**), backed by **116 historical G1 winner records**, **17 career archives**, and **7 canon rivalries**.
* **🎖️ Character-Specific Special Titles (175/175):** Unlock personality-tailored cosmetic Special Titles organically across DMs, threads, events, group chats, races, and hidden discoveries—without locking any character or feature.
* **🎭 Custom Profiles, 12 Persona Roles & Verification:** Customize display names, handles, bios, avatars, banners, and roles across a **Global Persona Library**, with **Community Blue Check** verification and an exclusive **Creator Badge**.
* **💾 Multi-Universe Saves, Browser Vault & Portable Backups:** Maintain isolated parallel universes in server-side atomic JSON storage with rolling safety snapshots, a SHA-256 verified **IndexedDB Browser Vault**, and portable `.json` export/preview/restore bundles.

---

## 📱 Core Social & Feed Systems

### Living Social Timeline & Engagement
* **Dual Feeds:** Switch between **For You** (all campus chatter, media outlets, and character posts) and **Following** (only accounts you follow plus your own posts).
* **Rich Post Composer:** Write posts with up to **4 images** (`MultiImageGrid` layout), direct clipboard image paste (`Ctrl+V`), `@handle` mentions, `#hashtags`, and automatic local media deduplication (`POST /api/attachments`).
* **Quote Posts, Bookmarks & Search:** Quote any post onto your timeline, bookmark posts for later reading, and search across timeline content, hashtags, and character rosters.
* **Trending Hashtags & Proportional Scale:** Dynamic *What's Happening* trends spotlight active Tracen storylines (`#NineCrowns`, `#CurrenChanCute`, `#CarrotParfaitCrisis`, `#GymLegends`, `#Lab302Alert`, race tags), while likes, reposts, views, and reply totals scale naturally to each poster's follower count.
* **Inline & Expandable AI Reply Threads:** Characters and recurring campus NPC commenters reply dynamically based on relationship Bond, lore, mentions, and ongoing universe context.

### Humor, Aura, Outcome Popups & Activity Log
* **Outcome Popups:** After qualifying posts, DMs, replies, stories, plans, and events, non-intrusive toast cards (`OutcomePopup`) display net shifts to **Followers**, **Humor**, **Aura**, and **Bond** per character, with positive (emerald), negative (rose), or neutral styling and pause-on-hover behavior.
* **Activity Log Modal:** Inspect your full history filtered by *All*, *Posts*, *Stories*, *Activities*, *Events*, or *Relations*. Expanding an entry reveals **14-Dimension Relationship Shifts** with the exact dimension delta, reason text, and quoted trigger message.

### Notifications
* **Multi-Actor Grouping:** Repeated likes, reposts, or thread activity collapse cleanly with `+N` actor badges.
* **Full Event Coverage:** Tracks replies, new followers, DMs, character milestones, Special Title unlocks, boundary warnings, blocking notifications, and reconciliation outcomes.

---

## 🐎 Roster, Character Profiles, Fanart & Special Titles

### 175-Character Roster & Visual Styles
* **Complete Lineup:** **146 recruitable Umamusume** across every Tracen era and division plus **29 Tracen Staff, Rivals & Scenario NPCs** (including Tazuna Hayakawa, Yayoi Akikawa, Riko Kashimoto, Aoi Kiryuin, Light Hello, Sugar Lights, and more).
* **4 Portrait Styles:** Toggle globally or override per character between **Racing** (racewear/silks), **Tracen Uniform**, **Casual 3D**, and **Icon** badges—backed by verified GameTora asset links and graceful fallbacks.
* **Detailed Character Modals:** Inspect each Uma's handle, era, dorm (*Ritto* or *Miho*), bio, speech quirks, canon trivia, GameTora profile metadata (`threeSizes`, strengths, weaknesses, ear/tail notes, secrets), follower count, unlocked Special Titles, and relationship telemetry.

### Community Fanart Integration
* **Multi-Source Lookup (`server/imageFetcher.ts`):** Pulls curated community artwork and character illustrations on demand across **Safebooru**, **Danbooru**, **Reddit (`r/UmaMusume`)**, and **Zerochan**, complete with artist/source attribution links, URL validation, and duplicate filtering so character posts and Stories feel visually alive.

### Character-Specific Special Titles (`175/175`)
* **Non-Restrictive Progression:** Every one of the **175 characters** has bespoke, personality-driven Special Titles (plus shared milestones like *Trusted Confidant*, *Heart of the Turf*, *Behind the Profile*, and *Keeper of the Creator Secret*).
* **Hidden Until Earned:** Secret and milestone titles remain hidden until triggered through real interactions across DMs, timeline threads, group chats, plans, events, or races. Titles never gate features or character availability.

---

## 💬 Messaging, Group Chats & Memory Continuity

### Direct Messages (DMs)
* **Unlimited Scrollback:** Full DM history remains scrollable from the very first welcome message onward—long threads never cut off or lose older messages.
* **Salient Long-Term Memory Recall (`src/utils/memoryRecall.ts`):** Alongside the latest message window, UmaX dynamically retrieves relevant earlier messages via keyword matching, opening thread anchors, and protected high-salience topics (promises, creator/README reveals, past events, screenshots), paired with up to **60 stored / 45 prompt-injected pinned character memories**.
* **Expressive Chat Controls:** React to messages with emojis, use the categorized desktop emoji picker, swipe or click to quote-reply to specific messages, and send up to **4 image attachments** (including pasted screenshots).
* **Bond-Gated Custom Nicknames (`src/utils/nicknames.ts`):** Set custom conversation nicknames (up to 24 characters) gated safely by tone and Bond level:
  * *Neutral* (`10+` Bond) → *Friendly* (`15+`) → *Playful* (`25+`) → *Affectionate* (`40+`) → *Romantic* (`65+`)
* **Cooldown-Aware Auto-Texts (`src/utils/autoTexts.ts`):** Mutuals and active contacts can text you first when idle, governed by strict anti-spam guards (15-minute global cooldown, 45-minute per-character cooldown, 8-minute thread inactivity requirement, 4-minute post-DM quiet window, and thread-focus awareness) plus extended context continuity.
* **Plan Invites in DMs:** Characters can organically suggest activities or receive your 1-on-1 Plan invites straight inside DM threads.

### Multi-Uma Group Chats
* **2–5 Umamusume Per Group:** Build custom squads or pick canon presets (such as dorm roommates or racing teams).
* **Per-Member Knowledge & Relationship Isolation:** Private DM secrets or creator reveals stay isolated to the specific Uma who learned them, while every member in the group tracks independent Bond and 14-dimension changes per turn.

---

## 🗓️ Interactive Plans, Campus Events & Simulation Calendar

### Independent In-Universe Simulation Calendar (`src/utils/simulationCalendar.ts`)
* **Universe-Scoped Time:** Every universe begins at **Day 1 (January 1, 2027)** with pure UTC calendar math supporting Gregorian leap years—completely decoupled from your device clock or real-world DST shifts.
* **3 Daily Periods:** Advance smoothly across **Morning (09:00)**, **Afternoon (14:00)**, and **Night (21:00)**, or skip periods, days, and weeks when fast-forwarding toward upcoming G1 races or Plans.

### Interactive 1-on-1 Plans (`ActivitiesView`)
* Schedule morning, afternoon, or night outings with any unblocked character (custom location/activity or generated suggestions).
* Play out **multi-turn live scenes** with rich 2-paragraph environmental narration, 4–7 sentence character dialogue, **3 tailored action choices**, or custom user actions.
* **Deferred Pending Bond:** Bond and dimension adjustments tally quietly across scene turns and resolve cleanly upon completion, automatically generating a timeline wrap-up post, starter comments, and a personalized follow-up DM referencing what actually happened.

### Dynamic Campus Events (`EventsView`)
* Cast **2–4 Umamusume** into open campus scenarios, press **AI Idea / Re-roll** for fresh lore-grounded prompts, or choose from dynamically regenerating Quick Scenarios.
* Direct multi-turn scenes, use **Feed Blast** to make the whole Tracen timeline react in real time, and resolve outcomes into multi-character relationship shifts and memory updates.

---

## ❤️ 14-Dimensional Relationship System

Every user–character relationship is tracked individually per universe with **Bond (`-100` to `+100`)** alongside **14 independent dimensions (`0–100`)**:

| Group | Dimensions |
| :--- | :--- |
| **Emotional Core** | **Trust**, **Comfort**, **Affection**, **Attachment**, **Emotional Closeness**, **Devotion** |
| **Connection & Spirit** | **Respect**, **Admiration**, **Intellectual Connection**, **Playfulness** |
| **Longing & Tension** | **Romantic Interest**, **Passion**, **Longing**, **Jealousy** |

### Key Relationship Mechanics
* **Orthogonal Psychology:** High *Admiration* does not automatically inflate *Romantic Interest*; high *Trust* does not require *Devotion*; and *Jealousy* can rise from divided attention (such as bringing up or praising other Umas during intimate/focused conversations) without requiring romance.
* **Diminishing Returns & Neglect / Absence Dynamics:** Repetitive message farming yields diminishing gains, while time apart triggers neglect decay on fragile dimensions and naturally increases *Longing* depending on each character's attachment style.
* **146 Individual Character Profiles (`characterRelationshipProfiles.ts`):** Every recruitable Umamusume (strictly ordered A–Z from *Admire Groove* to *Zenno Rob Roy*) has customized openness, boundary response style, canon traits, preferences, vulnerabilities, and per-dimension modifiers.
* **Relationship Details Drawer (`RelationshipDetailsPanel`):** Accessible directly from Character Profiles and DM headers—shows current Bond stage, custom dynamic relationship labels, all 14 individual `0–100` progress meters, Boundary/Deterioration meter, and Blocking/Reconciliation controls.

---

## 🛡️ Boundaries, Character Blocking & Reconciliation

UmaX enforces realistic, character-faithful boundaries without punishing normal conversation:

* **Protected Junior Division Safeguards (`protectedCharacters.ts`):** Explicitly documented Junior Division / grade-skipping students (**8 characters sorted A–Z**: *Almond Eye, Biko Pegasus, Haru Urara, Hishi Akebono, Mayano Top Gun, Nishino Flower, Sweep Tosho, Twin Turbo*) strictly lock `romanticInterest` at `0`, disable `'spicy'` Plan suggestions, and enforce firm wholesome boundaries against romantic or sexual advances.
* **Boundary & Deterioration Meter (`0–100`):** Innocent compliments, affectionate banter among consenting non-protected characters, and everyday chat never falsely trigger deterioration. Repeated boundary-crossing conduct raises deterioration based on severity (*mild*, *moderate*, *severe*), strike history, and each character's individual `violationGainMultiplier`, while respectful interactions and kept promises let it recover.
* **Post-Generation Safety & Refusal Verifier (`boundaryProtection.ts`):** Evaluates message intent and ensures boundary-violating exchanges never mistakenly award positive *Respect*, *Trust*, or *Admiration* alongside a refusal.
* **Character-Driven Blocking (`blockingReconciliation.ts`):** When deterioration reaches `100`, the character independently blocks you, posts an in-character final explanation of why she stepped away, and disables new DMs and Plan invites until amends are made.
* **5-Method Reconciliation System:** Rebuild broken trust using any combination of:
  1. **Sincere Private Apology**
  2. **Public Timeline Apology**
  3. **Mutual Friend Mediation** (leverages up to 3 canon companion/teammate mediators per character)
  4. **Make-Up Plan / Reconciliation Activity**
  5. **Consistent Respect Over Time**
* **Temperament-Driven Outcomes:** Reaching `100/100` reconciliation progress triggers an authentic evaluation driven by each character's temperament (*proud, shy, insecure, kind, distrustful, direct, protective*), minimum attempt requirements, and consistency—so she may **accept** (unblocking you with a second-chance DM), **refuse**, or **ask for more time**. Hollow, hostile, or copy-pasted apologies cause immediate setbacks.
* **Independent User Block / Mute:** Block or unblock any contact from your side at any moment to silence DMs and notifications without deleting chat history, memories, Bond, or any of the 14 relationship dimensions.

---

## 🏅 Tracen Trainer Hub & Career Simulation

Selecting the exact **`Tracen Trainer`** role unlocks the full Trainer management suite inside your universe (all 11 other roles preserve the pure social experience):

* **Tazuna Hayakawa Onboarding & Scout Recommendations:** Switching into or creating a `Tracen Trainer` persona triggers a synced onboarding DM from Academy Secretary **Tazuna Hayakawa** plus dynamic scouting insights tailored to your current **Trainer Reputation**.
* **Rotating Scout Pool & Personality-Aware Pitches:** Browse rotating scouting waves across all **146 recruitable Umamusume** (strictly excluding 29 staff/NPC entries). Every Uma carries GameTora-grounded **Turf/Dirt** and **Sprint/Mile/Medium/Long** aptitudes (`G` through `S`), stat growth bonuses, recruitment difficulty tiers (*Approachable, Moderate, Selective, Demanding, Exceptional*—e.g. Gentildonna), preferred pitch styles (*Sincere, Ambitious, Analytical, Gentle, Bold*), accept/refusal triggers, and Tazuna notes. You can request a Tazuna introduction bonus or pitch directly.
* **5-Stat Training & Failure Management:** Train recruited trainees in **Speed**, **Stamina**, **Power**, **Guts**, and **Wit** while watching Energy, Mood, and injury failure risk. Overworking can inflict negative conditions such as *Slacker*, *Night Owl*, *Practice Poor*, *Slow Metabolism*, or *Migraine*.
* **Rest & Infirmary Care:** Recover energy cleanly with Rest days or clear negative conditions in the **Infirmary**.
* **31-Skill + 7-Evolved Skill Catalog (`skillsCatalog.ts`):** Spend earned Skill Points on **31 Umamusume-inspired skills** across *Velocity*, *Acceleration*, *Recovery*, *Positioning*, and *Focus*, plus **7 evolved skills** (**38 total**), validated against running style, distance, surface, stat, and aptitude prerequisites.
* **Individually Authored Career Objectives (`characterObjectives.ts`):** All **146 recruitable Umamusume** have explicit, historically grounded objective bundles (**1,654 total objectives**: **1,216 Career Goals** targeting 8–10 per horse with honest 7-goal exceptions for short-career legends, plus **146 Personal**, **146 Hidden**, and **146 Legacy** goals). Supports multi-race crown tracking, mandatory race-day locks (**412** marquee crown/defining goals), and non-blocking secondary G2/G3/challenge goals.
* **Recreation, Shrine, Crane Game & Town Lottery (`recreationData.ts`):** Boost energy, mood, Bond, and Skill Points across **5 outings** (*Shopping Trip, Restaurant Visit, Arcade Hangout, Sightseeing Walk, Campus Hangout*), pull **5 Shrine Omikuji fortunes**, win **5 collectible Crane Game plushies**, or spin the **5-tier Town Lottery** (including the rare ~3% **Hot Spring Ticket** grand prize).
* **Race Day & International Expedition Simulation (`RaceDayPanel.tsx`):** Enter eligible trainees into upcoming domestic JRA or overseas races simulated via aptitudes, stats, mood, running strategy (*Front, Pace, Late, End*), surface/distance fit, learned skills, and first-place purses—triggering post-race Trainer feedback, Reputation shifts, and character DMs. **14 multi-month overseas campaigns** include **`+30d Extend Stay`**, premature-return protection, country-aware dialogue, and regional grade formatting (such as US `Grade 1/2/3`).

---

## 🏆 Global Racing Calendar & Historical Archive

* **129 Chronological JRA Races (`src/data/racesLorebook.ts`):** Full JRA & Twinkle Series seasonal calendar featuring **24 G1**, **34 G2**, **56 G3**, **3 OP**, **7 Pre-OP**, and **5 Debut** races with track names, surfaces (*Turf/Dirt*), exact distances, verified first-place winner purses (`purseYen`), and exact vs approximate date handling.
* **306 International Races Across 11 Countries (`src/data/trainer/internationalRaces.ts`):** Deep year-round overseas coverage spanning **France** (41), **United Kingdom** (44), **Ireland** (22), **United States** (46, `US-Graded` formatting), **Hong Kong** (32), **United Arab Emirates** (24), **Saudi Arabia** (9), **Australia** (42), **Germany** (15), **New Zealand** (15), and **South Africa** (16)—totaling **134 G1**, **94 G2**, **74 G3**, and **4 OP** races (**435 total global races**: **158 G1**, **128 G2**, **130 G3**, **7 OP**, **7 Pre-OP**, **5 Debut**).
* **Historical G1 Winners, Careers & Rivalries (`historicalRaceRecords.ts`):** **116 historical G1 winner mappings**, **17 detailed historical career records**, and **7 iconic rivalries** power dynamic pre-race hype posts, media predictions, live race-day broadcasts, and post-race winner celebrations.

---

## 📖 Modular World Lorebooks & Safeguards

UmaX avoids bloated static prompts through `buildDynamicLorebookContext()` (`src/data/lorebook.ts`), selectively injecting only relevant lore modules and participating character speech quirks across **14 modular files** in `src/data/lorebooks/`:

* `worldAndDailyLife.ts`, `dailyLifeAndCulture.ts`, `tracenAndRacecourses.ts`, `dormsAndGroups.ts`, `staffAndNpcQuirks.ts`
* `biologyAndAnatomy.ts` (enforces Umamusume biology—no ordinary horses, stallion-based right-ear vs mare-based left-ear ornament rule except Fine Motion, human staff strictly without horse ears/tails, and restrained, non-spammy physical ear/tail cues reserved for genuine emotional beats)
* `racingMechanics.ts`, `trainingAndNutrition.ts`, `medicalAndInfirmary.ts`, `recreationAndLottery.ts`
* `japaneseCalendar.ts`, `speechAndBondProfiles.ts`, `specialTitlesLorebook.ts`, `validateSpecialTitles.ts`

---

## 🎭 Custom Profiles, 12 Persona Roles, Accounts & Backups

### Custom Player Profiles & Persona Library
* **12 Persona Roles (`personaRoles.ts`):** Choose *Tracen Trainer* (activates Trainer Mode), *Classmate*, *Student*, *Rival Trainee*, *Student Council*, *Track Journalist*, *Sports Analyst*, *Team Nutritionist*, *Shoe & Gear Specialist*, *Independent Trainer*, *Superfan*, or *Trackside Photographer*.
* **Global Persona Library:** Save, edit, clone, and reuse custom personas (avatar, banner, display name, `@handle`, bio, role) across multiple universes.
* **Verification Badges (`src/utils/verification.ts`):** Personas with **25,000+ followers** can apply for and receive the **Community Blue Verified** badge (`Verified Account` tied strictly to the verified handle so renaming resets status cleanly), while the exclusive **Creator Badge** is locked to the authenticated creator account's `@sahnenmann` persona.

### Accounts, Multi-Universe Persistence & Recovery
* **Account Auth & Recovery Codes (`server/db.ts`):** Register/log in with persistent sessions (`umax-session`) and personal recovery codes stored securely inside locked, atomic server-side JSON persistence (`data/umax-db.json`) with rolling automatic backup snapshots and one-click snapshot restoration.
* **Multi-Universe Architecture:** Run completely separate parallel storylines/universes under one account with independent Days, feeds, DMs, Bond levels, memories, and Trainer careers.
* **IndexedDB Browser Vault (`src/utils/browserVault.ts`):** Origin-scoped local recovery vault storing SHA-256 verified snapshots (up to 8 per account, never storing passwords or tokens) with automatic mismatch detection and `VaultRecoveryModal` restoration if temporary container storage resets.
* **Portable `.json` Backups (`BackupSummaryModal`):** Export full account/universe bundles with SHA-256 checksums, preview contents before overwriting, and safely restore across sessions or environments.

---

## 🥕 Secret Developer & Creator Recognition Easter Eggs

**Ikuno Dictus** — `@ikuno_manager`

> 🟢 **SYSTEM STATUS: NOMINAL**
>
> *"System status nominal. Ikuno Dictus is monitoring your commit history from the other side of the screen."*
>
> — **Ikuno Dictus**, Team Canopus

* **Authoritative Creator Recognition (`src/easter-eggs/CreatorRecognition.ts`):** Characters never auto-know who created UmaX just from login or username. Instead, revelation only happens organically inside a character's DM in that universe—and only when authenticated with the server-verified `@sahnenmann` creator session.
* **Anti-Impersonation Protection:** Confusable homoglyph, leetspeak, and typo variations of `@sahnenmann` / legacy `@sahnemann` are blocked for non-creator handles, unverified creator claims trigger playful skepticism or fake-claim pushback, and secondary personas under the creator account stay strictly isolated as ordinary personas.
* **Ikuno Dictus Distinction:** Preserves Ikuno Dictus's unique status (`alwaysPublic: true`) as the very first character told about the real creator of UmaX and oversees the hidden developer easter egg across the app.

---

## 📚 Lore & Data Sources

To keep the roster and Tracen Academy setting consistent, UmaX uses community references, character databases, and open lore resources:

* **[GameTora](https://gametora.com):** Character roster references, profiles, aptitudes, three-sizes/trivia, JRA race schedules, and outfit/portrait references.
* **[Umamusu Wiki](https://umamusu.wiki) & [Umamusume Fandom Category:Races](https://umamusume.fandom.com/wiki/Category:Races):** Dorm roommate pairings, world terminology, historical G1 winners, and broader *Umamusume* lore.
* **[TV Tropes](https://tvtropes.org):** Additional references for character speech habits, running gags, and personality quirks.
* **[LoreBary (@thesmleweeb)](https://lorebary.com/user/thesmleweeb):** Public *Umamusume* lorebooks originally written by `@uma_enjoyer` and shared with the community.
* **[Safebooru](https://safebooru.org), [Danbooru](https://danbooru.donmai.us), [Reddit — r/UmaMusume](https://www.reddit.com/r/UmaMusume/), and [Zerochan](https://www.zerochan.net):** Community artwork references used for visual content where available.

These sources are used as references for a fan-made project. Character data, artwork, and other third-party material remain the property of their respective owners and creators.

---

## 🛠️ Built With & Architecture

* **[React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/):** Modular UI components, responsive desktop/mobile layout, and strict shared client/server domain types.
* **[Vite 8](https://vite.dev/) & [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide](https://lucide.dev/):** Fast bundling, styling, and crisp iconography.
* **[Node.js](https://nodejs.org/) + [Express 4](https://expressjs.com/):** Unified API backend (`server.ts`), AI prompt orchestration, image attachment deduplication (`server/attachments.ts`), fanart fetcher (`server/imageFetcher.ts`), and atomic JSON persistence (`server/db.ts`).
* **[Google Gemini API (`@google/genai`)](https://ai.google.dev/):** Powers timeline posts, comment threads, DMs, group chats, multi-turn Plans, Campus Events, and scenario ideas via server-side API calls.

---

## 🛣️ Development

UmaX is an ongoing personal project. The current focus is improving character memory and consistency, expanding relationship dynamics and Tracen Trainer depth, polishing mobile and desktop responsiveness, and thoroughly testing updates to catch bugs or immersion-breaking inconsistencies.

The long-term goal is to make UmaX available as a public website. Features and implementation may continue to change as development progresses.

---

## ⚠️ Disclaimer

UmaX is an unofficial fan project made for personal entertainment and is not affiliated with, endorsed by, or sponsored by **Cygames, Inc.** *Umamusume: Pretty Derby*, its characters, names, and related intellectual property belong to their respective owners. Community artwork belongs to its original artists and sources.

This project is developed independently by one person with help from multiple AI tools, especially **Google AI Studio**. A lot of time goes into testing updates, fixing bugs, and checking for inconsistencies that could affect the user experience.

If you'd like to share feedback, help with the project, or discuss its future as a public website, feel free to contact me on Instagram: **[@sahnenmannr](https://www.instagram.com/sahnenmannr/)**.

---

<p align="center">
  <i>Made with passion for the Umamusume community. See you at Tracen Academy! 🏇</i>
</p>
