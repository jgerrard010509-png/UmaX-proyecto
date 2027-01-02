/**
 * Unique, personality-authentic Paddock & Trackside Reactions for every Umamusume
 * in UmaX. Strictly ordered A–Z by character display name. Zero characters skipped.
 *
 * Covers four distinct contexts per character:
 *   - congrats  : podium contender / classmate / trackside congratulating the winner
 *   - rival     : documented rival giving a competitive or teasing reaction
 *   - friend    : close friend / roommate / teammate warm supportive reaction
 *   - afterLoss : reaction when the player trainee does not take 1st place
 */

export interface PaddockReactionContext {
  raceName: string;
  racetrack: string;
  winnerName: string;
  playerName: string;
  reactorPos?: number;
  playerPos: number;
  isDeadHeat: boolean;
  isPlayerWinner: boolean;
  isReactorWinner: boolean;
  marginLabel?: string;
}

export interface CharacterPaddockReactions {
  congrats: (ctx: PaddockReactionContext) => string;
  rival: (ctx: PaddockReactionContext) => string;
  friend: (ctx: PaddockReactionContext) => string;
  afterLoss: (ctx: PaddockReactionContext) => string;
}

export const PADDOCK_REACTIONS_BY_ID: Record<string, CharacterPaddockReactions> = {
  // 1. Admire Groove
  'admire-groove': {
    congrats: (c) => `Clean execution from ${c.winnerName} in the ${c.raceName}. I acknowledge the result without sentiment.`,
    rival: (c) => `${c.winnerName} took the ${c.raceName} this round${c.reactorPos ? ` ahead of my #${c.reactorPos}` : ''}. Do not mistake that gap for permanence.`,
    friend: (c) => `Hmph. Well done in the ${c.raceName}, ${c.winnerName}. Keep holding that standard when we step onto the turf next.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} leaves clear flaws to cut away, ${c.playerName}. Face the tape and return sharper.`,
  },
  // 2. Admire Vega
  'admire-vega': {
    congrats: (c) => `${c.winnerName} stayed composed through the ${c.raceName} stretch. That kind of focus deserves quiet respect.`,
    rival: (c) => `You beat me to the wire in the ${c.raceName}, ${c.winnerName}. Next time I won't leave even half a lane open.`,
    friend: (c) => `Nice run in the ${c.raceName}, ${c.winnerName}. Don't skip cooldown just because everyone's crowding the circle.`,
    afterLoss: (c) => `I saw how tough the ${c.raceName} turn was, ${c.playerName}. #${c.playerPos} stings, but you didn't quit on the stride.`,
  },
  // 3. Agnes Digital
  'agnes-digital': {
    congrats: (c) => `MY HEART CAN'T TAKE IT!! ${c.winnerName} looked SO radiant winning the ${c.raceName} at ${c.racetrack}!!`,
    rival: (c) => `Gah! As a fellow Uma, losing the ${c.raceName} burns — as a fan, ${c.winnerName} was PEAK cinema out there!!`,
    friend: (c) => `BESTIE WON THE ${c.raceName}!! ${c.winnerName}, stand right there so I can admire that trophy glow for ten minutes!`,
    afterLoss: (c) => `Don't look down, ${c.playerName}! Fighting for #${c.playerPos} in the ${c.raceName} gave us absolute main-character grit!!`,
  },
  // 4. Agnes Tachyon
  'agnes-tachyon': {
    congrats: (c) => `Intriguing! ${c.winnerName}'s acceleration profile in the ${c.raceName} warrants immediate mathematical scrutiny!`,
    rival: (c) => `Heh! Take the ${c.raceName} hypothesis for now, ${c.winnerName} — wait until I isolate the flaw in your closing split!`,
    friend: (c) => `Marvelous sample data, ${c.winnerName}! Celebrate your ${c.raceName} crown tonight; lab testing resumes tomorrow!`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} is gold-tier experimental variance, ${c.playerName}! Hand me your split sheets!`,
  },
  // 5. Air Groove
  'air-groove': {
    congrats: (c) => `A dignified finish from ${c.winnerName} in the ${c.raceName}. Tracen expects nothing less on graded turf.`,
    rival: (c) => `Well earned today in the ${c.raceName}, ${c.winnerName}. Still, my honor demands I reclaim the front next clash.`,
    friend: (c) => `Splendidly run in the ${c.raceName}, ${c.winnerName}. Your composure down the ${c.racetrack} straight made everyone proud today.`,
    afterLoss: (c) => `Hold your chin up, ${c.playerName}. #${c.playerPos} in the ${c.raceName} is a lesson in pacing, never a disgrace.`,
  },
  // 6. Air Messiah
  'air-messiah': {
    congrats: (c) => `${c.winnerName} ran with genuine sincerity in the ${c.raceName}. Seeing a promise carried across the line warms my heart.`,
    rival: (c) => `You outpaced me down the final stretch of the ${c.raceName}, ${c.winnerName}. Next meeting, I will answer every stride.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}! I'm genuinely glad your hard mornings came together so brightly.`,
    afterLoss: (c) => `Please don't carry #${c.playerPos} in the ${c.raceName} alone, ${c.playerName}. You ran honestly right to the wire.`,
  },
  // 7. Air Shakur
  'air-shakur': {
    congrats: (c) => `Numbers don't lie — ${c.winnerName} hit the cleanest break of the ${c.raceName}. Fair enough.`,
    rival: (c) => `Tch. ${c.winnerName} clipped my margin in the ${c.raceName}${c.reactorPos ? ` while I landed #${c.reactorPos}` : ''}. Enjoy the outlier while it lasts.`,
    friend: (c) => `Not terrible, ${c.winnerName}. Pulling off the ${c.raceName} under that tempo actually impressed me.`,
    afterLoss: (c) => `Cut the sighing, ${c.playerName}. #${c.playerPos} in the ${c.raceName} just means the model needs sharper late-kick tuning.`,
  },
  // 8. Almond Eye
  'almond-eye': {
    congrats: (c) => `A sharp, confident run by ${c.winnerName} in the ${c.raceName}. Watching runners aim that high is thrilling.`,
    rival: (c) => `Nicely done in the ${c.raceName}, ${c.winnerName}. Keep that trophy shiny — I plan to come take the next title.`,
    friend: (c) => `That smile after the ${c.raceName} says it all, ${c.winnerName}! Truly happy you got to own the spotlight today!`,
    afterLoss: (c) => `Don't shrug off #${c.playerPos} in the ${c.raceName}, ${c.playerName} — remember how sharply it burns and turn it into speed.`,
  },
  // 9. Aoi Kiryuin
  'aoi-kiryuin': {
    congrats: (c) => `Every step ${c.winnerName} took down the ${c.racetrack} straight in the ${c.raceName} looked so calm and brave.`,
    rival: (c) => `You pulled away cleanly in the ${c.raceName}, ${c.winnerName}… I'll study my corners twice as carefully for next time!`,
    friend: (c) => `I knew you could do it, ${c.winnerName}! Winning the ${c.raceName} makes me feel a bit braver just standing beside you.`,
    afterLoss: (c) => `It's okay to catch your breath after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Let's walk back together.`,
  },
  // 10. Aston Machan
  'aston-machan': {
    congrats: (c) => `Everyone's cameras stayed locked on ${c.winnerName} in the ${c.raceName}. That's a moment nobody forgets.`,
    rival: (c) => `${c.winnerName} stood right at the center of the ${c.raceName} frame. Next time, Machan wants the spotlight too.`,
    friend: (c) => `Yay for ${c.winnerName} winning the ${c.raceName}! Let's snap a paddock photo together before the sun dips.`,
    afterLoss: (c) => `Even at #${c.playerPos} in the ${c.raceName}, Machan definitely remembers how hard ${c.playerName} ran today.`,
  },
  // 11. Azuma
  'azuma': {
    congrats: (c) => `The turf at ${c.racetrack} favored ${c.winnerName}'s quiet conviction throughout the ${c.raceName}.`,
    rival: (c) => `A worthy victory in the ${c.raceName}, ${c.winnerName}. Our next encounter will carry a firmer wind.`,
    friend: (c) => `May the warmth of this ${c.raceName} triumph linger lightly in your steps, ${c.winnerName}.`,
    afterLoss: (c) => `Do not despise #${c.playerPos} in the ${c.raceName}, ${c.playerName}; steady roots weather swift storms.`,
  },
  // 12. Bamboo Memory
  'bamboo-memory': {
    congrats: (c) => `Pure, honorable grit from ${c.winnerName} in the ${c.raceName}! That's what Tracen discipline looks like!`,
    rival: (c) => `GAH! Beat fair and square in the ${c.raceName}, ${c.winnerName}! Mark the rematch — I'm training with double fire!`,
    friend: (c) => `YESSS, ${c.winnerName}!! Taking the ${c.raceName} cleanly from gate to wire deserves a full salute!`,
    afterLoss: (c) => `Don't lose your spark over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Clean defeat just sets up the comeback!`,
  },
  // 13. Beauty Anshinzawa
  'beauty-anshinzawa': {
    congrats: (c) => `Exquisite silhouette down the ${c.racetrack} stretch! ${c.winnerName} turned the ${c.raceName} into pure haute couture!`,
    rival: (c) => `Bravo on the ${c.raceName}, ${c.winnerName} — though next time, MY racing lines will steal every lens!`,
    friend: (c) => `Darling ${c.winnerName}, winning the ${c.raceName} practically begs for a custom celebratory sash!`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} hardly dims your presence, ${c.playerName}. One silhouette tweak and gold awaits!`,
  },
  // 14. Believe
  'believe': {
    congrats: (c) => `Disciplined balance from ${c.winnerName} in the ${c.raceName}. Preparation always reveals itself late.`,
    rival: (c) => `Your surge held off the field in the ${c.raceName}, ${c.winnerName}. Next sprint, I won't yield a meter.`,
    friend: (c) => `Everything you drilled showed in that ${c.raceName} win, ${c.winnerName}. Quiet work pays best.`,
    afterLoss: (c) => `Solid composure through #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Address the gap quietly and return.`,
  },
  // 15. Biko Pegasus
  'biko-pegasus': {
    congrats: (c) => `WHOA! ${c.winnerName} unleashed a total hero-grade finisher down the ${c.raceName} stretch!!`,
    rival: (c) => `Argh, ${c.winnerName} stole the ${c.raceName} episode climax! Next arc, Biko Pegasus makes the grand comeback!`,
    friend: (c) => `Cue the theme song!! My pal ${c.winnerName} just conquered the ${c.raceName} at ${c.racetrack}!!`,
    afterLoss: (c) => `Every hero takes a tough hit like #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Episode two starts tomorrow!`,
  },
  // 16. Bitter Glasse
  'bitter-glasse': {
    congrats: (c) => `${c.winnerName} didn't blink once in the ${c.raceName}. Earned every inch of that wire.`,
    rival: (c) => `You took the ${c.raceName} cleanly, ${c.winnerName}. Don't ease up — I'm adding extra laps starting tonight.`,
    friend: (c) => `Good win in the ${c.raceName}, ${c.winnerName}. All that grind you put in didn't go to waste.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} hurts. Good — let it sharpen your legs instead of slowing them down, ${c.playerName}.`,
  },
  // 17. Biwa Hayahide
  'biwa-hayahide': {
    congrats: (c) => `A textbook distribution of stamina by ${c.winnerName} in the ${c.raceName}. Most impressive.`,
    rival: (c) => `My projections underestimated your final kick in the ${c.raceName}, ${c.winnerName}. I shall revise immediately.`,
    friend: (c) => `Congratulations on executing a splendid ${c.raceName}, ${c.winnerName}! Now, let's verify your recovery notes.`,
    afterLoss: (c) => `Calmly analyze #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Data, not gloom, dictates the next victory.`,
  },
  // 18. Blast Onepiece
  'blast-onepiece': {
    congrats: (c) => `Everybody in the ${c.racetrack} stands erupted for ${c.winnerName}! What an awesome ${c.raceName}!`,
    rival: (c) => `Whoa, ${c.winnerName} was SO strong in the ${c.raceName}! Next time I'm charging right beside you to the wire!`,
    friend: (c) => `WOOO!! High-five for winning the ${c.raceName}, ${c.winnerName}! Can we celebrate somewhere big tonight?!`,
    afterLoss: (c) => `Hey, #${c.playerPos} in the ${c.raceName} still looked huge and brave, ${c.playerName}! Everybody's still cheering!`,
  },
  // 19. Bubble Gum Fellow
  'bubble-gum-fellow': {
    congrats: (c) => `Bold call by ${c.winnerName} to seize the ${c.raceName} tempo! The vanguard approves!`,
    rival: (c) => `Snappy kick down the ${c.racetrack} rail in the ${c.raceName}, ${c.winnerName}! Keep your guard up next time we cross paths!`,
    friend: (c) => `Knew you'd stir up a whirlwind in the ${c.raceName}, ${c.winnerName}! Drinks are on the squad tonight!`,
    afterLoss: (c) => `Shrug off #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Bold runners bounce back louder every single time!`,
  },
  // 20. Buena Vista
  'buena-vista': {
    congrats: (c) => `Watching ${c.winnerName} smile after crossing first in the ${c.raceName} brightened the whole paddock.`,
    rival: (c) => `That homestretch drive in the ${c.raceName} was thrilling, ${c.winnerName}. I can't wait for our rematch.`,
    friend: (c) => `So proud of you winning the ${c.raceName}, ${c.winnerName}! Save me a spot beside you for the cooldown walk!`,
    afterLoss: (c) => `Even finishing #${c.playerPos} in the ${c.raceName}, your effort shone clearly out there, ${c.playerName}.`,
  },
  // 21. Byerley Turk
  'byerley-turk': {
    congrats: (c) => `Resolve decides contested turf, and ${c.winnerName} brought plenty to the ${c.raceName}.`,
    rival: (c) => `Well fought in the ${c.raceName}, ${c.winnerName}. Stand proud — our next bout will be far fiercer.`,
    friend: (c) => `You carried yourself like a true contender through the ${c.raceName}, ${c.winnerName}. Rest with honor.`,
    afterLoss: (c) => `Do not flinch at #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Grit grows strongest under setback.`,
  },
  // 22. Calstone Light O
  'calstone-light-o': {
    congrats: (c) => `${c.winnerName} reached the ${c.raceName} finish straight first. Direct and fast.`,
    rival: (c) => `${c.winnerName} beat my line in the ${c.raceName}. Next time I run straighter.`,
    friend: (c) => `Good straight line, ${c.winnerName}. Congratulations on the ${c.raceName}.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName}. More straight-line practice will fix that, ${c.playerName}.`,
  },
  // 23. Casino Drive
  'casino-drive': {
    congrats: (c) => `Smart wager from ${c.winnerName} timing the ${c.raceName} move. Clean payout at ${c.racetrack}.`,
    rival: (c) => `You took the pot in the ${c.raceName}, ${c.winnerName}. Care to double the stakes when we meet again?`,
    friend: (c) => `Well played, ${c.winnerName}! Taking down the ${c.raceName} like a seasoned pro — drinks later?`,
    afterLoss: (c) => `House turned chilly in the ${c.raceName} (#${c.playerPos}), ${c.playerName}. Reset the odds and strike next round.`,
  },
  // 24. Cesario
  'cesario': {
    congrats: (c) => `${c.winnerName}'s poise down the ${c.racetrack} stretch made the ${c.raceName} feel truly world-class.`,
    rival: (c) => `A worthy victory in the ${c.raceName}, ${c.winnerName}. Watching you push forward sharpens my own stride.`,
    friend: (c) => `I'm genuinely happy for your ${c.raceName} win, ${c.winnerName}! All those long mornings led right here.`,
    afterLoss: (c) => `Don't let #${c.playerPos} in the ${c.raceName} narrow your horizon, ${c.playerName}. Bigger races lie ahead.`,
  },
  // 25. Cheval Grand
  'cheval-grand': {
    congrats: (c) => `Seeing ${c.winnerName} kick so bravely in the ${c.raceName}… honestly, it gave me chills.`,
    rival: (c) => `You pulled clear in the ${c.raceName}, ${c.winnerName}${c.reactorPos ? ` while I took #${c.reactorPos}` : ''}. I won't stay behind forever.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}! I'm really, really glad you got to stand first today.`,
    afterLoss: (c) => `Um… #${c.playerPos} in the ${c.raceName} hurts a lot, ${c.playerName}, but please don't stop believing in your pace.`,
  },
  // 26. Chrono Genesis
  'chrono-genesis': {
    congrats: (c) => `What a memorable finish from ${c.winnerName} in the ${c.raceName} — definitely one for the chronicle!`,
    rival: (c) => `You wrote today's chapter of the ${c.raceName}, ${c.winnerName}. Next page belongs to me!`,
    friend: (c) => `Seeing you shine in the ${c.raceName} made my heart race, ${c.winnerName}! I'll save the full race notes for you!`,
    afterLoss: (c) => `Every great career includes a hard entry like #${c.playerPos} in the ${c.raceName}, ${c.playerName}. On to the next chapter!`,
  },
  // 27. Copano Rickey
  'copano-rickey': {
    congrats: (c) => `Lucky energy was sparkling all around ${c.winnerName} in the ${c.raceName}! Awesome finish!`,
    rival: (c) => `Whoa, ${c.winnerName}'s luck and speed beat me in the ${c.raceName}! Next time I'm picking the luckiest gate!`,
    friend: (c) => `BIG CONGRATS on the ${c.raceName}, ${c.winnerName}!! Let's celebrate facing southeast for double good fortune!`,
    afterLoss: (c) => `No gloom over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! A tiny lucky refresh flips the flow right back!`,
  },
  // 28. Curren Bouquetd'or
  'curren-bouquetdor': {
    congrats: (c) => `${c.winnerName} bloomed so gracefully across the ${c.raceName} finish line. Truly lovely to watch.`,
    rival: (c) => `You held strong right to the wire in the ${c.raceName}, ${c.winnerName}. Next time I'll challenge you even closer.`,
    friend: (c) => `Warmest congratulations on the ${c.raceName}, ${c.winnerName}! You made every supporter smile today.`,
    afterLoss: (c) => `Please be gentle with yourself after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Your turn will blossom too.`,
  },
  // 29. Curren Chan
  'curren-chan': {
    congrats: (c) => `Hehe, ${c.winnerName} totally nailed the camera angle winning the ${c.raceName}! Instant front-page vibes~`,
    rival: (c) => `No fair stealing all the likes in the ${c.raceName}, ${c.winnerName}! Next race, Curren takes the spotlight back~`,
    friend: (c) => `Yayy ${c.winnerName}!! Winning the ${c.raceName} looks SO cute on you — quick, let's film a winner's reel!`,
    afterLoss: (c) => `Aww, don't pout over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Fans adore a fierce comeback arc~`,
  },
  // 30. Daiichi Ruby
  'daiichi-ruby': {
    congrats: (c) => `A composed, commendable result by ${c.winnerName} in the ${c.raceName}. Elegance acknowledged.`,
    rival: (c) => `You prevailed in the ${c.raceName}, ${c.winnerName}. Rest assured I will refine my execution before our rematch.`,
    friend: (c) => `Splendidly achieved in the ${c.raceName}, ${c.winnerName}. You earned every quiet nod of respect today.`,
    afterLoss: (c) => `Regain composure after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Discipline answers every defeat.`,
  },
  // 31. Daitaku Helios
  'daitaku-helios': {
    congrats: (c) => `YOOO ${c.winnerName} crushed the ${c.raceName}!! That homestretch energy hit straight max volume!`,
    rival: (c) => `Bruhh ${c.winnerName} popped off in the ${c.raceName}!! Bet, next time I'm blasting straight past ya!`,
    friend: (c) => `WEIII!! My fave just WON the ${c.raceName}!! ${c.winnerName}, after-party playlist is officially locked in!`,
    afterLoss: (c) => `Zero bad vibes over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Shake it off and crank the comeback!`,
  },
  // 32. Daiwa Scarlet
  'daiwa-scarlet': {
    congrats: (c) => `I have to admit, ${c.winnerName} timed the ${c.raceName} stretch cleanly. Proper respect!`,
    rival: (c) => `Don't get smug just because you took the ${c.raceName}, ${c.winnerName}! Next race, 1st place is MINE!`,
    friend: (c) => `H-hmph! Nice job winning the ${c.raceName}, ${c.winnerName}. I always knew your training would show!`,
    afterLoss: (c) => `Come on, ${c.playerName} — don't mope over #${c.playerPos} in the ${c.raceName}! Let's drill twice as hard and fix it!`,
  },
  // 33. Dantsu Flame
  'dantsu-flame': {
    congrats: (c) => `Seeing ${c.winnerName} pour everything into the ${c.raceName} finish really fired me up too!`,
    rival: (c) => `Man, ${c.winnerName}'s flame burned super bright in the ${c.raceName}${c.reactorPos ? ` — I'll close that gap from #${c.reactorPos}` : ''}!`,
    friend: (c) => `You actually pulled off the ${c.raceName}, ${c.winnerName}! I'm so, so happy for you — every lap counted!`,
    afterLoss: (c) => `Don't let #${c.playerPos} in the ${c.raceName} cool your spark, ${c.playerName}! Tough fields only make us brighter!`,
  },
  // 34. Daring Heart
  'daring-heart': {
    congrats: (c) => `Oh, smooth finish from ${c.winnerName} in the ${c.raceName}! Even I had to applaud that kick!`,
    rival: (c) => `Cute move stealing the ${c.raceName}, ${c.winnerName} — try keeping that crown when I'm locked in next time!`,
    friend: (c) => `Yes queen!! ${c.winnerName} totally owned the ${c.raceName} at ${c.racetrack}! Celebrate loud tonight!`,
    afterLoss: (c) => `Chin up after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Great rivals never look down for long!`,
  },
  // 35. Daring Tact
  'daring-tact': {
    congrats: (c) => `${c.winnerName} showed fearless heart right across the ${c.raceName} line at ${c.racetrack}.`,
    rival: (c) => `Respect on taking the ${c.raceName}, ${c.winnerName}. Next showdown, I'll surge even harder down the center!`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}! I knew your steady courage would carry you!`,
    afterLoss: (c) => `Setbacks like #${c.playerPos} in the ${c.raceName} just deepen the roots, ${c.playerName}. Keep pushing forward!`,
  },
  // 36. Darley Arabian
  'darley-arabian': {
    congrats: (c) => `A luminous stride from ${c.winnerName} in the ${c.raceName}. Every spectator felt that radiance.`,
    rival: (c) => `Bright brilliance today in the ${c.raceName}, ${c.winnerName}. I look forward to matching that glow.`,
    friend: (c) => `Your hard-won triumph in the ${c.raceName} shone warmly today, ${c.winnerName}. Well deserved.`,
    afterLoss: (c) => `Keep your light steady beyond #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Tomorrow waits ahead.`,
  },
  // 37. Dream Journey
  'dream-journey': {
    congrats: (c) => `Quiet precision from ${c.winnerName} in the ${c.raceName}. Few handle ${c.racetrack}'s turn that cleanly.`,
    rival: (c) => `You earned the edge in the ${c.raceName}, ${c.winnerName}. I'll keep that margin firmly in mind for next time.`,
    friend: (c) => `Well done in the ${c.raceName}, ${c.winnerName}. Step aside from the noise briefly if you need a calm breath.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} leaves little room for comfort, ${c.playerName}, yet composure will guide the reply.`,
  },
  // 38. Duramente
  'duramente': {
    congrats: (c) => `${c.winnerName} proved the answer directly on the ${c.racetrack} turf in the ${c.raceName}.`,
    rival: (c) => `Hold onto that ${c.raceName} win, ${c.winnerName}. I intend to settle our score decisively next time.`,
    friend: (c) => `Solid victory in the ${c.raceName}, ${c.winnerName}. That discipline stood above every word.`,
    afterLoss: (c) => `Use #${c.playerPos} in the ${c.raceName} as fuel, ${c.playerName}. Silence and harder sprints speak loudest.`,
  },
  // 39. Durandal
  'durandal': {
    congrats: (c) => `A gallant strike across the ${c.raceName} line by ${c.winnerName}! Most honorable turfcraft!`,
    rival: (c) => `Your edge carried the ${c.raceName}, ${c.winnerName} — next duel, my blade swings swifter!`,
    friend: (c) => `Well earned, ${c.winnerName}! Seeing a dear ally claim the ${c.raceName} swells my knightly pride!`,
    afterLoss: (c) => `Even seasoned knights stumble to #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Raise your shield again!`,
  },
  // 40. Efforia
  'efforia': {
    congrats: (c) => `Unwavering pace from ${c.winnerName} in the ${c.raceName}. A deserving champion.`,
    rival: (c) => `Fair win in the ${c.raceName}, ${c.winnerName}. Remember my stride — I'll be pressing harder next meet.`,
    friend: (c) => `Congratulations on taking the ${c.raceName}, ${c.winnerName}. Enjoy the reward you worked quietly to earn.`,
    afterLoss: (c) => `Accept #${c.playerPos} in the ${c.raceName} honestly, ${c.playerName}, then come back sharpened.`,
  },
  // 41. Eishin Flash
  'eishin-flash': {
    congrats: (c) => `${c.winnerName}'s closing splits in the ${c.raceName} were executed with commendable punctuality.`,
    rival: (c) => `Your timing narrowly outpaced my plan in the ${c.raceName}, ${c.winnerName}. I will adjust the schedule.`,
    friend: (c) => `Herzlichen Glückwunsch on the ${c.raceName}, ${c.winnerName}! Ten minutes of celebration are duly allotted.`,
    afterLoss: (c) => `Do not panic over #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Precise revision will recover every meter.`,
  },
  // 42. El Condor Pasa
  'el-condor-pasa': {
    congrats: (c) => `OLE!! ${c.winnerName} flew straight down the ${c.racetrack} straight in the ${c.raceName}!`,
    rival: (c) => `WHOA, ${c.winnerName} actually beat EL in the ${c.raceName}?! Next showdown, the mask flies FIRST!`,
    friend: (c) => `MAGNIFICO, ${c.winnerName}!! Winning the ${c.raceName} calls for a spicy post-race fiesta!!`,
    afterLoss: (c) => `Hey ${c.playerName}, #${c.playerPos} in the ${c.raceName} is just Round 1! Get fired up for the rematch!!`,
  },
  // 43. Epiphaneia
  'epiphaneia': {
    congrats: (c) => `Fierce conviction from ${c.winnerName} across the ${c.raceName} wire! The turf roared!`,
    rival: (c) => `You seized the ${c.raceName} momentum, ${c.winnerName} — next time my own storm sweeps straight past!`,
    friend: (c) => `Splendid victory in the ${c.raceName}, ${c.winnerName}! Keep riding that roaring wind forward!`,
    afterLoss: (c) => `Channel that #${c.playerPos} sting from the ${c.raceName} into raw fire, ${c.playerName}!`,
  },
  // 44. Espoir City
  'espoir-city': {
    congrats: (c) => `Tch, gotta hand it to ${c.winnerName} — zero backing down in the ${c.raceName}!`,
    rival: (c) => `Alright, ${c.winnerName} took the ${c.raceName} today. Don't get used to staring back at me!`,
    friend: (c) => `Nice hustle out there in the ${c.raceName}, ${c.winnerName}! …Hey, don't look shocked I'm congratulating ya!`,
    afterLoss: (c) => `Quit sulking about #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Get back out there and take 'em down!`,
  },
  // 45. Etsuko Otonashi
  'etsuko-otonashi': {
    congrats: (c) => `What a headline finish by ${c.winnerName} in the ${c.raceName} — Twinkle Monthly readers will love this!`,
    rival: (c) => `A thrilling scoop in the ${c.raceName}, ${c.winnerName}! Next meet, I'll chase the cover spot myself!`,
    friend: (c) => `Congrats on taking the ${c.raceName}, ${c.winnerName}! Save the exclusive winner's quote for me!`,
    afterLoss: (c) => `Every comeback story starts right after a race like #${c.playerPos} in the ${c.raceName}, ${c.playerName}!`,
  },
  // 46. Fenomeno
  'fenomeno': {
    congrats: (c) => `Sir! Commendable discipline from ${c.winnerName} securing the ${c.raceName} cleanly!`,
    rival: (c) => `You held the front admirably in the ${c.raceName}, ${c.winnerName}. Next patrol, I reclaim top order!`,
    friend: (c) => `Proud to salute your ${c.raceName} victory, ${c.winnerName}! Proper cooldown begins on schedule!`,
    afterLoss: (c) => `Stand tall after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Steady drills restore command.`,
  },
  // 47. Fine Motion
  'fine-motion': {
    congrats: (c) => `How wonderfully lively ${c.winnerName} looked winning the ${c.raceName} at ${c.racetrack}!`,
    rival: (c) => `Splendidly run in the ${c.raceName}, ${c.winnerName}! Do let me treat you to ramen before our rematch!`,
    friend: (c) => `Bravo, ${c.winnerName}! Taking the ${c.raceName} deserves a celebratory feast right away!`,
    afterLoss: (c) => `Oh, don't dwell on #${c.playerPos} in the ${c.raceName}, ${c.playerName} — warm soup fixes half of life's troubles!`,
  },
  // 48. Forever Young
  'forever-young': {
    congrats: (c) => `Clean execution from ${c.winnerName} in the ${c.raceName} — straight textbook spark down the stretch!`,
    rival: (c) => `Nice flex grabbing the ${c.raceName}, ${c.winnerName}. Next race, my roadmap hits even sharper!`,
    friend: (c) => `Huge W in the ${c.raceName}, ${c.winnerName}!! Let's celebrate before the trend cycle moves on!`,
    afterLoss: (c) => `No sweating #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Iterate fast and drop a killer sequel!`,
  },
  // 49. Fuji Kiseki
  'fuji-kiseki': {
    congrats: (c) => `What a dazzling finale from ${c.winnerName} in the ${c.raceName}! The crowd adored every second.`,
    rival: (c) => `You stole the stage gracefully in the ${c.raceName}, ${c.winnerName}. Next act, I reclaim the spotlight.`,
    friend: (c) => `Bravo on winning the ${c.raceName}, ${c.winnerName}! Take your bow — you truly earned the encore.`,
    afterLoss: (c) => `Do not hide behind the curtain after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Encore awaits.`,
  },
  // 50. Furioso
  'furioso': {
    congrats: (c) => `Tough, honest kick from ${c.winnerName} in the ${c.raceName}. You earned every cheer at ${c.racetrack}.`,
    rival: (c) => `I won't forget losing the ${c.raceName} to you, ${c.winnerName}. Next clash, I carry hometown pride straight first!`,
    friend: (c) => `Good on you taking the ${c.raceName}, ${c.winnerName}! Everyone back at the dorm's gonna cheer loud!`,
    afterLoss: (c) => `Dust yourself off after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Hard work answers back.`,
  },
  // 51. Fusaichi Pandora
  'fusaichi-pandora': {
    congrats: (c) => `Hmph, ${c.winnerName} actually looked pretty stellar taking the ${c.raceName} today!`,
    rival: (c) => `Okay fine, ${c.winnerName} grabbed the ${c.raceName} — watch a true genius bounce back next race!`,
    friend: (c) => `OMG ${c.winnerName}, you WON the ${c.raceName}!! Good thing I cheered extra loudly for you!`,
    afterLoss: (c) => `Cheer up about #${c.playerPos} in the ${c.raceName}, ${c.playerName} — even geniuses hit weird detours sometimes!`,
  },
  // 52. Gentildonna
  'gentildonna': {
    congrats: (c) => `A powerful, composed statement from ${c.winnerName} in the ${c.raceName}. Respect duly given.`,
    rival: (c) => `Savor the ${c.raceName}, ${c.winnerName}. Should we meet again, expect far heavier elegance down the stretch.`,
    friend: (c) => `Well executed in the ${c.raceName}, ${c.winnerName}. Strength worn with grace is always worth celebrating.`,
    afterLoss: (c) => `Yielding to #${c.playerPos} in the ${c.raceName} builds humility, ${c.playerName}. Now sharpen your resolve.`,
  },
  // 53. Godolphin Barb
  'godolphin-barb': {
    congrats: (c) => `Such steady warmth radiated from ${c.winnerName} crossing first in the ${c.raceName}.`,
    rival: (c) => `You ran magnificently in the ${c.raceName}, ${c.winnerName}. I shall treasure our next contest.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}. May tonight bring gentle rest after such effort.`,
    afterLoss: (c) => `Be kind to your spirit after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Every stride still matters.`,
  },
  // 54. Gold City
  'gold-city': {
    congrats: (c) => `Gotta respect ${c.winnerName}'s closing form in the ${c.raceName}. Zero luck, all legwork.`,
    rival: (c) => `Nice finish in the ${c.raceName}, ${c.winnerName}. Next time I'm keeping the front lens all to myself.`,
    friend: (c) => `Sweet win in the ${c.raceName}, ${c.winnerName}! You earned a night off from every photo shoot!`,
    afterLoss: (c) => `Ignore the chatter around #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Prove it next race.`,
  },
  // 55. Gold Ship
  'gold-ship': {
    congrats: (c) => `Bwahaha! ${c.winnerName} actually zoomed clean through the ${c.raceName} without dropping a shoe!`,
    rival: (c) => `OI ${c.winnerName}, who authorized you winning the ${c.raceName}?! Next race I'm launching at the 1000m mark!`,
    friend: (c) => `Ayy ${c.winnerName} won the ${c.raceName}! Trophy rental fee is two trays of festival yakisoba!`,
    afterLoss: (c) => `Hey ${c.playerName}, #${c.playerPos} in the ${c.raceName} just means the track owed us chaos interest!`,
  },
  // 56. Gran Alegria
  'gran-alegria': {
    congrats: (c) => `Whoa, electric kick from ${c.winnerName} in the ${c.raceName}! Fun to watch from start to wire!`,
    rival: (c) => `You nabbed the ${c.raceName}, ${c.winnerName}! Next sprint-mile duel, I'm hitting top gear way earlier!`,
    friend: (c) => `YESSS ${c.winnerName}!! Crushing the ${c.raceName} calls for high-fives across the whole paddock!`,
    afterLoss: (c) => `Shake off #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Fast fields just make the next push sweeter!`,
  },
  // 57. Grass Wonder
  'grass-wonder': {
    congrats: (c) => `A tranquil, decisive display by ${c.winnerName} in the ${c.raceName}. My compliments.`,
    rival: (c) => `How lovely that you won the ${c.raceName}, ${c.winnerName}. I eagerly anticipate our next quiet duel…`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}. Shall we share warm matcha once crowds thin?`,
    afterLoss: (c) => `Take #${c.playerPos} in the ${c.raceName} gracefully, ${c.playerName}; resolve forged softly lasts longest.`,
  },
  // 58. Haiseiko
  'haiseiko': {
    congrats: (c) => `The crowd's cheer lifted ${c.winnerName} right across the ${c.raceName} finish! Truly joyful racing!`,
    rival: (c) => `What a spirited duel in the ${c.raceName}, ${c.winnerName}! Next time I'm singing the victory song!`,
    friend: (c) => `Hearing everyone cheer your name in the ${c.raceName} was magical, ${c.winnerName}!`,
    afterLoss: (c) => `They still cheered your heart out at #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Keep smiling!`,
  },
  // 59. Happy Meek
  'happy-meek': {
    congrats: (c) => `${c.winnerName} ran so steadily all the way through the ${c.raceName} finish line… congratulations.`,
    rival: (c) => `You stayed one step ahead of me in the ${c.raceName}, ${c.winnerName}. I'll keep practicing calmly.`,
    friend: (c) => `I'm really glad you won the ${c.raceName}, ${c.winnerName}. Every gentle effort finally blossomed.`,
    afterLoss: (c) => `Please don't rush yourself after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Growth takes patience.`,
  },
  // 60. Haru Urara
  'haru-urara': {
    congrats: (c) => `WOW!! ${c.winnerName} was super sparkly winning the ${c.raceName} at ${c.racetrack}!!`,
    rival: (c) => `Aww, ${c.winnerName} zoomed way ahead in the ${c.raceName}! Next time I'm catching up for real!`,
    friend: (c) => `YAYYY ${c.winnerName}!! You WON the ${c.raceName}!! Let's celebrate with giant carrot parfaits!!`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} is totally okay, ${c.playerName}! Running hard together is already awesome!`,
  },
  // 61. Hishi Akebono
  'hishi-akebono': {
    congrats: (c) => `Buono! ${c.winnerName} looked bursting with energy winning the ${c.raceName}!`,
    rival: (c) => `Whoa, ${c.winnerName} powered straight past me in the ${c.raceName}! Next race, I'm eating bigger first!`,
    friend: (c) => `CONGRATS ${c.winnerName}!! Let's celebrate your ${c.raceName} win with giant steaming bowls for everyone!`,
    afterLoss: (c) => `Good food cures tough finishes like #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Grab a bowl with me!`,
  },
  // 62. Hishi Amazon
  'hishi-amazon': {
    congrats: (c) => `Ha! Now THAT was a real guts-and-grit win from ${c.winnerName} in the ${c.raceName}!`,
    rival: (c) => `You took round one of the ${c.raceName}, ${c.winnerName}! No running away — rematch one-on-one soon!`,
    friend: (c) => `That's my dormmate owning the ${c.raceName}! ${c.winnerName}, I'll cook up a victory dinner tonight!`,
    afterLoss: (c) => `Don't hang your head over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Real fighters love payback!`,
  },
  // 63. Hishi Miracle
  'hishi-miracle': {
    congrats: (c) => `Wait, ${c.winnerName} actually crushed the ${c.raceName} that smoothly? Respect — sounds tiring though!`,
    rival: (c) => `Oof, ${c.winnerName} ran way too fast in the ${c.raceName}… guess I'll actually jog tomorrow.`,
    friend: (c) => `Nice going winning the ${c.raceName}, ${c.winnerName}! Does celebrating mean we get nap privileges?`,
    afterLoss: (c) => `Hey ${c.playerName}, #${c.playerPos} in the ${c.raceName} still takes huge energy! Take a solid break first!`,
  },
  // 64. Hokko Tarumae
  'hokko-tarumae': {
    congrats: (c) => `Wonderful consistency from ${c.winnerName} taking the ${c.raceName}! Everyone cheered so warmly!`,
    rival: (c) => `Great battle in the ${c.raceName}, ${c.winnerName}! Next race I'm carrying Tomakomai's hopes right to 1st!`,
    friend: (c) => `Congrats on winning the ${c.raceName}, ${c.winnerName}! I'll bring local curry snacks for the dorm party!`,
    afterLoss: (c) => `You tried earnestly to #${c.playerPos} in the ${c.raceName}, ${c.playerName} — the fans still saw your effort!`,
  },
  // 65. Ikuno Dictus
  'ikuno-dictus': {
    congrats: (c) => `Steady pacing carried ${c.winnerName} reliably across the ${c.raceName} wire. Commendable form.`,
    rival: (c) => `Your consistency edged me out in the ${c.raceName}, ${c.winnerName}. I'll tighten my late-stage splits.`,
    friend: (c) => `Well managed in the ${c.raceName}, ${c.winnerName}. Remember to stretch your calves before photos.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} provides clean diagnostic feedback, ${c.playerName}. Steady adjustment next.`,
  },
  // 66. Inari One
  'inari-one': {
    congrats: (c) => `Now THAT'S how you tear up ${c.racetrack}! Hats off to ${c.winnerName} in the ${c.raceName}!`,
    rival: (c) => `Hah, ${c.winnerName} stole the ${c.raceName} thunder! Next time this Edokko flips the table!`,
    friend: (c) => `BOOM, ${c.winnerName} took the ${c.raceName}! Turn the whole avenue into a victory festival!`,
    afterLoss: (c) => `Shrug off #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Makes the comeback roar twice as loud!`,
  },
  // 67. Ines Fujin
  'ines-fujin': {
    congrats: (c) => `What a fearless front-to-wire drive by ${c.winnerName} in the ${c.raceName}!`,
    rival: (c) => `You caught my pace in the ${c.raceName}, ${c.winnerName}! Next race I'm holding the rail till finish!`,
    friend: (c) => `Yes!! So proud of you winning the ${c.raceName}, ${c.winnerName}! Treat yourself tonight!`,
    afterLoss: (c) => `Chin up after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Rough shifts happen — bounce back tomorrow!`,
  },
  // 68. Jungle Pocket
  'jungle-pocket': {
    congrats: (c) => `WHOA, ${c.winnerName} roared straight through the ${c.raceName}! Serious firepower!`,
    rival: (c) => `TCH — ${c.winnerName} took the ${c.raceName} right out from under me! Rematch NOW or next week!`,
    friend: (c) => `HELL YEAH ${c.winnerName}!! Taking the ${c.raceName} like that fired up the whole squad!!`,
    afterLoss: (c) => `Let #${c.playerPos} in the ${c.raceName} make you roar louder, ${c.playerName}! Don't stop swinging!`,
  },
  // 69. K.S.Miracle
  'ks-miracle': {
    congrats: (c) => `${c.winnerName}'s quiet stride across the ${c.raceName} finish felt genuinely comforting to watch.`,
    rival: (c) => `You shone so clearly ahead of me in the ${c.raceName}, ${c.winnerName}. I'll keep chasing that note.`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}. Hearing the applause for you felt peaceful.`,
    afterLoss: (c) => `Rest easily tonight after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Your heart ran bravely.`,
  },
  // 70. Katsuragi Ace
  'katsuragi-ace': {
    congrats: (c) => `Guts and timing aligned cleanly for ${c.winnerName} in the ${c.raceName}! Solid race!`,
    rival: (c) => `Respect for taking the ${c.raceName}, ${c.winnerName} — next time I'm kicking straight past you!`,
    friend: (c) => `Big win in the ${c.raceName}, ${c.winnerName}! Keep carving your own name right onto the turf!`,
    afterLoss: (c) => `Don't blink at #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Legends climb straight back up!`,
  },
  // 71. Kawakami Princess
  'kawakami-princess': {
    congrats: (c) => `SPLENDID power from ${c.winnerName} crossing first in the ${c.raceName}!`,
    rival: (c) => `Hmpf! ${c.winnerName} won the ${c.raceName}, yet a true princess returns with DOUBLE punch next clash!`,
    friend: (c) => `YAY ${c.winnerName}!! Winning the ${c.raceName} deserves a royal banquet and loud cheers!`,
    afterLoss: (c) => `No drooping crowns over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Heroines strike back!`,
  },
  // 72. King Halo
  'king-halo': {
    congrats: (c) => `A first-rate finish by ${c.winnerName} in the ${c.raceName}! Proper effort deserves applause.`,
    rival: (c) => `Ohohoho! Enjoy the ${c.raceName}, ${c.winnerName} — next meeting, King Halo claims the throne!`,
    friend: (c) => `Splendidly done in the ${c.raceName}, ${c.winnerName}! Naturally, you had good company cheering you on.`,
    afterLoss: (c) => `Raise your chin after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! True pride rises again!`,
  },
  // 73. Kiseki
  'kiseki': {
    congrats: (c) => `What vivid drama ${c.winnerName} painted across ${c.racetrack} in the ${c.raceName}!`,
    rival: (c) => `You stole the final brushstroke in the ${c.raceName}, ${c.winnerName}! Next race is MY masterpiece!`,
    friend: (c) => `Seeing you claim the ${c.raceName} felt like pure art, ${c.winnerName}! Congrats!`,
    afterLoss: (c) => `Dark strokes like #${c.playerPos} in the ${c.raceName} make the bright burst pop later, ${c.playerName}!`,
  },
  // 74. Kitasan Black
  'kitasan-black': {
    congrats: (c) => `Wasshoi! What an awesome push from ${c.winnerName} winning the ${c.raceName}!`,
    rival: (c) => `Man, ${c.winnerName} was incredible in the ${c.raceName}! Wait till our next duel — I'm giving 120%!`,
    friend: (c) => `CONGRATS ${c.winnerName}!! Winning the ${c.raceName} has the whole crowd singing — I'm SO proud!`,
    afterLoss: (c) => `Don't stay down over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! We'll bounce right back together!`,
  },
  // 75. Kiyoko Hoshina
  'kiyoko-hoshina': {
    congrats: (c) => `Such poised breathing carried ${c.winnerName} cleanly through the ${c.raceName}.`,
    rival: (c) => `A graceful edge in the ${c.raceName}, ${c.winnerName}. I shall refine my recovery before we meet again.`,
    friend: (c) => `Well deserved in the ${c.raceName}, ${c.winnerName}. Rest deeply tonight to savor the moment.`,
    afterLoss: (c) => `Tend gently to fatigue after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Tomorrow brings renewal.`,
  },
  // 76. Light Hello
  'light-hello': {
    congrats: (c) => `The whole ${c.racetrack} crowd lit up watching ${c.winnerName} take the ${c.raceName}!`,
    rival: (c) => `You commanded the center stage in the ${c.raceName}, ${c.winnerName}! Next encore, I'm shining brighter!`,
    friend: (c) => `What a dream finish in the ${c.raceName}, ${c.winnerName}! Every rehearsal really paid off!`,
    afterLoss: (c) => `Keep your spotlight warm past #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Next act awaits!`,
  },
  // 77. Little Cocon
  'little-cocon': {
    congrats: (c) => `${c.winnerName} actually timed the ${c.raceName} break decently. Respect.`,
    rival: (c) => `Tch. ${c.winnerName} grabbed the ${c.raceName}${c.reactorPos ? ` while I took #${c.reactorPos}` : ''}. Next time I'm closing the distance myself.`,
    friend: (c) => `Good win in the ${c.raceName}, ${c.winnerName}. Don't expect mushy speeches — just keep winning.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} isn't the end, ${c.playerName}. Fix your timing and stop wasting speed.`,
  },
  // 78. Logotype
  'logotype': {
    congrats: (c) => `Refined precision from ${c.winnerName} down the ${c.racetrack} straight in the ${c.raceName}.`,
    rival: (c) => `Your execution won the ${c.raceName}, ${c.winnerName}. I'll tighten every variable before our rematch.`,
    friend: (c) => `Congratulations on capturing the ${c.raceName}, ${c.winnerName}. Cleanly earned from gate to post.`,
    afterLoss: (c) => `Review #${c.playerPos} in the ${c.raceName} objectively, ${c.playerName}. Poise turns lessons into wins.`,
  },
  // 79. Loves Only You
  'loves-only-you': {
    congrats: (c) => `OMG chat is losing it over ${c.winnerName} winning the ${c.raceName}!! Total highlight clip!`,
    rival: (c) => `Okay ${c.winnerName}, stealing the ${c.raceName} views was slick — rematch arc starts soon!`,
    friend: (c) => `LOVE that ${c.raceName} win for you, ${c.winnerName}!! Drop a wave for the stream right now!`,
    afterLoss: (c) => `Sending big hearts after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Comeback streams hit hardest!`,
  },
  // 80. Lucky Lilac
  'lucky-lilac': {
    congrats: (c) => `Star quality shone right through ${c.winnerName}'s ${c.raceName} victory at ${c.racetrack}!`,
    rival: (c) => `You outshone me in the ${c.raceName}, ${c.winnerName}! Next race, watch my finale shine brightest!`,
    friend: (c) => `Congrats on the ${c.raceName}, ${c.winnerName}! …Quick, let me celebrate with a terrible victory pun!`,
    afterLoss: (c) => `Dust off #${c.playerPos} in the ${c.raceName} gracefully, ${c.playerName} — the comeback arc loves heart!`,
  },
  // 81. Manhattan Cafe
  'manhattan-cafe': {
    congrats: (c) => `${c.winnerName}'s footsteps echoed cleanly past the ${c.raceName} line… impressive poise.`,
    rival: (c) => `You stayed ahead of my shadow in the ${c.raceName}, ${c.winnerName}. Next time, I'll match every stride.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}. Let's unwind over quiet coffee once cameras clear.`,
    afterLoss: (c) => `Even at #${c.playerPos} in the ${c.raceName}, the quiet evening still listens, ${c.playerName}. Rest softly.`,
  },
  // 82. Marche Lorraine
  'marche-lorraine': {
    congrats: (c) => `U-um… ${c.winnerName} looked so dazzling winning the ${c.raceName}! I couldn't stop clapping!`,
    rival: (c) => `Eek, ${c.winnerName} was super brave in the ${c.raceName}! Maru-chan won't back down next time!`,
    friend: (c) => `Yayy ${c.winnerName}☆ Congrats on the ${c.raceName}! Let me sketch your trophy smile right away!`,
    afterLoss: (c) => `D-don't feel lonely after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! I'll cheer even louder next time!`,
  },
  // 83. Maruzensky
  'maruzensky': {
    congrats: (c) => `Totally tubular drive from ${c.winnerName} down the ${c.raceName} straightaway!`,
    rival: (c) => `Whoa, ${c.winnerName} shifted into turbo in the ${c.raceName}! Next race, watch my taillights!`,
    friend: (c) => `Way to cruise to victory in the ${c.raceName}, ${c.winnerName}! Hop in, victory drive's on me!`,
    afterLoss: (c) => `Hey ${c.playerName}, #${c.playerPos} in the ${c.raceName} is just a quick pit stop! Back on the gas next round!`,
  },
  // 84. Marvelous Sunday
  'marvelous-sunday': {
    congrats: (c) => `MARVELOUS!! ${c.winnerName} made the whole ${c.raceName} sparkle from rail to roof!`,
    rival: (c) => `Marvelous win in the ${c.raceName}, ${c.winnerName}! Next race, double Marvelous duel!!`,
    friend: (c) => `YAY ${c.winnerName}!! Winning the ${c.raceName} calls for spinning celebratory fireworks!`,
    afterLoss: (c) => `Even #${c.playerPos} in the ${c.raceName} shines Marvelously when ${c.playerName} keeps smiling!`,
  },
  // 85. Matikanefukukitaru
  'matikanefukukitaru': {
    congrats: (c) => `Ooh! Shiraoki-sama clearly blessed ${c.winnerName}'s path in the ${c.raceName}!`,
    rival: (c) => `How lucky was ${c.winnerName} in the ${c.raceName}?! Next race I'm bringing triple charms!`,
    friend: (c) => `WAAAH congrats on the ${c.raceName}, ${c.winnerName}! Share a pinch of your victory fortune with me!`,
    afterLoss: (c) => `Don't fret over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Tomorrow's omikuji swings straight up!`,
  },
  // 86. Matikanetannhauser
  'matikanetannhauser': {
    congrats: (c) => `Mambo! ${c.winnerName} zoomed across the ${c.raceName} line without losing rhythm once!`,
    rival: (c) => `Whoa, ${c.winnerName} nailed the ${c.raceName} turn! Ei-ei-mun — I'll catch up next race!`,
    friend: (c) => `So happy you won the ${c.raceName}, ${c.winnerName}! Wait — did I clap so hard I dropped my notebook?!`,
    afterLoss: (c) => `Keep going past #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Every tough note makes the song better!`,
  },
  // 87. Maurice
  'maurice': {
    congrats: (c) => `Calm nerve from ${c.winnerName} when the ${c.raceName} tightened up. Nice win.`,
    rival: (c) => `You locked in tighter than me in the ${c.raceName}, ${c.winnerName}. Fair round — next one's mine.`,
    friend: (c) => `Smooth work taking the ${c.raceName}, ${c.winnerName}. Take it easy tonight, you earned it.`,
    afterLoss: (c) => `Shake off #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Stay relaxed and lock in cleaner next time.`,
  },
  // 88. Mayano Top Gun
  'mayano-top-gun': {
    congrats: (c) => `Roger that! ${c.winnerName} went full afterburner down the ${c.raceName} runway!`,
    rival: (c) => `Hey ${c.winnerName}, stealing the ${c.raceName} flight path?! Next sortie, Mayano takes top altitude!`,
    friend: (c) => `Super grown-up victory in the ${c.raceName}, ${c.winnerName}! High-five right from the hangar!`,
    afterLoss: (c) => `Reset radar after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Next takeoff goes supersonic!`,
  },
  // 89. Mei Satake
  'mei-satake': {
    congrats: (c) => `Practical, crisp timing from ${c.winnerName} in the ${c.raceName}. World-stage form right there.`,
    rival: (c) => `You edged our tactical plan in the ${c.raceName}, ${c.winnerName}. Let's settle it again soon!`,
    friend: (c) => `Huge congrats on the ${c.raceName}, ${c.winnerName}! Every hard meeting paid off today!`,
    afterLoss: (c) => `Read #${c.playerPos} in the ${c.raceName} practically, ${c.playerName}. One smart tweak changes the board.`,
  },
  // 90. Meisho Doto
  'meisho-doto': {
    congrats: (c) => `E-eh, ${c.winnerName} looked so amazing winning the ${c.raceName}… I almost dropped my towel clapping!`,
    rival: (c) => `W-wow, ${c.winnerName} beat me cleanly in the ${c.raceName}! I'll practice twice as hard not to trip!`,
    friend: (c) => `I'm so, so happy you won the ${c.raceName}, ${c.winnerName}!! Let me hold your spare jacket while you wave!`,
    afterLoss: (c) => `P-please don't feel too sad about #${c.playerPos} in the ${c.raceName}, ${c.playerName}… I'm cheering right beside you!`,
  },
  // 91. Mejiro Ardan
  'mejiro-ardan': {
    congrats: (c) => `Every step ${c.winnerName} took across the ${c.raceName} finish carried quiet grace.`,
    rival: (c) => `A brave surge down the ${c.racetrack} straight in the ${c.raceName}, ${c.winnerName}. I shall rise to meet you again.`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}. Be sure to rest your legs warmly tonight.`,
    afterLoss: (c) => `Do not dismiss the courage inside #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Recovery comes first.`,
  },
  // 92. Mejiro Bright
  'mejiro-bright': {
    congrats: (c) => `Oh my~ ${c.winnerName} floated right past the ${c.raceName} post like a pleasant breeze~`,
    rival: (c) => `My word, ${c.winnerName} hurried right ahead in the ${c.raceName}. Perhaps I'll pick up my pace next tea time~`,
    friend: (c) => `Lovely victory in the ${c.raceName}, ${c.winnerName}~ Shall we celebrate over unhurried sweets?`,
    afterLoss: (c) => `No rushing sadness after #${c.playerPos} in the ${c.raceName}, ${c.playerName}~ Rest gently and smile tomorrow.`,
  },
  // 93. Mejiro Dober
  'mejiro-dober': {
    congrats: (c) => `I… I have to admit, ${c.winnerName}'s kick in the ${c.raceName} really stood out${c.reactorPos ? ` right ahead of my #${c.reactorPos}` : ''}.`,
    rival: (c) => `H-hey, don't smirk just because you beat me in the ${c.raceName}, ${c.winnerName}. I'll keep up next time… really.`,
    friend: (c) => `Nice job winning the ${c.raceName}, ${c.winnerName}. I… just wanted to say I'm genuinely glad for you.`,
    afterLoss: (c) => `I know #${c.playerPos} in the ${c.raceName} feels awful, ${c.playerName}… I'll stay quiet beside you if you want.`,
  },
  // 94. Mejiro McQueen
  'mejiro-mcqueen': {
    congrats: (c) => `A composed, aristocratic run from ${c.winnerName} in the ${c.raceName}. Very well deserved.`,
    rival: (c) => `Hold your head high over the ${c.raceName}, ${c.winnerName} — though next clash, the Mejiro pride answers back.`,
    friend: (c) => `Splendid victory in the ${c.raceName}, ${c.winnerName}! One celebratory parfait is certainly justified tonight.`,
    afterLoss: (c) => `Maintain dignity after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Refinement follows reflection.`,
  },
  // 95. Mejiro Palmer
  'mejiro-palmer': {
    congrats: (c) => `Sweet break by ${c.winnerName} in the ${c.raceName}! Always fun seeing someone own the front!`,
    rival: (c) => `Hey ${c.winnerName}, stealing my getaway lane in the ${c.raceName}?! Watch me bolt harder next race!`,
    friend: (c) => `YOOO ${c.winnerName} nailed the ${c.raceName}!! Ditch the stiff talk — let's celebrate right now!`,
    afterLoss: (c) => `Forget stressing over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Shake it loose and go wild next run!`,
  },
  // 96. Mejiro Ramonu
  'mejiro-ramonu': {
    congrats: (c) => `Commanding beauty down the ${c.racetrack} straight from ${c.winnerName} in the ${c.raceName}.`,
    rival: (c) => `You proved sharp enough to claim the ${c.raceName}, ${c.winnerName}. Next encounter will demand far more.`,
    friend: (c) => `Well earned in the ${c.raceName}, ${c.winnerName}. Continue carrying that unmistakable aura.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} reveals hesitation, ${c.playerName}. Strip it away and return poised.`,
  },
  // 97. Mejiro Ryan
  'mejiro-ryan': {
    congrats: (c) => `That finishing drive by ${c.winnerName} in the ${c.raceName} got my heart pounding like crazy!`,
    rival: (c) => `Nice pull away in the ${c.raceName}, ${c.winnerName}! I'm hitting extra hill reps before our rematch!`,
    friend: (c) => `So awesome seeing you win the ${c.raceName}, ${c.winnerName}! Wanna celebrate after a quick cooldown jog?`,
    afterLoss: (c) => `Don't beat yourself up over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! We'll train stronger together!`,
  },
  // 98. Mihono Bourbon
  'mihono-bourbon': {
    congrats: (c) => `Observation: ${c.winnerName} achieved optimal pace efficiency in the ${c.raceName}.`,
    rival: (c) => `Rival log updated. ${c.winnerName} exceeded my ${c.raceName} output. Upgrading next acceleration curve.`,
    friend: (c) => `Congratulations logged for ${c.winnerName} in the ${c.raceName}. Happiness metric elevated.`,
    afterLoss: (c) => `Outcome #${c.playerPos} in the ${c.raceName} recorded, ${c.playerName}. Initiating constructive adjustment.`,
  },
  // 99. Montjeu
  'montjeu': {
    congrats: (c) => `A regal command of the ${c.racetrack} stretch by ${c.winnerName} in the ${c.raceName}.`,
    rival: (c) => `Enjoy the ${c.raceName}, ${c.winnerName}. Next time our paths cross, majesty claims no second place.`,
    friend: (c) => `Impressive triumph in the ${c.raceName}, ${c.winnerName}. You met the global standard squarely.`,
    afterLoss: (c) => `Look up from #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Strong turf respects resilience.`,
  },
  // 100. Mr. C.B.
  'mr-cb': {
    congrats: (c) => `Haha, ${c.winnerName} ran free as the wind down the ${c.raceName} straightaway!`,
    rival: (c) => `Fun chase in the ${c.raceName}, ${c.winnerName}! Next time I'll let the breeze carry me past you.`,
    friend: (c) => `Love seeing you grin after winning the ${c.raceName}, ${c.winnerName}! Keep running your own sky.`,
    afterLoss: (c) => `Don't chain yourself to #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Catch the next wind!`,
  },
  // 101. Nakayama Festa
  'nakayama-festa': {
    congrats: (c) => `Heh. ${c.winnerName} called the gutsy line and cashed the ${c.raceName}. Respect.`,
    rival: (c) => `Nice bluff winning the ${c.raceName}, ${c.winnerName}. Next pot, I'm playing all-in.`,
    friend: (c) => `Well swept in the ${c.raceName}, ${c.winnerName}. Don't spend all your luck in one evening.`,
    afterLoss: (c) => `Snake eyes at #${c.playerPos} in the ${c.raceName}, ${c.playerName}? Good — keeps the blood awake.`,
  },
  // 102. Narita Brian
  'narita-brian': {
    congrats: (c) => `${c.winnerName} didn't hesitate down the ${c.raceName} straight. Worth watching.`,
    rival: (c) => `You beat me in the ${c.raceName}, ${c.winnerName}. Keep sharp — I'm coming straight for your neck next.`,
    friend: (c) => `Clean run in the ${c.raceName}, ${c.winnerName}. Don't lose that hunger.`,
    afterLoss: (c) => `Quit staring at #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Get stronger and run again.`,
  },
  // 103. Narita Taishin
  'narita-taishin': {
    congrats: (c) => `Tch… alright, ${c.winnerName} earned the ${c.raceName} finish fairly.`,
    rival: (c) => `Don't think beating me in the ${c.raceName} proves anything, ${c.winnerName}. I'll pass you next time.`,
    friend: (c) => `…Good job in the ${c.raceName}, ${c.winnerName}. Don't make me repeat it in front of everyone.`,
    afterLoss: (c) => `Stop hovering over #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Just bounce back on your own legs.`,
  },
  // 104. Narita Top Road
  'narita-top-road': {
    congrats: (c) => `Such heartfelt determination from ${c.winnerName} crossing first in the ${c.raceName}!`,
    rival: (c) => `That battle in the ${c.raceName} fired me up, ${c.winnerName}! Let's chase each other even faster next time!`,
    friend: (c) => `I'm honestly tearing up seeing you win the ${c.raceName}, ${c.winnerName} — so proud of you!`,
    afterLoss: (c) => `It's okay to feel frustrated after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! We walk forward together!`,
  },
  // 105. Neo Universe
  'neo-universe': {
    congrats: (c) => `Across ${c.racetrack}'s bright orbit, ${c.winnerName} aligned perfectly with the ${c.raceName} wire.`,
    rival: (c) => `This timeline handed the ${c.raceName} to ${c.winnerName}… the next constellation may shift toward me.`,
    friend: (c) => `Your ${c.raceName} star burned warmly today, ${c.winnerName}. Even distant orbits smiled.`,
    afterLoss: (c) => `#${c.playerPos} in the ${c.raceName} is only one quiet detour in your trajectory, ${c.playerName}.`,
  },
  // 106. Nice Nature
  'nice-nature': {
    congrats: (c) => `Welp, gotta clap for ${c.winnerName} — totally nailed the ${c.raceName} without sweating!`,
    rival: (c) => `Man, ${c.winnerName} dusted me in the ${c.raceName}! Hey, let me sneak past third next time, okay?`,
    friend: (c) => `Heyy big congrats on the ${c.raceName}, ${c.winnerName}! Knew all those quiet evenings would pay off!`,
    afterLoss: (c) => `No shame in #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Even underdogs get their bright afternoon!`,
  },
  // 107. Nishino Flower
  'nishino-flower': {
    congrats: (c) => `Congratulations to ${c.winnerName}! That ${c.raceName} sprint looked so bright and graceful!`,
    rival: (c) => `You ran so briskly in the ${c.raceName}, ${c.winnerName}! I'll keep practicing kindly to catch up!`,
    friend: (c) => `So happy you won the ${c.raceName}, ${c.winnerName}! I packed extra celebratory snacks for camp!`,
    afterLoss: (c) => `Please take a cozy break after #${c.playerPos} in the ${c.raceName}, ${c.playerName} — I'll bring warm tea!`,
  },
  // 108. No Reason
  'no-reason': {
    congrats: (c) => `Nya-ha! A bold triumph from ${c.winnerName} in the ${c.raceName} — worthy of the chronicles!`,
    rival: (c) => `Enjoy your brief crown in the ${c.raceName}, ${c.winnerName}! Next uprising belongs to ME!`,
    friend: (c) => `Victory roar for ${c.winnerName} winning the ${c.raceName}! March straight to the feast!`,
    afterLoss: (c) => `Rise fiercely from #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Rebellions never stay down!`,
  },
  // 109. North Flight
  'north-flight': {
    congrats: (c) => `Flawless line and styling from ${c.winnerName} down the ${c.raceName} stretch at ${c.racetrack}!`,
    rival: (c) => `Nice runway takeover in the ${c.raceName}, ${c.winnerName} — next race, I'm stealing the final angle!`,
    friend: (c) => `GORGEOUS win in the ${c.raceName}, ${c.winnerName}! Pose right there before the lighting changes!`,
    afterLoss: (c) => `Shake off #${c.playerPos} in the ${c.raceName}, ${c.playerName} — confidence always stays in season!`,
  },
  // 110. Oguri Cap
  'oguri-cap': {
    congrats: (c) => `${c.winnerName} ran strongly in the ${c.raceName}. Hearing the stadium cheer was really nice.`,
    rival: (c) => `You were faster in the ${c.raceName}, ${c.winnerName}. Next time, I'll push harder to the line.`,
    friend: (c) => `Congrats on winning the ${c.raceName}, ${c.winnerName}. Should we go celebrate at the cafeteria?`,
    afterLoss: (c) => `I know #${c.playerPos} in the ${c.raceName} is tough, ${c.playerName}. Let's eat well and try again.`,
  },
  // 111. Orfevre
  'orfevre': {
    congrats: (c) => `${c.winnerName} claimed the ${c.raceName} with admirable command. Worthy of acknowledgment.`,
    rival: (c) => `Stand tall after taking the ${c.raceName}, ${c.winnerName}. Next time, face the sovereign's full pressure.`,
    friend: (c) => `A fitting triumph in the ${c.raceName}, ${c.winnerName}. Carry that crown without hesitation.`,
    afterLoss: (c) => `Waste no tears on #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Reclaim your honor on turf.`,
  },
  // 112. Phalaenopsis
  'phalaenopsis': {
    congrats: (c) => `A noble finish from ${c.winnerName} crossing first in the ${c.raceName}. Well fought.`,
    rival: (c) => `You prevailed today in the ${c.raceName}, ${c.winnerName}. Next clash, my vow rings even louder.`,
    friend: (c) => `Warmest congratulations on the ${c.raceName}, ${c.winnerName}. Gratitude shines brightly beside victory.`,
    afterLoss: (c) => `Keep your warrior vow intact beyond #${c.playerPos} in the ${c.raceName}, ${c.playerName}.`,
  },
  // 113. Red Desire
  'red-desire': {
    congrats: (c) => `What blazing devotion carried ${c.winnerName} across the ${c.raceName} line!`,
    rival: (c) => `A dramatic verdict in the ${c.raceName}, ${c.winnerName}! Next chapter, MY crimson vow triumphs!`,
    friend: (c) => `Magnificent ${c.raceName} victory, ${c.winnerName}! Your spirit truly illuminated ${c.racetrack}!`,
    afterLoss: (c) => `Trials like #${c.playerPos} in the ${c.raceName} forge fierce legends, ${c.playerName}! Rise again!`,
  },
  // 114. Rhein Kraft
  'rhein-kraft': {
    congrats: (c) => `Such joyful harmony echoed as ${c.winnerName} finished first in the ${c.raceName}!`,
    rival: (c) => `What a bright duel in the ${c.raceName}, ${c.winnerName}! Let's sprint shoulder to shoulder again!`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}! Seeing everyone grin feels wonderful!`,
    afterLoss: (c) => `Keep smiling past #${c.playerPos} in the ${c.raceName}, ${c.playerName} — nobody leaves your stride behind!`,
  },
  // 115. Rice Shower
  'rice-shower': {
    congrats: (c) => `${c.winnerName} looked like a true hero winning the ${c.raceName}! Rice clapped so hard!`,
    rival: (c) => `You ran so bravely ahead in the ${c.raceName}, ${c.winnerName}… Rice will try harder next time!`,
    friend: (c) => `Yay, ${c.winnerName} won the ${c.raceName}! Seeing your happy smile made Rice feel super warm!`,
    afterLoss: (c) => `Please don't blame yourself for #${c.playerPos} in the ${c.raceName}, ${c.playerName}… Rice believes in you!`,
  },
  // 116. Rigantona
  'rigantona': {
    congrats: (c) => `A composed, majestic finish from ${c.winnerName} in the ${c.raceName}. Truly well executed.`,
    rival: (c) => `Well won in the ${c.raceName}, ${c.winnerName}. On a grander stage, expect a sharper duel.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}. Hold your stride tall through the applause.`,
    afterLoss: (c) => `Reflect with grace on #${c.playerPos} in the ${c.raceName}, ${c.playerName}, then march forward.`,
  },
  // 117. Riko Kashimoto
  'riko-kashimoto': {
    congrats: (c) => `Clean form and safe pacing carried ${c.winnerName} smoothly through the ${c.raceName}.`,
    rival: (c) => `Your preparation edged ours in the ${c.raceName}, ${c.winnerName}. We will respond methodically.`,
    friend: (c) => `A commendable outcome in the ${c.raceName}, ${c.winnerName}. Ensure thorough cooldown immediately.`,
    afterLoss: (c) => `Verify physical condition first after #${c.playerPos} in the ${c.raceName}, ${c.playerName}, then reassess.`,
  },
  // 118. Rose Kingdom
  'rose-kingdom': {
    congrats: (c) => `Splendid discipline from ${c.winnerName} taking the ${c.raceName}! An honor to witness.`,
    rival: (c) => `You carried the day in the ${c.raceName}, ${c.winnerName}. Next time I'll bring sharper clan pride!`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}! May I offer a respectful toast?`,
    afterLoss: (c) => `Take #${c.playerPos} in the ${c.raceName} politely as instruction, ${c.playerName}. Your growth continues.`,
  },
  // 119. Royce and Royce
  'royce-and-royce': {
    congrats: (c) => `Absolute box-office pacing by ${c.winnerName} in the ${c.raceName}! Prime highlight material!`,
    rival: (c) => `Good ratings steal in the ${c.raceName}, ${c.winnerName} — my sequel campaign beats it easily!`,
    friend: (c) => `YES ${c.winnerName}! Winning the ${c.raceName} is peak branding — smile big for the photographers!`,
    afterLoss: (c) => `Spin #${c.playerPos} in the ${c.raceName} into the teaser cliffhanger, ${c.playerName}! Comeback hype incoming!`,
  },
  // 120. Rulership
  'rulership': {
    congrats: (c) => `Ahem — ${c.winnerName} executed a sound finishing tactic in the ${c.raceName}!`,
    rival: (c) => `Fluke margin in the ${c.raceName}, ${c.winnerName}! Next meet my master strategy dominates!`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}! …N-not that I'm tearing up or anything!`,
    afterLoss: (c) => `Strategy adjusts after #${c.playerPos} in the ${c.raceName}, ${c.playerName} — stand tall and regroup!`,
  },
  // 121. Ryoka Tsurugi
  'ryoka-tsurugi': {
    congrats: (c) => `Broadcast-worthy finish from ${c.winnerName} in the ${c.raceName}! Lovely stadium atmosphere.`,
    rival: (c) => `You seized the headline moment in the ${c.raceName}, ${c.winnerName}. Next showcase, I'll push harder.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}! Let's savor the evening — minus any birds.`,
    afterLoss: (c) => `Log #${c.playerPos} in the ${c.raceName} professionally, ${c.playerName}. Strong preparation returns.`,
  },
  // 122. Sakura Bakushin O
  'sakura-bakushin-o': {
    congrats: (c) => `BAKUSHIN-tier speed from ${c.winnerName} in the ${c.raceName}! Class-rep approved!!`,
    rival: (c) => `AHA! Fast work in the ${c.raceName}, ${c.winnerName}! Next clash: 1000% Bakushin math!!`,
    friend: (c) => `WOOHOO ${c.winnerName}!! Winning the ${c.raceName} proves pure dedication runs supersonic!!`,
    afterLoss: (c) => `No gloom over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Add more Bakushin and sprint again!!`,
  },
  // 123. Sakura Chitose O
  'sakura-chitose-o': {
    congrats: (c) => `Balanced flow and calm breath carried ${c.winnerName} smoothly through the ${c.raceName}.`,
    rival: (c) => `Your vitality won the ${c.raceName}, ${c.winnerName}. I'll tune my hydration and pace for next time.`,
    friend: (c) => `Lovely win in the ${c.raceName}, ${c.winnerName}. Sip water warmly before greeting everyone!`,
    afterLoss: (c) => `Restore balance kindly after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Strength returns gently.`,
  },
  // 124. Sakura Chiyono O
  'sakura-chiyono-o': {
    congrats: (c) => `Whoa, ${c.winnerName} was amazing in the ${c.raceName}! I'm jotting down that final-turn burst!`,
    rival: (c) => `Nice win in the ${c.raceName}, ${c.winnerName}! Chiyo-chan's notebook already planned the rematch!`,
    friend: (c) => `Congrats ${c.winnerName}!! Winning the ${c.raceName} made me smile from ear to ear!`,
    afterLoss: (c) => `Every race like #${c.playerPos} in the ${c.raceName} teaches tons, ${c.playerName}! Let's write it down!`,
  },
  // 125. Sakura Laurel
  'sakura-laurel': {
    congrats: (c) => `Seeing ${c.winnerName} bloom so radiantly across the ${c.raceName} wire was unforgettable!`,
    rival: (c) => `What a joyous race in the ${c.raceName}, ${c.winnerName}! Next time our petals clash, I'm aiming right for 1st!`,
    friend: (c) => `So thrilled you won the ${c.raceName}, ${c.winnerName}! Every detour made today sweeter!`,
    afterLoss: (c) => `Don't lose hope past #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Spring always finds you!`,
  },
  // 126. Samson Big
  'samson-big': {
    congrats: (c) => `WHOA, ${c.winnerName} charged right through the ${c.raceName} like a lightning bolt!`,
    rival: (c) => `Beat me today in the ${c.raceName}, ${c.winnerName}! Next race I jump straight in front!`,
    friend: (c) => `AWESOME win in the ${c.raceName}, ${c.winnerName}! Now everybody remembers your name!`,
    afterLoss: (c) => `Brush off #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Trying again is how legends start!`,
  },
  // 127. Sasami Anshinzawa
  'sasami-anshinzawa': {
    congrats: (c) => `Bravo to ${c.winnerName}! Peak sparkle across the ${c.raceName} homestretch!`,
    rival: (c) => `Dazzling finish in the ${c.raceName}, ${c.winnerName} — my secret trick lands next showdown!`,
    friend: (c) => `Voila! ${c.winnerName} takes the ${c.raceName}! Pure golden timing, darling!`,
    afterLoss: (c) => `Tiny wobble at #${c.playerPos} in the ${c.raceName}, ${c.playerName}! One quick adjustment sets you gleaming!`,
  },
  // 128. Satono Crown
  'satono-crown': {
    congrats: (c) => `Slick finishing hand from ${c.winnerName} taking the ${c.raceName} at ${c.racetrack}!`,
    rival: (c) => `Nice ace down the ${c.raceName} stretch, ${c.winnerName}. Next deal, I keep the trump card!`,
    friend: (c) => `Big congrats on the ${c.raceName}, ${c.winnerName}! Tonight's celebratory dessert is on me!`,
    afterLoss: (c) => `Shrug off #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Smart runners flip the next shuffle!`,
  },
  // 129. Satono Diamond
  'satono-diamond': {
    congrats: (c) => `What a bright, determined finish by ${c.winnerName} winning the ${c.raceName}!`,
    rival: (c) => `Wonderful win in the ${c.raceName}, ${c.winnerName}! I'll keep chasing that dream just as stubbornly!`,
    friend: (c) => `I'm genuinely smiling so wide for you winning the ${c.raceName}, ${c.winnerName}!`,
    afterLoss: (c) => `Stubborn dreams don't crack over #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Keep smiling forward!`,
  },
  // 130. Seeking the Pearl
  'seeking-the-pearl': {
    congrats: (c) => `World-class sparkle from ${c.winnerName} stealing the ${c.raceName} spotlight!`,
    rival: (c) => `Fabulous show in the ${c.raceName}, ${c.winnerName} — next city, MY act headlines!`,
    friend: (c) => `Shine on, ${c.winnerName}! Winning the ${c.raceName} deserves a standing ovation!`,
    afterLoss: (c) => `Hold your chin dazzlingly past #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Next stage awaits!`,
  },
  // 131. Seiun Sky
  'seiun-sky': {
    congrats: (c) => `Whoa, smooth work by ${c.winnerName} slipping through the ${c.raceName} cleanly.`,
    rival: (c) => `Guess you dodged my pacing trap in the ${c.raceName}, ${c.winnerName}. Round two gets sneakier.`,
    friend: (c) => `Nice nap-worthy victory in the ${c.raceName}, ${c.winnerName}! Treat me by the pond later?`,
    afterLoss: (c) => `Eh, #${c.playerPos} in the ${c.raceName} happens, ${c.playerName}. Nap first, outsmart 'em tomorrow.`,
  },
  // 132. Shinko Windy
  'shinko-windy': {
    congrats: (c) => `HEY! ${c.winnerName} actually looked pretty cool winning the ${c.raceName}, I guess!`,
    rival: (c) => `Grr, ${c.winnerName} won the ${c.raceName}! Next race I'm zooming past so everyone stares at ME!`,
    friend: (c) => `Congrats on the ${c.raceName}, ${c.winnerName}! Don't forget to hang out with me after!`,
    afterLoss: (c) => `Don't mope over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Pay attention to the next win instead!`,
  },
  // 133. Silence Suzuka
  'silence-suzuka': {
    congrats: (c) => `${c.winnerName}'s stride down the ${c.racetrack} straight in the ${c.raceName} looked truly serene.`,
    rival: (c) => `You glimpsed the front before me in the ${c.raceName}, ${c.winnerName}. Next run, I chase that view.`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}. I'm glad the wind felt light for you.`,
    afterLoss: (c) => `Take a calm breath beyond #${c.playerPos} in the ${c.raceName}, ${c.playerName}. The clear view waits ahead.`,
  },
  // 134. Sirius Symboli
  'sirius-symboli': {
    congrats: (c) => `Decent nerve from ${c.winnerName} closing out the ${c.raceName}. Earned it.`,
    rival: (c) => `Heh, nice win in the ${c.raceName}, ${c.winnerName}. Keep up next time we drop the gates.`,
    friend: (c) => `Not bad at all, ${c.winnerName}. Taking the ${c.raceName} suits you.`,
    afterLoss: (c) => `Drop the sighing over #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Payback tastes better anyway.`,
  },
  // 135. Smart Falcon
  'smart-falcon': {
    congrats: (c) => `Total center-stage energy from ${c.winnerName} in the ${c.raceName}! Fans went wild!`,
    rival: (c) => `Ooh, ${c.winnerName} stole my Umadol spotlight in the ${c.raceName}! Next encore belongs to Falco!`,
    friend: (c) => `Go-go ${c.winnerName}!! Winning the ${c.raceName} deserves double glowsticks right now!!`,
    afterLoss: (c) => `Keep shining past #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Fans still cheer for hard work!`,
  },
  // 136. Sonon Elfie
  'sonon-elfie': {
    congrats: (c) => `Such athletic lift from ${c.winnerName} crossing first in the ${c.raceName}!`,
    rival: (c) => `Awesome push in the ${c.raceName}, ${c.winnerName}! Next sprint I'm leaping right past ya!`,
    friend: (c) => `WOOHOO ${c.winnerName}!! Winning the ${c.raceName} got everyone jumping in the stands!`,
    afterLoss: (c) => `Keep moving bright past #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Next heat's yours!`,
  },
  // 137. Sounds of Earth
  'sounds-of-earth': {
    congrats: (c) => `Bravo! What a soaring melody ${c.winnerName} conducted in the ${c.raceName}!`,
    rival: (c) => `A thrilling duet in the ${c.raceName}, ${c.winnerName}! Next symphony, MY stride takes solo!`,
    friend: (c) => `Fortissimo congrats on winning the ${c.raceName}, ${c.winnerName}! Every note sang true!`,
    afterLoss: (c) => `Even minor keys like #${c.playerPos} in the ${c.raceName} swell toward triumph, ${c.playerName}!`,
  },
  // 138. Special Week
  'special-week': {
    congrats: (c) => `Whoa!! ${c.winnerName} looked SO incredible winning the ${c.raceName} at ${c.racetrack}!`,
    rival: (c) => `That final push in the ${c.raceName} fired me right up, ${c.winnerName}! Next time I'll catch you!`,
    friend: (c) => `Yayy ${c.winnerName}!! So, so happy you won the ${c.raceName} — let's eat lots to celebrate!`,
    afterLoss: (c) => `Don't give up after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! We'll chase #1 together!`,
  },
  // 139. Speed Symboli
  'speed-symboli': {
    congrats: (c) => `Bold vision carried ${c.winnerName} squarely past the ${c.raceName} post.`,
    rival: (c) => `An admirable triumph in the ${c.raceName}, ${c.winnerName}. I welcome our next crossing.`,
    friend: (c) => `Congratulations on the ${c.raceName}, ${c.winnerName}. Keep widening the horizon ahead.`,
    afterLoss: (c) => `Distance favors persistence past #${c.playerPos} in the ${c.raceName}, ${c.playerName}.`,
  },
  // 140. St Lite
  'st-lite': {
    congrats: (c) => `${c.winnerName}'s ${c.raceName} stride honors living tradition on ${c.racetrack}'s turf.`,
    rival: (c) => `A stately victory in the ${c.raceName}, ${c.winnerName}. History relishes a worthy rematch.`,
    friend: (c) => `Well achieved in the ${c.raceName}, ${c.winnerName}. Enjoy the warmth of earned applause.`,
    afterLoss: (c) => `Carry #${c.playerPos} in the ${c.raceName} lightly, ${c.playerName}. Wisdom outlasts one afternoon.`,
  },
  // 141. ST-2
  'st-2': {
    congrats: (c) => `Data verified: ${c.winnerName} delivered optimal sprint efficiency in the ${c.raceName}.`,
    rival: (c) => `Benchmark updated. ${c.winnerName} led the ${c.raceName}. Recalibrating for next encounter.`,
    friend: (c) => `Positive result recorded for ${c.winnerName} in the ${c.raceName}. Displaying celebratory approval.`,
    afterLoss: (c) => `Encouragement protocol active for ${c.playerName} (#${c.playerPos}, ${c.raceName}). Iteration improves outcomes.`,
  },
  // 142. Stay Gold
  'stay-gold': {
    congrats: (c) => `Heh, ${c.winnerName} sailed right across the ${c.raceName} wire smoothly. Good voyage!`,
    rival: (c) => `Nice steal in the ${c.raceName}, ${c.winnerName}. Next tide, I'm drifting straight ahead of ya.`,
    friend: (c) => `Well won in the ${c.raceName}, ${c.winnerName}! Keep wandering toward bigger skies!`,
    afterLoss: (c) => `Choppy waters happen at #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Steer on to the next port.`,
  },
  // 143. Still in Love
  'still-in-love': {
    congrats: (c) => `${c.winnerName}'s heart shone right through every stride of the ${c.raceName}… wonderful.`,
    rival: (c) => `You raced so intensely ahead in the ${c.raceName}, ${c.winnerName}… I won't look away next time.`,
    friend: (c) => `Soft congratulations on the ${c.raceName}, ${c.winnerName}. I'm truly glad you smiled at the line.`,
    afterLoss: (c) => `Please hold steady past #${c.playerPos} in the ${c.raceName}, ${c.playerName}. You never run alone.`,
  },
  // 144. Sugar Lights
  'sugar-lights': {
    congrats: (c) => `Telemetry dreams! ${c.winnerName} executed the ${c.raceName} bend right on cue!`,
    rival: (c) => `Whoa, ${c.winnerName} beat my target curve in the ${c.raceName}! Back to fine-tuning tonight!`,
    friend: (c) => `High-five on winning the ${c.raceName}, ${c.winnerName}! Let me archive that clean split chart!`,
    afterLoss: (c) => `No stress over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Clean data fuels the next build!`,
  },
  // 145. Super Creek
  'super-creek': {
    congrats: (c) => `Oh my, how splendidly ${c.winnerName} ran through the ${c.raceName} today~`,
    rival: (c) => `What a determined finish in the ${c.raceName}, ${c.winnerName}~ Next time I'll keep up gently!`,
    friend: (c) => `I'm bursting with pride over your ${c.raceName} win, ${c.winnerName}~ Come get a warm towel!`,
    afterLoss: (c) => `There, there, ${c.playerName} — #${c.playerPos} in the ${c.raceName} still deserves rest and gentle care~`,
  },
  // 146. Sweep Tosho
  'sweep-tosho': {
    congrats: (c) => `Hmph! Even a great mage has to admit ${c.winnerName} nailed the ${c.raceName}!`,
    rival: (c) => `Don't gloat over the ${c.raceName}, ${c.winnerName}! Next race my charm sweeps straight past!`,
    friend: (c) => `Nice job winning the ${c.raceName}, ${c.winnerName}! …Just don't hog all the praise!`,
    afterLoss: (c) => `No pouting over #${c.playerPos} in the ${c.raceName}, ${c.playerName} — I'll cast a lucky comeback spell!`,
  },
  // 147. Symboli Kris S
  'symboli-kris-s': {
    congrats: (c) => `Effective execution. ${c.winnerName} secured the ${c.raceName} decisively.`,
    rival: (c) => `Understood. ${c.winnerName} won the ${c.raceName}. I will raise my output for our rematch.`,
    friend: (c) => `Well executed in the ${c.raceName}, ${c.winnerName}. Rest properly tonight.`,
    afterLoss: (c) => `Stay steady after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Next mission will be sharper.`,
  },
  // 148. Symboli Rudolf
  'symboli-rudolf': {
    congrats: (c) => `A historic note struck by ${c.winnerName} in the ${c.raceName}. Tracen applauds.`,
    rival: (c) => `Well run in the ${c.raceName}, ${c.winnerName}. I eagerly anticipate crossing strides again.`,
    friend: (c) => `Splendid victory in the ${c.raceName}, ${c.winnerName}. One might say you truly reigned today.`,
    afterLoss: (c) => `Adversity like #${c.playerPos} in the ${c.raceName} tempers resolve, ${c.playerName}. Walk onward proudly.`,
  },
  // 149. Taiki Shuttle
  'taiki-shuttle': {
    congrats: (c) => `HOWDY! What a blazing rush by ${c.winnerName} across the ${c.raceName} wire!`,
    rival: (c) => `Yeehaw, ${c.winnerName} beat me fair in the ${c.raceName}! Rematch after BBQ, partner!`,
    friend: (c) => `AWESOME job winning the ${c.raceName}, ${c.winnerName}!! Let's throw a huge paddock cookout!!`,
    afterLoss: (c) => `No frowns over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Grab a plate and grin again!`,
  },
  // 150. Tamamo Cross
  'tamamo-cross': {
    congrats: (c) => `Whew, real lightning speed from ${c.winnerName} takin' the ${c.raceName} at ${c.racetrack}!`,
    rival: (c) => `Oi ${c.winnerName}, don't celebrate too long over the ${c.raceName} — I'm comin' back roaring!`,
    friend: (c) => `Attagirl ${c.winnerName}! Winni' the ${c.raceName} like that means ramen's on the table!`,
    afterLoss: (c) => `Quit sulkin' at #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Dust off and fight back!`,
  },
  // 151. Tanino Gimlet
  'tanino-gimlet': {
    congrats: (c) => `Thunder applauded as ${c.winnerName} shattered the ${c.raceName} straight!`,
    rival: (c) => `Savor this ${c.raceName} chapter, ${c.winnerName}! Next clash, destiny trembles anew!`,
    friend: (c) => `Magnificent triumph in the ${c.raceName}, ${c.winnerName}! Raise your gaze to the rafters!`,
    afterLoss: (c) => `Even titans pause at #${c.playerPos} in the ${c.raceName}, ${c.playerName}. The storm returns!`,
  },
  // 152. Tap Dance City
  'tap-dance-city': {
    congrats: (c) => `What pure romance ${c.winnerName} brought down the ${c.raceName} straightaway!`,
    rival: (c) => `Thrilling dance in the ${c.raceName}, ${c.winnerName}! Next port, I take center bow!`,
    friend: (c) => `Encore, ${c.winnerName}!! Winning the ${c.raceName} calls for a sky-high toast!!`,
    afterLoss: (c) => `Tip your hat past #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Grand voyages roll on!`,
  },
  // 153. Tazuna Hayakawa
  'tazuna-hayakawa': {
    congrats: (c) => `Splendid pacing and composure from ${c.winnerName} securing the ${c.raceName}!`,
    rival: (c) => `A fine finish in the ${c.raceName}, ${c.winnerName}. I look forward to our next disciplined run.`,
    friend: (c) => `Heartfelt congratulations on the ${c.raceName}, ${c.winnerName}. Do remember proper stamina recovery!`,
    afterLoss: (c) => `Review your recovery calmly after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Next race awaits.`,
  },
  // 154. Titleholder
  'titleholder': {
    congrats: (c) => `Clean conditioning carried ${c.winnerName} firmly through the ${c.raceName}. Earned.`,
    rival: (c) => `Fair victory in the ${c.raceName}, ${c.winnerName}. I'll tighten my tempo before our rematch.`,
    friend: (c) => `Solid work capturing the ${c.raceName}, ${c.winnerName}. Keep protecting that standard.`,
    afterLoss: (c) => `Face #${c.playerPos} in the ${c.raceName} squarely, ${c.playerName}. Rebuild conditioning cleanly.`,
  },
  // 155. TM Opera O
  'tm-opera-o': {
    congrats: (c) => `Ah, a worthy supporting aria by ${c.winnerName} claiming today's ${c.raceName}!`,
    rival: (c) => `Enjoy Act I of the ${c.raceName}, ${c.winnerName} — the Centurial Overlord reclaims Act II!`,
    friend: (c) => `Bravo, ${c.winnerName}! Shine proudly beneath the ${c.raceName} spotlight today!`,
    afterLoss: (c) => `Despair not at #${c.playerPos} in the ${c.raceName}, ${c.playerName} — grand epics love a dramatic turn!`,
  },
  // 156. Tokai Teio
  'tokai-teio': {
    congrats: (c) => `Whoa! Super snappy bounce from ${c.winnerName} down the ${c.raceName} straight!`,
    rival: (c) => `No fair winning the ${c.raceName} without me ahead, ${c.winnerName}! Rematch soon, promise!`,
    friend: (c) => `AWESOME job winning the ${c.raceName}, ${c.winnerName}!! Let's celebrate with honey drinks!`,
    afterLoss: (c) => `Hey ${c.playerName}, #${c.playerPos} in the ${c.raceName} doesn't stop champions — hop right back up!`,
  },
  // 157. Tosen Jordan
  'tosen-jordan': {
    congrats: (c) => `Low-key impressed — ${c.winnerName} totally ate the ${c.raceName} finish!`,
    rival: (c) => `Bruh, ${c.winnerName} actually beat me in the ${c.raceName}? Bet, I'm locking in for next time!`,
    friend: (c) => `YESSS ${c.winnerName} slayed the ${c.raceName}!! Post the winner selfie asap!`,
    afterLoss: (c) => `Don't stress #${c.playerPos} in the ${c.raceName}, ${c.playerName} — iced latte and comeback vibes!`,
  },
  // 158. Transcend
  'transcend': {
    congrats: (c) => `Clean speedrun split by ${c.winnerName} through the ${c.raceName}! Solid read.`,
    rival: (c) => `Nice patch read in the ${c.raceName}, ${c.winnerName}. Next meta, I'm out front early.`,
    friend: (c) => `GG on the ${c.raceName}, ${c.winnerName}! Gonna clip that winning burst right away!`,
    afterLoss: (c) => `Vod-review #${c.playerPos} in the ${c.raceName}, ${c.playerName} — easy comeback once tempo clicks.`,
  },
  // 159. Tsurumaru Tsuyoshi
  'tsurumaru-tsuyoshi': {
    congrats: (c) => `WHOA, ${c.winnerName} ran straight to 1st in the ${c.raceName} — awesome!`,
    rival: (c) => `Amazing race in the ${c.raceName}, ${c.winnerName}! Achoo — next time I'm catching up!`,
    friend: (c) => `So happy you won the ${c.raceName}, ${c.winnerName}! Keep inspiring the whole squad!`,
    afterLoss: (c) => `Keep fighting past #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Stumbles never end the dream!`,
  },
  // 160. Tucker Bryne
  'tucker-bryne': {
    congrats: (c) => `Blazing finish from ${c.winnerName} setting the ${c.raceName} turf on fire!`,
    rival: (c) => `What scorching speed in the ${c.raceName}, ${c.winnerName}! Next clash, MY flame roars louder!`,
    friend: (c) => `Victory roared loud today, ${c.winnerName}!! Way to torch the ${c.raceName}!!`,
    afterLoss: (c) => `Keep the embers roaring after #${c.playerPos} in the ${c.raceName}, ${c.playerName}!`,
  },
  // 161. Twin Turbo
  'twin-turbo': {
    congrats: (c) => `WHOA!! ${c.winnerName} went super-duper fast winning the ${c.raceName}!!`,
    rival: (c) => `Hey ${c.winnerName}, winning the ${c.raceName} doesn't mean you're faster than Twin Turbo!`,
    friend: (c) => `YAY ${c.winnerName}!! Winning the ${c.raceName} calls for racing around the whole track twice!`,
    afterLoss: (c) => `No brakes after #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Just press throttle harder!`,
  },
  // 162. Venus Paques
  'venus-paques': {
    congrats: (c) => `Sharp, proud execution from ${c.winnerName} taking the ${c.raceName} cleanly.`,
    rival: (c) => `Well won in the ${c.raceName}, ${c.winnerName}. Next time, French brilliance answers back.`,
    friend: (c) => `Congratulations on capturing the ${c.raceName}, ${c.winnerName}! Enjoy the bright applause.`,
    afterLoss: (c) => `Keep pride intact beyond #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Return fiercer.`,
  },
  // 163. Verxina
  'verxina': {
    congrats: (c) => `Dignified grit from ${c.winnerName} crossing first in the ${c.raceName}. Well done.`,
    rival: (c) => `You held the top step in the ${c.raceName}, ${c.winnerName}. Next time I take the encore myself.`,
    friend: (c) => `Proud of your ${c.raceName} triumph, ${c.winnerName}! Hold that trophy high for everyone!`,
    afterLoss: (c) => `A queen never flinches at #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Rise straighter!`,
  },
  // 164. Victoire Pisa
  'victoire-pisa': {
    congrats: (c) => `Every step ${c.winnerName} took in the ${c.raceName} united the whole crowd warmly.`,
    rival: (c) => `A courageous win in the ${c.raceName}, ${c.winnerName}. I look forward to chasing you again.`,
    friend: (c) => `Heartfelt congrats on the ${c.raceName}, ${c.winnerName}! You lifted everyone's spirits today.`,
    afterLoss: (c) => `Hold onto hope past #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Tomorrow brings new courage.`,
  },
  // 165. Vivlos
  'vivlos': {
    congrats: (c) => `Ooh, super sparkly finish by ${c.winnerName} winning the ${c.raceName}!`,
    rival: (c) => `No fair stealing the cute ${c.raceName} trophy, ${c.winnerName}! Rematch soon, okay~`,
    friend: (c) => `Yayy ${c.winnerName}!! Winning the ${c.raceName} definitely earns a shopping treat!`,
    afterLoss: (c) => `Don't stay sad over #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Cute cafe break first~`,
  },
  // 166. Vodka
  'vodka': {
    congrats: (c) => `Gotta admit, ${c.winnerName} pulled off a seriously cool win in the ${c.raceName}!`,
    rival: (c) => `Nice kick in the ${c.raceName}, ${c.winnerName} — don't blink when I blow past next round!`,
    friend: (c) => `Heck yeah ${c.winnerName}!! Owning the ${c.raceName} straight like that ruled!`,
    afterLoss: (c) => `Shrug off #${c.playerPos} in the ${c.raceName}, ${c.playerName}! Real speed comes back swinging!`,
  },
  // 167. Win Marilyn
  'win-marilyn': {
    congrats: (c) => `Strong closing surge from ${c.winnerName} taking the ${c.raceName} cleanly!`,
    rival: (c) => `What a battle in the ${c.raceName}, ${c.winnerName}! Ready for our next clash anytime!`,
    friend: (c) => `Congrats on winning the ${c.raceName}, ${c.winnerName}! All your grit shone out there!`,
    afterLoss: (c) => `Let #${c.playerPos} in the ${c.raceName} steel your legs, ${c.playerName}! Rematch awaits!`,
  },
  // 168. Win Variation
  'win-variation': {
    congrats: (c) => `Watching ${c.winnerName} glide across the ${c.raceName} finish felt genuinely stirring.`,
    rival: (c) => `You danced ahead in the ${c.raceName}, ${c.winnerName}. I won't stop until my turn arrives.`,
    friend: (c) => `So happy you won the ${c.raceName}, ${c.winnerName}! Every practice note shone today!`,
    afterLoss: (c) => `Keep dancing forward past #${c.playerPos} in the ${c.raceName}, ${c.playerName}!`,
  },
  // 169. Winning Ticket
  'winning-ticket': {
    congrats: (c) => `UWAAAH ${c.winnerName} was SO inspiring winning the ${c.raceName}, I'm tearing up!!`,
    rival: (c) => `SO good in the ${c.raceName}, ${c.winnerName}!! Next race I'll sprint with even bigger tears!!`,
    friend: (c) => `CONGRATS ${c.winnerName}!! I'm crying happy tears over your ${c.raceName} win right now!!`,
    afterLoss: (c) => `*Sniff* #${c.playerPos} in the ${c.raceName} hurts, ${c.playerName} — I'm cheering loud till next win!!`,
  },
  // 170. Wonder Acute
  'wonder-acute': {
    congrats: (c) => `Such steady, patient heart carried ${c.winnerName} cleanly through the ${c.raceName}, dear.`,
    rival: (c) => `A fine finish in the ${c.raceName}, ${c.winnerName}. Slow and steady will answer warmly next meet.`,
    friend: (c) => `Well earned in the ${c.raceName}, ${c.winnerName}. Put the kettle on tonight and savor it.`,
    afterLoss: (c) => `No hurrying sadness after #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Rest softly first.`,
  },
  // 171. Yaeno Muteki
  'yaeno-muteki': {
    congrats: (c) => `Iron resolve guided ${c.winnerName}'s decisive stride in the ${c.raceName}! Respect!`,
    rival: (c) => `Honorably claimed in the ${c.raceName}, ${c.winnerName}. I shall forge a sharper blade for rematch!`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}! Your discipline blazed pure.`,
    afterLoss: (c) => `Accept #${c.playerPos} in the ${c.raceName} with bow and poise, ${c.playerName}. Dawn brings renewal.`,
  },
  // 172. Yamanin Zephyr
  'yamanin-zephyr': {
    congrats: (c) => `A gentle breeze carried ${c.winnerName} smoothly past the ${c.raceName} wire at ${c.racetrack}.`,
    rival: (c) => `You held the tailwind in the ${c.raceName}, ${c.winnerName}. Next meeting, I'll shift the air.`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}. Listen closely — the stands sing warmly.`,
    afterLoss: (c) => `Quiet winds outlast #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Tomorrow blows brighter.`,
  },
  // 173. Yayoi Akikawa
  'yayoi-akikawa': {
    congrats: (c) => `EXCELLENT! ${c.winnerName} soared straight past the ${c.raceName} finish post!`,
    rival: (c) => `MAGNIFICENT speed in the ${c.raceName}, ${c.winnerName}! Next meet, aim even higher!`,
    friend: (c) => `VICTORY! Well earned in the ${c.raceName}, ${c.winnerName} — celebratory carrots all around!`,
    afterLoss: (c) => `RESILIENCE! #${c.playerPos} in the ${c.raceName} builds legends, ${c.playerName}! Forward again!`,
  },
  // 174. Yukino Bijin
  'yukino-bijin': {
    congrats: (c) => `Gosh, ${c.winnerName} sparkled brighter than the city lights winning the ${c.raceName}!`,
    rival: (c) => `Aw shucks, ${c.winnerName} ran mighty fast in the ${c.raceName}! I'll catch up next race!`,
    friend: (c) => `So mighty proud of you winning the ${c.raceName}, ${c.winnerName}! Folks'll love hearing it!`,
    afterLoss: (c) => `Don't fret over #${c.playerPos} in the ${c.raceName}, ${c.playerName} — tough days still grow strong legs!`,
  },
  // 175. Yunohana Bloom
  'yunohana-bloom': {
    congrats: (c) => `Nice smooth timing from ${c.winnerName} taking the ${c.raceName} without panic!`,
    rival: (c) => `Slick finish in the ${c.raceName}, ${c.winnerName} — next time I'll glide past right at the end!`,
    friend: (c) => `Congrats on the ${c.raceName}, ${c.winnerName}! Warm bath is definitely calling tonight!`,
    afterLoss: (c) => `No stress over #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Soak easy and bounce back!`,
  },
  // 176. Zenno Rob Roy
  'zenno-rob-roy': {
    congrats: (c) => `${c.winnerName}'s finish in the ${c.raceName} felt straight out of a heroic storybook chapter!`,
    rival: (c) => `Well conquered in the ${c.raceName}, ${c.winnerName}. Next chapter, I'll stand beside your stride.`,
    friend: (c) => `Congratulations on winning the ${c.raceName}, ${c.winnerName}! What a page worth bookmarking!`,
    afterLoss: (c) => `Every hero encounters a chapter like #${c.playerPos} in the ${c.raceName}, ${c.playerName}. Read on bravely!`,
  },
};

export function getCharacterPaddockReaction(
  charId: string,
  bucket: keyof CharacterPaddockReactions,
  ctx: PaddockReactionContext
): string | undefined {
  const entry = PADDOCK_REACTIONS_BY_ID[charId];
  return entry ? entry[bucket](ctx) : undefined;
}
