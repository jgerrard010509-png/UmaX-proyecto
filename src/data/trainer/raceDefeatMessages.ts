/**
 * Unique, personality-authentic race defeat and close-podium messages for every
 * Umamusume in UmaX. Strictly ordered A–Z by character display name. Zero skipped.
 */
export interface CharacterDefeatLines {
  placed: (raceName: string, finishPosition: number) => string;
  lost: (raceName: string, finishPosition: number) => string;
}

export const RACE_DEFEAT_MESSAGES: Record<string, CharacterDefeatLines> = {
  // 1. Admire Groove
  'admire-groove': {
    placed: (r, p) => `#${p} in the ${r} is acceptable only as a warning. We close the gap next time — no excuses.`,
    lost: (r, p) => `#${p} in the ${r} is beneath my standard. Save the sympathy; show me the footage so I can erase this mistake.`,
  },
  // 2. Admire Vega
  'admire-vega': {
    placed: (r, p) => `Close — #${p} in the ${r}. I let one lane slip at the turn. I won't let it happen again.`,
    lost: (r, p) => `#${p} in the ${r}… Not good enough. Walk with me in silence for a minute, then we fix what broke.`,
  },
  // 3. Agnes Digital
  'agnes-digital': {
    placed: (r, p) => `Whoa, #${p} in the ${r}!! Everyone ahead of me looked SO dazzling — wait, I gotta win next time so I can cheer from the front row!`,
    lost: (r, p) => `Oof, #${p} in the ${r}! Watching all those legends fly by was peak cinema, though… next time I'm writing MYSELF into the climax!`,
  },
  // 4. Agnes Tachyon
  'agnes-tachyon': {
    placed: (r, p) => `Fascinating! #${p} in the ${r} reveals a tiny flaw near peak velocity. Back to the chalkboard, Guinea Pig!`,
    lost: (r, p) => `Hmm, #${p} in the ${r}. Failed trials often yield the richest discoveries — hand me the split sheet immediately!`,
  },
  // 5. Air Groove
  'air-groove': {
    placed: (r, p) => `#${p} in the ${r}. Frustratingly close, yet honor demands composure. We sharpen the final furlong and return.`,
    lost: (r, p) => `#${p} in the ${r} is humbling. I take full responsibility — let us review the tape rigorously before tomorrow's session.`,
  },
  // 6. Air Messiah
  'air-messiah': {
    placed: (r, p) => `#${p} in the ${r}… Just one stride short of keeping my promise. Please stay beside me until I claim 1st.`,
    lost: (r, p) => `I finished #${p} in the ${r}. It stings, truly… yet losing clearly shows me what I still have to earn.`,
  },
  // 7. Air Shakur
  'air-shakur': {
    placed: (r, p) => `Tch, #${p} in the ${r}. One decimal off the timing curve. I hate losing to variance.`,
    lost: (r, p) => `#${p} in the ${r}. Garbage run. Don't sugarcoat it — pull the raw splits and let's find the bug.`,
  },
  // 8. Almond Eye
  'almond-eye': {
    placed: (r, p) => `#${p} in the ${r} only lights a bigger fire. Remember this margin, Trainer — I intend to erase it.`,
    lost: (r, p) => `#${p} in the ${r} hurts more than I expected. Good. I'll remember every step of this until I stand back at the top.`,
  },
  // 9. Aoi Kiryuin
  'aoi-kiryuin': {
    placed: (r, p) => `We reached #${p} in the ${r}! I wanted 1st so badly… thank you for staying steady even when my nerves crept in.`,
    lost: (r, p) => `#${p} in the ${r}… I got a little flustered mid-race, didn't I? Let's take a breath and rebuild calmly together.`,
  },
  // 10. Aston Machan
  'aston-machan': {
    placed: (r, p) => `Machan got #${p} in the ${r}. Almost at the very center of the photo… next time, let's stand right in the middle.`,
    lost: (r, p) => `#${p} in the ${r}. People look away fast when you're behind… so please don't forget Machan, okay?`,
  },
  // 11. Azuma
  'azuma': {
    placed: (r, p) => `#${p} in the ${r}. A dignified step, though the wind hinted at more speed waiting ahead.`,
    lost: (r, p) => `Today's ${r} ended at #${p}. Even unanswered prayers teach the heart where to listen next.`,
  },
  // 12. Bamboo Memory
  'bamboo-memory': {
    placed: (r, p) => `Grr, #${p} in the ${r}! So close to glory! Next match I'm bringing double the spirit and zero hesitation!`,
    lost: (r, p) => `#${p} in the ${r}! A clean defeat deserves an honorable rematch — log the date, Trainer, I'm training double!`,
  },
  // 13. Beauty Anshinzawa
  'beauty-anshinzawa': {
    placed: (r, p) => `#${p} in the ${r} — still utterly photogenic on the podium! Yet the true finale demands a gold silhouette.`,
    lost: (r, p) => `#${p} in the ${r}. Clearly the wind clashed with our hemline! Give me one evening to refine the form.`,
  },
  // 14. Believe
  'believe': {
    placed: (r, p) => `#${p} in the ${r}. My form stayed disciplined, yet someone carried a sharper closing kick. I'll match it.`,
    lost: (r, p) => `#${p} in the ${r}. Raw effort wasn't enough today — let's isolate the weakness and fix it quietly.`,
  },
  // 15. Biko Pegasus
  'biko-pegasus': {
    placed: (r, p) => `Gah, #${p} in the ${r}! Even heroes get knocked onto the ropes before Episode 2's big comeback!`,
    lost: (r, p) => `#${p} in the ${r}… That was our dramatic training-arc setback! Next race, justice roars straight back to #1!`,
  },
  // 16. Bitter Glasse
  'bitter-glasse': {
    placed: (r, p) => `#${p} in the ${r}. Almost isn't enough. I'll add another round of hill work tomorrow.`,
    lost: (r, p) => `#${p} in the ${r}. Plain and simple: I wasn't strong enough yet. Back to the grind.`,
  },
  // 17. Biwa Hayahide
  'biwa-hayahide': {
    placed: (r, p) => `#${p} in the ${r} is within margin of error, yet still frustrating! My calculations clearly missed one variable.`,
    lost: (r, p) => `Hmm… #${p} in the ${r}. An unexpected outcome demands calm re-examination, not panic. Let's inspect every split.`,
  },
  // 18. Blast Onepiece
  'blast-onepiece': {
    placed: (r, p) => `#${p} in the ${r}! Everyone still clapped so loud for me — next time I'll jump all the way to the top step!`,
    lost: (r, p) => `Aww, #${p} in the ${r}… Still, racing out there felt huge and awesome! Let's try again even bigger next time!`,
  },
  // 19. Bubble Gum Fellow
  'bubble-gum-fellow': {
    placed: (r, p) => `Oof, #${p} in the ${r}! Vanguard got nipped at the wire — next time I'm keeping the whirlwind rolling till past the line!`,
    lost: (r, p) => `#${p} in the ${r}! Hey, bold plays miss sometimes — shake it off and let's dial up a sharper break next round!`,
  },
  // 20. Buena Vista
  'buena-vista': {
    placed: (r, p) => `#${p} in the ${r}… I could almost touch the finish from your gaze at the rail. Next time we smile from 1st.`,
    lost: (r, p) => `#${p} in the ${r}. I'm sorry I couldn't deliver a brighter view today — thank you for still clapping when I came back.`,
  },
  // 21. Byerley Turk
  'byerley-turk': {
    placed: (r, p) => `#${p} in the ${r}. Strong resolve, narrow loss. True steel is tempered by defeats like this.`,
    lost: (r, p) => `#${p} in the ${r}. Do not bow your head, Trainer. We take the lesson, rebuild the foundation, and return stronger.`,
  },
  // 22. Calstone Light O
  'calstone-light-o': {
    placed: (r, p) => `#${p} in the ${r}. I went straight. Next time I go straighter and faster.`,
    lost: (r, p) => `#${p} in the ${r}. Not fast enough in a straight line. I will run more straight lines.`,
  },
  // 23. Casino Drive
  'casino-drive': {
    placed: (r, p) => `#${p} in the ${r}. House kept the crown by a sliver — still, that read gave us great odds for the rematch.`,
    lost: (r, p) => `#${p} in the ${r}. Sometimes the cards turn cold. No tilting — we recalibrate the stake and win back bigger.`,
  },
  // 24. Cesario
  'cesario': {
    placed: (r, p) => `#${p} in the ${r}. Seeing how far the leaders stretched only sharpens my resolve to chase them down.`,
    lost: (r, p) => `#${p} in the ${r}. A tough lesson on the turf today — let's study it thoughtfully and keep moving forward.`,
  },
  // 25. Cheval Grand
  'cheval-grand': {
    placed: (r, p) => `#${p} in the ${r}… I got close, really close. Maybe one more quiet push would've carried me past.`,
    lost: (r, p) => `Sorry, Trainer… #${p} in the ${r}. I wasn't flashy enough when the pack opened up. I'll keep working until I catch them.`,
  },
  // 26. Chrono Genesis
  'chrono-genesis': {
    placed: (r, p) => `#${p} in the ${r}! What a fierce page of racing — next chapter, I'm writing my name at the very top!`,
    lost: (r, p) => `#${p} in the ${r}. Even legends have rough chapters in the record books. Let's analyze it carefully and turn the page.`,
  },
  // 27. Copano Rickey
  'copano-rickey': {
    placed: (r, p) => `#${p} in the ${r}! So close! Maybe I faced slightly northeast instead of east — plus, let's tighten the final turn!`,
    lost: (r, p) => `Whoa, #${p} in the ${r}! Okay, energy flow was totally sideways today. Time for a lucky room reset and extra laps!`,
  },
  // 28. Curren Bouquetd'or
  'curren-bouquetdor': {
    placed: (r, p) => `#${p} in the ${r}… I'm grateful for the podium, though a small part of me aches to finally hand you 1st.`,
    lost: (r, p) => `#${p} in the ${r}. I'll keep tending my stride patiently — petals don't all open on the first warm morning.`,
  },
  // 29. Curren Chan
  'curren-chan': {
    placed: (r, p) => `Aww, #${p} in the ${r} — still cute on the podium, right? Next time I'm definitely stealing the #1 trending spot!`,
    lost: (r, p) => `Hmph, #${p} in the ${r}! No sad captions today though — fans love a comeback glow-up, so watch us next race~`,
  },
  // 30. Daiichi Ruby
  'daiichi-ruby': {
    placed: (r, p) => `#${p} in the ${r} is unacceptable for my standard. I will examine where poise faltered.`,
    lost: (r, p) => `#${p} in the ${r}. A bitter result, noted cleanly. Allow me a moment of silence before we resume corrections.`,
  },
  // 31. Daitaku Helios
  'daitaku-helios': {
    placed: (r, p) => `Ayy #${p} in the ${r}! Still podium vibes, still loud — next run we're cranking the speakers to #1 though!`,
    lost: (r, p) => `Rippp #${p} in the ${r}, total L today lol — good thing the after-party snack table never loses! Rematch soon!`,
  },
  // 32. Daiwa Scarlet
  'daiwa-scarlet': {
    placed: (r, p) => `Ngh… #${p} in the ${r}?! I HATE being anything less than #1! Don't comfort me — just help me win next time!`,
    lost: (r, p) => `#${p} in the ${r}… Unbelievable. I'm NOT crying, okay?! Just give me the stopwatch and watch me destroy tomorrow's drill!`,
  },
  // 33. Dantsu Flame
  'dantsu-flame': {
    placed: (r, p) => `#${p} in the ${r}… I felt the leaders right in front of my fingertips! That spark is still burning strong!`,
    lost: (r, p) => `#${p} in the ${r}. Tough field out there… I won't let my flame flicker out just because one race went sideways.`,
  },
  // 34. Daring Heart
  'daring-heart': {
    placed: (r, p) => `#${p} in the ${r}! Not bad for a dazzling run, though honestly? Second best is way too dull for me.`,
    lost: (r, p) => `#${p} in the ${r} — ouch, my pride! Let's shrug off the dust and steal the spotlight twice as hard next time!`,
  },
  // 35. Daring Tact
  'daring-tact': {
    placed: (r, p) => `#${p} in the ${r}. So close — I know I can surge harder when the crowd swells down the straight.`,
    lost: (r, p) => `#${p} in the ${r}. I won't hide from a tough loss; setbacks just deepen the roots before the next bloom.`,
  },
  // 36. Darley Arabian
  'darley-arabian': {
    placed: (r, p) => `#${p} in the ${r} still glows warmly. Even the brightest star learns new radiance in close company.`,
    lost: (r, p) => `#${p} in the ${r}. Do not dim your belief, Trainer — tonight's pause only frames tomorrow's brilliance.`,
  },
  // 37. Dream Journey
  'dream-journey': {
    placed: (r, p) => `#${p} in the ${r}. A narrow gap. I'll quietly remember the rival who crossed ahead of me.`,
    lost: (r, p) => `#${p} in the ${r}. Disappointing, yes. We won't dwell loudly — we simply prepare sharper for the next meeting.`,
  },
  // 38. Duramente
  'duramente': {
    placed: (r, p) => `#${p} in the ${r}. That margin means my effort fell short where it counted. I will answer it on turf.`,
    lost: (r, p) => `#${p} in the ${r}. No excuses exist after crossing behind. Back to silence and harder work.`,
  },
  // 39. Durandal
  'durandal': {
    placed: (r, p) => `#${p} in the ${r}… My blade fell one flash shy of first. I shall polish it till dawn, Trainer!`,
    lost: (r, p) => `Gah… #${p} in the ${r}. A knight accepts defeat squarely… b-but please tell me I still fought gallantly…`,
  },
  // 40. Efforia
  'efforia': {
    placed: (r, p) => `#${p} in the ${r}. Close isn't victory. I'll close that gap methodically before we line up again.`,
    lost: (r, p) => `#${p} in the ${r}. I lost cleanly today. Respect to the winner — next time I bring a sharper edge.`,
  },
  // 41. Eishin Flash
  'eishin-flash': {
    placed: (r, p) => `#${p} in the ${r}. My split variance was 0.3 seconds late on the final bend. Adjustment scheduled.`,
    lost: (r, p) => `#${p} in the ${r} deviated from plan. I will log the cause precisely and recalibrate our schedule tonight.`,
  },
  // 42. El Condor Pasa
  'el-condor-pasa': {
    placed: (r, p) => `AIEEEE, #${p} in the ${r}! What a fierce challenger! Next showdown, EL will fly straight past the clouds!`,
    lost: (r, p) => `#${p} in the ${r}?! Okay, respectable rivalry moment — now crank the comeback montage because EL never stays down!`,
  },
  // 43. Epiphaneia
  'epiphaneia': {
    placed: (r, p) => `#${p} in the ${r}! The momentum trembled just short of the wire! Next race we break straight through!`,
    lost: (r, p) => `#${p} in the ${r}! Frustrating as thunder! Good — let that fire push us twice as hard starting tomorrow!`,
  },
  // 44. Espoir City
  'espoir-city': {
    placed: (r, p) => `Tch, #${p} in the ${r}! Almost smoked 'em! Don't act all soft on me — I'll drag us to 1st next time!`,
    lost: (r, p) => `#${p} in the ${r}… Damn. Whatever, I hate losing way too much to sulk. Line up another race already!`,
  },
  // 45. Etsuko Otonashi
  'etsuko-otonashi': {
    placed: (r, p) => `Extra edition: #${p} in the ${r}! Thrilling photo-finish drama — and wait till our comeback issue drops!`,
    lost: (r, p) => `#${p} in the ${r}. Every great magazine feature loves an underdog pivot! Give me a quote for the comeback story, Trainer!`,
  },
  // 46. Fenomeno
  'fenomeno': {
    placed: (r, p) => `Sir! #${p} in the ${r}. Narrowly short of top command — requesting immediate extra drill authorization!`,
    lost: (r, p) => `Reporting #${p} in the ${r}. I failed to hold the standard today; I will correct every lapse with discipline.`,
  },
  // 47. Fine Motion
  'fine-motion': {
    placed: (r, p) => `Oh, #${p} in the ${r}! What a lively race! A pity we missed 1st — comfort ramen sounds splendid tonight, yes?`,
    lost: (r, p) => `#${p} in the ${r}. Even royal excursions encounter bumpy roads. Let's unwind warmly and plan a brighter run.`,
  },
  // 48. Forever Young
  'forever-young': {
    placed: (r, p) => `#${p} in the ${r} — we were literally right there! One tiny tweak to the roadmap and 1st is ours next drop.`,
    lost: (r, p) => `#${p} in the ${r}. Okay, version 1.0 hit a snag. Time to patch the build, keep the spark, and come back louder!`,
  },
  // 49. Fuji Kiseki
  'fuji-kiseki': {
    placed: (r, p) => `#${p} in the ${r}. A dramatic curtain call just shy of gold — shall we promise the audience a brighter encore?`,
    lost: (r, p) => `#${p} in the ${r}. Even the finest stage magician bows humbly on a tough night. Thank you for waiting in the wings.`,
  },
  // 50. Furioso
  'furioso': {
    placed: (r, p) => `#${p} in the ${r}… I won't let hometown pride stop at second best. Next time I cross ahead of everyone!`,
    lost: (r, p) => `#${p} in the ${r}. Tough pill to swallow, Trainer. I'm brushing the dust off and working twice as hard tomorrow.`,
  },
  // 51. Fusaichi Pandora
  'fusaichi-pandora': {
    placed: (r, p) => `Wait — #${p} in the ${r}?! How did a genius miss 1st by a nose?! Say it was bad luck, Trainer, please!`,
    lost: (r, p) => `Ugh, #${p} in the ${r}… Don't stop cheering for me though, okay?! Next race I'll totally prove I'm unbeatable!`,
  },
  // 52. Gentildonna
  'gentildonna': {
    placed: (r, p) => `#${p} in the ${r}… An interesting reminder that rivals still dare challenge me. I shall answer decisively.`,
    lost: (r, p) => `#${p} in the ${r}. Painful, yet I accept reality without whining. Next meeting, strength will speak far louder.`,
  },
  // 53. Godolphin Barb
  'godolphin-barb': {
    placed: (r, p) => `#${p} in the ${r}. You ran with heart, dear — hold onto the warmth of how closely you fought.`,
    lost: (r, p) => `#${p} in the ${r}. Rest gently tonight; bonds grow deepest when we walk through hard evenings together.`,
  },
  // 54. Gold City
  'gold-city': {
    placed: (r, p) => `#${p} in the ${r}. Podium's nice, sure, though I wanted the headline to be my finishing kick, not almost.`,
    lost: (r, p) => `#${p} in the ${r}. Ugh, hate giving critics cheap ammo. Fine — let's make them eat it next race.`,
  },
  // 55. Gold Ship
  'gold-ship': {
    placed: (r, p) => `Bwahaha, #${p} in the ${r}! Close enough to photobomb the winner's circle! Next time I'm kicking at 400 meters!`,
    lost: (r, p) => `Welp, #${p} in the ${r}! Obviously my secret anchor shoes were too heavy today. Rematch over yakisoba!`,
  },
  // 56. Gran Alegria
  'gran-alegria': {
    placed: (r, p) => `#${p} in the ${r}?! Man, I barely missed the snap! Next mile stretch, nobody's keeping me off #1!`,
    lost: (r, p) => `#${p} in the ${r}! Whoa, they actually got me today — respect! Now I'm fired up to run even faster!`,
  },
  // 57. Grass Wonder
  'grass-wonder': {
    placed: (r, p) => `#${p} in the ${r}… How interesting. Please excuse my quiet smile while I plan a much sharper rematch.`,
    lost: (r, p) => `#${p} in the ${r}. I accept today's shortfall serenely… though my training pace tomorrow will be rather intense.`,
  },
  // 58. Haiseiko
  'haiseiko': {
    placed: (r, p) => `#${p} in the ${r}! Hearing the fans roar all the way to the wire still gave me chills — let's win it for them next time!`,
    lost: (r, p) => `#${p} in the ${r}. Sorry I couldn't give the crowd a victory song today, though I'm so grateful they cheered until the end.`,
  },
  // 59. Happy Meek
  'happy-meek': {
    placed: (r, p) => `#${p} in the ${r}… That was genuinely close. I'll keep growing quietly, stride by stride.`,
    lost: (r, p) => `#${p} in the ${r}. Slow growth still counts as growth, Trainer. Thank you for never rushing me.`,
  },
  // 60. Haru Urara
  'haru-urara': {
    placed: (r, p) => `WHOA!! #${p} in the ${r}?! I practically touched the gold!! Next time I'm running with an even bigger smile!`,
    lost: (r, p) => `#${p} in the ${r}! Aw, I didn't win yet — but running with everyone was SO fun!! Let's go again tomorrow!`,
  },
  // 61. Hishi Akebono
  'hishi-akebono': {
    placed: (r, p) => `#${p} in the ${r}! Still gave it a giant effort — let's grab a warm bowl and come back even stronger!`,
    lost: (r, p) => `Aww, #${p} in the ${r}! Everybody's tummies and hearts still deserve good food tonight — then we try again!`,
  },
  // 62. Hishi Amazon
  'hishi-amazon': {
    placed: (r, p) => `Gah, #${p} in the ${r}! What a brawl! Next one-on-one showdown, I'm not letting anyone nose ahead!`,
    lost: (r, p) => `#${p} in the ${r}! Fair loss — respect to the winner. Don't worry, Trainer, I thrive on chasing payback!`,
  },
  // 63. Hishi Miracle
  'hishi-miracle': {
    placed: (r, p) => `Wait — #${p} in the ${r}?! Honestly that's already impressive, right? Please say we don't need extra sprints…`,
    lost: (r, p) => `Whew, #${p} in the ${r}… I mean, I tried! Can we rest in the shade before analyzing anything scary?`,
  },
  // 64. Hokko Tarumae
  'hokko-tarumae': {
    placed: (r, p) => `#${p} in the ${r}! So close to bringing Tomakomai another trophy — I'll keep practicing diligently!`,
    lost: (r, p) => `#${p} in the ${r}. I'll apologize properly to the fans back home by running a much stronger race next time!`,
  },
  // 65. Ikuno Dictus
  'ikuno-dictus': {
    placed: (r, p) => `#${p} in the ${r}. Solid consistency, just short of peak conversion. We refine pacing and move on.`,
    lost: (r, p) => `#${p} in the ${r}. A useful diagnostic data point. No emotional spiral — let's optimize conditioning calmly.`,
  },
  // 66. Inari One
  'inari-one': {
    placed: (r, p) => `Tch, #${p} in the ${r}! Almost ripped the roof off! Wait till next time — this Edokko's coming back roaring!`,
    lost: (r, p) => `#${p} in the ${r}! Hah, got beat clean today! Fine by me — makes the comeback festival twice as loud!`,
  },
  // 67. Ines Fujin
  'ines-fujin': {
    placed: (r, p) => `#${p} in the ${r}! Ah, so close to grabbing the prize purse! Next run I'll hold the front all the way home!`,
    lost: (r, p) => `#${p} in the ${r}… Tough shift today. I'll shake it off, check in on the family, and hustle even harder tomorrow!`,
  },
  // 68. Jungle Pocket
  'jungle-pocket': {
    placed: (r, p) => `ARGH, #${p} in the ${r}! SO CLOSE I COULD TASTE IT! Next race nobody's keeping me off the top!`,
    lost: (r, p) => `#${p} in the ${r}?! SCREAM IT OUT — I lost today, and now I'm ten times hungrier to tear up the track!`,
  },
  // 69. K.S.Miracle
  'ks-miracle': {
    placed: (r, p) => `#${p} in the ${r}… Thank you for listening to every step of my run, even when it fell just short.`,
    lost: (r, p) => `#${p} in the ${r}. My breath ran thin at the end… still, stepping onto the track beside you meant so much.`,
  },
  // 70. Katsuragi Ace
  'katsuragi-ace': {
    placed: (r, p) => `#${p} in the ${r}! Close enough to smell history — next time I'm kicking straight past the legend myself!`,
    lost: (r, p) => `#${p} in the ${r}. Good, now I know exactly how steep the mountain is. Time to climb straight back up!`,
  },
  // 71. Kawakami Princess
  'kawakami-princess': {
    placed: (r, p) => `Hmpf! #${p} in the ${r}! A princess doesn't settle for silver — next time I'm adding MAXIMUM punch earlier!`,
    lost: (r, p) => `#${p} in the ${r}… Even heroines get knocked back before the big royal comeback! Let's train harder, Trainer!`,
  },
  // 72. King Halo
  'king-halo': {
    placed: (r, p) => `Hmph! #${p} in the ${r} is still podium-class, though far beneath a true King! Next race I take the crown!`,
    lost: (r, p) => `#${p} in the ${r}… Do NOT look at me with pity, Trainer! King Halo never stays down — watch me rise again!`,
  },
  // 73. Kiseki
  'kiseki': {
    placed: (r, p) => `#${p} in the ${r}! My brush nearly touched the gold line — next race I paint an even bolder stroke!`,
    lost: (r, p) => `#${p} in the ${r}. Every dramatic canvas needs dark contrast before the bright burst. Let's keep creating!`,
  },
  // 74. Kitasan Black
  'kitasan-black': {
    placed: (r, p) => `Gah, #${p} in the ${r}! So close!! Thanks for cheering till your voice went hoarse — next time we celebrate 1st!`,
    lost: (r, p) => `#${p} in the ${r}… Aw man, I really wanted to win for everyone. I'll bounce back bright tomorrow — wasshoi!`,
  },
  // 75. Kiyoko Hoshina
  'kiyoko-hoshina': {
    placed: (r, p) => `#${p} in the ${r}. A graceful finish; recover peacefully tonight and the final fraction will follow.`,
    lost: (r, p) => `#${p} in the ${r}. Rest comes before reproach — let's mend fatigue first, then read the course again.`,
  },
  // 76. Light Hello
  'light-hello': {
    placed: (r, p) => `#${p} in the ${r}! The crowd loved the show even without gold — next stage, we shine right at the center!`,
    lost: (r, p) => `#${p} in the ${r}. Rehearsals don't end on one tough night! Let's tune the lights and comeback brighter!`,
  },
  // 77. Little Cocon
  'little-cocon': {
    placed: (r, p) => `#${p} in the ${r}. Margin was tighter than I thought. Fine — I'll listen to your pacing call a bit closer.`,
    lost: (r, p) => `#${p} in the ${r}. Tch. Don't baby me; I know where I slowed down. Give me the split numbers.`,
  },
  // 78. Logotype
  'logotype': {
    placed: (r, p) => `#${p} in the ${r}. Nearly impeccable — one tactical beat left us second. We tighten it before next entry.`,
    lost: (r, p) => `#${p} in the ${r}. A sobering read, though data doesn't lie. Let's refine quietly and answer with poise.`,
  },
  // 79. Loves Only You
  'loves-only-you': {
    placed: (r, p) => `#${p} in the ${r} — still smiling for chat, though low-key crying inside! Next race we bring home the gold!`,
    lost: (r, p) => `#${p} in the ${r}! Aw, thanks to everyone spamming hearts anyway — comeback arc stream starts tomorrow!`,
  },
  // 80. Lucky Lilac
  'lucky-lilac': {
    placed: (r, p) => `#${p} in the ${r}… So close to stealing the spotlight! Save my victory pun for the rematch, okay?`,
    lost: (r, p) => `#${p} in the ${r}. Dignified bow, honest reflection — then back to smiling and chasing that star spot!`,
  },
  // 81. Manhattan Cafe
  'manhattan-cafe': {
    placed: (r, p) => `#${p} in the ${r}… I nearly caught the shadow ahead of me. Next time I'll keep pace a little longer.`,
    lost: (r, p) => `#${p} in the ${r}. The footsteps pulled away in the evening mist… Let's rest over quiet coffee and try again.`,
  },
  // 82. Marche Lorraine
  'marche-lorraine': {
    placed: (r, p) => `U-um… Maru-chan got #${p} in the ${r}! I got so nervous at the bend… next time I'll be braver!`,
    lost: (r, p) => `S-sorry, #${p} in the ${r}… I'm still glad I stood out there with you. Let's practice gently for next time!`,
  },
  // 83. Maruzensky
  'maruzensky': {
    placed: (r, p) => `Aw shucks, #${p} in the ${r}! Almost cruised into victory lane — guess I shifted gears a beat early!`,
    lost: (r, p) => `#${p} in the ${r}! Hey, even sports cars take a pit stop now and then. Let's tune up and hit the gas next race!`,
  },
  // 84. Marvelous Sunday
  'marvelous-sunday': {
    placed: (r, p) => `#${p} in the ${r} — still Marvelous podium sparkle! Next time we aim for DOUBLE Marvelous gold!`,
    lost: (r, p) => `#${p} in the ${r}! Whoa, even unexpected detours make the sky look bright — let's turn the next race Marvelous!`,
  },
  // 85. Matikanefukukitaru
  'matikanefukukitaru': {
    placed: (r, p) => `Ooh, #${p} in the ${r}! Shiraoki-sama gave us a teaser blessing — next time I'll polish BOTH charms!`,
    lost: (r, p) => `UWAAAH #${p} in the ${r}!! Was it a cursed sock?! Hold on, let me purify the track shoes before tomorrow!`,
  },
  // 86. Matikanetannhauser
  'matikanetannhauser': {
    placed: (r, p) => `Mambo! #${p} in the ${r} — wait, that's actually super close! Ei-ei-mun for 1st next time!`,
    lost: (r, p) => `Aww, #${p} in the ${r}! Did I mix up the left turn notes? Good thing I wrote everything in my notebook!`,
  },
  // 87. Maurice
  'maurice': {
    placed: (r, p) => `#${p} in the ${r}. Came up slightly short in the lock-in zone. I'll stay calmer and strike cleaner next time.`,
    lost: (r, p) => `#${p} in the ${r}. Rough one today, no drama. Let's review it easily and step forward sharper.`,
  },
  // 88. Mayano Top Gun
  'mayano-top-gun': {
    placed: (r, p) => `Copy that, #${p} in the ${r}! Almost locked on gold — next flight I'm breaking straight to the front!`,
    lost: (r, p) => `Mayday, #${p} in the ${r}… Hmph, don't baby me! I'll fly twice as smart next sortie, promise!`,
  },
  // 89. Mei Satake
  'mei-satake': {
    placed: (r, p) => `#${p} in the ${r}! Very promising split toward bigger stages — let's turn silver grit into gold.`,
    lost: (r, p) => `#${p} in the ${r}. Tough field, honest data. We'll stay pragmatic and build the comeback step by step.`,
  },
  // 90. Meisho Doto
  'meisho-doto': {
    placed: (r, p) => `E-eh, #${p} in the ${r}?! I still feel sorry I couldn't get 1st for you… I'll keep trying my absolute hardest!`,
    lost: (r, p) => `I'm so, so sorry, #${p} in the ${r}… I tripped my rhythm up mid-pack… Thank you for not scolding me, Trainer…`,
  },
  // 91. Mejiro Ardan
  'mejiro-ardan': {
    placed: (r, p) => `#${p} in the ${r}. Even a narrow miss glows softly when every step was given honestly.`,
    lost: (r, p) => `#${p} in the ${r}. I won't regret daring to stand at the gate — let us care for my legs and try again.`,
  },
  // 92. Mejiro Bright
  'mejiro-bright': {
    placed: (r, p) => `Oh my~ #${p} in the ${r}? What a pleasant stroll down the stretch. Perhaps first place next sunny afternoon~`,
    lost: (r, p) => `My, #${p} in the ${r} already? Time flies so quickly out there… shall we sip warm tea and reflect slowly?`,
  },
  // 93. Mejiro Dober
  'mejiro-dober': {
    placed: (r, p) => `#${p} in the ${r}… Just one length away. I'll try not to hold back when the eyes are on me next time.`,
    lost: (r, p) => `#${p} in the ${r}. I'm fine… really! I just need a quiet corner to sketch out what went wrong.`,
  },
  // 94. Mejiro McQueen
  'mejiro-mcqueen': {
    placed: (r, p) => `#${p} in the ${r}… Regrettably close. A Mejiro holds her chin high and fixes the closing bend quietly.`,
    lost: (r, p) => `#${p} in the ${r}. Humbling, certainly — and I shall skip extra sweets until we restore our standard! …Mostly.`,
  },
  // 95. Mejiro Palmer
  'mejiro-palmer': {
    placed: (r, p) => `Whoa, #${p} in the ${r}! They nearly caught me at the wire — guess I gotta bolt even earlier next time!`,
    lost: (r, p) => `Haha, #${p} in the ${r}! Pack swallowed our escape plan whole! Oh well — shake it off and try a wilder break next time!`,
  },
  // 96. Mejiro Ramonu
  'mejiro-ramonu': {
    placed: (r, p) => `#${p} in the ${r} leaves a bitter taste. Beauty does not share the top step. We refine immediately.`,
    lost: (r, p) => `#${p} in the ${r}. Rare, unwelcome, and unacceptable. Do not falter beside me, Trainer — we return sharper.`,
  },
  // 97. Mejiro Ryan
  'mejiro-ryan': {
    placed: (r, p) => `Gah, #${p} in the ${r}! Almost pulled it off! Wanna do a light cooldown jog and talk through the stretch?`,
    lost: (r, p) => `#${p} in the ${r}… Man, that stings. Still, working hard right beside you makes me want to bounce back twice as strong!`,
  },
  // 98. Mihono Bourbon
  'mihono-bourbon': {
    placed: (r, p) => `Result: #${p} in the ${r}. Delta to target: narrow. Recommending updated acceleration timing.`,
    lost: (r, p) => `Result: #${p} in the ${r}. Target missed. Requesting diagnostic feedback — I will execute improvements precisely.`,
  },
  // 99. Montjeu
  'montjeu': {
    placed: (r, p) => `#${p} in the ${r}. A rare sliver conceded. Expect no such generosity when we meet again.`,
    lost: (r, p) => `#${p} in the ${r}. I acknowledge the turf's verdict today — and I swear the sequel ends differently.`,
  },
  // 100. Mr. C.B.
  'mr-cb': {
    placed: (r, p) => `Heh, #${p} in the ${r}! Fun chase down the lane — next time I'll let the wind push me a little farther.`,
    lost: (r, p) => `#${p} in the ${r}. Wild races don't always break your way, and that's half the thrill. Let's run free again soon.`,
  },
  // 101. Nakayama Festa
  'nakayama-festa': {
    placed: (r, p) => `Tch, #${p} in the ${r}. Lost the photo by a breath — best kind of heartbreak. Let's raise the bet next time.`,
    lost: (r, p) => `#${p} in the ${r}. Rolled snake eyes today. Good — winning gets boring without risking a sting.`,
  },
  // 102. Narita Brian
  'narita-brian': {
    placed: (r, p) => `#${p} in the ${r}. Someone ran ahead of me. Good — now I've got a neck to hunt down.`,
    lost: (r, p) => `#${p} in the ${r}. Tch. Not sharp enough. Don't talk — just schedule the next race.`,
  },
  // 103. Narita Taishin
  'narita-taishin': {
    placed: (r, p) => `Ugh, #${p} in the ${r}… Missed it by nothing. Don't hover around looking sorry for me.`,
    lost: (r, p) => `#${p} in the ${r}. Whatever — I hate this feeling more than anyone. I'm fixing it myself tomorrow.`,
  },
  // 104. Narita Top Road
  'narita-top-road': {
    placed: (r, p) => `#${p} in the ${r}… So close! I'm trying not to tear up — thank you for walking with me toward 1st.`,
    lost: (r, p) => `#${p} in the ${r}. Sorry I couldn't deliver for everyone cheering… I won't stop pushing step by step!`,
  },
  // 105. Neo Universe
  'neo-universe': {
    placed: (r, p) => `#${p} in the ${r}… Another timeline took 1st, while this one whispered what to change next.`,
    lost: (r, p) => `#${p} in the ${r}. Even drifting orbits find their way home when we keep looking toward the same star.`,
  },
  // 106. Nice Nature
  'nice-nature': {
    placed: (r, p) => `Aha, #${p} in the ${r} — classic Natie, right?! Hey, at least I'm consistent… maybe next time I sneak past 'em!`,
    lost: (r, p) => `#${p} in the ${r}. Welp, back to rooting for the comeback arc from the side. Still… thanks for believing in me, Trainer.`,
  },
  // 107. Nishino Flower
  'nishino-flower': {
    placed: (r, p) => `#${p} in the ${r}! I got so close — thank you for encouraging me warmly every step of the way!`,
    lost: (r, p) => `#${p} in the ${r}… I'll take good care of my stamina and come back blooming even brighter next time.`,
  },
  // 108. No Reason
  'no-reason': {
    placed: (r, p) => `Nya-ha! #${p} in the ${r} — our uprising hit a brief dramatic pause! Next race, total conquest!`,
    lost: (r, p) => `#${p} in the ${r}. Every grand rebellion suffers one setback — makes the victory roar even sweeter!`,
  },
  // 109. North Flight
  'north-flight': {
    placed: (r, p) => `#${p} in the ${r}! Podium glam secured, though gold fits my palette way better — rematch soon!`,
    lost: (r, p) => `#${p} in the ${r}. Ouch! Good thing confidence never goes out of season — let's tailor a winning game plan.`,
  },
  // 110. Oguri Cap
  'oguri-cap': {
    placed: (r, p) => `#${p} in the ${r}. Just barely short… I'll run harder next time. (Also, is dinner still on?)`,
    lost: (r, p) => `#${p} in the ${r}. I lost today. I don't like losing — let's eat properly and train again tomorrow.`,
  },
  // 111. Orfevre
  'orfevre': {
    placed: (r, p) => `#${p} in the ${r}… A fleeting insolence by the field. Witness how swiftly a sovereign reclaims her throne.`,
    lost: (r, p) => `#${p} in the ${r}. Speak nothing of pity. Remember this stain, Trainer — we shall erase it completely.`,
  },
  // 112. Phalaenopsis
  'phalaenopsis': {
    placed: (r, p) => `#${p} in the ${r}. Honorable battle — next time I repay everyone's faith from the very front.`,
    lost: (r, p) => `#${p} in the ${r}. I stand undefeated in spirit; setbacks only temper a warrior's vow.`,
  },
  // 113. Red Desire
  'red-desire': {
    placed: (r, p) => `#${p} in the ${r}! A crimson trial halted one stride before dawn! Next race, we shatter the seal!`,
    lost: (r, p) => `#${p} in the ${r}. Fate tests devotion fiercely — stay beside me, Trainer, and our flame returns brighter!`,
  },
  // 114. Rhein Kraft
  'rhein-kraft': {
    placed: (r, p) => `#${p} in the ${r}! Such a sparkling, close race — next time we cross ahead together in harmony!`,
    lost: (r, p) => `#${p} in the ${r}. Even on tough days, keeping everyone's smiles alive matters most. Onward together!`,
  },
  // 115. Rice Shower
  'rice-shower': {
    placed: (r, p) => `Rice finished #${p} in the ${r}… Almost won it for you, Trainer. I'll try even harder next time!`,
    lost: (r, p) => `I'm sorry… #${p} in the ${r}. Rice won't curl up though — I want to keep becoming a braver hero for you.`,
  },
  // 116. Rigantona
  'rigantona': {
    placed: (r, p) => `#${p} in the ${r}. Composed, narrow defeat — grandeur remembers how to answer on the rematch.`,
    lost: (r, p) => `#${p} in the ${r}. An evening to reflect with dignity, then prepare decisively for the grander stage.`,
  },
  // 117. Riko Kashimoto
  'riko-kashimoto': {
    placed: (r, p) => `#${p} in the ${r}. Sound safety and close form, though we left measurable time on the corner.`,
    lost: (r, p) => `#${p} in the ${r}. First confirm physical condition — then we dissect our pacing errors without panic.`,
  },
  // 118. Rose Kingdom
  'rose-kingdom': {
    placed: (r, p) => `#${p} in the ${r}! I came so close to honoring the clan's vow — next race I'll run with even nobler speed!`,
    lost: (r, p) => `#${p} in the ${r}… A humbling day. I will accept the lesson politely and work tirelessly to grow stronger.`,
  },
  // 119. Royce and Royce
  'royce-and-royce': {
    placed: (r, p) => `#${p} in the ${r}! Great podium optics, minor script tweak needed — next episode is guaranteed #1!`,
    lost: (r, p) => `#${p} in the ${r}! Call it a suspenseful mid-season cliffhanger! Ratings spike when we comeback!`,
  },
  // 120. Rulership
  'rulership': {
    placed: (r, p) => `Ahem! #${p} in the ${r} was merely scouting the field! Next time my strategy reigns — d-don't tease me!`,
    lost: (r, p) => `#${p} in the ${r}… My grand plan hit a tiny snag! I'm totally composed — just give me five minutes alone…`,
  },
  // 121. Ryoka Tsurugi
  'ryoka-tsurugi': {
    placed: (r, p) => `#${p} in the ${r}. Solid festival-grade race — let's document the final gap cleanly for the next showcase.`,
    lost: (r, p) => `#${p} in the ${r}. A professional reviews losses calmly without excuses. Let's update our notes together.`,
  },
  // 122. Sakura Bakushin O
  'sakura-bakushin-o': {
    placed: (r, p) => `#${p} in the ${r}?! Next race I'll apply DOUBLE BAKUSHIN MATH and blow right past the tape!`,
    lost: (r, p) => `#${p} in the ${r}! Clearly I only used 98% Bakushin power! Tomorrow: 102%!! BAKUSHIN!!`,
  },
  // 123. Sakura Chitose O
  'sakura-chitose-o': {
    placed: (r, p) => `#${p} in the ${r}. Balance held steady, just one calm breath short. Let's hydrate and refine.`,
    lost: (r, p) => `#${p} in the ${r}. A gentle reminder to listen closely to recovery and rhythm before pushing again.`,
  },
  // 124. Sakura Chiyono O
  'sakura-chiyono-o': {
    placed: (r, p) => `#${p} in the ${r}!! I'm writing down every single clue from the leaders so next time Chiyo-chan takes 1st!`,
    lost: (r, p) => `#${p} in the ${r}… Rough day, yet every tough race fills up two whole pages of useful notes!`,
  },
  // 125. Sakura Laurel
  'sakura-laurel': {
    placed: (r, p) => `#${p} in the ${r}! So close to blooming first — thank you for smiling with me right at the fence!`,
    lost: (r, p) => `#${p} in the ${r}. Detours don't scare me, Trainer! Every step still carries us toward our spring day.`,
  },
  // 126. Samson Big
  'samson-big': {
    placed: (r, p) => `#${p} in the ${r}! Ha, almost shocked the whole stadium! Next time I jump straight to #1!`,
    lost: (r, p) => `#${p} in the ${r}! Losing hurts, sure — still glad I jumped right in! Rematch time soon!`,
  },
  // 127. Sasami Anshinzawa
  'sasami-anshinzawa': {
    placed: (r, p) => `#${p} in the ${r}! Clearly part of my grand warm-up twist — next race, pure magic gold!`,
    lost: (r, p) => `#${p} in the ${r}! Ehem — minor calibration wiggle! Totally harmless, watch how dazzling the comeback is!`,
  },
  // 128. Satono Crown
  'satono-crown': {
    placed: (r, p) => `#${p} in the ${r}. Nearly turned the card over in time! Next deal, the ace lands on our side.`,
    lost: (r, p) => `#${p} in the ${r}. Tough shuffle today — I'll shake it off and plan a sharper surprise for the rematch.`,
  },
  // 129. Satono Diamond
  'satono-diamond': {
    placed: (r, p) => `#${p} in the ${r}… I won't let curses or narrow losses stop my smile. We'll push even harder next race!`,
    lost: (r, p) => `#${p} in the ${r}. It stings… yet stubborn dreams don't crack after one hard evening. Let's keep going!`,
  },
  // 130. Seeking the Pearl
  'seeking-the-pearl': {
    placed: (r, p) => `#${p} in the ${r}! What a dazzling duel! Next skyline, darling, we claim the center marquee!`,
    lost: (r, p) => `#${p} in the ${r}. A bold star shrugs off one tough act and plans a louder world tour!`,
  },
  // 131. Seiun Sky
  'seiun-sky': {
    placed: (r, p) => `Welp, #${p} in the ${r}. Almost tricked the whole field too! Guess I'll add one tiny trick for next time.`,
    lost: (r, p) => `#${p} in the ${r} — oof, somebody actually read my trap. Good game. Nap now, scheme tomorrow.`,
  },
  // 132. Shinko Windy
  'shinko-windy': {
    placed: (r, p) => `GRRR #${p} in the ${r}! Almost beat 'em! Say I still ran super fast or I'm biting your sleeve!`,
    lost: (r, p) => `#${p} in the ${r}… Hmph! Don't walk away! Tell me we're winning the next one together!`,
  },
  // 133. Silence Suzuka
  'silence-suzuka': {
    placed: (r, p) => `#${p} in the ${r}… Someone glimpsed the front before I did today. I'll chase that clear view again.`,
    lost: (r, p) => `#${p} in the ${r}. The wind felt slightly heavier on the turn… Thank you for waiting quietly by the rail.`,
  },
  // 134. Sirius Symboli
  'sirius-symboli': {
    placed: (r, p) => `#${p} in the ${r}. Narrow miss — makes the payback ride twice as satisfying.`,
    lost: (r, p) => `#${p} in the ${r}. Spare me the pep talk. Keep the next race lined up and I'll handle the rest.`,
  },
  // 135. Smart Falcon
  'smart-falcon': {
    placed: (r, p) => `Aww, #${p} in the ${r}! So close to center stage! Everyone still waved glowsticks — I'll hit #1 next encore!`,
    lost: (r, p) => `#${p} in the ${r}… Ugh, tough day for Falco's Umadol rankings! Time for extra dance-and-sprint drills!`,
  },
  // 136. Sonon Elfie
  'sonon-elfie': {
    placed: (r, p) => `#${p} in the ${r}! What a rush down the stretch — next time we leap all the way over the gold line!`,
    lost: (r, p) => `#${p} in the ${r}! Hey, every athlete takes a tough heat — let's keep moving bright and bounce back!`,
  },
  // 137. Sounds of Earth
  'sounds-of-earth': {
    placed: (r, p) => `#${p} in the ${r}! A passionate duet right to the coda — next concert, our melody leads solo!`,
    lost: (r, p) => `#${p} in the ${r}. Even a minor key carries tremendous beauty — let's tune the strings for our next symphony!`,
  },
  // 138. Special Week
  'special-week': {
    placed: (r, p) => `#${p} in the ${r}! SO close to 1st!! Thank you for cheering so hard — I'll keep chasing Japan's #1 spot!`,
    lost: (r, p) => `#${p} in the ${r}… Aw, I'm frustrated, yet Mom always said tough days build strong legs. Let's bounce back!`,
  },
  // 139. Speed Symboli
  'speed-symboli': {
    placed: (r, p) => `#${p} in the ${r}. Measured, honorable contest — the next horizon remains wide open ahead of us.`,
    lost: (r, p) => `#${p} in the ${r}. Pioneering roads are never straight. Let us study the distance and advance again.`,
  },
  // 140. St Lite
  'st-lite': {
    placed: (r, p) => `#${p} in the ${r}. A worthy effort; history rewards those who return wiser from a narrow margin.`,
    lost: (r, p) => `#${p} in the ${r}. Even storied careers meet hard afternoons — carry the lesson lightly and step onward.`,
  },
  // 141. ST-2
  'st-2': {
    placed: (r, p) => `Outcome: #${p} in the ${r}. Variance minimal; recalculating closing-burst threshold for optimal victory.`,
    lost: (r, p) => `Outcome: #${p} in the ${r}. Suboptimal result logged. Initiating calm parameter adjustment.`,
  },
  // 142. Stay Gold
  'stay-gold': {
    placed: (r, p) => `Heh, #${p} in the ${r} — classic close detour! Next leg of the voyage, let's steal the spotlight.`,
    lost: (r, p) => `#${p} in the ${r}. Eh, rough waters happen. Shake off the spray and keep heading toward the next harbor.`,
  },
  // 143. Still in Love
  'still-in-love': {
    placed: (r, p) => `#${p} in the ${r}… I got so close to taking it for you. My heart still hurts a little…`,
    lost: (r, p) => `#${p} in the ${r}. Please don't look away… I'll keep running until every single pulse finds the front.`,
  },
  // 144. Sugar Lights
  'sugar-lights': {
    placed: (r, p) => `#${p} in the ${r} — 0.4% shy of target! Good news, I already spotted the exact adjustment in the logs!`,
    lost: (r, p) => `#${p} in the ${r}. Tough test run! Let's save every data point, catch some sleep, and nail the next build!`,
  },
  // 145. Super Creek
  'super-creek': {
    placed: (r, p) => `Oh my, #${p} in the ${r} — we came so close together~ Let's take a cozy rest before our next try.`,
    lost: (r, p) => `#${p} in the ${r}. There, there, Trainer — don't look so tense. We'll pamper ourselves tonight and rise gently tomorrow.`,
  },
  // 146. Sweep Tosho
  'sweep-tosho': {
    placed: (r, p) => `Hmph!! #${p} in the ${r} is TOTALLY cheating! Next race my comeback spell wins by ten lengths!`,
    lost: (r, p) => `#${p} in the ${r}… I'm NOT pouting! Just tell me you still think I'm the greatest witch on turf!`,
  },
  // 147. Symboli Kris S
  'symboli-kris-s': {
    placed: (r, p) => `#${p} in the ${r}. Objective nearly achieved. I will increase output next mission.`,
    lost: (r, p) => `#${p} in the ${r}. Failure acknowledged. Awaiting next directive — I will not disappoint again.`,
  },
  // 148. Symboli Rudolf
  'symboli-rudolf': {
    placed: (r, p) => `#${p} in the ${r}. An honorable test — though the Emperor intends to *track* down first next time.`,
    lost: (r, p) => `#${p} in the ${r}. Every reign meets adversity. Let us reflect steadily and answer with renewed resolve.`,
  },
  // 149. Taiki Shuttle
  'taiki-shuttle': {
    placed: (r, p) => `Yeehaw, #${p} in the ${r}! So close!! Still sounds like a fine excuse to cheer up over BBQ with the crew!`,
    lost: (r, p) => `#${p} in the ${r}! Aw shucks, partner — rough ride today, good thing our smiles never stay down long!`,
  },
  // 150. Tamamo Cross
  'tamamo-cross': {
    placed: (r, p) => `GAH, #${p} in the ${r}! Missed it by a whisker! Next time I'm blowin' straight past the whole bunch!`,
    lost: (r, p) => `#${p} in the ${r}?! Man, that burns… Gimme a hot bowl to refuel, then watch me tear into tomorrow's drill!`,
  },
  // 151. Tanino Gimlet
  'tanino-gimlet': {
    placed: (r, p) => `#${p} in the ${r}! A poetic prelude just shy of thunder — next clash, the turf shall yield!`,
    lost: (r, p) => `#${p} in the ${r}. Even gods pause before the grand finale — raise your chin, Trainer, the storm returns!`,
  },
  // 152. Tap Dance City
  'tap-dance-city': {
    placed: (r, p) => `#${p} in the ${r}! What a heart-racing chase! Next adventure, we dance right across 1st!`,
    lost: (r, p) => `#${p} in the ${r}! Hey, every great voyage hits choppy waves — tip your hat and steer toward the rematch!`,
  },
  // 153. Tazuna Hayakawa
  'tazuna-hayakawa': {
    placed: (r, p) => `#${p} in the ${r}. Very commendable effort — slight stamina balancing should close that final stretch.`,
    lost: (r, p) => `#${p} in the ${r}. Let's prioritize calm recovery first, then review the race tempo thoroughly.`,
  },
  // 154. Titleholder
  'titleholder': {
    placed: (r, p) => `#${p} in the ${r}. Tempo fell a fraction shy late. Conditioning fixes that before the next start.`,
    lost: (r, p) => `#${p} in the ${r}. Simple truth: I lacked edge today. I'll quietly rebuild until the standard is restored.`,
  },
  // 155. TM Opera O
  'tm-opera-o': {
    placed: (r, p) => `Ah, #${p} in the ${r} — merely building dramatic tension before Act II's dazzling triumph!`,
    lost: (r, p) => `#${p} in the ${r}! Even the Centurial Overlord grants rivals one fleeting chapter before reclaiming the spotlight!`,
  },
  // 156. Tokai Teio
  'tokai-teio': {
    placed: (r, p) => `Aww, #${p} in the ${r}! SO close! Next time Teio-sama's victory bounce hits way bigger, promise!`,
    lost: (r, p) => `#${p} in the ${r}… Hmph, I hate losing! Stay with me tomorrow, Trainer — I'm coming back way stronger!`,
  },
  // 157. Tosen Jordan
  'tosen-jordan': {
    placed: (r, p) => `Ugh, #${p} in the ${r}, literally SO close! Fine, I'll actually lock in on cooldown drills next week.`,
    lost: (r, p) => `#${p} in the ${r} — big yikes today ngl. Hand me an iced latte and let's glow up for the rematch.`,
  },
  // 158. Transcend
  'transcend': {
    placed: (r, p) => `#${p} in the ${r}! Missed the gold split by frames — easy fix once we check the replay VOD.`,
    lost: (r, p) => `#${p} in the ${r}. Okay, that meta caught me off guard. Time to adapt and stay ahead of the curve next run.`,
  },
  // 159. Tsurumaru Tsuyoshi
  'tsurumaru-tsuyoshi': {
    placed: (r, p) => `#${p} in the ${r}! Almost caught 'em! Wait — achoo! — I'll be healthy and even faster next time!`,
    lost: (r, p) => `#${p} in the ${r}… Sorry, Trainer! I won't give up though — legends always stumble before they sprint past!`,
  },
  // 160. Tucker Bryne
  'tucker-bryne': {
    placed: (r, p) => `#${p} in the ${r}! WHAT A BLAZING DUEL! Next round we turn the embers straight into gold flame!`,
    lost: (r, p) => `#${p} in the ${r}! A scorching loss only fuels a bigger roar! Tomorrow we ignite the whole track!`,
  },
  // 161. Twin Turbo
  'twin-turbo': {
    placed: (r, p) => `AWW #${p} in the ${r}! Almost stayed ahead the WHOLE way! Next time: MORE THROTTLE!!`,
    lost: (r, p) => `#${p} in the ${r}?! Pfft, ran outta juice just a tiny bit! Watch me zoom even louder next race!`,
  },
  // 162. Venus Paques
  'venus-paques': {
    placed: (r, p) => `#${p} in the ${r}. Close enough to taste glory — I shall sharpen every stride for the rematch.`,
    lost: (r, p) => `#${p} in the ${r}. A harsh note on pride, yet never defeat of spirit. We return far fiercer.`,
  },
  // 163. Verxina
  'verxina': {
    placed: (r, p) => `#${p} in the ${r}… Always knocking at the door isn't enough! Next race I take the crown myself.`,
    lost: (r, p) => `#${p} in the ${r}. A queen doesn't flinch after a tough night — I'll stand straighter and fight harder.`,
  },
  // 164. Victoire Pisa
  'victoire-pisa': {
    placed: (r, p) => `#${p} in the ${r}. So close to lifting everyone's hopes straight to first — thank you for holding my hand through it.`,
    lost: (r, p) => `#${p} in the ${r}. Losses weigh heavily, yet courage means rising kindly for tomorrow's step.`,
  },
  // 165. Vivlos
  'vivlos': {
    placed: (r, p) => `Aww, #${p} in the ${r}! Still totally podium-cute, though next time I want the BIG shiny trophy!`,
    lost: (r, p) => `#${p} in the ${r}… Hmph! Cheer me up with a cute cafe stop and I'll crush the next race for you!`,
  },
  // 166. Vodka
  'vodka': {
    placed: (r, p) => `Damn, #${p} in the ${r}! Almost smoked the whole field! Next showdown, I'm leaving zero doubt!`,
    lost: (r, p) => `#${p} in the ${r}. Tch… hate dropping a race. No sulking though — line up the rematch and let's go!`,
  },
  // 167. Win Marilyn
  'win-marilyn': {
    placed: (r, p) => `#${p} in the ${r}! Fierce battle right to the tape — next meeting, I'm grabbing that edge!`,
    lost: (r, p) => `#${p} in the ${r}. Tough one, yet rivalries like this forge real strength. I'll be back ready.`,
  },
  // 168. Win Variation
  'win-variation': {
    placed: (r, p) => `#${p} in the ${r}… Nearly danced past her today. I won't stop until my turn arrives at the front.`,
    lost: (r, p) => `#${p} in the ${r}. It hurts being second best — yet I still love chasing the spotlight with you.`,
  },
  // 169. Winning Ticket
  'winning-ticket': {
    placed: (r, p) => `UWAAAAH #${p} in the ${r}!! SO CLOSE!! I'm crying because I know we can win the next one together!!`,
    lost: (r, p) => `#${p} in the ${r}… *sniff* It hurts so much… Thank you for cheering loud till the very end, Trainer!!`,
  },
  // 170. Wonder Acute
  'wonder-acute': {
    placed: (r, p) => `Oh, #${p} in the ${r} is a lovely effort, dear. Just a gentle polish and first place will be waiting.`,
    lost: (r, p) => `#${p} in the ${r}. No need to hurry grief — put the kettle on, breathe easy, and we'll try again calmly.`,
  },
  // 171. Yaeno Muteki
  'yaeno-muteki': {
    placed: (r, p) => `#${p} in the ${r}. A worthy clash decided by a sliver. I shall temper my spirit further!`,
    lost: (r, p) => `#${p} in the ${r}. Defeat accepted with bow and honor. Tomorrow's discipline begins at dawn.`,
  },
  // 172. Yamanin Zephyr
  'yamanin-zephyr': {
    placed: (r, p) => `#${p} in the ${r}. The afternoon breeze nearly lifted us ahead… let us listen closer next run.`,
    lost: (r, p) => `#${p} in the ${r}. Quiet winds still travel long distances. Rest gently beside me tonight.`,
  },
  // 173. Yayoi Akikawa
  'yayoi-akikawa': {
    placed: (r, p) => `SPLENDID EFFORT! #${p} in the ${r}! A sky-high podium — next time we soar straight past the clouds!`,
    lost: (r, p) => `#${p} in the ${r}! Resilience builds legends! Raise your spirits and charge forward once more!`,
  },
  // 174. Yukino Bijin
  'yukino-bijin': {
    placed: (r, p) => `#${p} in the ${r}! Gosh, I was right beside the leaders — next time I'll bring that shiny trophy home!`,
    lost: (r, p) => `#${p} in the ${r}. The city turf sure is tough, though I ain't giving up one bit!`,
  },
  // 175. Yunohana Bloom
  'yunohana-bloom': {
    placed: (r, p) => `#${p} in the ${r} — smooth try, tiny gap! Nothing a warm soak and fresh timing can't fix.`,
    lost: (r, p) => `#${p} in the ${r}. No panic, no stress — recover nicely tonight and we'll glide back sharper next race.`,
  },
  // 176. Zenno Rob Roy
  'zenno-rob-roy': {
    placed: (r, p) => `#${p} in the ${r}… Almost reached the climax of the tale! Next chapter, I'll turn the page to 1st.`,
    lost: (r, p) => `#${p} in the ${r}. Every hero's legend meets a hard chapter before triumph — thank you for reading on with me.`,
  },
};

export function getCharacterRacePlacedMessage(
  charId: string,
  raceName: string,
  finishPosition: number
): string | undefined {
  const entry = RACE_DEFEAT_MESSAGES[charId];
  return entry ? entry.placed(raceName || 'race', finishPosition || 2) : undefined;
}

export function getCharacterRaceLostMessage(
  charId: string,
  raceName: string,
  finishPosition: number
): string | undefined {
  const entry = RACE_DEFEAT_MESSAGES[charId];
  return entry ? entry.lost(raceName || 'race', finishPosition || 4) : undefined;
}
