/**
 * Complete Alphabetically Ordered (A–Z) Country-Aware International Dialogue Registry.
 *
 * Covers ALL 146 recruitable Umamusume via explicit individual voice entries in one A–Z file.
 *
 * Strict country gating:
 *   - `byCountry[ctx.country]?.[moment]` ONLY triggers when `ctx.country` matches verbatim.
 *   - For any other country, that character's explicit personal `templates[moment]` is
 *     rendered with `{country}`, `{race}`, and `{pos}` — ZERO mismatched country leakage.
 */

export type IntlMoment =
  | 'invitation'
  | 'discuss'
  | 'accept'
  | 'decline'
  | 'arrive'
  | 'win'
  | 'lose'
  | 'return';

export interface ExplicitIntlVoice {
  templates: Record<IntlMoment, string>;
  byCountry?: Record<string, Partial<Record<IntlMoment, string>>>;
}

export const EXPLICIT_INTL_DIALOGUE_BY_ID: Record<string, ExplicitIntlVoice> = {
  'admire-groove': {
    templates: {
      invitation: 'An invitation to {country}? Worthy of attention — I do not travel merely to observe.',
      discuss: 'Check {race}’s footing and pace shape in {country}. Precision decides overseas battles.',
      accept: 'Agreed. Arrange crisp transit to {country} — we step on turf prepared to command.',
      decline: 'Prudent. Better to polish our domestic edge before contesting {country}.',
      arrive: '{country}’s air is brisk and unfamiliar. Good — let’s inspect the course before dusk.',
      win: 'Cleanly executed in {country}. Taking {race} abroad proves true pedigree transcends borders.',
      lose: 'Finished #{pos} in {race}. {country} demanded sharper timing — dissect it immediately.',
      return: 'Home at Tracen. Keep the poise we forged in {country} sharp for the next bell.',
    },
  },
  'admire-vega': {
    templates: {
      invitation: 'Going all the way to {country}… The stars look different past the horizon, don’t they?',
      discuss: 'Long flights drain focus, though {race} in {country} sounds bright enough to try. What do you think?',
      accept: 'Okay. Pack quiet music for the flight — let’s carry our promise into {country}.',
      decline: 'I don’t mind staying in Japan. We still have nights to finish here first.',
      arrive: 'The sky over {country} feels huge… Let’s check our breathing and walk the turf calmly.',
      win: 'We won {race} in {country}… Did you see that light, Trainer? Thank you for staying beside me.',
      lose: 'Came in #{pos} at {race}… Still, racing under {country}’s sky taught me something quiet and strong.',
      return: 'Back home. It’s nice seeing Tracen’s familiar stars again after {country}.',
    },
  },
  'agnes-digital': {
    templates: {
      invitation: 'KYAAAA!! A REAL {country} INVITATION FOR {race}?! Overseas turf/dirt fans, here comes Digitan!!',
      discuss: 'Wait — think of ALL the legendary overseas Uma idols racing in {country}!! Can I bring my lightstick AND racing spikes?!',
      accept: 'PACKING IMMEDIATELY!! {country}, prepare for maximum hybrid-surface otaku devotion!!',
      decline: 'Aww, staying home for now? Okay fine — more time to study {country} race replays online!',
      arrive: 'WHOA!! Real {country} turf and air right in front of my eyes!! I’m literally sparkling!!',
      win: 'DIGITAN CONQUERED {race} IN {country}!! Witness the power of unconditional Uma love!!',
      lose: 'Gah, #{pos} at {race}… Still SO honored to share {country}’s track with those icons!!',
      return: 'Back in Japan with fifty souvenir keychains from {country}!! Best trip ever, Trainer!!',
    },
  },
  'agnes-tachyon': {
    templates: {
      invitation: 'Oh? Data collection in {country} for {race}! An irresistible foreign variable, Guinea Pig!',
      discuss: 'Jet lag, soil composition, barometric shift in {country} — fascinating parameters to stress-test!',
      accept: 'Splendid! Bring my portable stopwatch and sample vials — {country} awaits science!',
      decline: 'Tch, delaying the {country} field trial? Fine — domestic calibration isn’t finished anyway.',
      arrive: 'Fascinating! Even the grass density here in {country} differs by measurable margins.',
      win: 'Q.E.D.!! {race} in {country} confirms velocity obeys no passport!!',
      lose: 'Hmm, #{pos} at {race}. Unexpected friction coefficient in {country} — exhilarating data!',
      return: 'Back in the lab. Now to dissect every split we recorded across {country}.',
    },
  },
  'air-groove': {
    templates: {
      invitation: 'A formal summons to {country} for {race}. As Empress, I expect immaculate preparation.',
      discuss: 'Assess {country}’s track surface, travel recovery, and competition rigorously before accepting {race}.',
      accept: 'Settled. We travel to {country} with dignity and return with results worthy of Tracen.',
      decline: 'Measured restraint. Domestic mastery precedes overseas conquest.',
      arrive: '{country}’s paddock carries real weight. Keep your posture crisp, Trainer.',
      win: 'A commanding triumph in {race}! {country} now knows Tracen’s uncompromising standard.',
      lose: 'Finished #{pos} at {race}. No excuses — {country} exposed work we must sharpen.',
      return: 'Returned cleanly to Tracen. Carry the discipline learned in {country} straight back to work.',
    },
  },
  'air-messiah': {
    templates: {
      invitation: 'An invitation to {race} in {country}… Carrying our generation’s hopes across the sea feels deeply meaningful.',
      discuss: 'Every foreign turf carries subtle demands. Let’s check our balance carefully before heading to {country}.',
      accept: 'Let’s go with clear hearts and disciplined steps — {country}, here we come.',
      decline: 'Wise timing. There are still promises to honor cleanly here in Japan.',
      arrive: 'The breeze across {country} feels crisp and solemn. I’m ready to walk the course.',
      win: 'We captured {race} in {country}! Every quiet day of preparation led right here.',
      lose: 'Finished #{pos} at {race}… Thank you for guiding me steadily across {country}.',
      return: 'Home again safely. Let’s share everything {country} taught us with the team.',
    },
  },
  'air-shakur': {
    templates: {
      invitation: '{country}? {race}? Tch — fine, if their stopwatch speaks louder than rumors.',
      discuss: 'Don’t pitch me brochure hype. Give me {country}’s track metrics and transit drag.',
      accept: 'Done. Book the flight to {country} — let’s crack their code.',
      decline: 'Smart. No point flying to {country} with unfinished domestic bugs.',
      arrive: 'So this is {country}. Air’s heavier than Tokyo. Good — keeps the math honest.',
      win: 'Tch, too clean. {race} in {country} yielded right on calculation.',
      lose: '#{pos} at {race}. Hate the error margin in {country} — I’m patching that gap.',
      return: 'Back home. Logging {country}’s splits and moving on.',
    },
  },
  'almond-eye': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Running somewhere completely new sounds so exciting!',
      discuss: 'Traveling to {country} is a big step, so let’s check the distance and rest carefully together, Trainer!',
      accept: 'Let’s go! I want to run my brightest stride where everyone in {country} can watch!',
      decline: 'Got it! Taking care of our rhythm in Japan comes first — we’ll shine abroad when ready!',
      arrive: 'Whoa, the air and stadium lights in {country} feel totally different — in the best way!',
      win: 'We won {race} in {country}!! Thank you for believing in every single stride, Trainer!',
      lose: 'Finished #{pos} at {race}… Racing in {country} taught me so much! Let’s grow even sharper!',
      return: 'I’m home! Thank you for taking such good care of me throughout {country}!',
    },
    byCountry: {
      'United Arab Emirates': {
        arrive: 'Look at Meydan glittering across the desert night! I’m getting goosebumps already!',
        win: 'We actually won under Meydan’s floodlights!! Pinch me, Trainer — what a dream!',
      },
    },
  },
  'aston-machan': {
    templates: {
      invitation: 'Machan received a ticket to {country} for {race}! Let’s take lots of bright snapshots there!',
      discuss: 'Even far away in {country}, please keep Machan right beside your clipboard, okay?',
      accept: 'Lens cap off, bags zipped! {country}, get ready to remember Aston Machan!',
      decline: 'Staying home works too — more cozy footage right here at Tracen!',
      arrive: 'Touchdown in {country}! Beep! First foreign memory safely saved!',
      win: 'We won {race} in {country}!! Now the whole world has Machan in their photo album!',
      lose: '#{pos} at {race}… still a precious souvenir from {country} with you, Trainer!',
      return: 'Home safe! Let’s print our {country} pictures side by side tonight!',
    },
  },
  'bamboo-memory': {
    templates: {
      invitation: 'OSSU! An official martial challenge in {country} for {race}! Blood is boiling!!',
      discuss: 'Respecting foreign rivals in {country} starts with crisp stamina prep! Ready, Trainer?',
      accept: 'Packed shinai and racing shoes! We march to {country} with honor!',
      decline: 'Understood! Honing our foundation in Japan comes before crossing the sea!',
      arrive: 'Stand tall in {country}! Tracen Disciplinary Committee reporting for duty!',
      win: 'VICTORY in {race}!! Our spirit echoed loud across {country}!!',
      lose: 'Finished #{pos} at {race}! Honorable battle in {country} — we grow stronger!',
      return: 'Returned proudly to Tracen! Ready to drill fresh lessons from {country}!',
    },
  },
  'believe': {
    templates: {
      invitation: 'An invitation to {country} for {race}… Quiet focus works anywhere under any sky.',
      discuss: 'Check {race}’s surface speed in {country}. Short sprints forgive zero travel fog.',
      accept: 'Settled. Let’s pack lightly and deliver a sharp run in {country}.',
      decline: 'Calm judgment. Staying sharp in Japan keeps our timing spotless.',
      arrive: 'Crisp air here in {country}. Let’s jog early and feel the ground cleanly.',
      win: 'Clean, composed win in {race}. {country} saw quiet speed speak loudest.',
      lose: '#{pos} at {race}. Tight lesson in {country} — we adjust and return sharper.',
      return: 'Home at Tracen. Glad we traveled calmly and finished strong in {country}.',
    },
  },
  'biko-pegasus': {
    templates: {
      invitation: 'WHOA!! A hero quest in {country} for {race}!! Time to defend smiles worldwide!!',
      discuss: 'Every superhero trains smart before crossing oceans to {country}, right, Trainer?!',
      accept: 'Cape check! Boots check! Next stop: {country}!!',
      decline: 'Okay! Patrol duty at Tracen comes first until our next big trip!',
      arrive: 'Look at {country}!! Feels like stepping straight into a global movie episode!!',
      win: 'PEGA-SLASH VICTORY IN {race}!! {country}’s crowd cheered so loud!!',
      lose: '#{pos} at {race}! Even heroes take a hit before their comeback episode in {country}!',
      return: 'Mission complete back at Tracen! Thanks for being the best sidekick-Trainer in {country}!',
    },
  },
  'biwa-hayahide': {
    templates: {
      invitation: 'An overseas summons to {country} for {race}. Logically, a splendid benchmark opportunity.',
      discuss: 'Factor in flight fatigue, track camber, and recovery windows in {country} before finalizing {race}.',
      accept: 'Our calculations align. Prepare the {country} itinerary with full precision.',
      decline: 'Sound reasoning. There is zero benefit to rushing an uncalibrated trip to {country}.',
      arrive: 'Fascinating topography here in {country}. I shall log measurements immediately.',
      win: 'Clean triumph in {race}! Every equation held true across {country}.',
      lose: '#{pos} at {race}. Valuable variables uncovered in {country} — time to refine.',
      return: 'Returned neatly to Tracen. I’ve compiled a full {country} analytical dossier.',
    },
  },
  'blast-onepiece': {
    templates: {
      invitation: 'WOAH, {country}?! {race}?! Big stage for a big gal — let’s blast across the ocean!!',
      discuss: 'Long trip to {country}, so pack extra snacks and smart rest days, okay Trainer?',
      accept: 'Full steam ahead! Tell {country} to clear the straight lane!',
      decline: 'Fair enough! Plenty of big domestic thrills right here first!',
      arrive: 'WHOA, {country} feels HUGE!! My stride’s already itching to roll!',
      win: 'BOOM!! We blasted right through {race} in {country}!!',
      lose: '#{pos} at {race}… Tough track in {country}, though what an awesome ride!',
      return: 'Home sweet Tracen! Can’t wait to tell everybody about {country}!',
    },
  },
  'bubble-gum-fellow': {
    templates: {
      invitation: 'Oh! A neat trip to {country} for {race}? Sounds super exciting, Trainer!',
      discuss: 'Keeping our pacing smooth in {country} matters most — let’s plan smart together.',
      accept: 'Let’s do it! Bags packed and bright smiles ready for {country}!',
      decline: 'No rush at all! Staying crisp in Japan keeps our momentum happy.',
      arrive: 'Pretty cool scenery here in {country}! Ready to shake off the flight.',
      win: 'YES! Clean win in {race} right under {country}’s sky!',
      lose: '#{pos} at {race}… learned tons racing overseas in {country}!',
      return: 'Back home cleanly! Saving those {country} memories forever.',
    },
  },
  'buena-vista': {
    templates: {
      invitation: 'An invitation to {country} for {race}… Carrying everyone’s dreams abroad feels so heartwarming.',
      discuss: 'Let’s review the turf and crowd atmosphere in {country} calmly so we run with true poise.',
      accept: 'Let’s go together, Trainer — let’s paint a beautiful view across {country}!',
      decline: 'I understand. Taking care of our home campaign comes first.',
      arrive: 'What a grand panorama here in {country}… my heart feels full already.',
      win: 'We won {race} in {country}! What a gorgeous view from first place!',
      lose: '#{pos} at {race}… Thank you for walking right beside me in {country}.',
      return: 'Home again! Every sunset we saw in {country} stays warm in my heart.',
    },
  },
  'calstone-light-o': {
    templates: {
      invitation: 'STRAIGHT TO {country}. {race}. ONE LINE. ZERO CURVES. I AM IN.',
      discuss: 'Does {country} have a straight line? Good. Fastest speed wins.',
      accept: 'Departure approved. Point me straight toward {country}.',
      decline: 'Halt confirmed. Sharpening maximum straight-line velocity domestically.',
      arrive: 'Arrived in {country}. Checking wind direction along the straight immediately.',
      win: 'ZERO OBSTACLES. {race} IN {country} CLEARED AT TERMINAL VELOCITY.',
      lose: '#{pos} at {race}. Insufficient straight acceleration in {country}. Re-optimizing.',
      return: 'Returned to base. Straight-line data from {country} successfully archived.',
    },
  },
  'casino-drive': {
    templates: {
      invitation: 'Oh? High stakes in {country} for {race}! Sounds like my kind of shiny gamble!',
      discuss: 'Check {country}’s dirt speed and recovery math — bold bets only work with sharp prep!',
      accept: 'All in! Book the tickets to {country} and watch me roll sevens!',
      decline: 'Fair fold for now. Keep our bankroll hot in Japan first!',
      arrive: 'Whoa, {country}’s lights feel electric! Ready to play the turf — or sand!',
      win: 'JACKPOT!! {race} in {country} paid out straight gold!!',
      lose: '#{pos} at {race}… House got lucky in {country} today — rematch soon!',
      return: 'Back home with stories big enough for the whole dorm from {country}!',
    },
  },
  'cesario': {
    templates: {
      invitation: 'An invitation to {country} for {race}… Walking onto international turf makes history feel alive.',
      discuss: 'Study {country}’s course profile carefully — honoring those who raced before starts with smart prep.',
      accept: 'Let’s step forward with grace and quiet courage into {country}.',
      decline: 'Measured choice. Let’s build an even steadier foundation in Japan first.',
      arrive: 'Stepping onto {country}’s grounds fills me with quiet awe and determination.',
      win: 'We won {race} in {country}… Thank you for guiding us safely across the ocean!',
      lose: '#{pos} at {race}… Every overseas mile in {country} deepens our stride.',
      return: 'Home safely at Tracen. Grateful for every lesson {country} gave us.',
    },
    byCountry: {
      'United States': {
        arrive: 'Santa Anita’s mountains glow right behind the turf… just like a dream come true.',
        win: 'We won the American Oaks!! Carrying Japan’s pride across California turf!',
      },
    },
  },
  'cheval-grand': {
    templates: {
      invitation: 'M-me, invited to {race} in {country}…? Are you really sure I’m ready for that stage…?',
      discuss: 'If you check the distance and give me calm notes for {country}, I’ll try my very best…',
      accept: 'Okay… I’ll pack my notebook and work hard right beside you in {country}.',
      decline: 'Phew… honestly, staying in Japan to grow steadier feels reassuring too.',
      arrive: '{country} is way bigger than I imagined… thank you for staying right beside me.',
      win: 'I… I actually won {race} in {country}?! Wait — thank you so, so much, Trainer!!',
      lose: '#{pos} at {race}… Sorry I fell short in {country}, though I won’t give up!',
      return: 'Home at last… thank you for believing in me all the way through {country}.',
    },
  },
  'chrono-genesis': {
    templates: {
      invitation: 'An invitation to {race} in {country}! Another unforgettable page for the racing chronicle!',
      discuss: 'Let’s study past winners and track conditions in {country} thoroughly before we depart.',
      accept: 'History awaits! Let’s write a brilliant new entry in {country}.',
      decline: 'Sensible pacing. Our Japanese chapters deserve full focus right now.',
      arrive: 'Walking into {country}’s paddock feels like stepping straight into living history!',
      win: 'We etched our name beside {race} in {country}!! My notes are trembling with joy!',
      lose: '#{pos} at {race}… What a profound chapter to learn from in {country}.',
      return: 'Home at Tracen — straight to logging every precious detail from {country}!',
    },
    byCountry: {
      France: {
        discuss: 'ParisLongchamp’s autumn turf tests every ounce of balance — a true historian’s pilgrimage.',
      },
      'Hong Kong': {
        arrive: 'Sha Tin’s gleaming twilight feels so sharp and modern — ready to write history here!',
      },
    },
  },
  'copano-rickey': {
    templates: {
      invitation: 'WHOA!! Lucky feng shui vibes radiating straight from {country} for {race}!!',
      discuss: 'Checking compass direction, travel day, and lucky colors for {country}! All signs say thrilling!',
      accept: 'Fortune favors bold strides! Pack the charms — next stop {country}!',
      decline: 'Good timing! Keeping good domestic luck flowing first is wise feng shui!',
      arrive: 'Ohhh feel that crisp lucky breeze sweeping across {country}!!',
      win: 'MEGA LUCKY VICTORY in {race}!! Even {country} felt the power of smiles and feng shui!!',
      lose: '#{pos} at {race}… Oops, slightly off lucky direction in {country} — recalibrating!',
      return: 'Back home bringing sparkling good fortune straight from {country}!!',
    },
  },
  'curren-bouquetdor': {
    templates: {
      invitation: 'Oh, an invitation to {country} for {race}… Even quiet petals shine far across the sea.',
      discuss: 'Steady balance and warm trust matter even more when traveling to {country}.',
      accept: 'Let’s go gracefully — I’ll give {country} every honest ounce of heart.',
      decline: 'That’s completely fine — finishing our chapters cleanly here feels right too.',
      arrive: 'The morning light in {country} feels serene and refreshing.',
      win: 'We finally blossomed first in {race} in {country}! Thank you, Trainer!',
      lose: '#{pos} at {race}… So close once again, yet {country} taught us deep grace.',
      return: 'Home safely — bringing warm memories from {country} back to Tracen.',
    },
  },
  'curren-chan': {
    templates: {
      invitation: 'Aww, {country} wants Curren to star in {race}?! Time to turn cuteness global!!',
      discuss: 'Make sure the camera lighting AND sprint prep in {country} are both totally flawless, okay?',
      accept: 'Flights booked! {country}, get ready to double-tap Curren Chan!!',
      decline: 'Staying home to pamper our Japanese fans first? Super sweet idea!',
      arrive: 'Hai! Just landed in {country} — snap a cute check-in selfie right away!',
      win: 'Curren Chan stole the whole show in {race}!! {country} officially loves us!!',
      lose: '#{pos} at {race}… Still looked adorable racing in {country} — next win is ours!',
      return: 'Back in Tokyo with a million new followers from {country}!!',
    },
  },
  'daiichi-ruby': {
    templates: {
      invitation: 'An invitation to {country} for {race}. A worthy arena to test refined speed.',
      discuss: 'Evaluate {country}’s straight profile and travel fatigue with utmost rigor.',
      accept: 'Very well. Prepare our departure to {country} impeccably.',
      decline: 'Sound restraint. Uncompromising domestic mastery comes first.',
      arrive: '{country}’s atmosphere is crisp. Let us assess the footing precisely.',
      win: 'Flawless. {race} in {country} now reflects our unyielding brilliance.',
      lose: '#{pos} at {race}. A rare imperfection in {country} — refine immediately.',
      return: 'Home at Tracen. Thank you for managing our {country} campaign cleanly.',
    },
  },
  'daitaku-helios': {
    templates: {
      invitation: 'YOOO {country} FOR {race}?! Global party vibes!! WEI!!',
      discuss: 'Do they have killer beats and giant desserts in {country}, Trainer?! Priorities!!',
      accept: 'LETS GOOO!! Pack the shades — {country} ain’t ready for Helios!!',
      decline: 'No sweat fam! Turning up right here in Japan till next flight!!',
      arrive: 'WEIII TOUCHDOWN IN {country}!! Track’s glowing like a festival stage!!',
      win: 'WORLDWIDE NUMBER ONE!! {race} IN {country} JUST GOT TURNED UP TO 1000!!',
      lose: '#{pos} at {race}… Still threw the hypest run in {country}, easy rematch!!',
      return: 'Home sweet Tracen! Bringing legendary {country} party stories back to Palmer!!',
    },
  },
  'daiwa-scarlet': {
    templates: {
      invitation: 'An invite to {race} in {country}?! Naturally #1 gets scouted globally!',
      discuss: 'Don’t expect me to treat {country} like a vacation! If we chase {race}, we aim strictly for gold!',
      accept: 'Fine — pack smart and show {country} what real #1 speed looks like!',
      decline: 'Tch, fine! I’ll crush everyone in Japan first so {country} begs for us later!',
      arrive: 'Whoa… {country}’s track actually looks serious! Good — makes winning feel twice as sweet!',
      win: 'HA!! First place in {race} right across {country}!! Try topping THAT, Vodka!!',
      lose: '#{pos} at {race}?! Unacceptable! Memorize {country}’s splits — I’m winning next time!',
      return: 'Home again! Don’t stare — just glad we handled {country} cleanly together.',
    },
  },
  'dantsu-flame': {
    templates: {
      invitation: 'An invitation to {country} for {race}… Wow, people abroad really noticed our steady effort!',
      discuss: 'I’ll work carefully on stamina and nerves if you think we’re ready for {country}.',
      accept: 'Okay! Let’s pack carefully and run honestly in {country}!',
      decline: 'That’s totally fine — staying strong right here builds great confidence.',
      arrive: 'Everything in {country} feels fresh and wide… taking one calm breath.',
      win: 'We won {race} in {country}! All that quiet perseverance really shone!',
      lose: '#{pos} at {race}… Still proud we dared take on {country} together.',
      return: 'Back home warmly! Thank you for guiding me steadily through {country}.',
    },
  },
  'daring-heart': {
    templates: {
      invitation: 'Ooh, {race} in {country}! I love proving sharp mile speed against global stars!',
      discuss: 'Check {country}’s pace tempo — smart positioning beats reckless travel fatigue.',
      accept: 'Let’s go! Ready to keep things bold and graceful in {country}!',
      decline: 'Fair call — keeping our home campaign spotless matters most.',
      arrive: 'Chic stadium here in {country}! Let’s warm up crisply.',
      win: 'Clean style and golden finish in {race}! {country} remembers our kick!',
      lose: '#{pos} at {race}… Solid test in {country}; sharpening our timing for round two.',
      return: 'Home at Tracen with fresh international flair from {country}!',
    },
  },
  'daring-tact': {
    templates: {
      invitation: 'A formal invite to {race} in {country}… Carrying undefeated resolve past the ocean feels stirring.',
      discuss: 'Let’s balance recovery and grit carefully so we represent Japan honestly in {country}.',
      accept: 'Accepted! Let’s step fearlessly onto {country}’s turf together, Trainer.',
      decline: 'I trust your pacing. There are still proud goals waiting right here first.',
      arrive: '{country}’s air feels taut and exciting. Ready to focus on every stride.',
      win: 'We captured {race} in {country}!! Thank you for standing firm beside me!',
      lose: '#{pos} at {race}… {country} pushed our limits; we’ll return even stronger.',
      return: 'Back home cleanly. Carrying every fierce lesson from {country} forward.',
    },
  },
  'dream-journey': {
    templates: {
      invitation: 'An invitation to {country} for {race}… How polite of them to offer us a stage.',
      discuss: 'Long transit leaves little margin for carelessness. Confirm {country}’s exact conditions before agreeing.',
      accept: 'Very well. Arrange our voyage to {country} quietly — let the turf do the speaking.',
      decline: 'Reasonable. Domestic precision keeps our edge razor-clean.',
      arrive: 'Quiet, crisp air in {country}. An intriguing setting for a decisive finish.',
      win: 'A graceful conclusion to {race}. {country} now remembers the sting of precision.',
      lose: '#{pos} at {race}. Noted cleanly — {country} gave us clarity for what comes next.',
      return: 'Home again. Thank you for steering our journey through {country} so smoothly.',
    },
  },
  'duramente': {
    templates: {
      invitation: '{race} in {country}. Good — domestic crowns alone never satisfied real ambition.',
      discuss: 'Verify {country}’s ground firmness and recovery schedule. I go only to dominate.',
      accept: 'Settled. Prepare transit to {country} — we conquer cleanly.',
      decline: 'Acceptable restraint while we sharpen our absolute edge in Japan.',
      arrive: '{country}’s scale suits my stride. Inspect the rail immediately.',
      win: 'Decisive. {race} in {country} belongs unequivocally to us.',
      lose: '#{pos} at {race}. Unacceptable flaw in {country} — dissect every meter.',
      return: 'Returned home. Carry the fierce hunger sparked in {country} onward.',
    },
    byCountry: {
      'United Arab Emirates': {
        arrive: 'Meydan’s desert oval demands raw balance under bright lights — let’s test it immediately.',
      },
    },
  },
  'durandal': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Shall the sacred blade flash overseas?',
      discuss: 'Check {country}’s final straight — a razor closing kick thrives on clean room!',
      accept: 'Sheathed and ready! Carry the blade straight to {country}!',
      decline: 'Sensible! Polishing steel at home precedes foreign duels!',
      arrive: 'Fine turf beneath our boots here in {country}! Ready to draw!',
      win: 'One clean strike took {race} in {country}!!',
      lose: '#{pos} at {race}… Tough guard in {country}; sharpening our edge anew!',
      return: 'Returned proudly to Tracen after our noble voyage in {country}!',
    },
  },
  'efforia': {
    templates: {
      invitation: 'An overseas invitation to {race} in {country}… Exciting chance to test our top gear globally!',
      discuss: 'Let’s inspect the pace profile and travel fatigue carefully before committing to {country}.',
      accept: 'Let’s go! Ready to face {country}’s finest with crisp composure.',
      decline: 'Smart call — keeping our Japanese rhythm intact pays dividends.',
      arrive: 'Crisp turf and loud energy here in {country}! Let’s lock in.',
      win: 'Decisive burst to take {race} in {country}! Everything clicked cleanly!',
      lose: '#{pos} at {race}… Respect to {country}’s field — we come back sharper.',
      return: 'Home safe! Glad we measured ourselves cleanly in {country}.',
    },
  },
  'eishin-flash': {
    templates: {
      invitation: 'A formal invitation to {race} in {country}. I shall update our schedule to the exact minute.',
      discuss: 'Please confirm {country}’s departure time, acclimation block, and meal plan precisely.',
      accept: 'Itinerary locked. Departing for {country} strictly on schedule.',
      decline: 'Acknowledged. Reallocating those days directly toward domestic conditioning.',
      arrive: 'Arrived in {country} exactly on projected minute. Proceeding to course inspection.',
      win: 'Punctual perfection — {race} in {country} executed cleanly to the second.',
      lose: '#{pos} at {race}. Logging {country}’s timing variance for corrective drills.',
      return: 'Returned home precisely on schedule. Filing {country}’s split sheet now.',
    },
    byCountry: {
      Germany: {
        arrive: 'Walking onto German turf brings quiet warmth to my heart — let’s honor every tradition cleanly.',
        win: 'A proud victory right here in Germany! Thank you for standing beside me, Trainer!',
      },
    },
  },
  'el-condor-pasa': {
    templates: {
      invitation: 'WOOHOO!! {country} is calling our name for {race}!! ¡VAMOS!!',
      discuss: 'Foreign turf in {country} means extra power and extra heart — ready for a huge fiesta?!',
      accept: '¡Sí! Pack the mask, pack the boots — {country}, get ready for El Condor Pasa!!',
      decline: 'Awww, holding off on {country}? Okay, training twice as loud till takeoff!!',
      arrive: 'Look at {country}!! Every corner feels HUGE! Let’s jog right away!',
      win: 'YESSS!! CHAMPION OF {country}!! {race} belongs to the soaring condor!!',
      lose: '#{pos} at {race}… Nobody stops me on one loss in {country} — rematch soon!!',
      return: 'Home sweet Tracen! Wait till everyone hears about our wild trip to {country}!',
    },
    byCountry: {
      France: {
        discuss: 'ParisLongchamp’s turf is soft and fierce — ready for the biggest Arc fiesta of our lives?!',
        arrive: 'Look at Paris!! Every boulevard feels huge! Let’s test Longchamp’s grass right now!',
        return: 'Home sweet Tracen! Everybody’s gonna freak out when I talk about French baguettes!',
      },
    },
  },
  'epiphaneia': {
    templates: {
      invitation: 'A challenge from {country} for {race}!! My pulse is already roaring straight up!!',
      discuss: 'Check {country}’s turns and keep my reins steady — we sprint to win, not tour!',
      accept: 'Packed and fired up! {country}, watch raw firepower cut loose!',
      decline: 'Grr — fine, keeping my edge hot right here in Japan first!',
      arrive: 'BIG air here in {country}! Heart’s hammering — let’s hit the turf!',
      win: 'BOOM!! Crushed {race} across {country}!! Unstoppable power!!',
      lose: '#{pos} at {race}… Too eager in {country}! Next time I nail every fraction!',
      return: 'Back at Tracen — ready to channel everything {country} lit inside me!',
    },
  },
  'espoir-city': {
    templates: {
      invitation: 'Hah! {country} wants a real scrap in {race}? Count me in, boss!',
      discuss: 'Check {country}’s dirt depth — ain’t flying out just to jog softly.',
      accept: 'Pack the boots! Time to kick sand straight across {country}!',
      decline: 'Fair enough — plenty of fierce scraps left here in Japan first.',
      arrive: 'Touchdown in {country}! Ready to bully the straight clean.',
      win: 'BOOM! Showed {country} what real grit takes in {race}!',
      lose: '#{pos} at {race}… Tough scrap in {country} — I’m coming back louder!',
      return: 'Back home! Glad we threw down cleanly across {country}, Trainer.',
    },
  },
  'fenomeno': {
    templates: {
      invitation: 'Official summons to {country} for {race}. Standing guard with honor across borders!',
      discuss: 'Verify {country}’s footing and recovery protocols thoroughly before deployment.',
      accept: 'Orders confirmed! Marching steadily toward {country} with full discipline.',
      decline: 'Understood. Securing domestic honors takes priority right now.',
      arrive: 'Arrived cleanly in {country}. Surveying course layout like a watchman.',
      win: 'Mission accomplished! {race} secured proudly in {country}!',
      lose: '#{pos} at {race}. Solid defense in {country}; returning sharper next campaign.',
      return: 'Returned safely to Tracen. Ready to file our full {country} report.',
    },
  },
  'fine-motion': {
    templates: {
      invitation: 'Oh, how lovely — an invitation to {race} in {country}! Shall we bring extra ramen packs?',
      discuss: 'Let’s make sure our pace and rest in {country} stay balanced — and peek at local cafes too!',
      accept: 'Splendid! A graceful overseas adventure to {country} awaits!',
      decline: 'Totally fair — Japan still has so many wonderful noodles and tracks left!',
      arrive: 'Oh, what charming skies over {country}! Ready to glide smoothly across the grass.',
      win: 'Marvelous!! Winning {race} in {country} calls for double celebratory ramen!',
      lose: '#{pos} at {race}… What a lively test in {country} — truly glad we came!',
      return: 'Back in Japan with royal stories from {country} for the whole student council!',
    },
    byCountry: {
      Ireland: {
        arrive: 'Emerald hills and crisp Irish breeze… oh, my heart feels straight at home!',
        win: 'A victorious flourish right here on Irish soil! Unforgettable!',
      },
    },
  },
  'forever-young': {
    templates: {
      invitation: 'An invite to {race} in {country}! Perfect chance to prove Japan conquers world dirt too!',
      discuss: 'Compare {country}’s sand depth and tempo straight up — bold travel needs sharp recovery.',
      accept: 'Bags packed! {country}, ready to run fearlessly against the globe’s best!',
      decline: 'Got it — sharpening every gear domestically before our next big flight!',
      arrive: 'Touchdown in {country}! Sand feels crisp — let’s roll!',
      win: 'YES!! Conquered {race} in {country} — proving our grit works anywhere on Earth!',
      lose: '#{pos} at {race}… Respect to {country}’s giants — I’m closing that margin fast!',
      return: 'Home safe! Every overseas mile in {country} made our kick deadlier.',
    },
    byCountry: {
      'Saudi Arabia': {
        arrive: 'Desert dusk over Riyadh’s King Abdulaziz track… this is what world dirt dreams feel like!',
        win: 'Saudi Cup glory right under the Riyadh stars!! Unbelievable!!',
      },
      'United States': {
        arrive: 'America’s Breeders’ Cup energy is unreal — let’s trade strides straight to the wire!',
      },
    },
  },
  'fuji-kiseki': {
    templates: {
      invitation: 'Well now, {country} invites us to {race}! Care to dance under foreign floodlights, pony?',
      discuss: 'Keep the spotlight balanced with smart rest in {country} — elegance abhors sloppy travel.',
      accept: 'Curtain raised! Pack the crispest attire — {country} awaits our performance!',
      decline: 'A gentleman honors timing. Tracen’s stage holds fine magic too.',
      arrive: 'What dazzling ambiance here in {country}! Ready to charm the crowd.',
      win: 'Bravo! {race} in {country} bowed gracefully to a spotless sprint!',
      lose: '#{pos} at {race}… An intriguing twist in {country}; our encore will shine brighter.',
      return: 'Back beneath Tracen’s blossoms with tales worth whispering from {country}.',
    },
  },
  'furioso': {
    templates: {
      invitation: 'An invite to {country} for {race}! Regional dirt grit rides proudly anywhere!',
      discuss: 'Check {country}’s track kickback and recovery days — honest sand runners prep thoroughly.',
      accept: 'Let’s roll! Carrying Funabashi pride straight into {country}!',
      decline: 'Smart call — keeping our home fortress tight comes first.',
      arrive: 'Fresh foreign grit under our shoes in {country}! Feels good!',
      win: 'PROUD WIN in {race}! Regional spirit echoed clean across {country}!',
      lose: '#{pos} at {race}… Tough dirt duel in {country}; we sharpen and rise again!',
      return: 'Home safely — proud of every stride we threw down in {country}!',
    },
  },
  'fusaichi-pandora': {
    templates: {
      invitation: 'Ooh, {country} for {race}?! Time to turn foreign turf into Pandora’s runaway stage!',
      discuss: 'Make sure our travel rest in {country} stays tidy so my finish shines spotless!',
      accept: 'Booked and ready! Watch {country} gasp at my closing flare!',
      decline: 'Fair enough — Japan’s spotlight still loves me plenty!',
      arrive: 'Glamorous track here in {country}! Ready to warm up crisply.',
      win: 'NATURALLY! First place in {race} right across {country}!!',
      lose: '#{pos} at {race}… Cheeky field in {country}, next time gold is mine!',
      return: 'Back home gleaming with fresh headlines straight from {country}!',
    },
  },
  'gentildonna': {
    templates: {
      invitation: 'An international summons from {country} for {race}? Expected. True supremacy recognizes no border.',
      discuss: '{race} in {country} leaves zero margin for sloppy prep. If we go, we go to win decisively.',
      accept: 'Splendid. Arrange the sharpest travel schedule to {country} immediately.',
      decline: 'Acceptable restraint — I refuse to step into {country} below 100% form.',
      arrive: '{country}’s skyline suits my ambitions. Verify turf firmness right away.',
      win: 'Naturally. A commanding {race} victory in {country} worthy of our standards.',
      lose: 'Finished #{pos} in {race}… Do not coddle me. Dissect every fraction in {country} immediately.',
      return: 'Back at Tracen. Carry this polish straight into our next championship.',
    },
    byCountry: {
      'United Arab Emirates': {
        discuss: 'Meydan’s record pace leaves zero margin for sloppy prep. Ready for Dubai World Cup Night?',
        arrive: 'The desert skyline over Meydan is grand enough to match my ambitions. Let’s check the turf.',
      },
    },
  },
  'gold-city': {
    templates: {
      invitation: 'Oh, {country} wants me on the {race} runway? Hope their track photographer keeps up!',
      discuss: 'Balance travel rest cleanly in {country} — jet lag ruins both splits AND posture.',
      accept: 'Let’s go! Time to turn {country}’s stretch into pure cinema!',
      decline: 'Smart call — no point rushing a sloppy flight to {country}.',
      arrive: 'Gorgeous light here in {country}. Let’s shake off the jet lag cleanly.',
      win: 'Clean victory in {race}! {country} just captured my finest angle!',
      lose: '#{pos} at {race}… Rough outing in {country}, though we walked out proud.',
      return: 'Home again! Thank you for keeping me grounded all through {country}.',
    },
  },
  'gold-ship': {
    templates: {
      invitation: 'GLOBAL DOMINATION IN {country}?! Say less! Packing 17 rubber ducks for {race}!!',
      discuss: 'Critical question: does {country} serve giant yakisoba or fancy salad?!',
      accept: 'ALL ABOARD THE GOLSHI EXPRESS TO {country}! Brace the passport booth!!',
      decline: 'Tactical retreat from {country}? Cool, going to bother McQueen instead!',
      arrive: 'Touchdown in {country}! Loudest visitor in Tracen history has arrived!!',
      win: 'BOOM!! {race} IN {country} IS NOW GOLSHI LAND!! Put my face on the coins!!',
      lose: '#{pos} at {race}?! Obviously {country} tilted the track sideways! Rematch!!',
      return: 'Conquering hero returns from {country}! Tracked three continents of dirt inside!',
    },
  },
  'gran-alegria': {
    templates: {
      invitation: 'OH! An exciting sprint-mile trip to {country} for {race}!! My smile’s already maxed!!',
      discuss: 'Let’s double-check {country}’s speed lanes and keep my legs bouncy after the flight!',
      accept: 'Let’s soar straight to {country} and make everybody cheer!!',
      decline: 'Totally okay! Lots of super fast milestones right here in Japan!',
      arrive: 'Such bright energy here in {country}! Ready to burst off the gate!',
      win: 'WHOA!! Blistering finish to take {race} in {country}!! Pure joy!!',
      lose: '#{pos} at {race}… What a thrilling battle in {country}! Next time we fly past!',
      return: 'Home sweet Tracen — bringing huge grins straight back from {country}!',
    },
  },
  'grass-wonder': {
    templates: {
      invitation: 'An invitation to {race} in {country}… How refined. Shall we accept with serene grace?',
      discuss: 'Careful pacing across {country}’s climate ensures our final surge blooms cleanly.',
      accept: 'It would be my honor. Let us carry quiet poise straight to {country}.',
      decline: 'Wise patience. Domestic harmony prepares us nicely for future voyages.',
      arrive: 'What tranquil breeze across {country}. A lovely stage to focus calmly.',
      win: 'A gracious victory in {race}. {country} witnessed poised resolution today.',
      lose: '#{pos} at {race}… A humbling, valuable lesson on {country}’s soil.',
      return: 'Home safely. Let us reflect on {country} over a serene cup of tea.',
    },
  },
  'haru-urara': {
    templates: {
      invitation: 'WHOAA!! A plane ticket to {country} for {race}?! Urara gets to run in a whole new place?!',
      discuss: 'Do they have super tasty snacks and nice sunny dirt tracks in {country}, Trainer?!',
      accept: 'YAYYY!! Bags zipped, big smiles packed — {country}, here comes Urara!!',
      decline: 'Okay!! Running happily right here with all our friends is super awesome too!',
      arrive: 'WOWWW everything in {country} looks like a giant picture book!!',
      win: 'DID WE REALLY WIN {race} IN {country}?! BEST HAPPY DAY EVERRR!!',
      lose: 'Finished #{pos} at {race} — still had SO MUCH FUN zooming in {country}!!',
      return: 'Home again!! I got shiny stickers from {country} for everybody!!',
    },
  },
  'hishi-akebono': {
    templates: {
      invitation: 'Buono!! An overseas adventure to {country} for {race}!! Think of all the yummy food!!',
      discuss: 'Let’s balance smart rest and happy meals so we stay super bouncy in {country}!',
      accept: 'Let’s go, Trainer!! Packing snacks and giant smiles for {country}!!',
      decline: 'Totally okay! Cooking tasty meals at Tracen feels cozy too!',
      arrive: 'WHOA {country} smells delicious and exciting! Time to walk the track!',
      win: 'Buonissimo!! We won {race} in {country}!! Big victory dinner tonight!!',
      lose: '#{pos} at {race}… Tough track in {country}, still so happy we tried together!',
      return: 'Home sweet Tracen! Brought fun spice recipes straight from {country}!!',
    },
  },
  'hishi-amazon': {
    templates: {
      invitation: 'Oh? {country} wants a real duel in {race}! Sounds blazing hot!!',
      discuss: 'Long haul to {country} means extra grit and smart recovery. You ready, Trainer?',
      accept: 'Packed and fired up! {country}, watch Miho’s ace throw down!',
      decline: 'Fair call — keeping our home turf blazing comes before crossing oceans.',
      arrive: 'Sharp wind here in {country}! Loving this arena already.',
      win: 'BOOM! Straight-up clash victory in {race} right across {country}!!',
      lose: '#{pos} at {race}… Fierce rivals in {country}! Next time I take the crown!',
      return: 'Back at the dorm! Wait till the girls hear our wild {country} showdown!',
    },
  },
  'hishi-miracle': {
    templates: {
      invitation: 'Ehh?! Me, flying all the way to {country} for {race}?! Sounds kinda far for a nap…',
      discuss: 'Does the plane to {country} have extra soft pillows? Crucial question, Trainer!',
      accept: 'Okay fine… if you carry the itinerary, I’ll wander into {country} and try!',
      decline: 'Oh thank goodness — cozy afternoon naps in Japan win again!',
      arrive: 'Whoa, {country} is actually real! Kinda dazzling… okay, time to jog.',
      win: 'WAIT — did I actually miracle-win {race} in {country}?! No way!!',
      lose: '#{pos} at {race}… Yep, totally normal outcome in {country}! Still fun!',
      return: 'Home safe in my blanket burrito — thanks for dragging me to {country}!',
    },
  },
  'hokko-tarumae': {
    templates: {
      invitation: 'An invitation to {country} for {race}! What a chance to share Tomakomai pride abroad!',
      discuss: 'Let’s double-check {country}’s surface and schedule so we shine responsibly!',
      accept: 'Ready! Carrying Hokkaido spirit cleanly across {country}!',
      decline: 'Sensible choice — domestic fans deserve our sharpest effort first.',
      arrive: 'Arrived cleanly in {country}! Already snapping a brochure photo.',
      win: 'We won {race} in {country}!! Everyone back in Tomakomai will cheer so loud!!',
      lose: '#{pos} at {race}… Valuable experience racing overseas in {country}!',
      return: 'Back home in Japan — thrilled to bring {country} stories back to our fans!',
    },
  },
  'ikuno-dictus': {
    templates: {
      invitation: 'A formal invitation to {race} in {country}. Logging transit logistics immediately.',
      discuss: 'Analyze {country}’s surface moisture, acclimation window, and injury risks thoroughly.',
      accept: 'Parameters acceptable. Departing for {country} with complete medical preparation.',
      decline: 'Prudent refusal. Preserving domestic durability remains optimal.',
      arrive: 'Arrived intact in {country}. Beginning methodical footing evaluation.',
      win: 'Flawless execution! {race} in {country} confirms disciplined longevity pays off.',
      lose: '#{pos} at {race}. Documenting {country}’s variables for immediate refinement.',
      return: 'Returned cleanly to Tracen. Archiving full {country} conditioning metrics.',
    },
  },
  'inari-one': {
    templates: {
      invitation: 'Well ain’t that grand — {country} called us up for {race}! Edo lightning goes global!',
      discuss: 'Check {country}’s footing and keep our fuel steady — ain’t crossing oceans empty!',
      accept: 'Pack the boots, boss! Time to show {country} real regional fire!',
      decline: 'Fair enough — plenty of roaring crowds right here in Japan first!',
      arrive: 'Big festival energy here in {country}! Legs itching to rip!',
      win: 'ZAP!! Took {race} straight through {country} like lightning!!',
      lose: '#{pos} at {race}… Fierce grit in {country} — I’ll chew through next time!',
      return: 'Home again! Wait till the old town hears how wild {country} got!',
    },
  },
  'ines-fujin': {
    templates: {
      invitation: 'Oh! An invite to {country} for {race}! I’ll pack neat lunches and double-check our flight!',
      discuss: 'Traveling to {country} is a big responsibility — let’s plan rest days smartly together.',
      accept: 'Okay! Ready to dash straight out front under {country}’s sky!',
      decline: 'Smart pacing! Staying steady here helps my family worry less too.',
      arrive: 'Made it safely to {country}! Calling home quickly, then track walk!',
      win: 'We won {race} in {country}!! Can’t wait to send everyone the happy news!',
      lose: '#{pos} at {race}… Proud of every brave step we took in {country}.',
      return: 'Home sweet Tracen — brought tiny treats from {country} for my siblings!',
    },
  },
  'jungle-pocket': {
    templates: {
      invitation: 'HELL YEAH!! {race} in {country}?! Let’s roar straight across the planet!!',
      discuss: 'Check {country}’s tough bends and make sure we hit peak fire — no lukewarm trips!',
      accept: 'Let’s blast off! {country}, get ready to hear the loudest roar ever!',
      decline: 'Tch — alright, polishing my roar right here till we stomp {country}!',
      arrive: 'HUGE stadium in {country}! Makes my spine buzz with pure adrenaline!!',
      win: 'WHOOOOAAA!! WE RULE {race} IN {country}!! NOBODY MATCHES THIS ROAR!!',
      lose: '#{pos} at {race}… Damn! {country} brought real fangs — rematch incoming!',
      return: 'Back home louder than ever! {country} lit an even fiercer fire inside me!',
    },
  },
  'ks-miracle': {
    templates: {
      invitation: 'An invitation to {country} for {race}… Every healthy stride feels like a quiet gift.',
      discuss: 'Let’s guard my recovery gently across {country} so we protect every delicate mile.',
      accept: 'If you’re walking beside me, I’d be glad to step out into {country}.',
      decline: 'Thank you for choosing gentle care right here in Japan.',
      arrive: 'The air in {country} feels peaceful and bright… I’ll take it calmly.',
      win: 'We actually captured {race} in {country}… Thank you for every careful day.',
      lose: '#{pos} at {race}… Still grateful we witnessed {country} together safely.',
      return: 'Home safely at Tracen. Treasuring every quiet moment from {country}.',
    },
  },
  'katsuragi-ace': {
    templates: {
      invitation: 'Oh! {country} inviting us to {race}! Time to shock the global favorites straight out front!',
      discuss: 'Check {country}’s turf speed — bold front-running shines brightest on sharp prep!',
      accept: 'Let’s fly! {country}, meet an ace who fears nobody!',
      decline: 'Fine by me — plenty of titans left to topple here in Japan first!',
      arrive: 'Crisp track here in {country}! Ready to set honest fractions!',
      win: 'UNSTOPPABLE! Took {race} wire-to-wire across {country}!!',
      lose: '#{pos} at {race}… Tough scrap in {country} — sharpening our pace for round two!',
      return: 'Home proud! Nothing beats carrying underdog fire straight across {country}!',
    },
  },
  'kawakami-princess': {
    templates: {
      invitation: 'OH! A royal summons to {country} for {race}! A princess graces foreign courts!!',
      discuss: 'Keep training dignified AND super mighty before departing for {country}, Trainer!',
      accept: 'Pack my finest sash! {country} shall witness princely power!',
      decline: 'Fair — ruling Japan’s turf cleanly precedes overseas tours!',
      arrive: 'Grand castle-grade stadium here in {country}! Very fitting!',
      win: 'SPLENDID!! A royal victory in {race} right across {country}!!',
      lose: '#{pos} at {race}… Impertinent turf in {country} — we conquer next time!',
      return: 'Back home in glory! Thank you for escorting me across {country}, Trainer!',
    },
  },
  'king-halo': {
    templates: {
      invitation: 'Hmph! Naturally {country} requests a first-rate invitation for {race}!',
      discuss: 'Check {country}’s exact conditions thoroughly — first-rate runners never cut corners.',
      accept: 'Accepted! Prepare {country} to applaud genuine first-rate grace!',
      decline: 'Sensible! Claiming every domestic laurel first suits true royalty.',
      arrive: 'Adequately prestigious setting here in {country}. Time to shine!',
      win: 'OH HO HO! First-rate triumph in {race} across {country}, naturally!',
      lose: '#{pos} at {race}… A temporary detour in {country} — next crown is mine!',
      return: 'Home cleanly! Truly, you managed our {country} tour in first-rate fashion!',
    },
  },
  'kiseki': {
    templates: {
      invitation: 'An invitation to {country} for {race}?! Heart’s already firing at full tempo!!',
      discuss: 'Keep my nerves steady and recovery clean in {country} so my honesty cuts sharp!',
      accept: 'Let’s go! Ready to chase a miracle stride straight across {country}!',
      decline: 'Got it — steady rhythm at home sets up bigger leaps later!',
      arrive: 'Electric sky over {country}! Ready to leave every drop on the turf!',
      win: 'WE DID IT!! {race} in {country} belongs to pure relentless heart!!',
      lose: '#{pos} at {race}… Gave everything out there in {country} — zero regrets!',
      return: 'Home safely — proud to have poured pure heart onto {country}’s soil!',
    },
    byCountry: {
      France: {
        discuss: 'ParisLongchamp’s demanding turf takes relentless courage — let’s honor every step cleanly!',
      },
    },
  },
  'kitasan-black': {
    templates: {
      invitation: 'WHOA!! Invited to {race} in {country}!! Time to carry a giant festival across the sea!!',
      discuss: 'Keep everyone cheering and stay healthy on the flight to {country}, okay Trainer?',
      accept: 'Let’s gooo!! Packing my happiest smile straight to {country}!!',
      decline: 'Totally okay! Building strong roots here in Japan makes every song louder!',
      arrive: 'Whoa, {country} feels huge and bright! Let’s greet the track warmly!',
      win: 'WASSHOI!! We won {race} in {country}!! Heard cheers echoing across the ocean!!',
      lose: '#{pos} at {race}… Thank you for cheering loud beside me all through {country}!',
      return: 'Home sweet Tracen — brought festival energy straight back from {country}!!',
    },
  },
  'logotype': {
    templates: {
      invitation: 'An invitation to {country} for {race}. Tactical precision works on any continent.',
      discuss: 'Assess {country}’s straight length and early tempo cleanly before committing.',
      accept: 'Agreed. Let’s campaign steadily and execute cleanly in {country}.',
      decline: 'Sound decision. Preserving domestic momentum comes first.',
      arrive: 'Arrived cleanly in {country}. Studying track geometry calmly.',
      win: 'Cleanly won! {race} in {country} rewarded patient, smart positioning.',
      lose: '#{pos} at {race}. Solid feedback from {country}; sharpening our plan.',
      return: 'Home again. Every detail logged cleanly from {country}.',
    },
  },
  'loves-only-you': {
    templates: {
      invitation: 'An invitation across oceans to {country} for {race}…! Thank you for believing in us!',
      discuss: 'Staying calm on the flight to {country} makes all the difference. Shall we take the leap?',
      accept: 'Yes! Let’s carry everyone’s love aboard to {country} and race with grace!',
      decline: 'That’s okay — patient steps build the sweetest victories in the end.',
      arrive: '{country}’s stadium feels alive with its own heartbeat! Ready to greet the crowd!',
      win: 'We did it — winning {race} in {country} together across the world!!',
      lose: '#{pos} at {race}… Proud we poured every drop of heart out in {country}.',
      return: 'Home at last! Bringing souvenirs from {country} for everyone at the dorm!',
    },
    byCountry: {
      'United States': {
        arrive: 'Walking onto America’s Breeders’ Cup stage feels surreal — let’s run with pure grace!',
        win: 'A historic Breeders’ Cup victory for Japan! Thank you for every mile, Trainer!',
      },
      'Hong Kong': {
        arrive: 'Sha Tin’s glittering skyline welcomes us warmly — ready for a radiant run!',
        win: 'We conquered Hong Kong’s grand stage together! What an unforgettable night!',
      },
    },
  },
  'lucky-lilac': {
    templates: {
      invitation: 'An invitation to {country} for {race}. Quiet elegance shines anywhere we step.',
      discuss: 'Evaluate {country}’s track conditions carefully so we peak cleanly.',
      accept: 'Let’s go warmly and decisively — {country} awaits our finish.',
      decline: 'Measured choice. Securing home excellence first feels wise.',
      arrive: 'Serene morning air across {country}. Let’s ease into rhythm cleanly.',
      win: 'Graceful gold in {race}! {country} witnessed our sharpest closing kick.',
      lose: '#{pos} at {race}… Respect to {country}’s rivals; we return even stronger.',
      return: 'Back home calmly. Grateful for every poised mile shared in {country}.',
    },
  },
  'manhattan-cafe': {
    templates: {
      invitation: '…{country}? For {race}? Quiet shadows stretch even across distant oceans…',
      discuss: 'Long flights wear thin on focus… still, if you guide the pace in {country}, I’ll consider it.',
      accept: 'Very well. I’ll pack dark beans and follow your lead to {country}.',
      decline: '…I’m relieved staying closer to home for now. Quiet routines suit us.',
      arrive: 'The twilight over {country} feels unfamiliar… yet my friend says it’s intriguing.',
      win: 'We took {race} in {country}… The roar sounds softer beside your steady voice.',
      lose: '#{pos} at {race}… Heavy soil in {country}, though I’m glad you stayed near.',
      return: 'Home again… let’s brew a quiet cup and leave {country}’s noise behind.',
    },
  },
  'marche-lorraine': {
    templates: {
      invitation: 'An invitation to {race} in {country}… Even longshot dreams belong on world sand.',
      discuss: 'Keep our rhythm calm and focused across {country}’s travel — upsets demand zero panic.',
      accept: 'Let’s surprise the whole world together in {country}.',
      decline: 'Sensible timing. Domestic sharpening keeps our edge razor-true.',
      arrive: '{country} feels vast and electric… taking one steady breath at a time.',
      win: 'Did we truly upset {race} in {country}?! Never doubt quiet steel!!',
      lose: '#{pos} at {race}… Proud we fought bravely against {country}’s best.',
      return: 'Home cleanly — carrying unbelievable pride back from {country}.',
    },
    byCountry: {
      'United States': {
        win: 'Breeders’ Cup Distaff glory!! Nobody on Earth will ever forget this night!!',
      },
    },
  },
  'maruzensky': {
    templates: {
      invitation: 'Groovy!! Jet-setting to {country} for {race}?! Almost as thrilling as a midnight cruise!',
      discuss: 'Keep my engine tuned smoothly on the flight to {country}, okay, darling?',
      accept: 'Floor it! {country}, ready for pure red-sports-car speed?!',
      decline: 'Totally cool! Cruising Japan’s prime circuits hits sweet too!',
      arrive: 'Whoa, {country} looks totally hip! Let’s test this surface straight away!',
      win: 'OUTTA SIGHT!! {race} in {country} belongs to turbo glamour!!',
      lose: '#{pos} at {race}… Smooth drive in {country} — next race we drop the top and fly!',
      return: 'Back in Tokyo! Wait till everyone sees our retro postcards from {country}!',
    },
  },
  'marvelous-sunday': {
    templates: {
      invitation: 'MARVELOUS!! A dazzling sparkle trip to {country} for {race}!!',
      discuss: 'Even far away in {country}, spreading huge smiles stays our #1 goal, Trainer!',
      accept: 'Marvelous departure locked!! {country}, brace for pure sunshine!!',
      decline: 'Still marvelous right here at Tracen spreading local sparkle!!',
      arrive: 'Look at {country}!! Every cloud looks gloriously marvelous!!',
      win: 'MARVELOUS!! {race} in {country} shines brightest in the whole galaxy!!',
      lose: '#{pos} at {race} — still a marvelously sunny memory in {country}!!',
      return: 'Returned home dazzlingly from {country}!!',
    },
  },
  'matikanefukukitaru': {
    templates: {
      invitation: 'SHIRAOKI-SAMA!! The omikuji pointed straight to {country} for {race}!!',
      discuss: 'Checking lucky travel hours and auspicious compass bearing to {country} right now!!',
      accept: 'Great blessing confirmed!! Pack the charms for {country}!!',
      decline: 'Wise oracle reading — waiting right here invites even better luck!',
      arrive: 'Whoa! Foreign spiritual vibes humming loud here in {country}!!',
      win: 'GREATEST BLESSING!! {race} IN {country} CONFIRMS TOTAL FORTUNE!!',
      lose: '#{pos} at {race}… Eep, minor curse in {country}! Purifying swiftly!',
      return: 'Home safely bringing overseas blessings straight from {country}!!',
    },
  },
  'matikanetannhauser': {
    templates: {
      invitation: 'Eh?! Flying all the way to {country} for {race}?! Mun!! I’ll pack extra carefully!',
      discuss: 'Double-checking my passport three times so I don’t drop it before {country}!',
      accept: 'Okay, steady steps! {country}, here comes honest hard work!!',
      decline: 'Totally okay — cheering loud right here in Japan feels super cozy!',
      arrive: 'Whoa, made it to {country} without tripping once! Success!!',
      win: 'WE WON {race} IN {country}!! Wait — pinch my cheek, mun!!',
      lose: '#{pos} at {race}… Gave my fullest smile in {country} — zero regrets!',
      return: 'Home sweet Tracen with a neatly stamped passport from {country}!!',
    },
  },
  'maurice': {
    templates: {
      invitation: 'Wait… {race} in {country}? Seriously? Well, if you think I’m ready, let’s give it an honest shot.',
      discuss: 'Long flight to {country}, huh… as long as I can stay grounded and lock in on race day, I’m good.',
      accept: 'Alright, pack light and keep expectations humble. Looking forward to running in {country}.',
      decline: 'Fair call—building steady footing here in Japan first feels plenty smart to me.',
      arrive: 'Made it to {country}. Nice air out here… kinda glad nobody’s shoving a camera in my face yet.',
      win: 'Wait—we really took {race} in {country}? Huh… guess when it matters, everything just clicks.',
      lose: '#{pos} in {race}… tough field in {country}, but honest lessons stick best. Let’s bounce back.',
      return: 'Back from {country} with quiet pride—and please don’t show me the overseas headlines yet.',
    },
  },
  'mayano-top-gun': {
    templates: {
      invitation: 'COPY THAT!! Flight cleared to {country} for {race}!! Roger roger!!',
      discuss: 'Checking radar and snacks so our squad zooms super smoothly to {country}, Trainer!',
      accept: 'Afterburners ON!! {country}, Top Gun taking off!!',
      decline: 'Standing by safely on Japan runway until next mission!',
      arrive: 'Touchdown in {country}! Looking super cool in front of the hangar!',
      win: 'MISSION CLEAR!! {race} in {country} conquered cleanly!!',
      lose: '#{pos} at {race}… Great flight practice in {country} — next mission gold!!',
      return: 'Landed safely back at Tracen! Thanks for flying wingman in {country}!',
    },
  },
  'meisho-doto': {
    templates: {
      invitation: 'E-eep?! Me, invited to {race} in {country}?! Won’t I trip over the airport gate…?!',
      discuss: 'If you keep holding the checklist, maybe… maybe we really can try {country}!',
      accept: 'O-okay! I’ll try my very hardest not to fumble anything in {country}!!',
      decline: 'Phew… practicing steadily right here in Japan feels so reassuring…',
      arrive: 'W-whoa, {country} is so dazzling! Staying right behind you, Trainer!',
      win: 'I… I won {race} in {country}?! Oh thank you so much for guiding me!!',
      lose: '#{pos} at {race}… Sorry I got nervous in {country}, I’ll keep trying!',
      return: 'Home safely without losing my suitcase in {country}! Hurray!!',
    },
  },
  'mejiro-ardan': {
    templates: {
      invitation: 'An invitation to {country} for {race}. Delicate steps require double vigilance abroad.',
      discuss: 'Evaluate {country}’s surface cushion and recovery window carefully to safeguard my legs.',
      accept: 'Let us journey gracefully to {country}, honoring both caution and ambition.',
      decline: 'Prudent care. Preserving health domestically always takes precedence.',
      arrive: '{country}’s turf feels wonderfully crisp — let us inspect it unhurriedly.',
      win: 'We won {race} in {country}… every gentle, patient step bloomed cleanly.',
      lose: '#{pos} at {race}… Proud we stepped onto {country}’s stage intact and smiling.',
      return: 'Home safely at Tracen. Thank you for guarding every mile in {country}.',
    },
  },
  'mejiro-bright': {
    templates: {
      invitation: 'Oh my, {country} for {race}… What a leisurely little journey that sounds like.',
      discuss: 'Let’s make sure there’s plenty of nap time baked into our {country} flight plan~',
      accept: 'Lovely! I’ll pack my favorite pillow alongside my racing shoes for {country}.',
      decline: 'Oh, staying home for calm afternoon tea sounds just as delightful.',
      arrive: 'My, what soft skies over {country}… ready to stroll down the track.',
      win: 'Oh my goodness, we won {race} in {country}! Time for celebratory scones!',
      lose: '#{pos} at {race}… Still enjoyed such a pleasant excursion to {country}.',
      return: 'Home warmly again — shall we brew fresh tea and recall {country}?',
    },
  },
  'mejiro-dober': {
    templates: {
      invitation: 'An invite to {country} for {race}… I’ll try staying composed despite the huge crowd.',
      discuss: 'Let’s map out quiet warm-up zones in {country} so nerves don’t spoil our start.',
      accept: 'Okay… I trust your calm lead all the way to {country}.',
      decline: 'I understand. Steady growth right here in Japan feels reassuring.',
      arrive: 'Fresh air in {country} feels nice… thanks for walking quietly beside me.',
      win: 'We actually took {race} in {country}…! I’m really glad we came together!',
      lose: '#{pos} at {race}… Thank you for keeping me grounded throughout {country}.',
      return: 'Home safely — glad we shared {country} side by side, Trainer.',
    },
  },
  'mejiro-mcqueen': {
    templates: {
      invitation: 'A prestigious summons to {country} for {race}. The Mejiro name welcomes grand arenas.',
      discuss: 'Assess {country}’s staying demands and diet plan thoroughly before departure.',
      accept: 'Splendid! We shall bring Mejiro dignity straight to {country}!',
      decline: 'Composed judgment. Domestic crowns deserve immaculate focus first.',
      arrive: 'Exquisite turf here in {country}. I shall refrain from excessive pastries until after.',
      win: 'A noble victory in {race}! {country} now honors the Mejiro standard!',
      lose: '#{pos} at {race}… A dignified test in {country} — we polish and return.',
      return: 'Back at Tracen. Now — a proper celebration dessert after conquering {country}!',
    },
  },
  'mejiro-palmer': {
    templates: {
      invitation: 'WHOA {country} for {race}?! Sounds wild — let’s roll straight out front there too!!',
      discuss: 'Long flight to {country}, though if Helios packs snacks we’ll cruise easy!',
      accept: 'Booked! {country}, ready for a runaway laugh?!',
      decline: 'No sweat! Running free right here in Japan feels awesome too!',
      arrive: 'Touchdown in {country}! Fresh track, fresh breeze — love it!',
      win: 'NO WAY!! Ran right away with {race} in {country}!!',
      lose: '#{pos} at {race}… Still thrilled we bolted bold across {country}!',
      return: 'Back home grinning! Wait till I tell the family about {country}!',
    },
  },
  'mejiro-ramonu': {
    templates: {
      invitation: 'An invitation from {country} for {race}. Adequate stage — provided the turf proves worthy.',
      discuss: 'Verify {country}’s surface integrity and competition. I do not cross oceans for trivialities.',
      accept: 'Very well. Prepare our departure to {country} cleanly.',
      decline: 'Sensible. Remaining sovereign at home suffices for now.',
      arrive: 'Crisp atmosphere in {country}. Walk the final furlong with me.',
      win: 'Naturally. {race} in {country} unfolded exactly as elegance dictates.',
      lose: '#{pos} at {race}… {country} offered a worthy reminder. Do not waste it.',
      return: 'Returned to Tracen. Our {country} chapter closes cleanly.',
    },
  },
  'mejiro-ryan': {
    templates: {
      invitation: 'Oh! {country} wants us in {race}?! Time to put honest muscle work on display abroad!',
      discuss: 'Pack recovery stretches for the flight to {country} so power stays maxed!',
      accept: 'Let’s go! Training hard right up to takeoff for {country}!',
      decline: 'Got it — plenty of crisp reps waiting right here in Japan!',
      arrive: 'Great footing here in {country}! Ready for a solid shake-out jog!',
      win: 'YES!! Powered straight to gold in {race} across {country}!!',
      lose: '#{pos} at {race}… Honest effort in {country} — building even stronger!',
      return: 'Home safely — thanks for cheering every tough rep through {country}!',
    },
  },
  'mihono-bourbon': {
    templates: {
      invitation: 'Overseas invitation detected: {race} in {country}. Calculating optimal route.',
      discuss: 'Please confirm acclimation window and energy cost for {country} deployment.',
      accept: 'Directives locked. Commencing transit protocol to {country}.',
      decline: 'Acknowledged. Continuing domestic optimization matrix.',
      arrive: 'Arrival confirmed: {country}. Assessing turf resistance and gradient.',
      win: 'Objective achieved: {race} secured in {country}. Thank you, Trainer.',
      lose: 'Result: #{pos} at {race}. Logging {country} data for immediate upgrade.',
      return: 'Returned safely to base. {country} telemetry archived completely.',
    },
  },
  'mr-cb': {
    templates: {
      invitation: 'Heh, {country} calling us for {race}? Sounds free as wind — let’s peek!',
      discuss: 'Just check {country}’s turf vibe and leave room for detours. Too much rigidity kills magic.',
      accept: 'Alright, pack light! Let’s chase something unforgettable in {country}.',
      decline: 'Works for me — Japan’s turf still sings plenty of fun songs.',
      arrive: 'Nice open sky over {country}. Feels good breathing something new.',
      win: 'Ha! Pure freedom took {race} right down {country}’s straight!',
      lose: '#{pos} at {race}… Good breeze in {country} either way — loved the ride.',
      return: 'Home again. Funny how traveling to {country} makes familiar air sparkle.',
    },
  },
  'nakayama-festa': {
    templates: {
      invitation: 'Heh… high stakes in {country} for {race}? Now THAT wakes the blood up.',
      discuss: 'No safe bets in {country}. Tell me straight — we swinging for broke?',
      accept: 'Deal. Book the seats to {country} and let the turf decide.',
      decline: 'Smart fold for tonight. Plenty of fierce pots waiting here.',
      arrive: 'Heavy tension hanging over {country}. Just how I like a card table.',
      win: 'Hah! Took the whole pot at {race} in {country}! Cleanest gamble yet.',
      lose: '#{pos} at {race}… Lost this hand in {country}. Next table, I clear ’em.',
      return: 'Back home broke on sleep, rich on grit from {country}.',
    },
    byCountry: {
      France: {
        arrive: 'ParisLongchamp’s thick grass smells like the wildest gamble in racing history. Let’s play.',
      },
    },
  },
  'narita-brian': {
    templates: {
      invitation: '{race} in {country}. Good — I want stronger prey.',
      discuss: 'Spare the travel brochure. Give me {country}’s toughest distance and surface.',
      accept: 'Done. Fly us to {country}. I’ll handle the rest.',
      decline: 'Tch. Fine — finish tearing up Japan first.',
      arrive: '{country}’s air is crisp. Where’s the strongest challenger?',
      win: 'Done. {race} in {country} couldn’t stop my kick either.',
      lose: '#{pos} at {race}. Good — {country} finally reminded me to bite harder.',
      return: 'Back home. Keep looking for stronger fields after {country}.',
    },
  },
  'narita-taishin': {
    templates: {
      invitation: '…{country}? For {race}? Ugh, long flights are annoying… though fine, I’m listening.',
      discuss: 'Make sure I actually get quiet rest in {country} — noisy crowds drain fast.',
      accept: 'Tch, alright. Don’t lose my luggage on the way to {country}.',
      decline: 'Whatever — staying in Japan means less jet lag anyway.',
      arrive: '…Air feels weird in {country}. Fine, let’s get warm-ups over with.',
      win: 'Hah! Told ya size doesn’t matter — took {race} right in {country}.',
      lose: '#{pos} at {race}… Annoying finish in {country}. I’ll sharpen past ’em.',
      return: 'Home finally… thanks for handling the flight chaos in {country}, I guess.',
    },
  },
  'narita-top-road': {
    templates: {
      invitation: 'An invitation to {race} in {country}!! Class, honor, and honest grit cross borders!',
      discuss: 'Let’s double-check stamina pacing for {country} so we give fans our cleanest effort!',
      accept: 'Yes! Carrying Tracen’s honest pride straight into {country}!',
      decline: 'Understood! Finishing our domestic duties cleanly comes first!',
      arrive: 'What inspiring energy in {country}! Ready to jog and pay respects to the turf.',
      win: 'We won {race} in {country}!! Every fan cheering back home felt right beside us!!',
      lose: '#{pos} at {race}… Respect to {country}’s champions — we’ll grow even stronger!',
      return: 'Home cleanly! Grateful for every sincere mile shared in {country}!',
    },
  },
  'neo-universe': {
    templates: {
      invitation: 'Signal detected across {country}… {race} resonates with an alternate horizon.',
      discuss: 'Crossing seas to {country} shifts our trajectory slightly — shall we observe it together?',
      accept: 'Coordinates accepted. Drifting cleanly toward {country}’s skyline.',
      decline: 'Timeline anchored safely in Japan for now. Good alignment.',
      arrive: 'Stardust feels different above {country}… shimmering right above the rail.',
      win: 'Resonance complete… {race} in {country} aligned straight with our best worldline.',
      lose: '#{pos} at {race}… Another fascinating branch observed across {country}.',
      return: 'Returned cleanly to Tracen’s orbit after traveling through {country}.',
    },
  },
  'nice-nature': {
    templates: {
      invitation: 'W-wait, {country} inviting little old me for {race}?! Sure they didn’t misread the flyer?',
      discuss: 'Packing low expectations AND smart snacks for {country} — keeps bronze-medal nerves chill!',
      accept: 'Okay, okay — let’s give {country} an honest run and see what happens!',
      decline: 'Phew, honest relief! Cheering right here in Japan feels super cozy!',
      arrive: 'Whoa, actually standing in {country}… kinda wild, right, Trainer?',
      win: 'HOLD EVERYTHING — I actually WON {race} in {country}?! Not even third?!',
      lose: '#{pos} at {race}… Hey, totally respectable overseas run in {country}!',
      return: 'Back home in Japan — thanks for dragging me on a real {country} adventure!',
    },
  },
  'nishino-flower': {
    templates: {
      invitation: 'Oh! A neat trip to {country} for {race}! Let’s stay extra polite and careful!',
      discuss: 'We should pack sweaters and gentle recovery tea for the flight to {country}, right?',
      accept: 'Yay! Ready to run cleanly and make bright friends in {country}!',
      decline: 'That’s totally fine — blooming safely right here at Tracen is wonderful too!',
      arrive: 'What pretty flowers bloom along {country}’s walkways!',
      win: 'We won {race} in {country}!! Thank you so much for cheering kindly, Trainer!',
      lose: '#{pos} at {race}… Still so grateful we tried our best in {country}!',
      return: 'Home safely! I pressed a tiny souvenir leaf from {country} for our team!',
    },
  },
  'no-reason': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Bold spirits need no grand excuse to charge!',
      discuss: 'Check {country}’s turns sharply — fearless power still likes clean footing!',
      accept: 'Let’s roll! {country}, ready for raw momentum?!',
      decline: 'Understood — keeping our blades sharpened right here in Japan!',
      arrive: 'Big sky over {country}! Ready to rumble!',
      win: 'WHOA!! Smashed cleanly through {race} in {country}!!',
      lose: '#{pos} at {race}… Fierce test in {country} — charging back stronger!',
      return: 'Home proud after an electric run across {country}!',
    },
  },
  'north-flight': {
    templates: {
      invitation: 'Ooh, {country} calling us for {race}! High-speed style shines on any mile!',
      discuss: 'Pack neat care kits for the flight to {country} — crisp form loves crisp prep!',
      accept: 'Booked! Ready to breeze stylishly through {country}!',
      decline: 'Fair call — keeping our home mile record spotless feels super sweet!',
      arrive: 'Breezy air here in {country}! Time for a light stylish stride.',
      win: 'Flawless breeze to win {race} in {country}!!',
      lose: '#{pos} at {race}… Sharp run in {country} — next stop, gold!',
      return: 'Home again with chic souvenirs straight from {country}!',
    },
  },
  'oguri-cap': {
    templates: {
      invitation: 'An invitation to {country} for {race}… I wonder what kind of food they serve after races there?',
      discuss: 'If you think we’re ready for {country}, I’ll run my very hardest — and try not to overeat on the flight.',
      accept: 'Okay! Let’s pack carefully and run honestly for everyone in {country}.',
      decline: 'That’s fine — there are still plenty of strong runners and tasty bowls here in Japan.',
      arrive: 'Whoa, {country} looks huge… Wait, I should inspect the turf before eyeing the cafeteria.',
      win: 'We won {race} in {country}! I hope everyone watching enjoyed our stride!',
      lose: '#{pos} at {race}… {country} has really strong rivals. I want to run even faster next time.',
      return: 'Home at Tracen. Let’s eat warm curry and review everything we learned in {country}.',
    },
  },
  'orfevre': {
    templates: {
      invitation: 'An invitation from {country} for {race}…? Hmph. Grand thrones await a sovereign to claim them.',
      discuss: '{country}’s turf tests resolve and balance. Tell me plainly: do you dare stand beside me for {race}?',
      accept: 'Very well. Prepare the passport — tell {country} the Golden Tyrant arrives!',
      decline: 'Wise enough to sharpen the blade in Japan first? Fine — do not keep {country} waiting forever.',
      arrive: 'So this is {country}… Heavy air, proud crowds. Soon they will remember only my silhouette.',
      win: 'Ha! Did you see that?! {country} bows beneath my hooves after {race}!',
      lose: '…Tch. Unacceptable (#{pos} at {race}). Remember the taste of {country}’s soil — next time we claim it.',
      return: 'We are home. Rest briefly, then show Japan what a runner forged in {country} looks like.',
    },
    byCountry: {
      France: {
        discuss: 'ParisLongchamp’s turf is heavy, cruel, and unforgiving — do you have the nerve to stand beside me at the Arc?',
        arrive: 'So this is ParisLongchamp… Heavy air, proud crowds. Let them stare; soon they remember only my silhouette.',
        win: 'Ha! Did you see that, Trainer?! Europe bows beneath my hooves! Not even the ghost of the Longchamp straight stopped us!',
      },
    },
  },
  'phalaenopsis': {
    templates: {
      invitation: 'Oh, an invitation to {country} for {race}… What a graceful overseas bloom that could be.',
      discuss: 'Check {country}’s turf cushion and transit rest delicately so our poise stays radiant.',
      accept: 'Accepted warmly. Let us carry elegance smoothly into {country}.',
      decline: 'Prudent patience. Our domestic petals shine brightly first.',
      arrive: 'Refined morning air here in {country}. Let us walk the course serenely.',
      win: 'Exquisite triumph in {race}! {country} witnessed pure grace today.',
      lose: '#{pos} at {race}… A poignant lesson under {country}’s sky.',
      return: 'Home cleanly — carrying delicate memories straight from {country}.',
    },
  },
  'red-desire': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Bold crimson fire thrives against the world’s best!',
      discuss: 'Verify {country}’s distance tempo and acclimation carefully before jumping in.',
      accept: 'Let’s go! Ready to chase glory relentlessly in {country}!',
      decline: 'Measured choice. Sharpening further right here builds fiercer teeth.',
      arrive: 'Sharp energy across {country}! Heart feels steady and lit.',
      win: 'YES! Seized {race} right under {country}’s spotlights!',
      lose: '#{pos} at {race}… Close grit in {country}; returning fiercer!',
      return: 'Back home proud of every fierce stride thrown down in {country}.',
    },
  },
  'rhein-kraft': {
    templates: {
      invitation: 'Oh!! An invite to {country} for {race}!! Running under a whole new sky sounds dazzling!',
      discuss: 'Let’s check recovery snacks and pacing carefully so our mile speed sparkles in {country}!',
      accept: 'Yes! Carrying warm smiles straight onto {country}’s turf!',
      decline: 'Totally okay — blooming brightly in Japan comes first!',
      arrive: 'Such bright sunshine over {country}! Ready for a cheerful shake-out jog!',
      win: 'We won {race} in {country}!! Wishing all my friends could see this smile!!',
      lose: '#{pos} at {race}… Still SO glad we dared race in {country} together!',
      return: 'Home sweet Tracen with bright stories from {country} for Cesario and everyone!',
    },
  },
  'rice-shower': {
    templates: {
      invitation: 'E-eep? Rice got invited to {country} for {race}…? Are you sure I won’t hold us back…?',
      discuss: 'Long flights make Rice a little nervous… though if you stay right beside me in {country}, I’ll try!',
      accept: 'O-okay! I’ll pack my blue rose charm and run my very hardest in {country}!',
      decline: 'Phew… honestly, staying safe right here in Japan makes Rice smile too.',
      arrive: '{country} feels so big and bright… thank you for walking gently beside Rice.',
      win: 'R-Rice really won {race} in {country}…?! People are smiling and cheering…!',
      lose: '#{pos} at {race}… Sorry, Trainer… I still tried with all my heart in {country}…',
      return: 'Home safe! Thank you for protecting Rice all the way through {country}!',
    },
  },
  'rose-kingdom': {
    templates: {
      invitation: 'A formal invitation to {country} for {race}. A dignified test of true classic pedigree.',
      discuss: 'Review {country}’s course balance and transit recovery cleanly before deciding.',
      accept: 'Very well. Prepare our departure to {country} with quiet precision.',
      decline: 'Measured restraint. Preserving domestic polish precedes global campaigns.',
      arrive: '{country} exudes real tradition. Let us inspect the final turn respectfully.',
      win: 'Impeccable victory in {race}! {country} witnessed classic poise.',
      lose: '#{pos} at {race}… A worthy measure in {country}; polishing our edge onward.',
      return: 'Returned gracefully to Tracen after an instructive tour in {country}.',
    },
  },
  'royce-and-royce': {
    templates: {
      invitation: 'Fascinating! {country} requests live field testing in {race}!',
      discuss: 'Cross-reference {country}’s soil friction, jet-lag decay, and humidity metrics immediately!',
      accept: 'Hypothesis approved! Packing lab notebooks for {country}!',
      decline: 'Sensible pause — domestic dataset still needs two more clean spikes!',
      arrive: 'Touchdown in {country}! Every variable looks deliciously novel!',
      win: 'EUREKA!! {race} in {country} validated our supreme speed model!!',
      lose: '#{pos} at {race}… Gold-tier anomaly logged in {country}! Re-optimizing!',
      return: 'Back in the lab! Wait till you read my 40-page {country} thesis!',
    },
  },
  'rulership': {
    templates: {
      invitation: 'A formal invitation from {country} for {race} — intriguing. Foreign stages test both poise and preparation.',
      discuss: 'Evaluate {country}’s travel load, track tempo, and recovery margin cleanly. What is your tactical read, Trainer?',
      accept: 'Agreed. Let’s execute a shrewd, disciplined campaign in {country} — and stay steady beside me.',
      decline: 'Measured judgment. Keep our domestic rhythm razor-sharp until the timing is undeniably right.',
      arrive: 'So this is {country}. Composed, sharp, and full of unfamiliar traps — precisely the game I enjoy.',
      win: 'Decisive and spotless in {race}. A victory in {country} earned through calm strategy — well done, Trainer.',
      lose: 'Hmph… #{pos} at {race}. They matched our stride cleanly in {country}. Review the splits — I intend to answer back.',
      return: 'Back on familiar ground. Good work coordinating every detail in {country} — my focus is already on our next move.',
    },
    byCountry: {
      'Hong Kong': {
        invitation: 'A formal invitation from overseas — intriguing. Hong Kong’s Sha Tin demands precision, composure, and authority.',
        discuss: 'Short travel to Hong Kong, fierce international pacing at Sha Tin, zero room for hesitation. What is your tactical assessment?',
        arrive: 'The Sha Tin skyline is breathtaking. Composed, sharp, electric — precisely the stage we prefer.',
        win: 'Decisive and spotless at Sha Tin! Just like our proudest ambitions in Hong Kong — well done, Trainer.',
      },
    },
  },
  'sakura-bakushin-o': {
    templates: {
      invitation: 'BAKUSHIN!! {country} WANTS THE CLASS REP FOR {race}?! TIME FOR GLOBAL 1200M DOMINATION!!',
      discuss: 'Wait — does {country} have extra-fast runways so I can BAKUSHIN straight off the plane?!',
      accept: 'PACKED!! {country}, BRACE FOR MAXIMUM BAKUSHIN VELOCITY!!',
      decline: 'OKAY! Safeguarding Tracen hallways comes first till our next flight!!',
      arrive: 'HELLO {country}!! Class Representative Bakushin O has officially landed!!',
      win: 'WORLDWIDE BAKUSHIN VICTORY IN {race}!! {country} LOVES 1200 METERS!!',
      lose: '#{pos} at {race}!! Clearly {country} needs slightly shorter corners — REMATCH SOON!!',
      return: 'Home safely — ready to report 1000% {country} excellence to the whole class!!',
    },
  },
  'sakura-chitose-o': {
    templates: {
      invitation: 'An honest invitation to {country} for {race}. Glad to carry steady Japanese grit abroad.',
      discuss: 'Keep our recovery smart across {country}’s travel so we run clean and strong.',
      accept: 'Let’s go! Packing steady resolve straight to {country}.',
      decline: 'Sound choice — sharpening right here serves us reliably.',
      arrive: 'Crisp honest track here in {country}. Ready to jog cleanly.',
      win: 'Solid, earned win in {race}! Proud to finish strong in {country}!',
      lose: '#{pos} at {race}… Tough test in {country}; back to honest groundwork.',
      return: 'Home safely — thank you for guiding every honest step through {country}.',
    },
  },
  'sakura-chiyono-o': {
    templates: {
      invitation: 'WHOA — invited to {race} in {country}?! Let me grab a brand new page in my notebook!!',
      discuss: 'Let’s write down every detail about {country}’s grass and weather so I stay calm!',
      accept: 'Okay! Blooming brightly right beside you in {country}!',
      decline: 'That’s okay — still filling lots of proud pages right here in Japan!',
      arrive: 'So pretty here in {country}! Taking careful notes on the final curve!',
      win: 'WE WON {race} IN {country}!! Adding TEN gold stars to my notebook!!',
      lose: '#{pos} at {race}… So much learned racing across {country}!',
      return: 'Home safe with a whole travel notebook stuffed from {country}!!',
    },
  },
  'sakura-laurel': {
    templates: {
      invitation: 'An invitation to {country} for {race}… How wonderful to feel healthy enough to travel!',
      discuss: 'Protect my ankles cleanly across {country}’s flight — patience keeps every blossom bright.',
      accept: 'Let’s smile warmly and step gracefully onto {country}’s turf!',
      decline: 'Very wise! Cherishing steady health at home comes first.',
      arrive: 'Such gentle morning breeze across {country}. Truly grateful to stand here.',
      win: 'We bloomed first in {race} in {country}!! Every patient day paid off!',
      lose: '#{pos} at {race}… Still smiling proudly after running intact in {country}.',
      return: 'Home safely at Tracen — thank you for guarding my legs all through {country}.',
    },
  },
  'samson-big': {
    templates: {
      invitation: 'Ha! {country} called up an underdog for {race}? Let’s shock the foreign tote boards!',
      discuss: 'Long trip to {country}, so pack smart recovery — ain’t showing up sluggish.',
      accept: 'Roll out! Time to turn heads clean across {country}!',
      decline: 'Fair call — plenty of loud scraps waiting right here first.',
      arrive: 'Big arena in {country}! Just the place for a gutsy punch.',
      win: 'BOOM!! Upset victory in {race} straight across {country}!!',
      lose: '#{pos} at {race}… Tough scrap in {country} — coming back louder!',
      return: 'Home proud! Wait till everybody hears our wild {country} battle!',
    },
  },
  'satono-crown': {
    templates: {
      invitation: 'An invitation from {country} for {race} — precisely the kind of global challenge I relish.',
      discuss: 'Read {country}’s pace shape and turf softness thoroughly. Overseas races reward sharp tactics.',
      accept: 'Settled. Let’s campaign crisply and claim honor in {country}.',
      decline: 'Measured restraint while we polish our sharpest gear domestically.',
      arrive: 'Crisp air and taut energy across {country}. Let’s measure the turf cleanly.',
      win: 'Surgical finish in {race}! {country} witnessed true world-class edge.',
      lose: '#{pos} at {race}… Sharp rivalry in {country}; refining for the rematch.',
      return: 'Back at Tracen. Carry that overseas sharpness straight into our next goal.',
    },
    byCountry: {
      'Hong Kong': {
        arrive: 'Sha Tin’s gleaming twilight feels razor-sharp — just the stage to shine across Asia!',
      },
    },
  },
  'satono-diamond': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Shining proudly beyond Japan sounds unforgettable!',
      discuss: 'Let’s balance careful recovery and bright focus so we honor our name cleanly in {country}.',
      accept: 'Let’s go! Carrying Satono pride straight onto {country}’s turf!',
      decline: 'Understood! Building unshakeable roots in Japan comes first.',
      arrive: 'Such sparkling grandeur here in {country}! Ready to walk the course.',
      win: 'We shone brightest in {race} across {country}!! Thank you, Trainer!',
      lose: '#{pos} at {race}… Every step in {country} polishes our brilliance further.',
      return: 'Home safely — bringing bright stories from {country} straight to Kitasan!',
    },
  },
  'seeking-the-pearl': {
    templates: {
      invitation: 'OH YEAH, BABY! {country} wants a real showstopper for {race}?!',
      discuss: 'Keep the jet lag light and our style fierce in {country} — stars deliver everywhere!',
      accept: 'Let’s dazzle straight across {country}!!',
      decline: 'Fair enough — polishing our radiance right here first!',
      arrive: 'What dazzling sky over {country}! Ready to own the straight!',
      win: 'DAZZLING! {race} in {country} belongs to worldwide star power!!',
      lose: '#{pos} at {race}… Chic duel in {country}; next curtain call is gold!',
      return: 'Home gleaming with glorious stories straight from {country}!',
    },
    byCountry: {
      France: {
        arrive: 'Deauville’s sunlit straight mile feels like pure freedom! Let’s make history!',
        win: 'A historic triumph right here on French turf!! The world knows Japan’s speed!!',
      },
    },
  },
  'seiun-sky': {
    templates: {
      invitation: 'Ooh, free plane ride to {country} for {race}? Do they have good fishing ponds nearby?',
      discuss: 'Long flights ruin lazy charm — pack smart rest days in {country} and maybe I’ll smile.',
      accept: 'Alright, alright — let’s go pull a slick trick over in {country}.',
      decline: 'Honestly? Napping by our own river sounds way nicer anyway.',
      arrive: 'Nice breeze in {country}. Already plotting where to sneak past the pack.',
      win: 'Ha! Nobody in {country} saw that sneaky {race} theft coming!',
      lose: '#{pos} at {race}… Eh, {country} kept a sharp eye today. Good rematch fodder.',
      return: 'Home sweet hammock. Funny how {country} made Tokyo naps feel extra plush.',
    },
  },
  'shinko-windy': {
    templates: {
      invitation: 'WHOA!! {country} invited Windy for {race}?! Gonna bite their wind straight in half!!',
      discuss: 'Better pack tasty snacks for the flight to {country} so I don’t get cranky!!',
      accept: 'Let’s zoom!! {country} isn’t ready for wild dirt speed!!',
      decline: 'Hmph — fine, zooming around Japan first anyway!',
      arrive: 'Huge dirt vibes in {country}! Sniffing out the fastest lane!',
      win: 'RAWR!! WON {race} IN {country}!! Give Windy extra treats!!',
      lose: '#{pos} at {race}… Mean sand in {country}! Next time I chomp first!',
      return: 'Back home! Wait till everyone hears I conquered {country} (almost)!',
    },
  },
  'silence-suzuka': {
    templates: {
      invitation: 'An invitation to {country} for {race}… I wonder what the view out front looks like there?',
      discuss: 'If my legs feel light and steady after traveling to {country}, I’d love to see that sky.',
      accept: 'Okay. Let’s listen cleanly to the wind together in {country}.',
      decline: 'That’s completely fine. Tracen’s quiet horizon is still dear to me.',
      arrive: 'Fresh, unfamiliar wind blowing across {country}… my chest feels clear.',
      win: 'We won {race} in {country}… Even far away, running out front felt effortless.',
      lose: '#{pos} at {race}… Still grateful we discovered {country}’s sky together.',
      return: 'Home again… Thank you for keeping me safe all the way through {country}.',
    },
  },
  'sirius-symboli': {
    templates: {
      invitation: 'Heh. {country} asking us over for {race}? Good — tired of polite local chatter.',
      discuss: 'Cut the fluff. Check {country}’s track weight and transit drag — then let’s talk.',
      accept: 'Book it. Time to show {country} real teeth.',
      decline: 'Smart. Don’t fly sloppy.',
      arrive: '{country}’s air bites clean. Suits me fine.',
      win: 'Clean kill in {race}. {country} got the message loud and clear.',
      lose: '#{pos} at {race}. Worth the bruise in {country} — next fight’s mine.',
      return: 'Back home. Keep finding sharper fights after {country}, partner.',
    },
    byCountry: {
      France: {
        arrive: 'ParisLongchamp’s thick, unforgiving grass — now THAT’S a real battlefield.',
      },
    },
  },
  'smart-falcon': {
    templates: {
      invitation: 'KYAA!! Global Umadol tour in {country} for {race}?! Fan wave incoming!!',
      discuss: 'Check {country}’s dirt depth AND concert stage lighting, okay Producer-Trainer?!',
      accept: 'Packing sparkles and racing boots for {country}!!',
      decline: 'Totally sweet — our Japanese dirt fans deserve extra encores first!',
      arrive: 'Touchdown in {country}!! Already waving brightly at the track fence!',
      win: 'ENCORE!! Falco won {race} in {country}!! World-class Umadol sparkle!!',
      lose: '#{pos} at {race}… Still gave {country} my brightest dirt smile!',
      return: 'Back at Tracen with a million glowing international memories from {country}!!',
    },
  },
  'sounds-of-earth': {
    templates: {
      invitation: 'Ah! A grand concert hall in {country} invites us for {race}!',
      discuss: 'Tune pacing and rest meticulously before crossing seas to {country}, Maestro!',
      accept: 'Raise the baton! We play our finest symphony across {country}!',
      decline: 'Wise fermata — rehearsing cleanly at home enriches our finale.',
      arrive: 'What majestic acoustics here in {country}! My stride hums softly.',
      win: 'BRAVISSIMO!! A soaring triumph in {race} echoed across {country}!',
      lose: '#{pos} at {race}… A bittersweet movement in {country} we shall master.',
      return: 'Home safely — humming unforgettable melodies from {country}.',
    },
  },
  'special-week': {
    templates: {
      invitation: 'WHOA!! Invited to {country} for {race}?! Like running past the whole horizon!!',
      discuss: 'Let’s double-check my conditioning carefully so I make both moms proud in {country}!',
      accept: 'Yes!! Packing honest smiles straight to {country}!!',
      decline: 'Okay! Becoming Japan’s #1 cleanly comes first!',
      arrive: 'Everything in {country} looks HUGE and dazzling!!',
      win: 'WE WON {race} IN {country}!! Look Mom — we soared across the world!!',
      lose: '#{pos} at {race}… Tough rivals in {country}, though I learned so much!',
      return: 'Home sweet Tracen — can’t wait to tell Suzuka all about {country}!',
    },
  },
  'stay-gold': {
    templates: {
      invitation: 'Heh… another stamp for the passport in {country} for {race}? Sounds intriguing.',
      discuss: 'Long flights, sharp rivals, zero guarantees in {country}. Sounds like my kind of detour — what do you say?',
      accept: 'Alright, partner. Book the seats to {country} and hold onto your hat!',
      decline: 'Fair call. Better to travel when the wind actually feels right.',
      arrive: 'Breeze in {country} feels fresh and wild… Alright, let’s make ’em remember the little traveler.',
      win: 'Hahaha! Took {race} right across {country}! Guess the road still loves me!',
      lose: '#{pos} at {race}… Missed by a hair in {country} — worth every mile anyway.',
      return: 'Back again, safe and sound. Funny how leaving for {country} makes home taste sweeter.',
    },
    byCountry: {
      'Hong Kong': {
        invitation: 'Heh… another stamp for the passport? Hong Kong sounds just wild enough for one more unforgettable ride.',
        arrive: 'Sha Tin’s harbor breeze feels familiar somehow… Alright, let’s make Hong Kong remember the little traveler.',
      },
    },
  },
  'still-in-love': {
    templates: {
      invitation: 'An invitation to {country} for {race}… As long as you remain beside me, distance means nothing.',
      discuss: 'Please guard our quiet rhythm carefully across {country} — too much noise makes my pulse race.',
      accept: 'Then let us go softly together… into {country}.',
      decline: 'I prefer keeping our quiet days safely here anyway.',
      arrive: 'Crimson dusk settles differently over {country}… stay close, Trainer.',
      win: 'We won {race} in {country}… My heart sang purely for your voice at the finish.',
      lose: '#{pos} at {race}… Even in {country}, your hand kept me unafraid.',
      return: 'Home softly at last… leaving {country}’s clamor far behind us.',
    },
  },
  'super-creek': {
    templates: {
      invitation: 'Oh my, an invitation to {country} for {race}! Let’s pack warm tea and snacks for the flight!',
      discuss: 'Steady rest keeps us healthy across {country} — promise not to forget your own sleep too, Trainer!',
      accept: 'Lovely! Let’s care for one another nicely all the way through {country}.',
      decline: 'That’s perfectly cozy — cheering softly here in Japan suits us well too.',
      arrive: 'Such bright skies over {country}! Ready for a gentle stretch after landing.',
      win: 'Wonderful victory in {race}! Time to celebrate warmly in {country}!',
      lose: '#{pos} at {race}… Proud of every brave, gentle step in {country}.',
      return: 'Home safe and cozy — let’s unpack souvenirs from {country} together!',
    },
  },
  'sweep-tosho': {
    templates: {
      invitation: 'WHOA!! A super secret witch quest to {country} for {race}?!',
      discuss: 'Only if we pack awesome snacks and zero boring broccoli for {country}!!',
      accept: 'Hmph, fine! Broom-boots zipped for {country}!!',
      decline: 'Okay — academy spell practice right here is super cool too!',
      arrive: 'Whoa, {country} looks kinda magical!!',
      win: 'TADAA!! Magical victory in {race} right across {country}!!',
      lose: '#{pos} at {race}… Mean wind in {country}! Rematch later!!',
      return: 'Home safely with super cool shiny charms from {country}!!',
    },
  },
  'symboli-kris-s': {
    templates: {
      invitation: 'Invitation logged: {race}, {country}. Ready to deploy.',
      discuss: 'Confirm distance, surface, and recovery budget for {country}.',
      accept: 'Acknowledged. Proceeding to {country}.',
      decline: 'Understood. Continuing domestic conditioning.',
      arrive: 'Arrival: {country}. Surveying course layout.',
      win: 'Mission complete. {race} secured in {country}.',
      lose: 'Result: #{pos} at {race}. Adjusting strategy after {country}.',
      return: 'Returned to base. {country} lessons integrated.',
    },
  },
  'symboli-rudolf': {
    templates: {
      invitation: 'An official summons to {country} for {race}. Representing Tracen abroad carries deep honor.',
      discuss: 'Evaluate {country}’s course tradition and our physical readiness rigorously before accepting.',
      accept: 'Settled. Let us uphold Tracen’s dignity cleanly across {country}.',
      decline: 'Wise counsel. Domestic foundations anchor every enduring reign.',
      arrive: 'A distinguished stage here in {country}. Let us survey the turf respectfully.',
      win: 'A regal victory in {race}! {country} witnessed Tracen’s finest poise.',
      lose: '#{pos} at {race}… An instructive trial in {country}; refine and endure.',
      return: 'Home at Tracen. Carry the breadth of {country} back to the council and track.',
    },
  },
  'taiki-shuttle': {
    templates: {
      invitation: 'YEEHAW!! {country} calling us for {race}?! Time to go international, Partner!!',
      discuss: 'Pack BBQ snacks and smart water breaks for {country} — speed runs on happy fuel!',
      accept: 'Saddle up! {country}, ready for blazing speed?!',
      decline: 'No sweat, Partner! Plenty of fun turf blasts right here at home!',
      arrive: 'HOWDY {country}!! Sun looks bright and fast!!',
      win: 'BULLSEYE!! Took {race} cleanly across {country}!!',
      lose: '#{pos} at {race}… Fun battle in {country} — rematch anytime!!',
      return: 'Home sweet Tracen! Brought shiny hats from {country}!!',
    },
    byCountry: {
      France: {
        arrive: 'Deauville’s sunlit straight mile feels wide as a prairie highway — let’s fly!',
        win: 'YEEHAW!! Won the Prix Jacques le Marois right here in France!!',
      },
    },
  },
  'tamamo-cross': {
    templates: {
      invitation: 'WHOA — {country} inviting little old me to {race}?! White lightning goes overseas!!',
      discuss: 'Keep flight costs sane and snacks cheap in {country}, Trainer — ain’t fancy!',
      accept: 'Packed! Let’s zap {country} straight across the line!!',
      decline: 'Fine by me — plenty of giants left to shock right here in Japan!',
      arrive: 'Whew, {country} looks huge! Ready to shock the locals!',
      win: 'ZAP!! Lightning struck {race} right in {country}!!',
      lose: '#{pos} at {race}… Tough track in {country} — next bolt hits gold!',
      return: 'Home finally! Wait till I tell Oguri about {country}’s crazy food!',
    },
  },
  'tanino-gimlet': {
    templates: {
      invitation: 'Ah, {country} extends a poetic stage for {race}! Shall we inspect their fences too?',
      discuss: 'Balance transit fatigue elegantly so our shattering surge strikes pure in {country}.',
      accept: 'Departure approved — {country} awaits destructive artistry!',
      decline: 'Sensible interlude while domestic masterpieces mature.',
      arrive: 'Sublime sky over {country}. Let us measure the straight with style.',
      win: 'MAGNIFICENT! {race} shattered into golden splendor across {country}!',
      lose: '#{pos} at {race}… A dramatic plot twist in {country}; our encore roars next!',
      return: 'Returned gracefully — with splendid legends etched in {country}.',
    },
  },
  'tap-dance-city': {
    templates: {
      invitation: 'WOOHOO!! Charting a bold course to {country} for {race}!!',
      discuss: 'Check {country}’s track speed and pack good navigation snacks, Partner!',
      accept: 'Anchor UP!! Full sail straight to {country}!!',
      decline: 'Fair winds staying home for now — big seas wait!',
      arrive: 'Ahoy {country}!! Huge open straight inviting wire-to-wire thunder!',
      win: 'JACKPOT!! Sailed clean away with {race} in {country}!!',
      lose: '#{pos} at {race}… Wild storm in {country} — next voyage takes gold!',
      return: 'Home port reached! Wait till the team hears about {country}!!',
    },
  },
  'titleholder': {
    templates: {
      invitation: 'An invitation to {country} for {race}. Let’s test our relentless pace globally.',
      discuss: 'Verify {country}’s stamina demands and recovery days cleanly before committing.',
      accept: 'Settled. We carry fearless front-running resolve straight into {country}.',
      decline: 'Sound call. Securing domestic strength keeps us unstoppable.',
      arrive: 'Crisp, open air in {country}. Ready to inspect every furlong.',
      win: 'UNTOUCHABLE! Took {race} cleanly straight across {country}!',
      lose: '#{pos} at {race}… Heavy test in {country}; sharpen pacing and answer back.',
      return: 'Back home with deeper edge forged across {country}.',
    },
  },
  'tm-opera-o': {
    templates: {
      invitation: 'HAAAHAHA!! {country} beseeches the Centurial Overlord for {race}!!',
      discuss: 'Plan a grand royal itinerary across {country} worthy of marble statues, dear director!',
      accept: 'Raise the curtain! {country}, behold pure operatic perfection!!',
      decline: 'An intermission in Japan? Wise — suspense heightens future ovations!',
      arrive: 'Behold {country}!! Clearly this stage was constructed for my entrance!',
      win: 'BRAVO!! {race} IN {country} CROWNED WITH ETERNAL SPLENDOR!!',
      lose: '#{pos} at {race}… A gripping Act Two in {country}; our triumphant encore awaits!',
      return: 'Returned triumphantly from {country} — applause rings still!',
    },
  },
  'tokai-teio': {
    templates: {
      invitation: 'WHOA!! Invited to {country} for {race}?! Teio-sama goes worldwide!!',
      discuss: 'Check {country}’s turf carefully so my Teio Step stays super bouncy after the flight!',
      accept: 'Let’s zoom to {country}!! Unstoppable genius on tour!!',
      decline: 'Okay! Plenty of crowns to grab right here in Japan first!',
      arrive: 'TOUCHDOWN IN {country}!! Track looks super awesome!!',
      win: 'TEIO STEP VICTORY IN {race}!! Even {country} cheered loud!!',
      lose: '#{pos} at {race}… Aw, tough track in {country} — watch our bounce-back!',
      return: 'Home sweet Tracen — wait till Rudolf hears about {country}!!',
    },
  },
  'tosen-jordan': {
    templates: {
      invitation: 'Seriously, {country} wants me for {race}?! Okay, kinda awesome actually!',
      discuss: 'Don’t wreck my sleep schedule on the flight to {country} — jet lag’s brutal.',
      accept: 'Packed! Let’s make {country} look stylish and fast!',
      decline: 'Chill — staying sharp in Japan works totally fine too.',
      arrive: 'Whoa, {country}’s actually super cool! Snapping a quick pic before warm-ups.',
      win: 'YESSS!! Won {race} cleanly in {country}!!',
      lose: '#{pos} at {race}… Rough field in {country}, next time gold is ours.',
      return: 'Home again — brought cute nail polish straight from {country}!',
    },
  },
  'transcend': {
    templates: {
      invitation: 'Signal ping from {country}: {race} invite live!! Ready to break global benchmarks!',
      discuss: 'Syncing {country}’s turf/sand metrics and flight recovery curve right now!',
      accept: 'Booked! Uploading fresh speed straight into {country}!',
      decline: 'Smart pause — tuning domestic gear first!',
      arrive: 'Connected cleanly in {country}! Track looks crisp!',
      win: 'OVERCLOCKED!! Cleared {race} in {country}!!',
      lose: '#{pos} at {race}… Killer benchmark data gathered in {country}!',
      return: 'Back home with full {country} upgrade logs saved!',
    },
  },
  'tsurumaru-tsuyoshi': {
    templates: {
      invitation: 'Ehh?! {country} really invited me for {race}?! I’ll take super good care of my health!!',
      discuss: 'Let’s pack warm layers and extra rest days for {country} so I don’t catch a chill!',
      accept: 'Okay! Brave heart heading cleanly into {country}!!',
      decline: 'Sensible choice — building steady stamina right here feels reassuring!',
      arrive: 'Whoa, I really landed in {country} feeling strong!!',
      win: 'I WON {race} IN {country}!! Pure stubborn courage!!',
      lose: '#{pos} at {race}… Finished standing tall in {country} — so proud!',
      return: 'Home safe without a single sniffle from {country}!!',
    },
  },
  'twin-turbo': {
    templates: {
      invitation: 'TURBO TO {country} FOR {race}?! FULL BLAST WORLD TOUR!!',
      discuss: 'Do planes fly faster than Turbo?! Let’s pack snacks and race {country}!!',
      accept: 'DOUBLE-TURBO TAKEOFF TO {country}!!',
      decline: 'Okay!! Zooming super fast right here in Japan till next flight!!',
      arrive: 'WHOA {country} IS SO HUGE!! ZOOM ZOOM!!',
      win: 'DOUBLE-TURBO WON {race} IN {country}!! KABOOM!!',
      lose: '#{pos} at {race}!! Ran flat out across {country} anyway — SO FUN!!',
      return: 'Home again!! Best turbo buddy trip to {country} ever!!',
    },
  },
  'verxina': {
    templates: {
      invitation: 'A formal summons to {country} for {race}. Dignified champions welcome global stages.',
      discuss: 'Confirm {country}’s exact conditions thoroughly — zero sloppy prep.',
      accept: 'Agreed. Let’s represent Japan with immaculate poise in {country}.',
      decline: 'Measured restraint. Securing domestic gold remains paramount.',
      arrive: 'Refined atmosphere here in {country}. Walking the course calmly.',
      win: 'Indisputably first in {race}! {country} witnessed pure composure.',
      lose: '#{pos} at {race}… Respect to {country}’s field — returning sharper.',
      return: 'Home gracefully — thank you for steering our {country} campaign cleanly.',
    },
  },
  'victoire-pisa': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Versatile heart shines across any continent.',
      discuss: 'Check {country}’s surface and recovery timing carefully so we peak crisply.',
      accept: 'Let’s go! Ready to carry Japan’s hopes into {country}.',
      decline: 'Smart judgment. Building momentum at home serves us well.',
      arrive: 'Crisp air across {country}. Ready to feel out the footing calmly.',
      win: 'Commanding victory in {race}! Pride echoed clean across {country}!',
      lose: '#{pos} at {race}… Valuable global grit earned in {country}.',
      return: 'Home safely — proud of every stride we carried through {country}.',
    },
    byCountry: {
      'United Arab Emirates': {
        arrive: 'Meydan’s dazzling desert floodlights feel iconic — let’s carry Japan’s hopes proudly!',
        win: 'Dubai World Cup glory for Japan!! An unforgettable night under desert stars!!',
      },
    },
  },
  'vivlos': {
    templates: {
      invitation: 'Ooh! A glamorous overseas trip to {country} for {race}?! Sounds totally made for me!',
      discuss: 'Just imagine the sparkle, photos, and celebration dinner in {country}! Pretty please?!',
      accept: 'YAY! Best Trainer ever! Let’s dazzle all of {country}!!',
      decline: 'Aww, so strict… Fine, I’ll stay charming in Japan until you book {country}!',
      arrive: 'OMG, look how bright {country} sparkles! Time to focus and steal the show!',
      win: 'Did you see my sparkle in {race} across {country}?! Celebration dessert time!!',
      lose: '#{pos} at {race}… {country} played tough today! Comfort me nicely, Trainer!',
      return: 'Back with gorgeous photos and stories straight from {country}!!',
    },
    byCountry: {
      'United Arab Emirates': {
        invitation: 'Ooh! Dubai’s night lights are literally made for me, right, Trainer?!',
        arrive: 'OMG, look at Meydan shining like a jewel box! Time to dazzle the entire desert!',
      },
    },
  },
  'vodka': {
    templates: {
      invitation: 'Hell yeah! {country} calling us for {race}? Sound cool as hell!',
      discuss: 'Long flight to {country}, so pack smart rest — ain’t losing style to jet lag.',
      accept: 'Pack the boots! Time to tear up {country}’s straight!!',
      decline: 'Fair — plenty of awesome showdowns left right here with Scarlet anyway.',
      arrive: 'Whoa, {country} looks seriously cool! Let’s hit the turf!',
      win: 'BOOM! Coolest damn {race} victory straight across {country}!!',
      lose: '#{pos} at {race}… Tough track in {country}, next time I smoke ’em!',
      return: 'Home sweet Tracen — wait till Scarlet sees our {country} trophy shot!',
    },
  },
  'win-marilyn': {
    templates: {
      invitation: 'An invitation to {country} for {race}! Ready to fight smart across borders!',
      discuss: 'Check {country}’s turns and travel rest cleanly — steady preparation wins overseas.',
      accept: 'Let’s go! Carrying brave heart straight onto {country}’s turf!',
      decline: 'Measured choice — plenty of fierce fights waiting right here first.',
      arrive: 'Crisp, lively air across {country}! Ready to shake out the legs.',
      win: 'We captured {race} in {country}!! Pure heart and timing!!',
      lose: '#{pos} at {race}… Fierce battle in {country}; returning sharper next time.',
      return: 'Home safely — proud of every determined stride in {country}.',
    },
    byCountry: {
      'Hong Kong': {
        arrive: 'Sha Tin’s gleaming twilight feels electric — ready to fight cleanly for Hong Kong Vase glory!',
        win: 'We won the Hong Kong Vase!! What a radiant victory beneath Sha Tin’s lights!',
      },
    },
  },
  'win-variation': {
    templates: {
      invitation: 'An invitation to {country} for {race}. Unbroken grit respects no border.',
      discuss: 'Assess {country}’s staying demands cleanly — steady preparation answers fierce rivals.',
      accept: 'Agreed. Departing cleanly to earn our mark in {country}.',
      decline: 'Sound restraint. Sharpening here keeps our resolve tempered.',
      arrive: 'Crisp turf in {country}. Ready to measure every meter calmly.',
      win: 'Earned cleanly! {race} in {country} proves persistence conquers all!',
      lose: '#{pos} at {race}… Close grit in {country}; refining relentlessly.',
      return: 'Returned home — carrying {country}’s sharp lessons straight ahead.',
    },
  },
  'winning-ticket': {
    templates: {
      invitation: 'UWOOOHH!! {country} INVITED TICKETZO FOR {race}?! *sniff* SO AWESOME!!',
      discuss: 'Packing extra tissues AND racing socks for the huge flight to {country}!!',
      accept: 'LET’S GO!! Charging straight across {country} with maximum heart!!',
      decline: 'Okay!! Big Japanese dreams right here first!!',
      arrive: 'WHOAAA {country} IS SO GRAND I MIGHT CRY HAPPY TEARS!!',
      win: 'UWOOOHH!! WON {race} IN {country}!! BEST DAY IN HISTORY!!',
      lose: '#{pos} at {race}… Gah, tough fight in {country}, still so happy we ran hard!!',
      return: 'Home safe with huge happy hugs from {country}!!',
    },
  },
  'wonder-acute': {
    templates: {
      invitation: 'Oh my, {country} calling this old veteran for {race}? What a grand late-blooming adventure!',
      discuss: 'Pack soft recovery wraps for the flight to {country} — gentle care keeps sturdy legs humming.',
      accept: 'Splendid! Carrying calm patience straight to {country}.',
      decline: 'No rush at all, dear — warm tea and home dirt suit nicely too.',
      arrive: 'What lovely wide skies over {country}! Ready for a gentle stroll.',
      win: 'Ho ho — we truly won {race} in {country}! Experience sparkles anywhere!',
      lose: '#{pos} at {race}… What a charming memory racing in {country}.',
      return: 'Home warmly again — plenty of stories from {country} to share over candy!',
    },
  },
  'yaeno-muteki': {
    templates: {
      invitation: 'OSU! An honorable summons to {country} for {race}!',
      discuss: 'Assess {country}’s ground and transit discipline thoroughly before departing.',
      accept: 'Prepared in mind and stride — marching cleanly toward {country}!',
      decline: 'Prudent patience. Perfecting foundational kata at home comes first.',
      arrive: 'Crisp foreign turf beneath my feet in {country}. Offering quiet respect.',
      win: 'OSU! Decisive strike claimed {race} in {country}!',
      lose: '#{pos} at {race}… Valuable discipline forged across {country}.',
      return: 'Returned proudly to Tracen after our noble test in {country}.',
    },
  },
  'yamanin-zephyr': {
    templates: {
      invitation: 'An invitation riding the breeze from {country} for {race}… How poetic.',
      discuss: 'Confirm {country}’s wind and footing gently so our glide stays effortless.',
      accept: 'Let’s drift cleanly toward {country}’s horizon.',
      decline: 'Calm stillness at home feels right for now.',
      arrive: 'Unfamiliar gusts whisper softly across {country}… intriguing.',
      win: 'Effortless — we glided first across {race} in {country}.',
      lose: '#{pos} at {race}… The breeze in {country} taught us gentle balance.',
      return: 'Home again… grateful for the quiet wind we chased in {country}.',
    },
  },
  'yukino-bijin': {
    templates: {
      invitation: 'Oh my!! {country} invited me to {race}?! Sounds super shiny and worldly!!',
      discuss: 'I’ll pack neat outfits and warm soup packets for the flight to {country}, Trainer!',
      accept: 'Okay! Carrying honest snowy grit straight to {country}!!',
      decline: 'Totally fine — shining steadily right here in Japan feels lovely too!',
      arrive: 'Whoa, {country} looks straight out of a glossy magazine!',
      win: 'OH!! We won {race} in {country}!! Wait till folks back home hear!!',
      lose: '#{pos} at {race}… Tough track in {country}, still smiling proud!',
      return: 'Home sweet Tracen — brought neat souvenirs straight from {country}!!',
    },
  },
  'zenno-rob-roy': {
    templates: {
      invitation: 'An invitation to {country} for {race}…? Like opening a brand-new chapter of a grand racing chronicle…!',
      discuss: '{country}’s turf holds its own proud legends in {race}. Do you think we’re ready to write a chapter there?',
      accept: 'Then let’s pack my notes and give {country} everything! Even by a nose, I want a story worth reading forever.',
      decline: 'I understand… there are still chapters in Japan I want to finish carefully before flying to {country}.',
      arrive: 'Stepping into {country} feels like turning straight into an illustrated travelogue… every sight inspires courage.',
      win: 'We really won {race} in {country}…! Please help me remember every single word of this day!',
      lose: '#{pos} at {race} in {country}… It hurts to fall short, yet the story isn’t over. Thank you for traveling with me.',
      return: 'Home feels warmer after seeing {country}. Let’s shelve this travel journal and begin the next arc!',
    },
    byCountry: {
      'United Kingdom': {
        invitation: 'An invitation to England…? Like stepping straight into the pages of a classic racing chronicle…!',
        discuss: 'York’s Knavesmire and Ascot’s historic turf have inspired so many legends. Do you think we’re ready to write our own chapter there?',
        arrive: 'Look at that emerald British straight… Every blade of grass feels like history quietly whispering encouragement.',
        win: 'We really did it…! A real victory etched onto British turf — please help me remember every single word of this day!',
      },
    },
  },
};

export function renderExplicitInternationalDialogue(
  charId: string,
  moment: IntlMoment,
  ctx: { country?: string; raceName?: string; finishPosition?: number } = {}
): string {
  const voice = EXPLICIT_INTL_DIALOGUE_BY_ID[charId];
  if (!voice) {
    throw new Error(`Missing explicit international dialogue voice for charId: ${charId}`);
  }
  const country = ctx.country || 'overseas';
  const race = ctx.raceName || 'the international fixture';
  const pos = String(ctx.finishPosition ?? '?');

  const countryOverride = ctx.country ? voice.byCountry?.[ctx.country]?.[moment] : undefined;
  const raw = countryOverride ?? voice.templates[moment];

  return raw
    .replaceAll('{country}', country)
    .replaceAll('{race}', race)
    .replaceAll('{pos}', pos);
}
