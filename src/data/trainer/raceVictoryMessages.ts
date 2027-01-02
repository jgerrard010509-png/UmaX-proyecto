/**
 * Unique, personality-authentic race victory messages for every Umamusume in UmaX.
 * Strictly ordered A–Z by character display name. Zero characters skipped.
 */
export const RACE_VICTORY_MESSAGES: Record<string, (raceName: string) => string> = {
  // 1. Admire Groove
  'admire-groove': (r) => `The ${r} is settled. I did what was required — no more, no less. Let's review the splits before I indulge in compliments.`,
  // 2. Admire Vega
  'admire-vega': (r) => `I took the ${r}. For her, and for the lane I earned tonight. Don't make it overly dramatic, Trainer — just walk back with me.`,
  // 3. Agnes Digital
  'agnes-digital': (r) => `GYAAAHH!! I actually won the ${r}?! Wait — did you see everyone else shine out there too?! I need to write a 50-page recap immediately!!`,
  // 4. Agnes Tachyon
  'agnes-tachyon': (r) => `Splendid data, Guinea Pig! That ${r} victory proved my hypothesis beyond doubt. Now hurry back to the lab — we have curves to plot!`,
  // 5. Air Groove
  'air-groove': (r) => `Victory in the ${r}. As Vice President and your trainee, nothing less would suffice. Hold your head high, Trainer — our discipline paid off.`,
  // 6. Air Messiah
  'air-messiah': (r) => `I kept my promise in the ${r}. Thank you for steadying my reins when I hesitated — hearing the crowd chant makes it all feel real.`,
  // 7. Air Shakur
  'air-shakur': (r) => `Tch. Exactly like the model predicted — the ${r} broke right on my numbers. Don't look so shocked, Trainer. Data doesn't lie.`,
  // 8. Almond Eye
  'almond-eye': (r) => `First across the line in the ${r}! That's another chapter written on my terms. Thank you for trusting me to aim higher every single day.`,
  // 9. Aoi Kiryuin
  'aoi-kiryuin': (r) => `We really won the ${r}…! My hands are still shaking a little, but every careful step we practiced carried me through. Thank you, Trainer!`,
  // 10. Aston Machan
  'aston-machan': (r) => `Machan finished first in the ${r}. Everyone saw that, right? Make sure you put this photo somewhere you'll always remember.`,
  // 11. Azuma
  'azuma': (r) => `The ${r} bows softly to a promise fulfilled. Let us step away from the bright lenses for a moment and offer quiet gratitude to the turf.`,
  // 12. Bamboo Memory
  'bamboo-memory': (r) => `YESSS!! First place in the ${r}, clean and honorable from gate to wire! Not a single rule broken — and maximum fire all the way home!`,
  // 13. Beauty Anshinzawa
  'beauty-anshinzawa': (r) => `Magnifique! The ${r} was practically a runway, and our silhouette stole the entire grandstand! Now, let us design a victory cape!`,
  // 14. Believe
  'believe': (r) => `Clean break, controlled rhythm, first in the ${r}. Raw speed only matters when preparation backs it up — thank you for building that with me.`,
  // 15. Biko Pegasus
  'biko-pegasus': (r) => `JUSTICE TAKES THE ${r}!! Did you see that final-turn finisher move, Trainer?! Even the hero theme song couldn't keep up!`,
  // 16. Bitter Glasse
  'bitter-glasse': (r) => `First in the ${r}. Good — that means the work worked. Don't celebrate too long; I want to push the next mark even harder.`,
  // 17. Biwa Hayahide
  'biwa-hayahide': (r) => `Precisely as calculated! Taking the ${r} confirms our pacing theory and stride distribution were optimal. …Wait, my hair is fine, right?`,
  // 18. Blast Onepiece
  'blast-onepiece': (r) => `WHOA, we won the ${r}!! Everybody in the stands looked SO happy cheering for us! Can I go wave to the whole front row, Trainer?!`,
  // 19. Bubble Gum Fellow
  'bubble-gum-fellow': (r) => `Vanguard captain delivers the ${r}! Ha, knew we'd kick up a whirlwind down the stretch — thanks for letting me call the bold line!`,
  // 20. Buena Vista
  'buena-vista': (r) => `Looking up at the scoreboard after the ${r}… seeing your smile right by the rail made every tough morning worth it. We did it!`,
  // 21. Byerley Turk
  'byerley-turk': (r) => `The ${r} is claimed through grit and iron composure. Stand tall beside me, Trainer — battles like this are what forge legends.`,
  // 22. Calstone Light O
  'calstone-light-o': (r) => `I ran straight. I won the ${r}. That is the fastest explanation.`,
  // 23. Casino Drive
  'casino-drive': (r) => `Well played. Every calculated risk paid out cleanly in the ${r}. Ready to double down on an even bigger stage?`,
  // 24. Cesario
  'cesario': (r) => `Winning the ${r} feels like a bridge stretching even further ahead. Thank you for walking this course with me, Trainer — the horizon keeps widening.`,
  // 25. Cheval Grand
  'cheval-grand': (r) => `I… I really won the ${r}?! Not just watching from behind, actually in front… Thank you for never giving up on my quiet pace, Trainer.`,
  // 26. Chrono Genesis
  'chrono-genesis': (r) => `The ${r} is ours! Let's write down the pace, the weather, the turf feel — today deserves its own shining page in our chronicle!`,
  // 27. Copano Rickey
  'copano-rickey': (r) => `BIG LUCKY WIN in the ${r}!! Facing east before breakfast seriously blessed that homestretch — wait, your coaching helped a ton too!`,
  // 28. Curren Bouquetd'or
  'curren-bouquetdor': (r) => `First place in the ${r}… I hope my run gave everyone watching a warm, blooming feeling. Thank you for believing in me, Trainer.`,
  // 29. Curren Chan
  'curren-chan': (r) => `Victory photo for the ${r} — instant #1 trending! Hehe, did you catch my cute finish pose, Trainer? Don't forget to like and comment~`,
  // 30. Daiichi Ruby
  'daiichi-ruby': (r) => `The ${r} is concluded in first place. Applause is unnecessary; perfection speaks for itself. Still… you guided this well, Trainer.`,
  // 31. Daitaku Helios
  'daitaku-helios': (r) => `WEIII!! ${r} CHAMPS BABY!! Put the confetti cannon on max, tag the besties, we're throwing a victory rave straight from the paddock!`,
  // 32. Daiwa Scarlet
  'daiwa-scarlet': (r) => `Hmph! Obviously I took 1st in the ${r}! Wait — don't stare like that! I just… trained extra hard so you wouldn't worry, okay?!`,
  // 33. Dantsu Flame
  'dantsu-flame': (r) => `My flame carried all the way across the line in the ${r}! Even among so many prodigies, you helped me believe I could stand first!`,
  // 34. Daring Heart
  'daring-heart': (r) => `First place in the ${r}, cute AND fearless from start to finish! Honestly, how could anyone look away after a stretch like that?`,
  // 35. Daring Tact
  'daring-tact': (r) => `Taking the ${r} feels like every promise to the people back home just bloomed at once. Thank you for guiding my stride with such care!`,
  // 36. Darley Arabian
  'darley-arabian': (r) => `What a luminous run in the ${r}. Every star carries its own brilliance, and today yours lit up the entire racecourse.`,
  // 37. Dream Journey
  'dream-journey': (r) => `The ${r} is cleanly finished. Quiet down the celebration slightly so we don't wake my sister — but well done, Trainer.`,
  // 38. Duramente
  'duramente': (r) => `The turf answered in the ${r}. Words mean nothing without results, and today we left the result etched at the very front.`,
  // 39. Durandal
  'durandal': (r) => `My blade cut straight through the ${r} to claim first! …Ahem. Was that gallant enough, Trainer? A tiny bit of praise would not hurt…`,
  // 40. Efforia
  'efforia': (r) => `First in the ${r}, just as intended. No shortcuts, no excuses — only forward pressure until the wire arrived.`,
  // 41. Eishin Flash
  'eishin-flash': (r) => `Victory in the ${r} confirmed precisely on schedule. Shall we allocate ten minutes for celebration before returning to cooldown notes?`,
  // 42. El Condor Pasa
  'el-condor-pasa': (r) => `EL CONDOR PASA CONQUERS THE ${r}!! Raise the roof, crank the brass band — the world's strongest just flew right past the wire!`,
  // 43. Epiphaneia
  'epiphaneia': (r) => `The Voice of Fate roared through the ${r} and we answered first! Nobody can contain this momentum now, Trainer — onward!`,
  // 44. Espoir City
  'espoir-city': (r) => `Hah! Took the ${r} straight up the middle! Hey, wipe that grin off — and definitely DON'T pat my head just because I won!`,
  // 45. Etsuko Otonashi
  'etsuko-otonashi': (r) => `STOP THE PRESSES! First place in the ${r}!! That's going straight on the Twinkle Monthly front cover — wait, can I interview myself?!`,
  // 46. Fenomeno
  'fenomeno': (r) => `Sir! Reporting a decisive 1st-place finish in the ${r}! Order maintained across the stretch — permission to celebrate respectfully?`,
  // 47. Fine Motion
  'fine-motion': (r) => `What an utterly delightful ${r}! The crowd sounded lovely, the turf felt crisp — now, shall we celebrate with the finest ramen in town?`,
  // 48. Forever Young
  'forever-young': (r) => `Boom — ${r} locked in first! Our game plan hit like a spark on dry grass, Trainer. Ready to cook up the next viral run?`,
  // 49. Fuji Kiseki
  'fuji-kiseki': (r) => `Bravo! Didn't the ${r} make for a dazzling evening curtain call? Thank you for letting me take center stage, my dear Trainer.`,
  // 50. Furioso
  'furioso': (r) => `First in the ${r}! I proved our hometown pride stands tall against anyone. Wait till everyone back home sees this headline!`,
  // 51. Fusaichi Pandora
  'fusaichi-pandora': (r) => `Winner of the ${r}, obviously! I'm a genius, right?! Wait — say it out loud too, Trainer! Like, really loudly so everyone hears!`,
  // 52. Gentildonna
  'gentildonna': (r) => `Elegance won the ${r}, and every rival felt its weight. A splendid outcome, Trainer — let us carry this majesty to greater heights.`,
  // 53. Godolphin Barb
  'godolphin-barb': (r) => `The ${r} shone brightly because we trusted each other at every turn. Hold close to that warmth as we rest tonight.`,
  // 54. Gold City
  'gold-city': (r) => `First in the ${r} — and not a single photographer can say it was just the face. That stride was all sweat and grit.`,
  // 55. Gold Ship
  'gold-ship': (r) => `KABOOM!! Golshi steals the ${r} while half the grandstand is still blinking! Trophy? Hand it over — I'm making yakisoba inside it!`,
  // 56. Gran Alegria
  'gran-alegria': (r) => `Whether it's short or sharp, the ${r} belonged to me from the jump! Come on, Trainer, high-five — we're just getting warmed up!`,
  // 57. Grass Wonder
  'grass-wonder': (r) => `First in the ${r}, won with serene focus. Thank you for guiding me so thoughtfully, Trainer — shall we unwind with warm matcha now?`,
  // 58. Haiseiko
  'haiseiko': (r) => `Every cheer on the straight pushed me home first in the ${r}! When fans and runner move as one, miracles really do feel light.`,
  // 59. Happy Meek
  'happy-meek': (r) => `Oh… I won the ${r}. Going steadily every day really does grow into something special. Thank you for staying patient with me, Trainer.`,
  // 60. Haru Urara
  'haru-urara': (r) => `WAIT, I WON?! FIRST PLACE IN THE ${r}?! Trainer, did you see that?! Running was already super fun, and winning feels even MORE awesome!`,
  // 61. Hishi Akebono
  'hishi-akebono': (r) => `Buono! First in the ${r}!! Everyone looks so full of energy cheering — let's celebrate with giant bowls of chanko for the whole crew!`,
  // 62. Hishi Amazon
  'hishi-amazon': (r) => `BOOM! First in the ${r}, fair and square, head-to-head! That rush down the final straight — man, I live for battles like that!`,
  // 63. Hishi Miracle
  'hishi-miracle': (r) => `Wait… hold on… I actually won the ${r}?! Seriously?! So does this mean I can skip tomorrow's hill sprints and take a nap?`,
  // 64. Hokko Tarumae
  'hokko-tarumae': (r) => `First place in the ${r}!! I'll bring this trophy right back to Tomakomai — maybe the fans will try some hokkigai curry to celebrate!`,
  // 65. Ikuno Dictus
  'ikuno-dictus': (r) => `Conditioning held steady and delivered first in the ${r}. No dramatic shortcuts — just consistent preparation executed cleanly.`,
  // 66. Inari One
  'inari-one': (r) => `HA! Watch a true Edokko tear straight through the ${r}! What a roaring crowd — now THAT'S what I call a festival finish!`,
  // 67. Ines Fujin
  'ines-fujin': (r) => `We took the ${r}!! Wait till I tell my little siblings — I'll treat everyone to something nice after we wrap up cooldown!`,
  // 68. Jungle Pocket
  'jungle-pocket': (r) => `WHOOOAAAH!! THE ${r} IS MINE!! Nobody in the whole stadium could match my roar down the stretch — who's stepping up next?!`,
  // 69. K.S.Miracle
  'ks-miracle': (r) => `I crossed the line first in the ${r}… I hope that quiet little melody reached everyone who was cheering for me today.`,
  // 70. Katsuragi Ace
  'katsuragi-ace': (r) => `First in the ${r}! Legends don't wait around for permission — you go out there and carve your own name right on the grass!`,
  // 71. Kawakami Princess
  'kawakami-princess': (r) => `BEHOLD! A true princess takes the ${r} with MAXIMUM punch! Did you see how gracefully I blasted past everyone, Trainer?!`,
  // 72. King Halo
  'king-halo': (r) => `Ohohoho! First-rate victory in the ${r}, naturally! Remember this moment, Trainer — King Halo ALWAYS proves her class in the end!`,
  // 73. Kiseki
  'kiseki': (r) => `The ${r} turned into the brightest canvas I've ever painted! Thank you for letting me chase the impossible line out there!`,
  // 74. Kitasan Black
  'kitasan-black': (r) => `WASSHOI!! First place in the ${r}! Everyone's cheers carried me straight across the line — let's turn tonight into a giant festival!`,
  // 75. Kiyoko Hoshina
  'kiyoko-hoshina': (r) => `A serene finish in the ${r}. Victory feels sweetest when the body is calm and well-rested. Please take care of yourself tonight too, Trainer.`,
  // 76. Light Hello
  'light-hello': (r) => `We lit up the whole ${r} stage and won first! Thank you for building such a bright spotlight for us to run beneath!`,
  // 77. Little Cocon
  'little-cocon': (r) => `First in the ${r}. Told you — just watch the distance. …Still, your timing call wasn't the worst.`,
  // 78. Logotype
  'logotype': (r) => `First in the ${r}, both in result and in poise. Thank you for refining every variable alongside me — the crowd felt it too.`,
  // 79. Loves Only You
  'loves-only-you': (r) => `Love me, love you — FIRST in the ${r}!! Chat is literally going wild right now! Thank you for cheering right from trackside!`,
  // 80. Lucky Lilac
  'lucky-lilac': (r) => `First place in the ${r}! I aimed to be the star of the turf today and nailed the curtain call. Wait — did my victory pun land?`,
  // 81. Manhattan Cafe
  'manhattan-cafe': (r) => `First in the ${r}… The footsteps behind me finally went quiet at the wire. Thank you for staying beside me in the evening breeze.`,
  // 82. Marche Lorraine
  'marche-lorraine': (r) => `U-um… Maru-chan actually won the ${r}?! Thank you so much for cheering without stopping — I'll draw this memory right away!`,
  // 83. Maruzensky
  'maruzensky': (r) => `Now THAT'S what I call totally tubular! Cruising to first in the ${r} felt smoother than my coupe down the coast!`,
  // 84. Marvelous Sunday
  'marvelous-sunday': (r) => `MARVELOUS!! First place in the ${r} turns the whole academy Marvelous! Let's spin in circles until the scoreboard sparkles!`,
  // 85. Matikanefukukitaru
  'matikanefukukitaru': (r) => `SHIRAOKI-SAMA BE PRAISED! We ACTUALLY won the ${r}!! Wait — my lucky charm worked, AND your coaching wasn't even cursed!`,
  // 86. Matikanetannhauser
  'matikanetannhauser': (r) => `Mambo! Ei-ei-mun! I won the ${r} without tripping or losing a single note! Wait — did I leave my race cap in the paddock?!`,
  // 87. Maurice
  'maurice': (r) => `First in the ${r}. Staying calm until the moment mattered made all the difference — appreciate you keeping things steady, Trainer.`,
  // 88. Mayano Top Gun
  'mayano-top-gun': (r) => `Roger that! Mayano breaks the sound barrier to win the ${r}! Tell me I looked super grown-up crossing that finish line, okay?!`,
  // 89. Mei Satake
  'mei-satake': (r) => `We grabbed the ${r}!! Every step forward puts the world stage closer in sight — keep up this momentum, Trainer!`,
  // 90. Meisho Doto
  'meisho-doto': (r) => `E-eh?! I… I really won the ${r}?! I didn't drop anything or mess up the gate?! Thank you so, so much, Trainer — I'm crying!`,
  // 91. Mejiro Ardan
  'mejiro-ardan': (r) => `Even delicate steps can carve an unforgettable ${r}. I am deeply grateful you stood with me through every careful stride.`,
  // 92. Mejiro Bright
  'mejiro-bright': (r) => `Good afternoon~ Oh, I finished first in the ${r}? How lovely… shall we wander back slowly before tea gets cold?`,
  // 93. Mejiro Dober
  'mejiro-dober': (r) => `I took the ${r}…! Wait, don't crowd me with photos! I'm just glad I didn't let you down when you believed in me.`,
  // 94. Mejiro McQueen
  'mejiro-mcqueen': (r) => `Victory in the ${r} — truly worthy of the Mejiro name! …Just a moment, did someone mention celebratory parfait? Purely for recovery!`,
  // 95. Mejiro Palmer
  'mejiro-palmer': (r) => `Escape mode COMPLETE — first in the ${r}! Haha, nobody caught us once we hit the front! Time to tell Helios we nailed it!`,
  // 96. Mejiro Ramonu
  'mejiro-ramonu': (r) => `Naturally, the ${r} yielded to beauty and command. You served as a fitting compass today, Trainer. Do not lose that sharpness.`,
  // 97. Mejiro Ryan
  'mejiro-ryan': (r) => `We did it!! First place in the ${r} — my heart is pounding like crazy! Wait, celebrating with a light jog afterward sounds kinda nice, right?`,
  // 98. Mihono Bourbon
  'mihono-bourbon': (r) => `Objective complete: 1st place in the ${r}. Pace deviation minimal. Emotion parameter spiking — thank you, Trainer.`,
  // 99. Montjeu
  'montjeu': (r) => `The ${r} bows to true majesty. Wherever the turf stretches next, expect the exact same standard of dominance.`,
  // 100. Mr. C.B.
  'mr-cb': (r) => `What a breeze down the stretch in the ${r}! No rulebook, no leash — just the wind, the grass, and first at the wire.`,
  // 101. Nakayama Festa
  'nakayama-festa': (r) => `Heh. Called the high-stakes shot and swept the ${r}. Safe bets are still dead boring — ready for the next gamble, Trainer?`,
  // 102. Narita Brian
  'narita-brian': (r) => `First in the ${r}. Good — the chase felt alive for a second. Line up someone stronger next time.`,
  // 103. Narita Taishin
  'narita-taishin': (r) => `Tch… took the ${r}. Stop staring at me like a proud parent, okay? I just wanted to prove I didn't need anyone handing me a spot.`,
  // 104. Narita Top Road
  'narita-top-road': (r) => `We won the ${r} together…! Ah, sorry, the tears are starting already — everyone's support pushed me across that line!`,
  // 105. Neo Universe
  'neo-universe': (r) => `Across every branching timeline, this ${r} converged right here with you. Our orbits sparkled brightest at the finish line.`,
  // 106. Nice Nature
  'nice-nature': (r) => `Wait — FIRST in the ${r}?! Not third?! Pinch me before I wake up in the dorm! Honestly… thanks for refusing to let me settle, Trainer.`,
  // 107. Nishino Flower
  'nishino-flower': (r) => `I won the ${r}! Thank you so much for cheering so kindly, Trainer — I made celebratory snacks back at camp if you're hungry!`,
  // 108. No Reason
  'no-reason': (r) => `Nya-ha-ha! The ${r} falls before our unstoppable uprising! Bow before first place, history books — we're just getting started!`,
  // 109. North Flight
  'north-flight': (r) => `First in the ${r}, looking runway-ready all the way across the line! Now hurry up and snap a winner's circle shot before the sun shifts!`,
  // 110. Oguri Cap
  'oguri-cap': (r) => `I won the ${r}. Everyone in the stands cheered really loudly… Wait, does winning mean the cafeteria gives out extra portions?`,
  // 111. Orfevre
  'orfevre': (r) => `The ${r} is conquered, as is only natural beneath my reign. Raise your gaze, Trainer — you have earned the honor of walking beside a sovereign.`,
  // 112. Phalaenopsis
  'phalaenopsis': (r) => `With gratitude to everyone who stood beside me, I claimed the ${r}. Every obstacle in our path only sharpened this victory.`,
  // 113. Red Desire
  'red-desire': (r) => `The crimson vow held true in the ${r}! Every trial forged us for this exact apex — thank you for witnessing my awakening!`,
  // 114. Rhein Kraft
  'rhein-kraft': (r) => `We crossed the line first in the ${r} in total harmony! Seeing everyone smile afterward is the best prize of all.`,
  // 115. Rice Shower
  'rice-shower': (r) => `Rice… Rice actually won the ${r}?! Nobody looked sad, everyone's cheering… Thank you, Trainer, I finally feel like a real hero!`,
  // 116. Rigantona
  'rigantona': (r) => `The ${r} was a stage fit for grandeur, and we met every second with composure. Onward to even taller crowns, Trainer.`,
  // 117. Riko Kashimoto
  'riko-kashimoto': (r) => `First place in the ${r}, achieved cleanly and safely. Your preparation showed sound judgment — well executed.`,
  // 118. Rose Kingdom
  'rose-kingdom': (r) => `I fulfilled my vow as heir in the ${r}! …W-wait, everyone is applauding so warmly — did I really do something this splendid?`,
  // 119. Royce and Royce
  'royce-and-royce': (r) => `Step one: optimize hype. Step two: WIN THE ${r}! Absolute box-office smash — quick, get the marketing team on this headline!`,
  // 120. Rulership
  'rulership': (r) => `Ha! Just as my grand strategy dictated, the ${r} is ours! …W-Wait, don't tease me if my voice cracked — that was emotional poise!`,
  // 121. Ryoka Tsurugi
  'ryoka-tsurugi': (r) => `A true festival-grade victory in the ${r}! Let's log the broadcast highlights neatly — and please keep any pigeons away from the podium!`,
  // 122. Sakura Bakushin O
  'sakura-bakushin-o': (r) => `BAKUSHIN!! FIRST IN THE ${r}!! Pure speed, flawless math, 1000% class-rep perfection — nobody beats the Bakushin express!`,
  // 123. Sakura Chitose O
  'sakura-chitose-o': (r) => `A harmonious win in the ${r}. When energy, breath, and hydration align, victory arrives softly like spring water. Let's hydrate now!`,
  // 124. Sakura Chiyono O
  'sakura-chiyono-o': (r) => `Chiyo-chan won the ${r}!! Wait, I gotta write down EVERYTHING from the final turn before I forget a single detail!`,
  // 125. Sakura Laurel
  'sakura-laurel': (r) => `Every detour taught my petals how to bloom — and today they opened first in the ${r}! Thank you for walking the long road with me!`,
  // 126. Samson Big
  'samson-big': (r) => `I WON THE ${r}!! See? Just jump in and try first — now everybody in the whole country is gonna remember Samson Big!`,
  // 127. Sasami Anshinzawa
  'sasami-anshinzawa': (r) => `Voila! First in the ${r}! One tiny pinch of genius preparation and you're golden — totally intentional, no questions asked!`,
  // 128. Satono Crown
  'satono-crown': (r) => `Kept our ace hidden until the stretch and swept the ${r}! Pretty slick finish, huh, Trainer? Let's treat the crew tonight!`,
  // 129. Satono Diamond
  'satono-diamond': (r) => `We broke straight through and took the ${r}! Thank you for believing in our stubborn little dream — I couldn't stop smiling past the wire!`,
  // 130. Seeking the Pearl
  'seeking-the-pearl': (r) => `The ${r} just got a headline act! World-class sparkle from gate to finish — ready to take this show to the next skyline, darling?`,
  // 131. Seiun Sky
  'seiun-sky': (r) => `Yaaawn… nailed the trap and took the ${r} without burning half the tank. So, does this win buy me an extra afternoon by the pond?`,
  // 132. Shinko Windy
  'shinko-windy': (r) => `HEY! Look at the board — I won the ${r}! Praise me right now or I swear I'm biting your jacket sleeve!`,
  // 133. Silence Suzuka
  'silence-suzuka': (r) => `The view from the very front in the ${r}… was breathtaking today. Thank you for protecting my run all the way there, Trainer.`,
  // 134. Sirius Symboli
  'sirius-symboli': (r) => `Took the ${r} cleanly. Didn't need permission, didn't need noise — just keep up if you've got the nerve for the next one.`,
  // 135. Smart Falcon
  'smart-falcon': (r) => `Go-go Falco! #1 in the ${r}!! Everyone's waving glowsticks in the paddock — quick, tell me my victory encore angle is idol-tier!`,
  // 136. Sonon Elfie
  'sonon-elfie': (r) => `YESSS!! First in the ${r}!! Every muscle, every leap, every cheer clicked together — let's keep moving and shining!`,
  // 137. Sounds of Earth
  'sounds-of-earth': (r) => `Bravo! Did you hear the grand concerto roaring through the ${r}?! Every stride struck pure fortissimo right across the line!`,
  // 138. Special Week
  'special-week': (r) => `I won the ${r}!! One big step closer to being Japan's #1 Umamusume! Thank you so much, Trainer — I'll tell Mom in Hokkaido tonight!`,
  // 139. Speed Symboli
  'speed-symboli': (r) => `First in the ${r}. The horizon widens the moment one dares to cross it — thank you for charting this path beside me.`,
  // 140. St Lite
  'st-lite': (r) => `The ${r} now carries a fresh chapter of living history. Never mistake tradition for dust; today's stride keeps it breathing.`,
  // 141. ST-2
  'st-2': (r) => `Race analysis complete: 1st place in the ${r}. Efficiency optimal. Heart-equivalent indicator registering elevated satisfaction.`,
  // 142. Stay Gold
  'stay-gold': (r) => `Heh, not bad at all — we drifted straight to first in the ${r}. Now that's what I call a carefree golden voyage!`,
  // 143. Still in Love
  'still-in-love': (r) => `The ${r} is over… and I finished first. My chest is still racing way too fast… please stay close until it calms down, Trainer.`,
  // 144. Sugar Lights
  'sugar-lights': (r) => `Calibrations held to the millimeter — 1st in the ${r}! Wait, let me save the telemetry log before anyone unplugs my laptop!`,
  // 145. Super Creek
  'super-creek': (r) => `Oh my, we won the ${r} together~ You worked so hard watching from trackside, Trainer. Who deserves some pampering tonight?`,
  // 146. Sweep Tosho
  'sweep-tosho': (r) => `Obviously I won the ${r} — pure arcane talent! Now praise me properly or I really am turning your clipboard into a frog!`,
  // 147. Symboli Kris S
  'symboli-kris-s': (r) => `Mission complete. First place in the ${r} secured. I am grateful for your precise command, Trainer.`,
  // 148. Symboli Rudolf
  'symboli-rudolf': (r) => `Another stride etched into history in the ${r}. As for celebration… I suppose you could say we truly *reigned* supreme out there.`,
  // 149. Taiki Shuttle
  'taiki-shuttle': (r) => `HOWDY! First place in the ${r}, partners!! Who's firing up the victory BBQ — I brought enough sauce for the whole dorm!`,
  // 150. Tamamo Cross
  'tamamo-cross': (r) => `BOOM! First in the ${r}, straight outta sheer grit! Nobody's takin' this trophy away — and hey, no banquet raids till I eat!`,
  // 151. Tanino Gimlet
  'tanino-gimlet': (r) => `Hark! The ${r} trembles beneath my sovereign stride! Even the paddock fences quiver in sheer awe — tonight, legend speaks!`,
  // 152. Tap Dance City
  'tap-dance-city': (r) => `Adventure, romance, and FIRST in the ${r}!! What a thrilling encore — grab your hat, Trainer, the next horizon's already calling!`,
  // 153. Tazuna Hayakawa
  'tazuna-hayakawa': (r) => `First place in the ${r} — splendid execution and poised pacing. Please make sure we still schedule proper recovery afterward.`,
  // 154. Titleholder
  'titleholder': (r) => `First in the ${r}. Conditioning dictated the whole tempo, just as we drilled. I'll keep tightening the standard for next time.`,
  // 155. TM Opera O
  'tm-opera-o': (r) => `Witness the supreme brilliance of the Centurial Overlord claiming the ${r}! Let trumpets echo — and ensure my golden statue gleams!`,
  // 156. Tokai Teio
  'tokai-teio': (r) => `Ta-da! Leave it to the invincible Teio-sama — first in the ${r}! Did you see that bounce off the turn, Trainer?! Pretty awesome, right?!`,
  // 157. Tosen Jordan
  'tosen-jordan': (r) => `NO WAY, we actually crushed the ${r} AND didn't even chip a nail?! Total slay — let's hit the cafe and post the winner's reel!`,
  // 158. Transcend
  'transcend': (r) => `Stayed ahead of the curve from jump to wire in the ${r}! Honestly, reading that pace felt like running on a clean speedrun patch.`,
  // 159. Tsurumaru Tsuyoshi
  'tsurumaru-tsuyoshi': (r) => `I WON THE ${r}!! One giant leap closer to catching Rudolf-san… achoo! Okay, maybe grab me a scarf before the interview!`,
  // 160. Tucker Bryne
  'tucker-bryne': (r) => `SET YOUR SOULS ABLAZE!! We roared straight through the ${r} at peak heat! Thank you for feeding the fire every single day!`,
  // 161. Twin Turbo
  'twin-turbo': (r) => `YESSS!! FULL THROTTLE ALL THE WAY TO FIRST IN THE ${r}!! WHO NEEDS BRAKES WHEN YOU'RE TWINTURBO-FAST?!`,
  // 162. Venus Paques
  'venus-paques': (r) => `First in the ${r} — pride intact and brilliance proven! Watch closely, Trainer; this is only the opening movement.`,
  // 163. Verxina
  'verxina': (r) => `A queen never backs down from an encore, and the ${r} proves it! I hope my sisters saw how hard I fought for this crown.`,
  // 164. Victoire Pisa
  'victoire-pisa': (r) => `We won the ${r} for everyone who cheered us across the globe. Thank you for lending me the courage to link all those hopes together.`,
  // 165. Vivlos
  'vivlos': (r) => `Hehe~ First place in the ${r}, totally shining! Since I did SO good, does that mean we're booking a shopping treat after?`,
  // 166. Vodka
  'vodka': (r) => `OH YEAH! First in the ${r} — pure cool, zero hesitation! Told you I'd blow the whole stretch wide open, didn't I?!`,
  // 167. Win Marilyn
  'win-marilyn': (r) => `First in the ${r}! Every classic battle makes me stronger — bring on the next fierce showdown, I'm ready for all of them!`,
  // 168. Win Variation
  'win-variation': (r) => `I finally won the ${r} on my own rhythm…! Thank you for believing my dance wouldn't stop until I stood right at the front.`,
  // 169. Winning Ticket
  'winning-ticket': (r) => `UWAAAAAAH!! I WON THE ${r}!! MY HEART IS SO FULL I CAN'T STOP CRYING — THANK YOU SO MUCH, TRAINER!!`,
  // 170. Wonder Acute
  'wonder-acute': (r) => `Slow and steady brought us home first in the ${r}, dear. What a warm, comforting finish — shall we put the kettle on back at camp?`,
  // 171. Yaeno Muteki
  'yaeno-muteki': (r) => `Through iron discipline, the flame burned pure across the ${r}! My deepest gratitude for forging this blade beside me, Trainer.`,
  // 172. Yamanin Zephyr
  'yamanin-zephyr': (r) => `Listen to the afternoon wind after the ${r}… it carries a gentle melody of first place. Thank you for walking quietly beside me.`,
  // 173. Yayoi Akikawa
  'yayoi-akikawa': (r) => `EXCELLENT!! A sky-high victory in the ${r}!! Magnificent stride, glorious spirit — celebratory carrots all around!`,
  // 174. Yukino Bijin
  'yukino-bijin': (r) => `Oh my… I really won the ${r} under all those bright stadium lights! Folks back home aren't gonna believe how sparkly today felt!`,
  // 175. Yunohana Bloom
  'yunohana-bloom': (r) => `Nice and smooth — first in the ${r}! No panic, no rush, just clean timing. The victory bath tonight is gonna feel unbeatable.`,
  // 176. Zenno Rob Roy
  'zenno-rob-roy': (r) => `First in the ${r}… it feels like stepping straight into the heroic chapter I always loved reading. Thank you for turning the page with me.`,
};

export function getCharacterRaceVictoryMessage(charId: string, raceName: string): string | undefined {
  const fn = RACE_VICTORY_MESSAGES[charId];
  return fn ? fn(raceName || 'race') : undefined;
}
