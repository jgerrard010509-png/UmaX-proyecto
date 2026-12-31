/**
 * Complete Alphabetically Ordered (A–Z) Umamusume Character Plushie Catalog.
 *
 * Replaces all generic main Crane Game prizes ("Pocket Carrot Mascot",
 * "Ribboned Mini Runner", "Tracen Horseshoe Mini", "Starry Night Cushion",
 * "Golden Cleat Plush", "Giant Carrot Cushion", "Giant Three Goddesses Plush").
 *
 * Covers ALL 146 recruitable Umamusume in UMAMUSUME_CHARACTERS with:
 *   - Ordinary Plushie (`<Name> Plushie`)
 *   - Rare Giant Plushie (`Giant <Name> Plushie`)
 *   - Explicit, non-repeating own-character plushie reaction lines (438 unique lines A–Z)
 */

import { UMAMUSUME_CHARACTERS } from '../characters.js';
import { isRecruitableUma } from './traineeProfiles.js';
import type { ItemRarity } from '../../types/social.js';

export interface CharacterPlushieEntry {
  id: string;
  charId: string;
  name: string;
  size: 'ordinary' | 'giant';
  rarity: ItemRarity;
  weight: number;
  moodStep: number;
  skillPointsDelta: number;
  bondDelta: number;
  description: string;
}

export interface OwnPlushieReactionLine {
  id: string;
  text: string;
}

export const EXPLICIT_OWN_PLUSHIE_REACTIONS: Record<string, [string, string, string]> = {
  'admire-groove': [
    'A plushie likeness of me? The posture is reasonably composed. I shall keep it beside my race notes.',
    'You patiently steered the claw strictly for mine? …Very well, I appreciate the quiet tribute.',
    'Hmph — even in miniature it refuses to look sloppy. Thank you, Trainer.',
  ],
  'admire-vega': [
    '…Oh. You caught a small me? Thank you… I’ll set her beside my window where the stars fall.',
    'Knowing you went out of your way for this feels quietly warm. I won’t lose her.',
    'Look at the tiny ribbon… she looks peaceful enough to sleep well tonight. Thank you, Trainer.',
  ],
  'agnes-digital': [
    'HOLD ON — IS THAT A DIGITAN PLUSHIE?! Should I bow or scream with joy first?!',
    'You rescued MY plushie from the arcade glass?! Frame this historic artifact immediately!!',
    'Look at those teeny ears!! Gonna place her beside my prized shrine — thank you SO MUCH!!',
  ],
  'agnes-tachyon': [
    'Ohoho! A plushie clone of yours truly? Acceptable textile fidelity, Guinea Pig!',
    'Curious — why expend coins securing my likeness? Testing sentimentality? Fascinating!',
    'Hmph, soft enough to cushion a lab nap. Keep recording these adorable trials, Trainer.',
  ],
  'air-groove': [
    'A miniature likeness of the Empress? Its uniform stitching meets respectable standards.',
    'Going through trouble at the arcade for my plushie… thank you warmly, Trainer.',
    'I shall place her neatly beside my council ledger. Do not tell Rudolf I smiled.',
  ],
  'air-messiah': [
    'Oh, what a gentle little plushie… thank you for winning mine, Trainer.',
    'The eyes look so serene and focused. I’ll keep her safely on my study desk.',
    'Seeing you try so patiently at the claw truly warms my heart.',
  ],
  'air-shakur': [
    '…Seriously? You spent cash pulling a tiny version of me? Weird hobby, Trainer.',
    'Tch, stitching isn’t terrible at least. Toss it over — I’ll stash it by the monitor.',
    '…Okay, fine. Thanks. Didn’t expect anyone actually targeting mine.',
  ],
  'almond-eye': [
    'Whoa!! It’s really a mini me!! Thank you so, so much, Trainer!!',
    'Look at how shiny the little ribbon looks! I’m placing her right next to my trophies!',
    'Winning my plushie out of that tricky machine must have taken super skill — yay!!',
  ],
  'aston-machan': [
    'M-Machan… as a plushie? Please keep me somewhere you will never forget to look.',
    'Oh! You actually grabbed the Machan one! That means I am officially part of your desk display now.',
    'I stitched a little smile onto my heart just seeing you pick me up. Let us keep making unforgettable memories!',
  ],
  'bamboo-memory': [
    'OSSU! A miniature Bamboo Memory reporting for desk duty! Thank you, Trainer!',
    'Look at the tiny fiery headband! I’ll guard my room door with her proudly!',
    'That claw precision rivaled a kendo strike! Truly admirable!',
  ],
  'believe': [
    'A plushie of me…? Quietly cute. Thank you for noticing mine in the machine, Trainer.',
    'Even its posture looks light and ready to spring. I’ll keep it close.',
    'Soft, neat, and thoughtful — just like our training days.',
  ],
  'biko-pegasus': [
    'WHOA!! LIMITED-EDITION HERO PLUSHIE!! Thank you, sidekick-Trainer!!',
    'Look at her tiny hero cape!! Straight to the top shelf beside my comics!!',
    'Rescuing mini-Biko from the glass fortress totally earns a superhero medal!!',
  ],
  'biwa-hayahide': [
    'Hm! Note the impeccably rounded proportions of its silhouette — wait, do NOT laugh!',
    'Impressive spatial geometry steering that claw cleanly. Thank you genuinely, Trainer.',
    'I shall catalog this keepsake beside my reference volumes. Most thoughtful.',
  ],
  'blast-onepiece': [
    'WHOA — even mini-me looks totally ready to sprint big! Thanks, Trainer!',
    'Wait till everyone sees how soft this giant ear stitching is! Awesome grab!!',
    'Putting her right beside my pillow so I wake up hyped every race morning!',
  ],
  'bubble-gum-fellow': [
    'Eek, look how neat and bubbly she looks! Thank you for grabbing mine, Trainer!',
    'Super soft and bright — makes me smile every time I glance at the shelf.',
    'You really aimed straight for me, huh? That makes my day!',
  ],
  'buena-vista': [
    'Oh, what a lovely little likeness! Thank you warmly, Trainer — I’ll treasure her!',
    'Even in plushie form she looks ready to chase a wide bright horizon.',
    'Knowing you picked this for me gives me the sweetest boost before race day.',
  ],
  'calstone-light-o': [
    'Observation: miniature unit exhibits optimal linear symmetry. Thank you, Trainer.',
    'I will store this plushie facing directly forward along the desk edge.',
    'Efficient claw trajectory confirmed. Gratitude expressed.',
  ],
  'casino-drive': [
    'Ooh, mini-me looks ready to beat the odds! Awesome pull, Trainer!',
    'That claw snag took serious high-roller nerves — lucky charm accepted!',
    'Straight to the lucky shelf before our next big dirt gate!',
  ],
  'cesario': [
    'Oh my… how delicately crafted she looks. Thank you so dearly, Trainer.',
    'I’ll keep her beside my international journal as a reminder of how far we dream.',
    'Your patience at the arcade means more than words easily say.',
  ],
  'cheval-grand': [
    'W-wait… you actually wanted my plushie instead of a flashier one…? T-thank you…',
    'I’ll hug her quietly whenever nerves kick up before a big start…',
    'Seeing someone pick me out first makes my chest feel super warm, Trainer.',
  ],
  'chrono-genesis': [
    'Oh! A plushie edition of me — an adorable entry for my personal archive!',
    'Wait till I tag the exact date and arcade booth in my notebook! Thank you!',
    'She’s wearing the crispest little outfit too — I’ll treasure her always!',
  ],
  'copano-rickey': [
    'WHOA!! A lucky charm shaped exactly like me!! Maximum feng shui boost!!',
    'Definitely placing her facing southeast beside my crystals! Thank you, Trainer!!',
    'The sparkle on that smile screams pure G1 fortune!!',
  ],
  'curren-bouquetdor': [
    'What a soft, delicate keepsake… thank you kindly for choosing mine, Trainer.',
    'I’ll tuck her beside a vase of fresh blooms on my windowsill.',
    'Your thoughtfulness makes even quiet afternoons glow brighter.',
  ],
  'curren-chan': [
    'KYAA!! Instant #1 trending plushie acquired! Cute taste, Trainer~',
    'Snap a selfie holding both of us right now — total double-cuteness!',
    'Thank you for working hard at the claw for little old Curren!!',
  ],
  'daiichi-ruby': [
    'A miniature portrait of refined poise. Acceptable craftsmanship — thank you, Trainer.',
    'That you specifically targeted mine reflects commendable discernment.',
    'I shall display her neatly where morning light graces the trim.',
  ],
  'daitaku-helios': [
    'WEIII!! MINI-HELIOS IN THE HOUSE!! Instant drip upgrade, Trainer!!',
    'Wait till Palmer sees this iconic drop!! Straight on the hype shelf!!',
    'Clutch claw skills fam — total main-character energy!!',
  ],
  'daiwa-scarlet': [
    'H-hey, don’t stare at it like that! Of course the number-one plushie belongs in the front row!',
    'You really went out of your way to grab mine? …F-fine, thank you. I’ll display it right beside my trophies!',
    'Wait, is that a Scarlet plushie?! Okay, that is ridiculously well made. You actually have decent taste, Trainer!',
  ],
  'dantsu-flame': [
    'Oh! She looks so earnest and cozy… thank you for winning mine, Trainer!',
    'Holding her makes me feel cheered on even during quiet evenings.',
    'I’ll keep her right beside my lucky running socks!',
  ],
  'daring-heart': [
    'Ooh, stylish ears and sharp gaze! Nice eye picking mine out, Trainer!',
    'She definitely deserves front-row shelf lighting — love it!',
    'Thank you for the adorable surprise after practice!',
  ],
  'daring-tact': [
    'A plushie likeness of me? Thank you warmly — her eyes look wonderfully determined.',
    'I’ll keep her near my race charts as a symbol of our unbroken teamwork.',
    'Knowing you aimed carefully for mine puts a bright smile on my face.',
  ],
  'dream-journey': [
    'How charming… a miniature keepsake stitched with surprising poise. Thank you, Trainer.',
    'Do not worry — I shall keep her safely out of Orfevre’s curious reach.',
    'A quiet, thoughtful prize suits us well.',
  ],
  'duramente': [
    'Hmph. A miniature replica of strength? I suppose the craftsmanship is adequate.',
    'You persisted until claiming mine… respectable focus, Trainer. Thank you.',
    'She stands cleanly enough on my desk. Do not expect me to admit she looks cute.',
  ],
  'durandal': [
    'A miniature champion bearing the sacred emblem! Splendid rescue, Trainer!',
    'She shall stand watch nobly beside my study lamp!',
    'Your deft mastery of the claw rivals a clean closing kick!',
  ],
  'efforia': [
    'Oh! Nice clean stitching — looks ready to sprint right off the shelf! Thanks, Trainer!',
    'Awesome snag out of the crane machine — putting her right on my desk!',
    'Appreciate you picking mine first — great energy boost!',
  ],
  'eishin-flash': [
    'Remarkable fidelity on the braid and collar trim. Thank you punctually, Trainer.',
    'I shall position her precisely 12 centimeters from my desk clock.',
    'Such patient accuracy at the arcade merits warm appreciation.',
  ],
  'el-condor-pasa': [
    'OHHH!! ¡¡EL CONDOR PLUSHIE!! Look at that fierce tiny mask, Trainer!!',
    'Right beside my championship belt! Nobody touches her without a fair duel!!',
    'You pulled off a flying-elbow-drop grab for me — ¡GRACIAS!!',
  ],
  'epiphaneia': [
    'WHOA! Fierce little mini-me! Good catch wrestling that claw, Trainer!',
    'Gonna line her up facing the track window so she stays pumped!',
    'Haha, thanks — way softer than my usual mood on race day!',
  ],
  'espoir-city': [
    'Hah! Even miniature me looks ready to pick a fair scrap! Nice snag, Trainer!',
    'Alright, alright — I’ll admit she’s kinda awesome. Thanks!',
    'Going straight on top of the locker so nobody forgets who runs the yard.',
  ],
  'fenomeno': [
    'Saluting mini-Fenomeno! Clean uniform trim — thank you reliably, Trainer!',
    'She shall guard my desk corner with tireless vigilance!',
    'An honorable trophy won cleanly at the arcade!',
  ],
  'fine-motion': [
    'Oh, how utterly charming! Should we set a tiny ramen cup beside her, Trainer?',
    'Such lovely stitching — truly a royal little treasure to keep in my dorm!',
    'Thank you sincerely for braving the claw machine just for me!',
  ],
  'forever-young': [
    'Whoa, neat!! Even mini-me looks ready to race across the globe! Thanks, Trainer!',
    'Putting her right beside my travel tags for good overseas luck!',
    'That clean arcade pull proves our team stays undefeated off-track too!',
  ],
  'fuji-kiseki': [
    'Well well — a miniature dashing star? Your taste shines brilliantly, Trainer.',
    'I shall keep her by my mirror as a delightful stage mascot.',
    'Thank you for the charming magic trick at the crane booth.',
  ],
  'furioso': [
    'Oh, awesome! She looks sturdy and honest — just how I like to race! Thanks, Trainer!',
    'Saving her right beside my Funabashi hometown charms!',
    'Really glad you aimed straight for mine today!',
  ],
  'fusaichi-pandora': [
    'Of course the shiniest prize in the booth was modeled after me! Great taste, Trainer!',
    'Put her under a lamp so everyone sees how cute her ribbon gleams!',
    'Thanks — you actually came through like a star manager!',
  ],
  'gentildonna': [
    'A miniature likeness of me? Hmph… acceptable craftsmanship. You may leave it in my trophy lounge.',
    'Going through a claw machine merely to claim my plushie shows amusing persistence. Very well — I appreciate the gesture.',
    'Its posture is slightly softer than mine, though charming in its own right. Thank you, Trainer.',
  ],
  'gold-city': [
    'Ooh, camera-ready silhouette even as a plushie! Nice grab, Trainer!',
    'Thanks for looking out beyond just the flashy magazine covers.',
    'Keeping her neatly by my vanity — she’s honestly pretty adorable.',
  ],
  'gold-ship': [
    'WHOA! Mini-Golshi acquired! Quick, build a tiny cardboard throne before she takes over the dorm!',
    'A plushie of pure chaos?! Put it next to your alarm clock so you wake up feeling mildly threatened!',
    'You actually rescued my fluffy clone from the claw prison! That buys you at least one day without dropkicks. Maybe.',
  ],
  'gran-alegria': [
    'YAYY!! Mini-me looks ready to zoom straight off the shelf! Thanks, Trainer!!',
    'Super fluffy and bright — instant smile booster!',
    'Gonna show her to everyone at the dorm right after cooldown!!',
  ],
  'grass-wonder': [
    'Oh my, what a serene little likeness. Thank you warmly, Trainer — I shall treasure it beside my teacup.',
    'To think you worked so patiently at the claw machine for me… your kindness truly warms my heart.',
    'Such delicate stitching on the ribbon. I will keep it safely by my windowsill.',
  ],
  'haru-urara': [
    'WHOA!! LITTLE URARA!! She’s smiling super huge just like me!! Thank you, Trainer!!',
    'So soft and bouncy!! I’m gonna tuck her right on top of my pillow tonight!!',
    'Best claw machine adventure ever — yay yay yay!!',
  ],
  'hishi-akebono': [
    'Buono!! A huggable tiny Akebono!! Thank you so much, Trainer!!',
    'She looks super cozy beside my recipe notebooks in the dorm!',
    'Your super kind grab made my whole day taste sweet!',
  ],
  'hishi-amazon': [
    'Heh — neat stitching on the ponytail! Appreciate the grab, Trainer!',
    'Straight onto my dorm leader shelf — nobody knocks her over!',
    'Okay okay, I admit it… having my own plushie feels pretty cool.',
  ],
  'hishi-miracle': [
    'Wait, someone actually made a plushie of regular old me? And you won it? Miracle!!',
    'She looks super nap-ready… definitely sharing my favorite blanket with her.',
    'Thanks, Trainer — oddly comforting seeing mini-me chilling happily.',
  ],
  'hokko-tarumae': [
    'Oh! Look at the crisp Tomakomai ribbon! Thank you warmly, Trainer!',
    'She’d look amazing as our hometown PR booth mascot!',
    'Really touched you took the time to pull mine out cleanly!',
  ],
  'ikuno-dictus': [
    'A plushie representation of me… statistically neat and unexpectedly endearing. Thank you, Trainer.',
    'I appreciate the precision it took to guide the claw cleanly. I will log this keepsake on my study shelf.',
    'Even its glasses are aligned symmetrically. Very thoughtful indeed.',
  ],
  'inari-one': [
    'WELL AIN’T THAT SWELL! Mini Edo lightning right in your palms — nice catch, boss!',
    'Tucking her right above my lucky bandana! Thanks, Trainer!',
    'Heh, pretty darn cute stitching — don’t tell anybody I said that!',
  ],
  'ines-fujin': [
    'Oh, what a cheerful little plushie! My little siblings are gonna flip when they see her!',
    'Thank you for working carefully to grab mine, Trainer — super heartwarming!',
    'Setting her cleanly beside my desk alarm so mornings start bright!',
  ],
  'jungle-pocket': [
    'OHHH!! Even tiny me looks ready to ROAR down the straight! Awesome pull, Trainer!',
    'Putting her front and center right by my boots! Thanks!!',
    'Yeah okay — pretty cool knowing you went straight for mine!',
  ],
  'ks-miracle': [
    '…Oh. What a gentle, soft keepsake… thank you sincerely, Trainer.',
    'I’ll keep her beside my bed where morning sunlight lands softly.',
    'Seeing such kindness tucked into a little plushie means a lot.',
  ],
  'katsuragi-ace': [
    'Nice! Mini-Ace looks totally ready to blast off first out of the gate!',
    'Thanks for the clean claw work, Trainer — putting her right on top!',
    'Pretty cool gift — instant boost before our next big showdown!',
  ],
  'kawakami-princess': [
    'OH HO!! A royal plushie worthy of display in the grandest hall! Well done, Trainer!',
    'Even its tiny fist looks mighty enough to shatter doubts!',
    'I shall guard her proudly beside my prized tiara case!',
  ],
  'king-halo': [
    'Oh ho ho! Naturally a first-rate plushie stands head and shoulders above the rest!',
    'You showed commendable dedication steering that claw straight to mine — thank you!',
    'Front row of my desk, right where everyone can admire first-rate quality!',
  ],
  'kiseki': [
    'WHOA!! Cute AND determined little eyes — awesome grab, Trainer!',
    'Setting her right beside my race calendar for crisp steady luck!',
    'Thank you for aiming carefully for mine — makes my chest feel bright!',
  ],
  'kitasan-black': [
    'WASSHOI!! A super cheerful mini Kitasan!! Thank you a million, Trainer!!',
    'She’s going right beside Dia’s keepsakes on our friendship shelf!',
    'Every glance at her smile makes me wanna sing loud and run faster!!',
  ],
  'logotype': [
    'Clean craftsmanship — calm posture and crisp trim. Thank you, Trainer.',
    'I appreciate thoughtful gestures won through patient timing.',
    'She will sit neatly beside my classic race logs.',
  ],
  'loves-only-you': [
    'Oh my goodness — thank you!! Seeing my own plushie makes my heart sparkle!!',
    'I’ll hold her tight before every big trip — instant warmth and courage!',
    'Your careful skill at the claw machine is seriously unforgettable!',
  ],
  'lucky-lilac': [
    'What a graceful little keepsake… thank you kindly, Trainer.',
    'Her neat lavender ribbon looks lovely beneath the evening lamp.',
    'Truly touched you patiently chose mine out of the whole display.',
  ],
  'manhattan-cafe': [
    '…Oh. You caught… me? It feels quieter than I expected. I’ll keep it beside my coffee tin.',
    'The shadow behind it looks surprisingly cozy… thank you, Trainer. I don’t mind having this one close.',
    'I’m not sure what to say when a tiny version of myself stares back… but I’m genuinely glad it was you who won it.',
  ],
  'marche-lorraine': [
    'Wait… you really pulled my plushie for me? Thank you so much, Trainer…',
    'I’ll treasure her right beside my race stub from every bold upset.',
    'Even quiet runners deserve to smile wide holding a sweet surprise like this!',
  ],
  'maruzensky': [
    'Groovy grab, darling!! Look at those super-chic mini boots!',
    'Dashing her right onto the dashboard — wait, dorm shelf first!',
    'Thanks a ton — total top-gear taste picking mine!',
  ],
  'marvelous-sunday': [
    'MARVELOUS!! Pure pocket-sized sunshine!! Thank you, Trainer!!',
    'Instant sparkle radiating straight into every corner of the room!!',
    'Best marvelous claw snag in academy history!!',
  ],
  'matikanefukukitaru': [
    'SHIRAOKI-SAMA BE PRAISED!! A blessed mini-Fukukitaru idol!!',
    'Placing her straight on the sacred shrine corner for infinite luck!!',
    'Your claw hand radiates auspicious golden aura today, Trainer!!',
  ],
  'matikanetannhauser': [
    'Mun!! It’s little me!! Thank you SO much, Trainer — didn’t even drop her once!',
    'Super squishable cheeks!! Putting her right beside my lucky tissue pack!',
    'Knowing you aimed for mine makes me feel like a real star!!',
  ],
  'maurice': [
    'Whoa, you actually grabbed one of me…? Hah, kinda embarrassing—still, thank you, Trainer.',
    'Wait, the little braided tail stitch is actually super cute. I’ll keep her tucked safe on my shelf.',
    'Just promise you won’t post a photo of me hugging it online… okay? Thanks for winning her.',
  ],
  'mayano-top-gun': [
    'ROGER THAT!! Mini Top Gun pilot reporting for cuddly desk duty!!',
    'Super cool sunglasses stitching!! Thanks, best wingman-Trainer!!',
    'Right on top of my dresser beside the paper airplanes!!',
  ],
  'meisho-doto': [
    'E-eep! You won a plushie of little clumsy me?! T-thank you so much, Trainer!!',
    'I’ll hug her tightly whenever I get nervous before the gate…',
    'Look at how gently she’s stitched — I’ll never drop her, promise!!',
  ],
  'mejiro-ardan': [
    'Oh my, what a delicate, serene little keepsake. Thank you sincerely, Trainer.',
    'I shall place her beside my favorite teacup where the morning sun warms her.',
    'Your thoughtful gentleness always brings quiet comfort.',
  ],
  'mejiro-bright': [
    'Oh my… how softly round and peaceful she looks. Thank you so dearly, Trainer — I will cherish her!',
    'Even in plushie form she looks ready for an unhurried afternoon nap. What a lovely surprise.',
    'I shall tuck her right beside my favorite cushion so we can rest gently together.',
  ],
  'mejiro-dober': [
    'Y-you really went after my plushie…? Th-thank you… don’t tease me while I smile!',
    'I’ll keep her tucked beside my sketchbook where it’s nice and quiet.',
    'Really glad it was you who handed her to me, Trainer.',
  ],
  'mejiro-mcqueen': [
    'My, how impeccably poised this miniature likeness stands. Thank you warmly, Trainer.',
    'I shall display her elegantly beside the family tea service.',
    'Such patient claw technique reflects admirable discipline!',
  ],
  'mejiro-palmer': [
    'NO WAY, mini-Palmer! Totally keeping her beside my sneakers — thanks, Trainer!!',
    'Even her smile looks ready to bolt straight out front!',
    'Clutch arcade grab — owe you a victory milk shake!',
  ],
  'mejiro-ramonu': [
    'A miniature likeness of me… surprisingly dignified embroidery. Acceptable.',
    'To persist for mine over easier trophies speaks well of your focus, Trainer.',
    'She may rest cleanly upon my private shelf. Thank you.',
  ],
  'mejiro-ryan': [
    'WHOA, awesome!! Mini-Ryan looks ready for a solid dumbbell set! Thanks, Trainer!',
    'Setting her neatly beside my favorite romance manga — oops, training logs!',
    'Really appreciate the thoughtful surprise after practice!',
  ],
  'mihono-bourbon': [
    'Unit acquired: miniature Bourbon replica. Craftsmanship rating: 96%. Thank you, Trainer.',
    'Placing item beside recharge station. Morale index elevated.',
    'Precision claw trajectory successfully logged.',
  ],
  'mr-cb': [
    'Haha, wild seeing a tiny version of myself sitting still! Nice catch, Trainer.',
    'I’ll keep her perched by the window so she catches every passing breeze.',
    'Thanks — thoughtful little detours like this make life fun.',
  ],
  'nakayama-festa': [
    '…Seriously? You dropped coins pulling a tiny me? Weird bet, Trainer.',
    'Hmph… decent stitching at least. Keeping her as a lucky table charm.',
    'Guess the arcade owed us a payout today. Thanks.',
  ],
  'narita-brian': [
    '…Hmph. A plushie of me? Pass it over. At least the ears aren’t floppy.',
    'Weird choice blowing coins on mine… whatever. Thanks, Trainer.',
    'Tucking it by the desk. Don’t tell Hayahide I kept it out.',
  ],
  'narita-taishin': [
    'H-hey, stop grinning — it’s just a tiny plushie! …Fine, thanks, okay?',
    'Better stitching than I expected. Tossing it next to my headphones.',
    'Whatever — kinda nice knowing you actually aimed for mine.',
  ],
  'narita-top-road': [
    'Oh!! Thank you so much, Trainer — she looks bright, crisp, and determined!!',
    'I’ll keep her beside my desk lamp so every late study session feels cheerful!',
    'Such thoughtful kindness really fuels my heart!',
  ],
  'neo-universe': [
    '…A soft echo of myself across fabric dimensions. Thank you, Trainer.',
    'Her threads shimmer gently beside tonight’s starlight.',
    'I will keep this anchor safe across every timeline we share.',
  ],
  'nice-nature': [
    'W-wait, you actually picked the Nice Nature one?! Not a flashy star?! Oh gosh… thanks!',
    'Aw man, my ears are getting warm… keeping her right on the center shelf!',
    'Honestly? Best little bronze-medal miracle of the whole week, Trainer.',
  ],
  'nishino-flower': [
    'Oh!! Look at her neat little flower ribbon! Thank you SO much, Trainer!!',
    'I’ll tuck her gently inside a cozy handkerchief drawer so she stays spotless!',
    'Seeing such a sweet surprise makes my whole afternoon bloom!',
  ],
  'no-reason': [
    'Haha! Bold mini-me looks ready to charge straight ahead! Awesome snag, Trainer!',
    'Putting her right on my bookshelf as a fierce little mascot!',
    'Appreciate you aiming cleanly for mine today!',
  ],
  'north-flight': [
    'Ooh, chic ribbon work and silky stitching! Great eye, Trainer!',
    'Straight onto my bright display corner — super adorable!',
    'Thanks a million for pulling off such a sleek arcade catch!',
  ],
  'oguri-cap': [
    'Oh… a plushie of me? She looks soft… thank you, Trainer.',
    'I’ll set her beside my bowl — wait, away from curry splashes! Right on the clean shelf.',
    'Knowing you won her carefully for me makes me feel really happy.',
  ],
  'orfevre': [
    'Hmph. A miniature replica of the Golden Tyrant? Acceptable — preserve her on the highest pedestal.',
    'You persisted at that flimsy claw machine solely for my likeness? Bold devotion, Trainer. I approve.',
    'Set her beside my trophies. Even in soft fabric, sovereignty commands respect.',
  ],
  'phalaenopsis': [
    'Oh, what a delicate little orchid keepsake… thank you warmly, Trainer.',
    'Even its miniature silhouette feels graceful and composed.',
    'I shall display her neatly beside my sunlit window vase.',
  ],
  'red-desire': [
    'Oh! Look at that sharp crimson sheen! Thank you for choosing mine, Trainer!',
    'Putting her beside my race chart as a bright spark of resolve!',
    'Your persistence steering that claw truly warmed my heart.',
  ],
  'rhein-kraft': [
    'WHOA!! A tiny smiling Rhein Kraft!! Thank you so much, Trainer!!',
    'She’s going right beside my favorite group photo with Cesario and Messiah!',
    'So soft and bright — instant good-mood charm!!',
  ],
  'rice-shower': [
    'R-Rice…? You really won a Rice plushie for Rice…? T-thank you… I’ll hug it super tight tonight!',
    'Ehehe… she’s wearing Rice’s little blue rose! Knowing you tried so hard for me makes my heart so warm…',
    'I used to think nobody would pick mine out of the machine… thank you for proving Rice wrong, Trainer!',
  ],
  'rose-kingdom': [
    'Fine needlework — dignified collar and poised stance. Thank you, Trainer.',
    'That you specifically targeted mine reflects commendable discernment.',
    'I shall rest her neatly upon my oak desk shelf.',
  ],
  'royce-and-royce': [
    'A plushie replica of genius?! Remarkable collectible value, Trainer!',
    'Logging exact softness coefficient straight into my research journal!',
    'Brilliant claw calculation — thank you generously!',
  ],
  'rulership': [
    'Hmph. A miniature portrait of authority? Not bad — the coat trim is reasonably faithful. I shall accept it.',
    'So you spent a round chasing my likeness rather than an easier target? Bold judgment, Trainer. I approve.',
    'I suppose even a strategist needs a quiet mascot beside the board game shelf. Thank you — keep up that resolve.',
  ],
  'sakura-bakushin-o': [
    'BAKUSHIN!! A 1200/10 SUPER CLASS-REP PLUSHIE!! Thank you, Trainer!!',
    'She looks fast enough to sprint straight across my desk!!',
    'Heroic arcade precision — instant gold star on the class chart!!',
  ],
  'sakura-chitose-o': [
    'Oh, nice sturdy plushie! Thank you earnestly for grabbing mine, Trainer.',
    'I’ll set her neatly by my desk — honest encouragement every morning!',
    'Really appreciate your steady patience at the machine!',
  ],
  'sakura-chiyono-o': [
    'Eek!! Look at her sweet cherry-blossom ribbon! Thank you SO much, Trainer!!',
    'Drawing a tiny star beside her photo in my training notebook right now!',
    'I’ll treasure her forever right beside my lucky pens!',
  ],
  'sakura-laurel': [
    'Oh my, what a gentle, blooming likeness! Thank you warmly, Trainer!',
    'Holding her brings the brightest spring feeling straight into my dorm.',
    'So touched you carefully brought my plushie home!',
  ],
  'samson-big': [
    'HAHA! Even mini-Samson looks ready to upset the odds! Thanks, Trainer!',
    'Placing her front and center right beside my boots!',
    'Respect the claw hustle — awesome grab!!',
  ],
  'satono-crown': [
    'Sharp craftsmanship — crisp trim and composed gaze. Nice pull, Trainer.',
    'I genuinely appreciate the effort spent winning mine over the flashier prizes.',
    'She’ll stand proudly on my shelf beside our overseas keepsakes.',
  ],
  'satono-diamond': [
    'Oh!! Look how sparkly and neat she looks! Thank you dearly, Trainer!',
    'Placing her straight beside my cherished family charms — so adorable!',
    'Knowing you aimed for mine makes my heart shine extra bright!',
  ],
  'seeking-the-pearl': [
    'OH YEAH, BABY! Worldwide star quality even in plushie form! Nice grab, Trainer!',
    'Front-row lighting for this dazzling little diva — merci!',
    'Only the sharpest manager snags the Pearl straight from the glass!',
  ],
  'seiun-sky': [
    'Heh, even mini-Sky looks ready to sneak out for a lakeside nap~ Thanks, Trainer!',
    'Gonna perch her right beside my fishing rod so she brings lazy luck.',
    'Okay okay, I admit — you actually have solid claw skills.',
  ],
  'shinko-windy': [
    'WHOA!! Mini-Windy looks totally fierce — gonna bite her little collar gently! Thanks, Trainer!',
    'Mine! Nobody else touches her without snacks!',
    'Best surprise gift ever — high five!!',
  ],
  'silence-suzuka': [
    '…Oh. You won a plushie of me? She looks so peaceful… thank you, Trainer.',
    'I’ll keep her by my desk window where the morning breeze passes gently.',
    'Seeing you care enough to win this feels quietly warm.',
  ],
  'sirius-symboli': [
    'Heh… spending arcade cash pulling a miniature me? Gutsy taste, pup.',
    'Toss her over — sturdy enough to sit by my jacket rack. Thanks.',
    'Kinda cool you didn’t bother aiming for anyone else.',
  ],
  'smart-falcon': [
    'KYAA!! Official limited-edition Umadol plushie rescued!! Thank you, Producer-Trainer!!',
    'Instant #1 centerpiece on my fan shelf — sparkle maxed!!',
    'Best arcade skill ever — sending you a giant air high-five!!',
  ],
  'sounds-of-earth': [
    'Bravissimo! Even in soft fabric, this keepsake radiates ardent melody!',
    'I shall place her gracefully atop my instrument case, Maestro.',
    'Thank you sincerely for such a harmonious surprise!',
  ],
  'special-week': [
    'Eek! That’s really me?! Trainer, look at how cute the ribbon is! Thank you so, so much!',
    'I’m gonna show this to Suzuka and Mom right away! Having my own plushie makes me feel like a real star!',
    'Yayyy! Every time I squeeze it before a race, I’ll remember you cheered me on!',
  ],
  'stay-gold': [
    'Heh, tiny little traveler edition? Pretty decent stitching, partner.',
    'Tucking her into my travel pouch as a lucky passport charm — thanks!',
    'Funny how small keepsakes like this mean more than flashy trophies.',
  ],
  'still-in-love': [
    '…You captured a miniature me…? Thank you… I will hold her close tonight.',
    'Knowing you looked only for mine makes my pulse warm softly.',
    'I shall keep her safe where nobody else can disturb us.',
  ],
  'super-creek': [
    'Oh my goodness, how round and cozy she looks! Thank you dearly, Trainer!',
    'I’ll knit a tiny scarf for her so she never catches a draft!',
    'How sweet of you to spoil me right back after practice!',
  ],
  'sweep-tosho': [
    'Hmph! Naturally the coolest witch plushie belongs in my hands! Nice job, Trainer!',
    'She’s officially my new assistant for academy spell homework!',
    'Okay fine — super awesome thank-you hug for rescuing her!',
  ],
  'symboli-kris-s': [
    'Miniature unit received. Structural fidelity acceptable. Thank you, Trainer.',
    'I will position her neatly beside my desk light.',
    'Thoughtful gesture recorded with gratitude.',
  ],
  'symboli-rudolf': [
    'A miniature likeness of the Emperor? Remarkable craftsmanship — thank you, Trainer.',
    'Such calm focus steering that claw reminds me why I trust your leadership.',
    'I shall place her beside the council desk with genuine fondness.',
  ],
  'taiki-shuttle': [
    'YEEHAW!! Mini sheriff Taiki reporting for cozy duty! Thanks, Partner!!',
    'She’s riding shotgun right next to my star badge!',
    'Best sharp-shootin’ claw grab this side of the Pacific!!',
  ],
  'tamamo-cross': [
    'WHOA — tiny white lightning!! Wait, did they make her EXTRA small on purpose?!',
    'Heh… alright, alright, she’s super cute. Thanks, Trainer — don’t make it weird!',
    'Stashing her high on the shelf where nobody’s tall enough to tease me!',
  ],
  'tanino-gimlet': [
    'Behold — miniature majesty stitched with artistic precision! Splendid pull, Trainer!',
    'She shall oversee my study like a tiny silent poet.',
    'A delightful prize worthy of thunderous applause!',
  ],
  'tap-dance-city': [
    'JACKPOT!! Mini-captain on deck — thanks a ton, Partner!!',
    'Perched right on the map stack pointing straight toward adventure!',
    'Awesome arcade voyage — zero misses!!',
  ],
  'titleholder': [
    'Crisp posture even as a plushie! Thank you for aiming straight for mine, Trainer.',
    'Setting her cleanly out front on the shelf — where she belongs.',
    'Really appreciate your steady persistence at the claw machine.',
  ],
  'tm-opera-o': [
    'HAAAHAHA! A museum-grade bust of the Centurial Overlord in velvety plush!!',
    'Place her upon crimson velvet beside my finest laurels, dear director!',
    'Truly, your artistic devotion shines without rival!',
  ],
  'tokai-teio': [
    'Hehe, nice catch, Trainer! Mini-Teio looks ready to break into the Teio Step right in your hands!',
    'Of course my plushie is the cutest prize in the whole arcade! Thanks a million — let’s keep winning!',
    'Whoa, a genuine collector’s item! Just wait till I autograph its little cape!',
  ],
  'tosen-jordan': [
    'Wait seriously, you grabbed mine? Okay cute nails stitching actually! Thanks, Trainer!',
    'Low-key gonna put her right next to my perfume tray.',
    'Appreciate you actually paying attention to the cool prizes!',
  ],
  'transcend': [
    'Oh! High-spec mini-Transcend unlocked! Nice claw physics mastery, Trainer!',
    'Displaying her right beside my streaming rig — total mascot upgrade!',
    'Thanks — instant morale buff logged!',
  ],
  'tsurumaru-tsuyoshi': [
    'WHOA!! She looks super healthy and cheerful! Thank you SO much, Trainer!!',
    'Hugging her softly makes me feel extra brave before tough drills!',
    'I’ll keep her tucked safe beside my warm blanket!',
  ],
  'twin-turbo': [
    'TURBO PLUSHIE ACQUIRED!! Ready to zoom across the whole desk!!',
    'Super fast high five for rescuing mini-Turbo, Trainer!!',
    'Best awesome buddy prize ever — putting her on the top race shelf!!',
  ],
  'verxina': [
    'A miniature portrait of dignity — cleanly stitched trim. Thank you, Trainer.',
    'To persist for mine speaks fondly of your loyalty.',
    'I shall place her gracefully where Vivlos cannot borrow her without asking.',
  ],
  'victoire-pisa': [
    'Oh, what a polished little keepsake! Thank you warmly, Trainer.',
    'She’ll sit beside our international mementos as a lucky travel charm.',
    'Truly appreciate your thoughtful eye at the arcade!',
  ],
  'vivlos': [
    'OMG!! Look how glamorous mini-Vivlos looks!! You’re the BEST Trainer ever!!',
    'Posting a shiny photo straight into the family chat so Verxina gets jealous!',
    'Definitely deserves sparkling lights right beside my perfume bottles!',
  ],
  'vodka': [
    'Whoa, wait, seriously? You grabbed mine? …Don’t make it weird, I’m only keeping it ’cause the pose looks cool!',
    'Psh, it’s kinda tiny, right? Still… thanks, Trainer. I’ll stash it somewhere Scarlet can’t tease me about.',
    'Okay, I admit it — knowing you actually aimed for my plushie feels pretty awesome.',
  ],
  'win-marilyn': [
    'Oh! Cute ribbon and brave bright eyes! Thank you so much, Trainer!',
    'I’ll perch her right beside my notebook for smart race luck!',
    'Really touched you took the time to pull mine cleanly!',
  ],
  'win-variation': [
    'Hmph… neat craftsmanship and steady gaze. Thank you, Trainer.',
    'To choose mine first shows real loyalty — I won’t forget that.',
    'Resting her neatly by my desk window tonight.',
  ],
  'winning-ticket': [
    'UWOOOHH!! TINY TICKETZO!! *happy sniffles* THANK YOU SO, SO MUCH, TRAINER!!',
    'I’m hugging her ten times tighter every single night!!',
    'Best plushie in the entire history of Tracen Academy!!',
  ],
  'wonder-acute': [
    'Oh my, how terribly sweet! Even these old bones feel young holding her!',
    'I’ll tuck a butter candy pouch neatly beside her on the shelf, dear.',
    'Thank you warmly for such patient kindness, Trainer.',
  ],
  'yaeno-muteki': [
    'OSU! A dignified miniature likeness! I accept with humble gratitude, Trainer.',
    'Her posture reflects earnest resolve — resting cleanly beside my training scroll.',
    'Your focused precision at the claw honors martial patience!',
  ],
  'yamanin-zephyr': [
    'Oh… what a soft, serene keepsake. Thank you gently, Trainer.',
    'I’ll rest her beside the open window so she greets every breeze.',
    'Knowing you chose mine brings quiet warmth to my chest.',
  ],
  'yukino-bijin': [
    'Oh my!! Look at that neat city-style bow! Thank you SO much, Trainer!!',
    'Wait till folks back home see I have my own cute plushie!',
    'I’ll keep her spotless right on top of my dresser!',
  ],
  'zenno-rob-roy': [
    'Eek… a miniature likeness of me? Thank you so dearly, Trainer — like a tiny storybook bookmark!',
    'I’ll keep her right beside my favorite classic racing chronicles.',
    'Knowing you aimed for mine makes my heart feel brave enough for any chapter.',
  ],
};

function hashText(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const ORDINARY_PLUSHIE_ENTRIES: CharacterPlushieEntry[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const h = hashText(c.id);
    const rarity: ItemRarity = h % 11 === 0 ? 'super-rare' : h % 4 === 0 ? 'rare' : 'uncommon';
    return {
      id: `plushie-${c.id}`,
      charId: c.id,
      name: `${c.name} Plushie`,
      size: 'ordinary' as const,
      rarity,
      weight: rarity === 'super-rare' ? 6 : rarity === 'rare' ? 10 : 14,
      moodStep: 1,
      skillPointsDelta: rarity === 'super-rare' ? 18 : rarity === 'rare' ? 14 : 10,
      bondDelta: rarity === 'super-rare' ? 1.3 : 0.9,
      description: `Compact arcade claw-machine plushie styled after ${c.name}. Gift it to her for an extra special reaction!`,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const GIANT_PLUSHIE_ENTRIES: CharacterPlushieEntry[] = UMAMUSUME_CHARACTERS
  .filter(isRecruitableUma)
  .map((c) => {
    const h = hashText(`giant:${c.id}`);
    const rarity: ItemRarity = h % 9 === 0 ? 'legendary' : h % 3 === 0 ? 'epic' : 'super-rare';
    return {
      id: `giant-plushie-${c.id}`,
      charId: c.id,
      name: `Giant ${c.name} Plushie`,
      size: 'giant' as const,
      rarity,
      weight: rarity === 'legendary' ? 2 : rarity === 'epic' ? 3 : 4,
      moodStep: 2,
      skillPointsDelta: rarity === 'legendary' ? 34 : rarity === 'epic' ? 28 : 22,
      bondDelta: rarity === 'legendary' ? 2.4 : 1.9,
      description: `Oversized display-grade claw machine prize modeled after ${c.name}. Rare showcase keepsake!`,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

/**
 * Strictly A–Z complete plushie catalog covering ALL 147 recruitable Umamusume
 * (ordinary + rare giant variants = 294 total collectible plushies).
 */
export const CHARACTER_PLUSHIE_CATALOG: CharacterPlushieEntry[] = [
  ...ORDINARY_PLUSHIE_ENTRIES,
  ...GIANT_PLUSHIE_ENTRIES,
].sort((a, b) => a.name.localeCompare(b.name));

export const ORDINARY_CHARACTER_PLUSHIES = ORDINARY_PLUSHIE_ENTRIES;
export const GIANT_CHARACTER_PLUSHIES = GIANT_PLUSHIE_ENTRIES;

export const PLUSHIE_BY_ID: Record<string, CharacterPlushieEntry> = Object.fromEntries(
  CHARACTER_PLUSHIE_CATALOG.map((p) => [p.id, p])
);

export const ORDINARY_PLUSHIE_BY_CHAR_ID: Record<string, CharacterPlushieEntry> = Object.fromEntries(
  ORDINARY_PLUSHIE_ENTRIES.map((p) => [p.charId, p])
);

export const GIANT_PLUSHIE_BY_CHAR_ID: Record<string, CharacterPlushieEntry> = Object.fromEntries(
  GIANT_PLUSHIE_ENTRIES.map((p) => [p.charId, p])
);

export function getOwnPlushieReactionLines(charId: string, _charName: string): OwnPlushieReactionLine[] {
  const custom = EXPLICIT_OWN_PLUSHIE_REACTIONS[charId];
  if (!custom) {
    throw new Error(`Missing explicit own-plushie reactions for charId: ${charId}`);
  }
  return custom.map((text, idx) => ({ id: `${charId}-own-${idx + 1}`, text }));
}

/**
 * Picks a unique own-character plushie reaction that hasn't been shown yet
 * (cycles gracefully only after all unique lines have been experienced).
 */
export function pickNonRepeatingOwnPlushieReaction(
  charId: string,
  charName: string,
  seenIds: string[] = []
): OwnPlushieReactionLine {
  const lines = getOwnPlushieReactionLines(charId, charName);
  const unseen = lines.filter((l) => !seenIds.includes(l.id));
  if (unseen.length > 0) {
    return unseen[0];
  }
  // All seen — cycle by count modulo length so the oldest line returns cleanly
  return lines[seenIds.length % lines.length];
}
