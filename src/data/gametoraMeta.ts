export interface GameToraCharacterLore {
  class?: string;
  dorm?: string;
  tagline?: string;
  selfIntro?: string;
  ears?: string;
  tail?: string;
  strong?: string;
  weak?: string;
  family?: string;
  secrets: string[];
}

export interface GameToraMetaEntry {
  charId: number;
  urlName: string;
  status?: 'playable' | 'upcoming' | 'npc';
  colorMain: string;
  colorSub: string;
  iconUrl: string;
  racingUrl: string;
  uniformUrl: string;
  casualUrl: string;
  casualFullUrl?: string;
  fullUniformArtUrl?: string;
  fullRacingArtUrl?: string;
  supportArtUrls?: string[];
  galleryUrl: string;
  height?: number;
  birthday?: string;
  rlRecord?: string;
  lore?: GameToraCharacterLore;
}

export const GAMETORA_META: Record<string, GameToraMetaEntry> = {
  "special-week": {
    "charId": 1001,
    "urlName": "special-week",
    "status": "playable",
    "colorMain": "#EE6DCB",
    "colorSub": "#FFDEF9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1001.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1001_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1001.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1001.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/special-week-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/special-week-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30001.png",
      "https://media.gametora.com/umamusume/supports/full/small/30025.png",
      "https://media.gametora.com/umamusume/supports/full/small/30081.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/special-week",
    "height": 158,
    "birthday": "5/2",
    "rlRecord": "10-4-2-1",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Rar'n to go! A pure-hearted girl focused on her dream.",
      "selfIntro": "My name's Special Week! My dream is to be the top Umamusume in all of Japan! I gotta work hard to make my moms proud!",
      "ears": "Perks up and teleports to the kitchen when she hears the sounds of cooking",
      "tail": "Moves along with her emotions, making her a terrible poker player",
      "strong": "Detailed food reports",
      "weak": "Using her train pass",
      "family": "She gets her eye color from her birth mother",
      "secrets": [
        "Did you know? She can tell different brands of milk apart from taste alone.",
        "Did you know? She's great at giving piggyback rides. Whoever she carries quickly falls asleep."
      ]
    }
  },
  "silence-suzuka": {
    "charId": 1002,
    "urlName": "silence-suzuka",
    "status": "playable",
    "colorMain": "#29BD70",
    "colorSub": "#FFCE48",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1002.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1002_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1002.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1002.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/silence-suzuka-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/silence-suzuka-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30002.png",
      "https://media.gametora.com/umamusume/supports/full/small/30062.png",
      "https://media.gametora.com/umamusume/supports/full/small/30076.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/silence-suzuka",
    "height": 161,
    "birthday": "5/1",
    "rlRecord": "9-1-0-6",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The silent runner aiming to break the sound barrier.",
      "selfIntro": "I'm Silence Suzuka. I love to run, and I won't give up my lead to anyone. Uh... that's about it.",
      "ears": "Sometimes doesn't hear anything when she thinks about running",
      "tail": "She always makes efforts to reduce her wind resistance",
      "strong": "Running long distances",
      "weak": "Crowded places",
      "family": "Gave her more pocket money for shoes",
      "secrets": [
        "Did you know? She's skilled at spinning pens.",
        "Did you know? She keeps several identical pairs of shoes just in case."
      ]
    }
  },
  "tokai-teio": {
    "charId": 1003,
    "urlName": "tokai-teio",
    "status": "playable",
    "colorMain": "#3376D2",
    "colorSub": "#FF99D0",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1003.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1003_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1003.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1003.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tokai-teio-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tokai-teio-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30003.png",
      "https://media.gametora.com/umamusume/supports/full/small/30058.png",
      "https://media.gametora.com/umamusume/supports/full/small/30111.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tokai-teio",
    "height": 150,
    "birthday": "4/20",
    "rlRecord": "9-0-0-3",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Unbeatable and adorable! A happy hoppin' racer.",
      "selfIntro": "Hey hey! It's Tokai Teio! You might wanna keep an eye on me! Because there's gonna be a new undefeated Triple Crown champion in town!",
      "ears": "Never fails to hear praise or the Prez's voice",
      "tail": "Wags with excitement when she's receiving attention",
      "strong": "Making friends",
      "weak": "Doctors",
      "family": "They cried when she stopped calling them \"Mama\" and \"Papa\"",
      "secrets": [
        "Did you know? She holds the record for her forward bend.",
        "Did you know? She played at the seaside a lot when she was a kid, and everyone called her the \"Beach Monarch.\""
      ]
    }
  },
  "maruzensky": {
    "charId": 1004,
    "urlName": "maruzensky",
    "status": "playable",
    "colorMain": "#EA504A",
    "colorSub": "#FFCD00",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1004.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1004_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1004.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1004.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/maruzensky-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/maruzensky-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30107.png",
      "https://media.gametora.com/umamusume/supports/full/small/30235.png",
      "https://media.gametora.com/umamusume/supports/full/small/20062.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/maruzensky",
    "height": 164,
    "birthday": "5/19",
    "rlRecord": "8-0-0-0",
    "lore": {
      "class": "Senior Division",
      "dorm": "Lives alone",
      "tagline": "Keeping it old-school! A real hot rod!",
      "selfIntro": "Hiii! Maruzensky here! You came here to see me, right? My running's out of this world! Hehe! Try not to fall in love too hard, okay? ♪",
      "ears": "Wants to boogie when she hears Eurobeat music",
      "tail": "Getting it all silky with a morning shower is her favorite part of the day",
      "strong": "Drifting",
      "weak": "Leisurely drives",
      "family": "The bright red sports car is a hand-me-down from her dad",
      "secrets": [
        "Did you know? She gets carsick when she's in the passenger seat.",
        "Did you know? When enjoying nata de coco, she gets indecisive over when to swallow the gelatin bits."
      ]
    }
  },
  "fuji-kiseki": {
    "charId": 1005,
    "urlName": "fuji-kiseki",
    "status": "playable",
    "colorMain": "#444745",
    "colorSub": "#33B839",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1005.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1005_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1005.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1005.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fuji-kiseki-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fuji-kiseki-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30219.png",
      "https://media.gametora.com/umamusume/supports/full/small/30271.png",
      "https://media.gametora.com/umamusume/supports/full/small/20001.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/fuji-kiseki",
    "height": 168,
    "birthday": "4/15",
    "rlRecord": "4-0-0-0",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Always at your service. The classiest racer around.",
      "selfIntro": "It's everyone's favorite jet-black entertainer, Fuji Kiseki! I'm a modern miracle! I put smiles on faces wherever I go, you know? ♪",
      "ears": "Has perfect pitch",
      "tail": "Sway gracefully like magnificent feather accessories of the stage",
      "strong": "Surprising people",
      "weak": "Sweets",
      "family": "Coming from a theater family, her parents travel all over the country",
      "secrets": [
        "Did you know? She can make a dove appear out of a top hat, and she can make a top hat appear out of nothing.",
        "Did you know? She often goes to tea parties organized by her fan club."
      ]
    }
  },
  "oguri-cap": {
    "charId": 1006,
    "urlName": "oguri-cap",
    "status": "playable",
    "colorMain": "#3A7AD2",
    "colorSub": "#ECE7E7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1006.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1006_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1006.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1006.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/oguri-cap-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/oguri-cap-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30024.png",
      "https://media.gametora.com/umamusume/supports/full/small/30146.png",
      "https://media.gametora.com/umamusume/supports/full/small/20048.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/oguri-cap",
    "height": 167,
    "birthday": "3/27",
    "rlRecord": "22-6-1-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A coolheaded dreamer from the countryside.",
      "selfIntro": "I'm Oguri Cap. I'll do my best to win for the folks back home. Thanks for your support.",
      "ears": "Can tell apart people from her hometown just from their cheers",
      "tail": "She's flexible enough, so there's no spot she can't reach",
      "strong": "Eating delicious food",
      "weak": "Swimming",
      "family": "Her family always vacations at hot springs, and knows of at least one hidden spring",
      "secrets": [
        "Did you know? She's fantastic at trimming her nails just right.",
        "Did you know? When asked about her dream as a child, her answer was \"stew.\""
      ]
    }
  },
  "gold-ship": {
    "charId": 1007,
    "urlName": "gold-ship",
    "status": "playable",
    "colorMain": "#DA3C57",
    "colorSub": "#E9DA36",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1007.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1007_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1007.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1007.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gold-ship-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gold-ship-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30004.png",
      "https://media.gametora.com/umamusume/supports/full/small/30057.png",
      "https://media.gametora.com/umamusume/supports/full/small/30168.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/gold-ship",
    "height": 170,
    "birthday": "3/6",
    "rlRecord": "13-3-2-10",
    "lore": {
      "class": "???",
      "dorm": "Ritto Dormitory",
      "tagline": "Wild and unpredictable, this golden runner is unlike anybody else!",
      "selfIntro": "Bow down! Gold Ship has arrived! Whether I gotta go through a raging inferno, the most downtrodden turf, or even way out there in outer space, I'm always up for adventure! ☆",
      "ears": "She covers people's ears and asks \"Guess who?\"",
      "tail": "Sometimes forgets it in her room (according to her)",
      "strong": "Moving facial muscles",
      "weak": "Staying still",
      "family": "Apparently, it's a national secret",
      "secrets": [
        "Did you know? She's scarily good at trivia quizzes.",
        "Did you know? She constantly lies about unimportant things, but hardly ever about the things that matter."
      ]
    }
  },
  "vodka": {
    "charId": 1008,
    "urlName": "vodka",
    "status": "playable",
    "colorMain": "#D4C200",
    "colorSub": "#3DD1D7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1008.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1008_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1008.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1008.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/vodka-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/vodka-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30005.png",
      "https://media.gametora.com/umamusume/supports/full/small/30150.png",
      "https://media.gametora.com/umamusume/supports/full/small/30202.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/vodka",
    "height": 165,
    "birthday": "4/4",
    "rlRecord": "10-5-3-8",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Headstrong and full of life! A roadster with a heart of gold.",
      "selfIntro": "Yo! Vodka here! Listen up. My policy is to be the coolest at all times! I don't act all lame. Got that?",
      "ears": "She gets strangely bashful when they're touched",
      "tail": "Currently practicing a cool way to swish her tail",
      "strong": "Air bike",
      "weak": "Gossiping about romance",
      "family": "Often gets scolded by her mom for causing mischief with her dad",
      "secrets": [
        "Did you know? She practices how to slide a glass down a counter.",
        "Did you know? She's saving her New Year's money to buy a motorcycle."
      ]
    }
  },
  "daiwa-scarlet": {
    "charId": 1009,
    "urlName": "daiwa-scarlet",
    "status": "playable",
    "colorMain": "#4F64D8",
    "colorSub": "#E73472",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1009.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/100901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1009_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1009.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1009.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daiwa-scarlet-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daiwa-scarlet-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30047.png",
      "https://media.gametora.com/umamusume/supports/full/small/30093.png",
      "https://media.gametora.com/umamusume/supports/full/small/30148.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/daiwa-scarlet",
    "height": 163,
    "birthday": "5/13",
    "rlRecord": "8-4-0-0",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Beyond arrogant! This hothead hates to lose.",
      "selfIntro": "Hello! Daiwa Scarlet here! I'll try my best to... What am I saying? \"Trying\" won't cut it. I will be number one!",
      "ears": "Completely betray her true feelings",
      "tail": "Fights with her comb everyday to tame her curls",
      "strong": "Studying, housework",
      "weak": "Compromising",
      "family": "Admires and misses her hard-working mother",
      "secrets": [
        "Did you know? She can draw straight lines without using a ruler.",
        "Did you know? She faithfully writes fan letters to her favorite manga author."
      ]
    }
  },
  "taiki-shuttle": {
    "charId": 1010,
    "urlName": "taiki-shuttle",
    "status": "playable",
    "colorMain": "#73C032",
    "colorSub": "#FFAC42",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1010.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1010_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1010.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1010.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/taiki-shuttle-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/taiki-shuttle-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30053.png",
      "https://media.gametora.com/umamusume/supports/full/small/30218.png",
      "https://media.gametora.com/umamusume/supports/full/small/20067.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/taiki-shuttle",
    "height": 172,
    "birthday": "3/23",
    "rlRecord": "11-1-1-0",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "A friendly girl born in the U.S.",
      "selfIntro": "Howdy! Taiki Shuttle here! I'm aimin' to put smiles on some faces with some hard runnin'!",
      "ears": "She comes running the second she hears \"party\"",
      "tail": "She uses a tail spray sent by the folks back home",
      "strong": "Positive thinking",
      "weak": "Being alone",
      "family": "Welcome-home fireworks are always at the ready for her",
      "secrets": [
        "Did you know? She's the reigning quick draw competition champion.",
        "Did you know? At barbecues, she likes to eat the hamburger last."
      ]
    }
  },
  "grass-wonder": {
    "charId": 1011,
    "urlName": "grass-wonder",
    "status": "playable",
    "colorMain": "#3A34AC",
    "colorSub": "#E3493F",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1011.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1011_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1011.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1011.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/grass-wonder-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/grass-wonder-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30006.png",
      "https://media.gametora.com/umamusume/supports/full/small/30129.png",
      "https://media.gametora.com/umamusume/supports/full/small/20065.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/grass-wonder",
    "height": 152,
    "birthday": "2/18",
    "rlRecord": "9-1-0-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Neat and sweet. Japanese at heart, she's back home from the U.S.",
      "selfIntro": "My name is Grass Wonder. I was born an Umamusume, so I will take this path as far as I possibly can. Hee hee. ♪",
      "ears": "Do not tremble in the slightest when she's doing a tea ceremony",
      "tail": "Can get bugs off her back without looking over her shoulder",
      "strong": "Japanese sweets, Japanese culture, competitive karuta",
      "weak": "Insects, disrespect for history and tradition",
      "family": "Gets her love of Japan from her parents. Her home has a Japanese-style room",
      "secrets": [
        "Did you know? She's secretly particular about her skirt length.",
        "Did you know? She can't figure out if matcha lattes are \"Japanese\" enough."
      ]
    }
  },
  "hishi-amazon": {
    "charId": 1012,
    "urlName": "hishi-amazon",
    "status": "playable",
    "colorMain": "#2185D0",
    "colorSub": "#E6453A",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1012.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1012_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1012.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1012.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hishi-amazon-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hishi-amazon-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30164.png",
      "https://media.gametora.com/umamusume/supports/full/small/30223.png",
      "https://media.gametora.com/umamusume/supports/full/small/20003.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/hishi-amazon",
    "height": 160,
    "birthday": "3/26",
    "rlRecord": "10-5-0-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "You wanna go? One-on-one! The dorm leader everyone knows and loves.",
      "selfIntro": "I see a buncha Umamusume here looking like they wanna take me on! Well, Hishiama will give you all you can handle! Come at me! One-on-one!",
      "ears": "Can hear someone say \"one-on-one\" from a mile away",
      "tail": "Her glossy black tail is admired by many students",
      "strong": "Serving homemade cooking",
      "weak": "Using her head",
      "family": "Gets her caring nature from her mother and is actually the youngest child",
      "secrets": [
        "Did you know? She uses a peculiar ironing cloth.",
        "Did you know? Younger students help her post pics of her character-themed bento lunches on Umastagram."
      ]
    }
  },
  "mejiro-mcqueen": {
    "charId": 1013,
    "urlName": "mejiro-mcqueen",
    "status": "playable",
    "colorMain": "#00B5BE",
    "colorSub": "#DFC8E7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1013.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1013_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1013.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1013.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-mcqueen-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-mcqueen-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30022.png",
      "https://media.gametora.com/umamusume/supports/full/small/30139.png",
      "https://media.gametora.com/umamusume/supports/full/small/30172.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-mcqueen",
    "height": 159,
    "birthday": "4/3",
    "rlRecord": "12-6-1-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The crown jewel of the prestigious Mejiro family. A classy and poised young lady.",
      "selfIntro": "I am Mejiro McQueen. I shall surely fulfill my family's ambition to claim the Tenno Sho crown.",
      "ears": "Tend to stand very straight when she's around others",
      "tail": "Swishes her tail excitedly when she talks about sports",
      "strong": "Table manners",
      "weak": "Resisting sweets",
      "family": "Her parents call her \"Mackie\"",
      "secrets": [
        "Did you know? She sometime shouts \"Bring 'em home!\" in her sleep and wakes herself up.",
        "Did you know? She prefers her milk tea poured milk-first."
      ]
    }
  },
  "el-condor-pasa": {
    "charId": 1014,
    "urlName": "el-condor-pasa",
    "status": "playable",
    "colorMain": "#DD4E31",
    "colorSub": "#EFDB28",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1014.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1014_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1014.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1014.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/el-condor-pasa-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/el-condor-pasa-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30007.png",
      "https://media.gametora.com/umamusume/supports/full/small/30102.png",
      "https://media.gametora.com/umamusume/supports/full/small/30161.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/el-condor-pasa",
    "height": 163,
    "birthday": "3/17",
    "rlRecord": "8-3-0-0",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "The North American Phantom Bird! A vivacious and quirky lucha libre.",
      "selfIntro": "A mighty crimson bird swoops onto the track! It's the one, the only! El Condor Pasaaa, the strongest Umamusume in the wooorld!",
      "ears": "Stand up straight whenever she hears someone count",
      "tail": "Apparently grabbing the tail is a foul",
      "strong": "Pro wrestling",
      "weak": "Being quiet",
      "family": "Grew up with a hawk named \"Mambo\" that was basically a sibling to her",
      "secrets": [
        "Did you know? She has a special fabric softener just for her mask.",
        "Did you know? She's extremely ticklish."
      ]
    }
  },
  "tm-opera-o": {
    "charId": 1015,
    "urlName": "tm-opera-o",
    "status": "playable",
    "colorMain": "#F271C4",
    "colorSub": "#FBE415",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1015.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1015_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1015.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1015.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tm-opera-o-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tm-opera-o-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30152.png",
      "https://media.gametora.com/umamusume/supports/full/small/30231.png",
      "https://media.gametora.com/umamusume/supports/full/small/20054.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tm-opera-o",
    "height": 156,
    "birthday": "3/13",
    "rlRecord": "14-6-3-3",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The pompous star of the stage. Her laugh fills the room!",
      "selfIntro": "Muahahaha! Feast your eyes upon your beautiful and powerful Overlord, T.M. Opera O! My legend... begins now!",
      "ears": "Hear everything as a compliment",
      "tail": "Seems to glisten when light hits it",
      "strong": "Impromptu opera performances",
      "weak": "Boring tasks",
      "family": "She's thankful to her parents for making a beautiful daughter like her",
      "secrets": [
        "Did you know? She's made just one huge change to her ear decoration in the past.",
        "Did you know? She's been using the same hand mirror daily since elementary school."
      ]
    }
  },
  "narita-brian": {
    "charId": 1016,
    "urlName": "narita-brian",
    "status": "playable",
    "colorMain": "#75358C",
    "colorSub": "#D638A3",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1016.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1016_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1016.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1016.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/narita-brian-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/narita-brian-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30044.png",
      "https://media.gametora.com/umamusume/supports/full/small/30069.png",
      "https://media.gametora.com/umamusume/supports/full/small/30123.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/narita-brian",
    "height": 160,
    "birthday": "5/3",
    "rlRecord": "12-3-1-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Actions speak louder than words! A tough and stubborn lone wolf.",
      "selfIntro": "I'm Narita Brian. I'm here to run circles around my opponents, not chit-chat. That's it.",
      "ears": "Her blood starts pumping when she hears fanfare",
      "tail": "She never cared much for appearances",
      "strong": "Cracking walnuts",
      "weak": "Petting small creatures",
      "family": "Her parents and sister say her silence is proof of her kindness",
      "secrets": [
        "Did you know? The stem in her mouth comes from her family's gardens.",
        "Did you know? She occasionally likes to visit owl cafes."
      ]
    }
  },
  "symboli-rudolf": {
    "charId": 1017,
    "urlName": "symboli-rudolf",
    "status": "playable",
    "colorMain": "#1C7763",
    "colorSub": "#C6314B",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1017.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1017_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1017.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1017.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/symboli-rudolf-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/symboli-rudolf-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30037.png",
      "https://media.gametora.com/umamusume/supports/full/small/30067.png",
      "https://media.gametora.com/umamusume/supports/full/small/30090.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/symboli-rudolf",
    "height": 165,
    "birthday": "3/13",
    "rlRecord": "13-1-1-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "The reigning Emperor. Her rule is absolute!",
      "selfIntro": "I am Symboli Rudolf. I hold the honor of being the \"Emperor\" who seeks to help all Umamusume reach their true potential. Together, let us forge a path to honor and glory!",
      "ears": "Twitch noticeably whenever she comes up with a pun",
      "tail": "Even the hairs on her tail feel electric when she's giving a speech",
      "strong": "Chess",
      "weak": "Small talk",
      "family": "Her parents have been teaching her the art of governing from a young age",
      "secrets": [
        "Did you know? She'll always remember a face.",
        "Did you know? Her secret pleasure is challenging herself to stamp documents with perfect precision, no smudges."
      ]
    }
  },
  "air-groove": {
    "charId": 1018,
    "urlName": "air-groove",
    "status": "playable",
    "colorMain": "#0092CB",
    "colorSub": "#FAE053",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1018.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1018_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1018.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1018.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/air-groove-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/air-groove-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30106.png",
      "https://media.gametora.com/umamusume/supports/full/small/30124.png",
      "https://media.gametora.com/umamusume/supports/full/small/30159.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/air-groove",
    "height": 165,
    "birthday": "4/6",
    "rlRecord": "9-5-3-2",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The coolly calculating Empress. Highly gifted and ambitious.",
      "selfIntro": "I am Air Groove. If you are unwavering in your beliefs, your ideals will blossom. It is my role as Empress to lead by example.",
      "ears": "Droop ever so slightly when she takes care of flowers",
      "tail": "Uses the same tail oil as her mother",
      "strong": "Growing flowers",
      "weak": "Things that suddenly flash or move",
      "family": "Meticulously plans her mom's birthday party a year in advance.",
      "secrets": [
        "Did you know? She hates all insects except ladybugs.",
        "Did you know? She listens to Chopin when she wants to relax."
      ]
    }
  },
  "agnes-digital": {
    "charId": 1019,
    "urlName": "agnes-digital",
    "status": "playable",
    "colorMain": "#F37F96",
    "colorSub": "#F9F189",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1019.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/101901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1019_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1019.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1019.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/agnes-digital-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/agnes-digital-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30085.png",
      "https://media.gametora.com/umamusume/supports/full/small/30229.png",
      "https://media.gametora.com/umamusume/supports/full/small/30297.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/agnes-digital",
    "height": 143,
    "birthday": "5/15",
    "rlRecord": "12-5-4-11",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "I love Umamusume! A super versatile otaku.",
      "selfIntro": "Hi hi! I'm Digitan! I'm here to support all these sparkling Umamusume! Every day here is a good day! Especially for an Uma Otaku!",
      "ears": "Their hair bristles when they pick up an \"emotional wave\"",
      "tail": "She gets her tail done at a salon before concerts",
      "strong": "Miracle-level massages",
      "weak": "Shipping Wars",
      "family": "Her family loves camping, festivals, and barbecues!",
      "secrets": [
        "Did you know? When she's bringing up the rear, she wishes she at least had an \"End of the Line\" sign.",
        "Did you know? She's a pro at dealing with both hot and cold weather."
      ]
    }
  },
  "seiun-sky": {
    "charId": 1020,
    "urlName": "seiun-sky",
    "status": "playable",
    "colorMain": "#65D283",
    "colorSub": "#F4DA40",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1020.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1020_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1020.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1020.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/seiun-sky-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/seiun-sky-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30008.png",
      "https://media.gametora.com/umamusume/supports/full/small/30055.png",
      "https://media.gametora.com/umamusume/supports/full/small/30204.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/seiun-sky",
    "height": 155,
    "birthday": "4/26",
    "rlRecord": "7-1-1-4",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Does what she wants, when she wants. As free as a drifting cloud...",
      "selfIntro": "Hello. I'm Seiun Sky. I'm just taking things as they come. Good things come to those who wait, you know?",
      "ears": "Occasionally stand straight and still when she hears something",
      "tail": "Just looks good without doing anything",
      "strong": "Naps, fishing",
      "weak": "Small, confined spaces (The gate, the gate!)",
      "family": "Goes fishing with her grandpa every time she goes home",
      "secrets": [
        "Did you know? She really, really, really cannot handle hot food.",
        "Did you know? She hates clothes that are tight around the neck."
      ]
    }
  },
  "tamamo-cross": {
    "charId": 1021,
    "urlName": "tamamo-cross",
    "status": "playable",
    "colorMain": "#3290D6",
    "colorSub": "#C6DAE7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1021.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1021_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1021.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1021.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tamamo-cross-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tamamo-cross-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30009.png",
      "https://media.gametora.com/umamusume/supports/full/small/30064.png",
      "https://media.gametora.com/umamusume/supports/full/small/30256.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tamamo-cross",
    "height": 140,
    "birthday": "5/23",
    "rlRecord": "9-3-2-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Her comebacks are lightning fast. Showin' 'em what Naniwa girls are made of!",
      "selfIntro": "I'm Tamamo Cross! I'm gonna race my butt off and make a name for myself! I may not look like much, but ya don't wanna mess with me!",
      "ears": "Perk straight up at words like \"bargain\" and \"sale\"",
      "tail": "Crackles like lightning when she's angry",
      "strong": "Mental arithmetic (finances only)",
      "weak": "Kotatsu heaters",
      "family": "Her younger siblings get to see her soft side",
      "secrets": [
        "Did you know? Her specialty is cooking with bean sprouts and fish cakes.",
        "Did you know? She's a purist about making takoyaki and cooks them on a gas stove."
      ]
    }
  },
  "fine-motion": {
    "charId": 1022,
    "urlName": "fine-motion",
    "status": "playable",
    "colorMain": "#20A95C",
    "colorSub": "#EE5340",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1022.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1022_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1022.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1022.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fine-motion-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fine-motion-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30010.png",
      "https://media.gametora.com/umamusume/supports/full/small/30167.png",
      "https://media.gametora.com/umamusume/supports/full/small/30214.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/fine-motion",
    "height": 158,
    "birthday": "1/27",
    "rlRecord": "8-3-0-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A sheltered lady excited to make memories that will last a lifetime.",
      "selfIntro": "Pleased to meet you. I'm Fine Motion. I look forward to making lots of memories here. Would you happen to know of a good local ramen spot?",
      "ears": "Keenly interested in hearing about popular culture",
      "tail": "The \"Royal Tail\" is of noble quality",
      "strong": "Peacemaking",
      "weak": "Doubting others",
      "family": "She's better at handling her uninhibited sister than her parents",
      "secrets": [
        "Did you know? She's a pro at keep-ups.",
        "Did you know? She recently learned how to play \"Umapyoi Legend\" on the violin."
      ]
    }
  },
  "biwa-hayahide": {
    "charId": 1023,
    "urlName": "biwa-hayahide",
    "status": "playable",
    "colorMain": "#B03D81",
    "colorSub": "#E776B6",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1023.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1023_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1023.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1023.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/biwa-hayahide-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/biwa-hayahide-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30061.png",
      "https://media.gametora.com/umamusume/supports/full/small/30113.png",
      "https://media.gametora.com/umamusume/supports/full/small/20006.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/biwa-hayahide",
    "height": 171,
    "birthday": "3/10",
    "rlRecord": "10-5-0-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A fiery intellectual. Logic is her weapon!",
      "selfIntro": "I'm Biwa Hayahide. My goal is to devise the perfect winning equation... I'd also like to point out that my head is of completely average size!",
      "ears": "She's been sensitive to noises since she was little, and was therefore easily startled",
      "tail": "Has a hard time getting her tail through the hole in her pants when it's humid",
      "strong": "Cleaning",
      "weak": "Rainy season",
      "family": "Her mother used to have her wear matching hairstyles with her sister",
      "secrets": [
        "Did you know? She writes hair spray reviews.",
        "Did you know? She can eat a banana in under five seconds."
      ]
    }
  },
  "mayano-top-gun": {
    "charId": 1024,
    "urlName": "mayano-top-gun",
    "status": "playable",
    "colorMain": "#F57D38",
    "colorSub": "#FFC845",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1024.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1024_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1024.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1024.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mayano-top-gun-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mayano-top-gun-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30072.png",
      "https://media.gametora.com/umamusume/supports/full/small/30151.png",
      "https://media.gametora.com/umamusume/supports/full/small/30322.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mayano-top-gun",
    "height": 143,
    "birthday": "3/24",
    "rlRecord": "8-4-5-4",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "She's like your sweet little sister. She can't wait to grow up!",
      "selfIntro": "I'm Maya, heh heh! ☆ I love all things exciting! The thrill of adrenaline's the best! ♪ Nice to meet ya!",
      "ears": "Can pop her ears at will",
      "tail": "Her tail wags ferociously when she lies",
      "strong": "Pretty much anything",
      "weak": "Secrets",
      "family": "Her father is a pilot, and they used to play together at the airport",
      "secrets": [
        "Did you know? No matter the paper, she can always make an amazing paper airplane.",
        "Did you know? She's incredibly picky about action movies."
      ]
    }
  },
  "manhattan-cafe": {
    "charId": 1025,
    "urlName": "manhattan-cafe",
    "status": "playable",
    "colorMain": "#494541",
    "colorSub": "#E8DD4C",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1025.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1025_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1025.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1025.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/manhattan-cafe-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/manhattan-cafe-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30075.png",
      "https://media.gametora.com/umamusume/supports/full/small/30110.png",
      "https://media.gametora.com/umamusume/supports/full/small/30157.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/manhattan-cafe",
    "height": 155,
    "birthday": "3/5",
    "rlRecord": "6-0-1-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Always chasing shadows... Quite the mysterious Umamusume.",
      "selfIntro": "I'm Manhattan Cafe. I have... a friend I want to catch up with... She's always running ahead of me... You see, right there...",
      "ears": "Can hear a voice no one else can",
      "tail": "Silky and well-moisturized, even without using any products",
      "strong": "Brewing coffee",
      "weak": "Sunny days",
      "family": "Her whole family are coffee lovers, so they import coffee beans directly",
      "secrets": [
        "Did you know? She loves mountain climbing.",
        "Did you know? She knows a surprising amount about deep-sea creatures."
      ]
    }
  },
  "mihono-bourbon": {
    "charId": 1026,
    "urlName": "mihono-bourbon",
    "status": "playable",
    "colorMain": "#EE60A1",
    "colorSub": "#F0ED41",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1026.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1026_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1026.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1026.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mihono-bourbon-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mihono-bourbon-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30059.png",
      "https://media.gametora.com/umamusume/supports/full/small/30066.png",
      "https://media.gametora.com/umamusume/supports/full/small/30121.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mihono-bourbon",
    "height": 160,
    "birthday": "4/25",
    "rlRecord": "7-1-0-0",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Always follows commands! The cyborg Umamusume.",
      "selfIntro": "My name is Mihono Bourbon. My objective is to win the Triple Crown. Please refer to my specs for information regarding my capabilities.",
      "ears": "Perk right up when they hear a command, even if she's dead asleep",
      "tail": "Her tail's strong enough that she can stand on it... according to rumors",
      "strong": "Staring contests",
      "weak": "Using electronic appliances",
      "family": "Her family lives an analog lifestyle now because their appliances kept breaking",
      "secrets": [
        "Did you know? Thanks to her father, she still thinks something might steal her tail when thunder strikes.",
        "Did you know? Those who have experienced her piggyback rides say her back is comfortingly spacious."
      ]
    }
  },
  "mejiro-ryan": {
    "charId": 1027,
    "urlName": "mejiro-ryan",
    "status": "playable",
    "colorMain": "#14BAAE",
    "colorSub": "#7C4D3A",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1027.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1027_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1027.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1027.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-ryan-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-ryan-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30048.png",
      "https://media.gametora.com/umamusume/supports/full/small/30176.png",
      "https://media.gametora.com/umamusume/supports/full/small/30258.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-ryan",
    "height": 163,
    "birthday": "4/11",
    "rlRecord": "7-4-3-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Nothing beats a good workout! Even the sweat of her brow is earnest and pure.",
      "selfIntro": "Sup! Mejiro Ryan here! I'm real big into fitness and lifting. It's all 'bout keeping yourself swole! See you at the gym!",
      "ears": "Change positions a lot when she's reading romance manga",
      "tail": "She really works up a sweat, so she has a separate towel for her tail",
      "strong": "Resistance Training",
      "weak": "Cholesterol",
      "family": "Her dad looks so young that he's often mistaken for her brother",
      "secrets": [
        "Did you know? It takes her a long time to decide what body cleansing wipes to buy.",
        "Did you know? She never buys an article of clothing unless she's tried it on first."
      ]
    }
  },
  "hishi-akebono": {
    "charId": 1028,
    "urlName": "hishi-akebono",
    "status": "playable",
    "colorMain": "#208BCD",
    "colorSub": "#FA6F8B",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1028.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1028_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1028.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1028.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hishi-akebono-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hishi-akebono-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30040.png",
      "https://media.gametora.com/umamusume/supports/full/small/30133.png",
      "https://media.gametora.com/umamusume/supports/full/small/20060.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/hishi-akebono",
    "height": 180,
    "birthday": "2/27",
    "rlRecord": "6-1-6-17",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Big and generous... portions? Get some more buono in your life! ♪",
      "selfIntro": "Buono, buono! ♪ Hishi Akebono here! ☆ Whether it's cooking or racing, I put a little bit of love into everything I do!",
      "ears": "Can hear the faintest rumble of an empty stomach",
      "tail": "Twirls around whenever she whisks ingredients",
      "strong": "Making sweets, sumo wrestling",
      "weak": "Hot-pot control freaks",
      "family": "Her father is a master chef, and her mother is a confectionary teacher",
      "secrets": [
        "Did you know? She burns through notebooks at an extremely fast rate.",
        "Did you know? She keeps her eyes shut tight when getting a shot at the doctor's."
      ]
    }
  },
  "yukino-bijin": {
    "charId": 1029,
    "urlName": "yukino-bijin",
    "status": "playable",
    "colorMain": "#AF7E51",
    "colorSub": "#C8D8EB",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1029.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/102901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1029_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1029.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1029.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/yukino-bijin-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/yukino-bijin-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30031.png",
      "https://media.gametora.com/umamusume/supports/full/small/30070.png",
      "https://media.gametora.com/umamusume/supports/full/small/20011.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/yukino-bijin",
    "height": 156,
    "birthday": "3/10",
    "rlRecord": "6-2-0-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "She's gonna be a real city girl! Just a hardwork'n girl from the country.",
      "selfIntro": "My name's, uh, Yukino Bijin! My dream's to run in the Twinkly Series and shine like a real city girl! Whew... I think I managed t' say it all without mess'n up...",
      "ears": "Has a collection of cutesy ear warmers",
      "tail": "Currently trying out cheap and cheerful grooming goods",
      "strong": "Making hot pot dishes, snowball fights",
      "weak": "Hot weather",
      "family": "Her family's relieved she's retained her dialect even after moving to the big city",
      "secrets": [
        "Did you know? Her braiding skills are on par with that of a professional hairstylist.",
        "Did you know? She can catch, clean, and cook river fish all by herself."
      ]
    }
  },
  "rice-shower": {
    "charId": 1030,
    "urlName": "rice-shower",
    "status": "playable",
    "colorMain": "#384A86",
    "colorSub": "#CA3E6D",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1030.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1030_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1030.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1030.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rice-shower-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rice-shower-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30023.png",
      "https://media.gametora.com/umamusume/supports/full/small/30034.png",
      "https://media.gametora.com/umamusume/supports/full/small/30100.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/rice-shower",
    "height": 145,
    "birthday": "3/5",
    "rlRecord": "6-5-2-12",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Bringer of misfortune? This racer pursues her dreams despite her dreary outlook.",
      "selfIntro": "I'm Rice Shower... To be honest, all I ever do is cause bad things to happen, and... I'm really just no good... B-but I'm trying to be better!",
      "ears": "Droop when she hears of other people's misfortune",
      "tail": "She's mindful not to hit people with her tail",
      "strong": "Drawing",
      "weak": "Others' misfortune, ghosts",
      "family": "Her parents used to read her picture books as bedtime stories",
      "secrets": [
        "Did you know? She prefers bread for breakfast.",
        "Did you know? Her dream is to one day buy a 500-piece colored pencil set."
      ]
    }
  },
  "ines-fujin": {
    "charId": 1031,
    "urlName": "ines-fujin",
    "status": "playable",
    "colorMain": "#F078C5",
    "colorSub": "#54AE1B",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1031.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1031_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1031.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1031.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/ines-fujin-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/ines-fujin-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30011.png",
      "https://media.gametora.com/umamusume/supports/full/small/20030.png",
      "https://media.gametora.com/umamusume/supports/full/small/10035.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/ines-fujin",
    "height": 167,
    "birthday": "4/10",
    "rlRecord": "4-3-0-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Bursting with energy! This girl works hard for her family.",
      "selfIntro": "Hello-lo! I'm Ines Fujin! I'm here to work hard and race harder to make my family proud!",
      "ears": "Always react to the sound of children's voices",
      "tail": "Due to years of sibling antics, they no longer react to being grabbed",
      "strong": "Quick and easy recipes",
      "weak": "Splurging, being asked for help (she can't say no)",
      "family": "Her family has a rule to always hold hands when going out",
      "secrets": [
        "Did you know? At least three times a month, her classmates accidentally call her \"Big Sis.\"",
        "Did you know? She can beautifully gift wrap any kind of box in seconds."
      ]
    }
  },
  "agnes-tachyon": {
    "charId": 1032,
    "urlName": "agnes-tachyon",
    "status": "playable",
    "colorMain": "#35B2B6",
    "colorSub": "#E2E868",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1032.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1032_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1032.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1032.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/agnes-tachyon-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/agnes-tachyon-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30101.png",
      "https://media.gametora.com/umamusume/supports/full/small/30299.png",
      "https://media.gametora.com/umamusume/supports/full/small/20012.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/agnes-tachyon",
    "height": 159,
    "birthday": "4/13",
    "rlRecord": "4-0-0-0",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A mad scientist who fears no law. Weaknesses of the flesh can be overcome!",
      "selfIntro": "I'm Agnes Tachyon. You wouldn't be interested in finding out just how fast an Umamusume can run, would you? I just so happen to be looking for a guinea pig...",
      "ears": "Never, ever touch her ears or forehead",
      "tail": "The hairs stand on end when she gets an idea",
      "strong": "Research, eating sweets with tea",
      "weak": "Research interruptions, bitter things",
      "family": "The oddball of a famous racing family",
      "secrets": [
        "Did you know? She's constantly getting packages from abroad.",
        "Did you know? She buys her clothes online without much thought, so most of them don't fit well."
      ]
    }
  },
  "admire-vega": {
    "charId": 1033,
    "urlName": "admire-vega",
    "status": "playable",
    "colorMain": "#3865A1",
    "colorSub": "#78D5E1",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1033.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1033_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1033.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1033.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/admire-vega-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/admire-vega-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30077.png",
      "https://media.gametora.com/umamusume/supports/full/small/30162.png",
      "https://media.gametora.com/umamusume/supports/full/small/20041.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/admire-vega",
    "height": 157,
    "birthday": "3/12",
    "rlRecord": "4-1-0-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The lone star that shines brightest. She carries the weight of her immense resolve.",
      "selfIntro": "My name is Admire Vega... Now, may I please go? I have to train more—win more. So I can be the brightest star.",
      "ears": "Twitch involuntarily when someone says \"sister\"",
      "tail": "She has a habit of holding her tail tightly while asleep",
      "strong": "Reading aloud, cold weather",
      "weak": "Crowded places",
      "family": "She prepares two birthday cakes every year",
      "secrets": [
        "Did you know? She rates every pair of fuzzy slippers she tries on by their fluffiness.",
        "Did you know? She buys bread from different bakeries depending on what type she wants."
      ]
    }
  },
  "inari-one": {
    "charId": 1034,
    "urlName": "inari-one",
    "status": "playable",
    "colorMain": "#AE419E",
    "colorSub": "#EC86D0",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1034.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1034_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1034.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1034.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/inari-one-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/inari-one-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30281.png",
      "https://media.gametora.com/umamusume/supports/full/small/20032.png",
      "https://media.gametora.com/umamusume/supports/full/small/10068.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/inari-one",
    "height": 139,
    "birthday": "5/7",
    "rlRecord": "12-3-2-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "You heard right! This Edo Uma is quick as lightning!",
      "selfIntro": "Watch it, you're talkin' to Inari One! As I'm sure ya can see, I'm an Edo gal through and through—and I'm gonna be the biggest racer in the scene!",
      "ears": "Start to dance when they hear festival music",
      "tail": "She insists on washing it with hot water even in the heat of summer",
      "strong": "Festival games",
      "weak": "Waiting in line, flattering others",
      "family": "Her family decides who gets to bathe first with a game of menko",
      "secrets": [
        "Did you know? She drinks fruit milk after taking a bath.",
        "Did you know? She really admires tatami mat makers."
      ]
    }
  },
  "winning-ticket": {
    "charId": 1035,
    "urlName": "winning-ticket",
    "status": "playable",
    "colorMain": "#DD3D5B",
    "colorSub": "#EDE233",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1035.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1035_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1035.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1035.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/winning-ticket-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/winning-ticket-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30012.png",
      "https://media.gametora.com/umamusume/supports/full/small/30033.png",
      "https://media.gametora.com/umamusume/supports/full/small/30046.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/winning-ticket",
    "height": 157,
    "birthday": "3/21",
    "rlRecord": "6-1-2-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Never hold back your feelings! This girl wears her heart on her sleeve.",
      "selfIntro": "Hey, hey! My dream's always been to become a Derby Champion! OH, RIGHT! MY NAME! I'm Winning Ticket! Keep your eyes on me!",
      "ears": "Her best friend says \"Even the way her ears move is annoying\"",
      "tail": "Expresses her joy, anger, and even sorrow",
      "strong": "Cheering on friends, feeling her feelings",
      "weak": "Not going all out!",
      "family": "Nothing gets in the way of her family's annual tradition of watching the Derby",
      "secrets": [
        "Did you know? She's very particular about her choice of undergarments.",
        "Did you know? She's very knowledgeable about the rules of all kinds of sports."
      ]
    }
  },
  "air-shakur": {
    "charId": 1036,
    "urlName": "air-shakur",
    "status": "playable",
    "colorMain": "#2459B4",
    "colorSub": "#E1E000",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1036.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1036_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1036.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1036.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/air-shakur-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/air-shakur-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30013.png",
      "https://media.gametora.com/umamusume/supports/full/small/30092.png",
      "https://media.gametora.com/umamusume/supports/full/small/30226.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/air-shakur",
    "height": 168,
    "birthday": "2/26",
    "rlRecord": "4-6-1-9",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Always takes the logical approach! A brilliant but eccentric racer.",
      "selfIntro": "The name's Air Shakur. The data always tells the true story, and I've got my simulations on point. Hope everyone's ready to get crushed by my logic.",
      "ears": "Stand straight up when she's deep in logical thought",
      "tail": "Maintained at the perfect length and volume for running",
      "strong": "Programming",
      "weak": "Cicadas",
      "family": "Doesn't open any of the care packages her mother sends",
      "secrets": [
        "Did you know? She has a habit of leaning to the right whenever she right-clicks her mouse.",
        "Did you know? She frequently watches broadcasts of Italian soccer games."
      ]
    }
  },
  "eishin-flash": {
    "charId": 1037,
    "urlName": "eishin-flash",
    "status": "playable",
    "colorMain": "#3D3B3A",
    "colorSub": "#E33067",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1037.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1037_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1037.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1037.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/eishin-flash-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/eishin-flash-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30122.png",
      "https://media.gametora.com/umamusume/supports/full/small/30272.png",
      "https://media.gametora.com/umamusume/supports/full/small/20013.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/eishin-flash",
    "height": 160,
    "birthday": "3/27",
    "rlRecord": "6-3-7-11",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Everything she does is according to her plan. A solemn and diligent mädchen.",
      "selfIntro": "My name is Eishin Flash. I run to preserve Umamusume tradition. I always run right on schedule.",
      "ears": "Finds the sound of a metronome calming",
      "tail": "She trims it to the most exact millimeter",
      "strong": "Recreating Art",
      "weak": "Art (Excluding Recreations)",
      "family": "They run a cake shop famous for its baumkuchen",
      "secrets": [
        "Did you know? She's great at reading storybooks out loud.",
        "Did you know? She doesn't like the taste of mint very much, but never refuses to eat it."
      ]
    }
  },
  "curren-chan": {
    "charId": 1038,
    "urlName": "curren-chan",
    "status": "playable",
    "colorMain": "#F86669",
    "colorSub": "#47423E",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1038.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1038_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1038.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1038.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/curren-chan-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/curren-chan-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30068.png",
      "https://media.gametora.com/umamusume/supports/full/small/30237.png",
      "https://media.gametora.com/umamusume/supports/full/small/20044.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/curren-chan",
    "height": 155,
    "birthday": "3/31",
    "rlRecord": "9-3-1-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A shining star of pure cuteness! I need lots of love and attention, okay?",
      "selfIntro": "Here comes Curren Chan, ready to make the whooole world a cuter place! ☆ Curren's the only girl you need to keep your eyes on! Okay? ♪",
      "ears": "If she beckons you, it's because she wants to be spoiled",
      "tail": "Ultra-soft and fluffy—almost captivatingly so",
      "strong": "Selfies, piano",
      "weak": "Eating snacks with tea",
      "family": "They miss their daughter so much, they've applied for positions at Tracen Academy",
      "secrets": [
        "Did you know? Half of her top ten favorite movies are horror films.",
        "Did you know? She's a black belt in aikido."
      ]
    }
  },
  "kawakami-princess": {
    "charId": 1039,
    "urlName": "kawakami-princess",
    "status": "playable",
    "colorMain": "#E146A7",
    "colorSub": "#00C7B1",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1039.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/103901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1039_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1039.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1039.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/kawakami-princess-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/kawakami-princess-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30039.png",
      "https://media.gametora.com/umamusume/supports/full/small/30096.png",
      "https://media.gametora.com/umamusume/supports/full/small/20089.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/kawakami-princess",
    "height": 154,
    "birthday": "6/5",
    "rlRecord": "5-2-2-8",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "She dreams of being a princess! A bold spitfire of an Umamusume.",
      "selfIntro": "Ohoho! I am Kawakami Princess. That's right! A princess among princesses. I'm here to smash my opponents into the dirt. Gracefully, of course!",
      "ears": "She's proud to have ears most fitting of a tiara",
      "tail": "Lovingly named \"Princess Tail\"",
      "strong": "Exterminating pests (by hand)",
      "weak": "Being wasteful",
      "family": "Her parents knew to give her clothing that was durable as well as cute",
      "secrets": [
        "Did you know? She once grew twelve centimeters in a year.",
        "Did you know? She can catch beetles like no other."
      ]
    }
  },
  "gold-city": {
    "charId": 1040,
    "urlName": "gold-city",
    "status": "playable",
    "colorMain": "#245099",
    "colorSub": "#E63C5C",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1040.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1040_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1040.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1040.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gold-city-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gold-city-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30014.png",
      "https://media.gametora.com/umamusume/supports/full/small/30153.png",
      "https://media.gametora.com/umamusume/supports/full/small/20049.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/gold-city",
    "height": 158,
    "birthday": "4/16",
    "rlRecord": "3-4-3-10",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A blunt racer and the gold standard in racing and beauty.",
      "selfIntro": "The name's Gold City. You better not think I'm just another pretty face. I'll let my running do my talking for me.",
      "ears": "Will win the struggle against her alarm clock someday",
      "tail": "Involuntarily goes completely still when having her picture taken",
      "strong": "Model walk",
      "weak": "Waking up early",
      "family": "Gets her flawless skin from her mom and her golden blonde hair from her dad",
      "secrets": [
        "Did you know? Her alarm clock is set to ring every two minutes.",
        "Did you know? When browsing clothes or cosmetics, she thinks of the people those items would suit most."
      ]
    }
  },
  "sakura-bakushin-o": {
    "charId": 1041,
    "urlName": "sakura-bakushin-o",
    "status": "playable",
    "colorMain": "#EE6FAB",
    "colorSub": "#F2D4D7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1041.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1041_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1041.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1041.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-bakushin-o-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-bakushin-o-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30015.png",
      "https://media.gametora.com/umamusume/supports/full/small/30083.png",
      "https://media.gametora.com/umamusume/supports/full/small/30184.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sakura-bakushin-o",
    "height": 158,
    "birthday": "4/14",
    "rlRecord": "11-2-1-7",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "This class representative's gone wild! Full Speed Bakushiiiin!",
      "selfIntro": "Hello! I'm Sakura Bakushin O! As you can tell, I'm the model class representative AND Umamusume! BAKUSHIIIN!",
      "ears": "Only hear about half of what anyone says",
      "tail": "Good luck grabbing it when she's in full-on Bakushin Mode",
      "strong": "Being needed, helping others",
      "weak": "Anything requiring three or more steps",
      "family": "Her family's motto is \"Compliments, compliments, and more compliments!\"",
      "secrets": [
        "Did you know? She'll always protect her lance pieces in shogi.",
        "Did you know? She's an excellent brewer of green tea."
      ]
    }
  },
  "seeking-the-pearl": {
    "charId": 1042,
    "urlName": "seeking-the-pearl",
    "status": "playable",
    "colorMain": "#B02D40",
    "colorSub": "#1690D4",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1042.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1042_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1042.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1042.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/seeking-the-pearl-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/seeking-the-pearl-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30095.png",
      "https://media.gametora.com/umamusume/supports/full/small/30236.png",
      "https://media.gametora.com/umamusume/supports/full/small/20029.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/seeking-the-pearl",
    "height": 168,
    "birthday": "4/16",
    "rlRecord": "8-2-3-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "She's taking on the whole world, ready to make the impossible look easy.",
      "selfIntro": "Hohoho! Seeking the Pearl here! You know the world's your oyster, don't you? I'm here to prove it!",
      "ears": "Can understand various words just by their aural \"feel\"",
      "tail": "Mastered calligraphy using her tail to showcase abroad",
      "strong": "Pantomime, giving presentations",
      "weak": "Gargling",
      "family": "Her whole family has the same pair of sunglasses",
      "secrets": [
        "Did you know? Her voice gets slightly quieter when the weather is bad.",
        "Did you know? She can tell what shop a bento lunch is from just by looking at its contents."
      ]
    }
  },
  "shinko-windy": {
    "charId": 1043,
    "urlName": "shinko-windy",
    "status": "playable",
    "colorMain": "#63666A",
    "colorSub": "#6F2678",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1043.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1043_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1043.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1043.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/shinko-windy-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/shinko-windy-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30117.png",
      "https://media.gametora.com/umamusume/supports/full/small/20031.png",
      "https://media.gametora.com/umamusume/supports/full/small/10066.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/shinko-windy",
    "height": 152,
    "birthday": "4/14",
    "rlRecord": "5-3-1-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "A total prankster! Watch out: she bites!",
      "selfIntro": "Grawr! I'm Shinko Windy! Did I scare ya? Aw, come on! Admit it! Hey! I'm talking to you! Chomp!",
      "ears": "Gets twitchy-eared when coming up with a new prank",
      "tail": "Sometimes has drool on it first thing in the morning",
      "strong": "Playing tricks, digging holes, climbing rooftops",
      "weak": "Cotton candy",
      "family": "Whenever a commercial for her dad's company comes on, the whole family sings the jingle",
      "secrets": [
        "Did you know? She can't fall asleep when her roommate isn't home.",
        "Did you know? She brushes her teeth for more than ten minutes."
      ]
    }
  },
  "sweep-tosho": {
    "charId": 1044,
    "urlName": "sweep-tosho",
    "status": "playable",
    "colorMain": "#926DDA",
    "colorSub": "#BC204B",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1044.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1044_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1044.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1044.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sweep-tosho-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sweep-tosho-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30045.png",
      "https://media.gametora.com/umamusume/supports/full/small/30128.png",
      "https://media.gametora.com/umamusume/supports/full/small/20023.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sweep-tosho",
    "height": 139,
    "birthday": "5/9",
    "rlRecord": "8-4-2-10",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A totally spoiled brat! She swears she'll be a witch someday!",
      "selfIntro": "Sweep Tosho is just an alias! My true identity is Magical Girl Sweepy! Don't make me cast a spell on you! Hey! Thunk!",
      "ears": "To them, unknown words sound like some sort of spell",
      "tail": "Treated like a toy by the black cat she tried to befriend",
      "strong": "Guessing plant names (and sometimes making them up)",
      "weak": "Vehicles other than a broom",
      "family": "Every time she calls her father, he starts crying before hanging up",
      "secrets": [
        "Did you know? Her father is the only person she'll never listen to.",
        "Did you know? She names each and every one of her plushies."
      ]
    }
  },
  "super-creek": {
    "charId": 1045,
    "urlName": "super-creek",
    "status": "playable",
    "colorMain": "#5693DA",
    "colorSub": "#C8C9C7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1045.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1045_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1045.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1045.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/super-creek-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/super-creek-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30016.png",
      "https://media.gametora.com/umamusume/supports/full/small/20097.png",
      "https://media.gametora.com/umamusume/supports/full/small/10019.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/super-creek",
    "height": 168,
    "birthday": "5/27",
    "rlRecord": "8-2-2-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Motherly and kind, her presence is soothing.",
      "selfIntro": "Hehe. ♪ I'm Super Creek. I'll work hard to make everyone around me smile. Just leave it to me. ♪",
      "ears": "Likes cleaning out people's ears. Does not like having her ears cleaned",
      "tail": "Great at calming children",
      "strong": "Taking care of others",
      "weak": "Drawing",
      "family": "Her family runs a daycare with a reputation for warmth",
      "secrets": [
        "Did you know? She's great at rolling perfectly round rice cakes.",
        "Did you know? She learned quite a lot about golfing from her father."
      ]
    }
  },
  "smart-falcon": {
    "charId": 1046,
    "urlName": "smart-falcon",
    "status": "playable",
    "colorMain": "#F8587B",
    "colorSub": "#403A35",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1046.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1046_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1046.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1046.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/smart-falcon-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/smart-falcon-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30017.png",
      "https://media.gametora.com/umamusume/supports/full/small/30210.png",
      "https://media.gametora.com/umamusume/supports/full/small/20045.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/smart-falcon",
    "height": 156,
    "birthday": "4/4",
    "rlRecord": "23-4-1-6",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Leave the fanservice to her! Self-proclaimed future top Umadol.",
      "selfIntro": "My name's Smart Falcon, but you can call me Falco! My dream is to become an Umadol! Just let me know if you want my autograph! ☆",
      "ears": "Can hear every single one of her fans",
      "tail": "She's mindful of how she sits so as not to mess up the hairs",
      "strong": "Remembering names and faces",
      "weak": "Studying",
      "family": "Her hair ornament is the first idol costume part that her mother made",
      "secrets": [
        "Did you know? She's a pro at making hand-drawn signs.",
        "Did you know? She can fall asleep absolutely anywhere."
      ]
    }
  },
  "zenno-rob-roy": {
    "charId": 1047,
    "urlName": "zenno-rob-roy",
    "status": "playable",
    "colorMain": "#5F9B26",
    "colorSub": "#F3EA5D",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1047.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1047_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1047.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1047.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/zenno-rob-roy-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/zenno-rob-roy-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30065.png",
      "https://media.gametora.com/umamusume/supports/full/small/30104.png",
      "https://media.gametora.com/umamusume/supports/full/small/20028.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/zenno-rob-roy",
    "height": 140,
    "birthday": "3/27",
    "rlRecord": "7-6-4-3",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "One day, she'll write her own epic tale. A voracious reader with a rich imagination.",
      "selfIntro": "My name is Zenno Rob Roy. It's a little embarrassing, but I love fantasy novels, and... well, someday I hope to write my own legend through racing!",
      "ears": "Bend backwards as a story's climax approaches",
      "tail": "Gets nervous in crowds and doesn't move her tail an inch",
      "strong": "Giving very precise directions to places",
      "weak": "Humidity, goats",
      "family": "Her parents can talk about the latest household appliances from sunup to sundown",
      "secrets": [
        "Did you know? Cows absolutely love her.",
        "Did you know? She likes the smell of liqueur-flavored candy and chocolate."
      ]
    }
  },
  "tosen-jordan": {
    "charId": 1048,
    "urlName": "tosen-jordan",
    "status": "playable",
    "colorMain": "#25B8AE",
    "colorSub": "#1C57B9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1048.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1048_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1048.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1048.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tosen-jordan-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tosen-jordan-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30084.png",
      "https://media.gametora.com/umamusume/supports/full/small/30273.png",
      "https://media.gametora.com/umamusume/supports/full/small/20035.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tosen-jordan",
    "height": 157,
    "birthday": "2/4",
    "rlRecord": "9-4-2-15",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "You'll never catch her looking basic! Modern and stylish! ☆",
      "selfIntro": "Name's Tosen Jordan. My dream is... you know, intros aren't really my thing, so let's skip it. Nice to meecha. ☆ Anyway, check out my nails! Nice, huh?",
      "ears": "She wants to popularize selfies with both ears folded up",
      "tail": "She always worries whether she missed any split ends",
      "strong": "Doing nails, basketball",
      "weak": "Health food, grapes with seeds",
      "family": "She has many memories of being scolded to eat her vegetables first",
      "secrets": [
        "Did you know? She dreams of launching her own nail polish brand.",
        "Did you know? She takes the morning horoscopes on TV very seriously."
      ]
    }
  },
  "nakayama-festa": {
    "charId": 1049,
    "urlName": "nakayama-festa",
    "status": "playable",
    "colorMain": "#C0453F",
    "colorSub": "#236192",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1049.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/104901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1049_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1049.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1049.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/nakayama-festa-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/nakayama-festa-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30043.png",
      "https://media.gametora.com/umamusume/supports/full/small/30108.png",
      "https://media.gametora.com/umamusume/supports/full/small/30163.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/nakayama-festa",
    "height": 159,
    "birthday": "4/5",
    "rlRecord": "5-3-0-7",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "The ultimate high roller. Lives on the edge and isn't afraid to skirt the law.",
      "selfIntro": "The name's Nakayama Festa. I need a lot more than a lukewarm race to thrill me, get it? It's gotta be something hotter—hot enough to burn!",
      "ears": "Cuts and sews her own ear holes for hats",
      "tail": "Uses her tail to bluff when making bets",
      "strong": "Looking after plants and small animals",
      "weak": "Dried cuttlefish",
      "family": "The entire family tosses and turns in their sleep",
      "secrets": [
        "Did you know? She can't handle carbonated drinks.",
        "Did you know? She knows a tiny bit about opera."
      ]
    }
  },
  "narita-taishin": {
    "charId": 1050,
    "urlName": "narita-taishin",
    "status": "playable",
    "colorMain": "#E575CE",
    "colorSub": "#F3DD6D",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1050.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1050_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1050.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1050.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/narita-taishin-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/narita-taishin-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30073.png",
      "https://media.gametora.com/umamusume/supports/full/small/30201.png",
      "https://media.gametora.com/umamusume/supports/full/small/20014.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/narita-taishin",
    "height": 145,
    "birthday": "6/10",
    "rlRecord": "4-6-1-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Cool and matter-of-fact! Her slight frame gives her an unexpected advantage.",
      "selfIntro": "The name's Narita Taishin. I'm in this to make all the people who doubted me look stupid. Now leave me alone.",
      "ears": "Only pay attention to topics she's interested in",
      "tail": "Unless you're a friend, touching it will earn you a swift kick",
      "strong": "Games, housework",
      "weak": "Crowds",
      "family": "There's a rumor that a BNW mom group is about to form",
      "secrets": [
        "Did you know? She's a big deal in the rhythm game scene.",
        "Did you know? She's really into watching solo camping vlogs."
      ]
    }
  },
  "nishino-flower": {
    "charId": 1051,
    "urlName": "nishino-flower",
    "status": "playable",
    "colorMain": "#E26ECB",
    "colorSub": "#F6EB61",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1051.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1051_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1051.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1051.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/nishino-flower-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/nishino-flower-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30018.png",
      "https://media.gametora.com/umamusume/supports/full/small/30082.png",
      "https://media.gametora.com/umamusume/supports/full/small/30208.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/nishino-flower",
    "height": 135,
    "birthday": "4/19",
    "rlRecord": "7-1-3-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Her smile brightens the room. She's a very thoughtful and kind Umamusume.",
      "selfIntro": "Hello. My name is Nishino Flower. My dream is to become the kind of Umamusume that everyone can depend on!",
      "ears": "Known to be comforting to those who touch them",
      "tail": "Smells like the sun and the flowers from each season",
      "strong": "Housework, gardening",
      "weak": "Carbonated drinks",
      "family": "Still treasures the watering can her parents gave her",
      "secrets": [
        "Did you know? She can juggle forever.",
        "Did you know? She has a collection of the finest-smelling erasers."
      ]
    }
  },
  "haru-urara": {
    "charId": 1052,
    "urlName": "haru-urara",
    "status": "playable",
    "colorMain": "#FA7395",
    "colorSub": "#EDE04B",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1052.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1052_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1052.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1052.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/haru-urara-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/haru-urara-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30019.png",
      "https://media.gametora.com/umamusume/supports/full/small/30098.png",
      "https://media.gametora.com/umamusume/supports/full/small/30171.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/haru-urara",
    "height": 140,
    "birthday": "2/27",
    "rlRecord": "0-5-7-101",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "No matter how many times she falls, this girl always picks herself back up!",
      "selfIntro": "I'm Haru Urara! I like carrots! Oh, and running too! ♪ I'm always working my hardest to take first place!",
      "ears": "Big words go in one ear and out the other",
      "tail": "She used to think spinning it would make her run faster",
      "strong": "Working as hard as possible",
      "weak": "Difficult kanji",
      "family": "She likes her mom's carrot rice the best",
      "secrets": [
        "Did you know? She can't say \"prestigious.\"",
        "Did you know? She's very good at catching dragonflies with her bare hands."
      ]
    }
  },
  "bamboo-memory": {
    "charId": 1053,
    "urlName": "bamboo-memory",
    "status": "playable",
    "colorMain": "#366965",
    "colorSub": "#2D2926",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1053.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1053_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1053.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1053.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/bamboo-memory-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/bamboo-memory-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30042.png",
      "https://media.gametora.com/umamusume/supports/full/small/30094.png",
      "https://media.gametora.com/umamusume/supports/full/small/30197.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/bamboo-memory",
    "height": 157,
    "birthday": "5/14",
    "rlRecord": "8-7-5-19",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Lookin' for some real competition! The hot-blooded disciplinary committee chair.",
      "selfIntro": "Hey, sup! I'm Bamboo Memory. I'm just as tough running the race track as I am running the disciplinary committee, so watch out!",
      "ears": "Nearly flop down when removing her hachimaki",
      "tail": "Does tail workouts every day",
      "strong": "Rising and sleeping early, making swift decisions!",
      "weak": "Chewing thoroughly before swallowing",
      "family": "Her father, extremely passionate about athletics, is her teacher and origin as an athlete",
      "secrets": [
        "Did you know? She's got the best forward somersault in the entire school.",
        "Did you know? She has exceptionally strong teeth."
      ]
    }
  },
  "biko-pegasus": {
    "charId": 1054,
    "urlName": "biko-pegasus",
    "status": "playable",
    "colorMain": "#E7396F",
    "colorSub": "#D162B8",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1054.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1054_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1054.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1054.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/biko-pegasus-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/biko-pegasus-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30020.png",
      "https://media.gametora.com/umamusume/supports/full/small/30132.png",
      "https://media.gametora.com/umamusume/supports/full/small/30315.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/biko-pegasus",
    "height": 144,
    "birthday": "2/8",
    "rlRecord": "4-6-2-15",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The flames of justice burn bright in her heart! Feel the heat of this hero!",
      "selfIntro": "Never fear! Biko Pegasus, defender of justice, is here! I leave my enemies in the dust with my blazing speed! I'm the true people's champion, putting a smile on every person's face!",
      "ears": "Always responds to a cry for help",
      "tail": "Tends to stomp on things when striking a hero pose",
      "strong": "Tree climbing",
      "weak": "Eating lots (unconsciously)",
      "family": "Sunday mornings are tokusatsu-watching time with the whole family!",
      "secrets": [
        "Did you know? She's concocted over ten different ways she'd deal with a bad guy entering her classroom.",
        "Did you know? She can pick up soft tofu with chopsticks without breaking it."
      ]
    }
  },
  "marvelous-sunday": {
    "charId": 1055,
    "urlName": "marvelous-sunday",
    "status": "playable",
    "colorMain": "#CA46B0",
    "colorSub": "#B52542",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1055.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1055_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1055.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1055.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/marvelous-sunday-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/marvelous-sunday-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30074.png",
      "https://media.gametora.com/umamusume/supports/full/small/30089.png",
      "https://media.gametora.com/umamusume/supports/full/small/30131.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/marvelous-sunday",
    "height": 145,
    "birthday": "5/31",
    "rlRecord": "10-2-1-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Marvelous! She'll change the world with her unbeatable spirit!",
      "selfIntro": "Hey, hey! It's Marvelous Sunday! I hope you'll join me on my mission to make the world just a little more marvelous wherever I go!",
      "ears": "Can distinguish between various marvelous sounds ☆",
      "tail": "Her tail's an antenna for seeking out marvelous finds ☆",
      "strong": "Listening to many people at once",
      "weak": "Coffee and tea",
      "family": "Has a close relationship with her grandmother; they go autumn leaf viewing together",
      "secrets": [
        "Did you know? She's super knowledgeable about ancient ruins.",
        "Did you know? She can tell the approximate time just by looking at the sun or stars."
      ]
    }
  },
  "matikanefukukitaru": {
    "charId": 1056,
    "urlName": "matikanefukukitaru",
    "status": "playable",
    "colorMain": "#3D89E9",
    "colorSub": "#F8A717",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1056.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1056_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1056.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1056.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/matikanefukukitaru-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/matikanefukukitaru-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30078.png",
      "https://media.gametora.com/umamusume/supports/full/small/30225.png",
      "https://media.gametora.com/umamusume/supports/full/small/30286.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/matikanefukukitaru",
    "height": 158,
    "birthday": "5/22",
    "rlRecord": "6-4-1-11",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Fortune be with me! This charm-tastic Umamusume loves fortune-telling.",
      "selfIntro": "Greetings! They call me Matikanefukukitaru! My unwavering faith in the great Shiraoki will bring abundant blessings into our lives. Available for divination day and night!",
      "ears": "Sometimes used as directional fortune-telling",
      "tail": "Completely stops moving when she's fortune-telling",
      "strong": "Fortune-telling",
      "weak": "Unlucky things",
      "family": "The talented older sister admires her little sister's bright personality",
      "secrets": [
        "Did you know? She holds an advanced rank in Japanese calligraphy.",
        "Did you know? Miss Nya the lucky cat and Daruman the hair tie were gifts from her grandmother."
      ]
    }
  },
  "mr-cb": {
    "charId": 1057,
    "urlName": "mr-cb",
    "status": "playable",
    "colorMain": "#6FC346",
    "colorSub": "#FBE122",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1057.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1057_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1057.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1057.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mr-cb-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mr-cb-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30097.png",
      "https://media.gametora.com/umamusume/supports/full/small/30312.png",
      "https://media.gametora.com/umamusume/supports/full/small/10078.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mr-cb",
    "height": 166,
    "birthday": "4/7",
    "rlRecord": "8-3-1-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Lives alone",
      "tagline": "Cheerful and free-spirited, nothing can hold her down!",
      "selfIntro": "There's a wind you'll only find while racing. It's a gentle tailwind, calm and true to itself. By the way, the name's Mr. C.B.—it's a pleasure.",
      "ears": "Can touch her ears with her feet",
      "tail": "Switches between different tail care treatments",
      "strong": "Writing poetry, meandering travels, poker",
      "weak": "Standing in a line, lies and flimsy excuses",
      "family": "Her parents pretty much eloped instead of having a wedding ceremony",
      "secrets": [
        "Did you know? She's not great with elevators.",
        "Did you know? She loves kabuki theater and goes to see it often."
      ]
    }
  },
  "meisho-doto": {
    "charId": 1058,
    "urlName": "meisho-doto",
    "status": "playable",
    "colorMain": "#46449B",
    "colorSub": "#D64388",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1058.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1058_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1058.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1058.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/meisho-doto-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/meisho-doto-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30079.png",
      "https://media.gametora.com/umamusume/supports/full/small/30230.png",
      "https://media.gametora.com/umamusume/supports/full/small/30304.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/meisho-doto",
    "height": 164,
    "birthday": "3/25",
    "rlRecord": "10-8-2-7",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "In order to change her outlook and herself, this pessimist gives it her all.",
      "selfIntro": "Hi! I-I'm Meisho Doto. I, uh... I... I hope someday I can have the confidence to... Uh... I e-endeavor to... Oh, d-dang, I keep tripping up...",
      "ears": "Often tremble slightly",
      "tail": "Gets tangled often because she fidgets with it when she worries",
      "strong": "Staying positive, enka",
      "weak": "Tongue twisters",
      "family": "As a family that's had to travel and move for work a lot, they're are all skilled in languages",
      "secrets": [
        "Did you know? She likes her food super spicy.",
        "Did you know? She can tell how a goat is feeling by looking into its eyes."
      ]
    }
  },
  "mejiro-dober": {
    "charId": 1059,
    "urlName": "mejiro-dober",
    "status": "playable",
    "colorMain": "#19B49E",
    "colorSub": "#6F3B42",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1059.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/105901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1059_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1059.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1059.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-dober-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-dober-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30041.png",
      "https://media.gametora.com/umamusume/supports/full/small/30174.png",
      "https://media.gametora.com/umamusume/supports/full/small/20018.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-dober",
    "height": 157,
    "birthday": "5/6",
    "rlRecord": "10-3-1-7",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "She wants to change! This Umamusume bears the scars of her past.",
      "selfIntro": "Yes, hello. I'm Mejiro Dober. I... plan to race in a way worthy of the Mejiro name.",
      "ears": "She tenses up at the sound of a man's voice",
      "tail": "Rather than luxury brands, she prefers accessories that best match her hair",
      "strong": "Knowledgeable about tea brands",
      "weak": "Men, thunder",
      "family": "Her father laments being banned from calling her \"Berry\"",
      "secrets": [
        "Did you know? Sketches for a manga about a girl and her fateful encounters are hidden deep within her drawer.",
        "Did you know? Her piano skills are on par with a kindergarten teacher."
      ]
    }
  },
  "nice-nature": {
    "charId": 1060,
    "urlName": "nice-nature",
    "status": "playable",
    "colorMain": "#28A959",
    "colorSub": "#B82720",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1060.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1060_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1060.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1060.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/nice-nature-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/nice-nature-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30054.png",
      "https://media.gametora.com/umamusume/supports/full/small/30138.png",
      "https://media.gametora.com/umamusume/supports/full/small/30239.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/nice-nature",
    "height": 157,
    "birthday": "4/16",
    "rlRecord": "7-6-8-20",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Don't expect much from her. This Umamusume is super cynical.",
      "selfIntro": "Hey. I'm Nice Nature. Haha, truth is, I don't really live up to people's expectations of me, but... that's cool too, you know? I prefer to take it easy.",
      "ears": "Always jerk a little anytime she hears \"Natie\"",
      "tail": "She secretly brushes it late at night",
      "strong": "Table tennis, finding new snacks",
      "weak": "Social media",
      "family": "Articles about her are displayed on the walls of her family's bar",
      "secrets": [
        "Did you know? She's an expert at using up leftovers in the fridge.",
        "Did you know? She's really good at making origami."
      ]
    }
  },
  "king-halo": {
    "charId": 1061,
    "urlName": "king-halo",
    "status": "playable",
    "colorMain": "#0E9451",
    "colorSub": "#1C57A5",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1061.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1061_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1061.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1061.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/king-halo-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/king-halo-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30056.png",
      "https://media.gametora.com/umamusume/supports/full/small/30170.png",
      "https://media.gametora.com/umamusume/supports/full/small/30285.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/king-halo",
    "height": 159,
    "birthday": "4/28",
    "rlRecord": "6-4-4-13",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Extremely haughty. Her pride extends to the heavens!",
      "selfIntro": "Ohoho! My name is King Halo. As a first-rate competitor, you can naturally expect great things from me. Rest assured, King Halo will be a household name soon enough.",
      "ears": "Uninterested in hearing anything that isn't first-rate",
      "tail": "Even her tail movements are first-rate",
      "strong": "Design and fashion",
      "weak": "Things unsuitable for a king, such as crowds and heat",
      "family": "Her mother is terrible at housework, so they have a full-time maid",
      "secrets": [
        "Did you know? She'll keep playing raffles until she wins or empties her wallet.",
        "Did you know? When watching TV dramas, she tends to criticize the characters out loud."
      ]
    }
  },
  "matikanetannhauser": {
    "charId": 1062,
    "urlName": "matikanetannhauser",
    "status": "playable",
    "colorMain": "#0f8dce",
    "colorSub": "#ee5b56",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1062.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1062_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1062.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1062.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/matikanetannhauser-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/matikanetannhauser-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30030.png",
      "https://media.gametora.com/umamusume/supports/full/small/30103.png",
      "https://media.gametora.com/umamusume/supports/full/small/30317.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/matikanetannhauser",
    "height": 155,
    "birthday": "5/7",
    "rlRecord": "8-2-2-20",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "This unpolished gem is loved by all. Today's her day!",
      "selfIntro": "Hi, hi, Matikanetannhauser here. I need to train as hard as I can to make sure I don't lose... Huh? Wait, there's no training today?!",
      "ears": "Able to hear distinct sounds even in noisy environments",
      "tail": "Always ends up slanted when she cuts it herself",
      "strong": "Tug-of-wars, giving romance tips (she says)",
      "weak": "Real spiders, tomato juice",
      "family": "A big banner is strung up across her family's restaurant when she visits home",
      "secrets": [
        "Did you know? She's currently on her third hat.",
        "Did you know? She has a unique sense for naming things."
      ]
    }
  },
  "ikuno-dictus": {
    "charId": 1063,
    "urlName": "ikuno-dictus",
    "status": "playable",
    "colorMain": "#49b73f",
    "colorSub": "#c6d1d5",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1063.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1063_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1063.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1063.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/ikuno-dictus-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/ikuno-dictus-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30063.png",
      "https://media.gametora.com/umamusume/supports/full/small/30099.png",
      "https://media.gametora.com/umamusume/supports/full/small/30143.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/ikuno-dictus",
    "height": 163,
    "birthday": "4/16",
    "rlRecord": "9-8-5-29",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Control freak. A skilled Umamusume who can adapt to anything.",
      "selfIntro": "Well met. I am Ikuno Dictus. Allow me to meet all of your management needs with my iron will.",
      "ears": "Always neatly trimmed to be completely even on both sides",
      "tail": "Sometimes uses it in place of a pointer",
      "strong": "Earning perfect attendance awards, splitting disposable chopsticks cleanly",
      "weak": "Gambling, taking selfies",
      "family": "Always put in charge of moderating family meetings",
      "secrets": [
        "Did you know? Her braid always has the same number of braids in it.",
        "Did you know? She's pretty messy when eating hamburgers."
      ]
    }
  },
  "mejiro-palmer": {
    "charId": 1064,
    "urlName": "mejiro-palmer",
    "status": "playable",
    "colorMain": "#27c79c",
    "colorSub": "#865432",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1064.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1064_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1064.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1064.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-palmer-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-palmer-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30027.png",
      "https://media.gametora.com/umamusume/supports/full/small/30115.png",
      "https://media.gametora.com/umamusume/supports/full/small/30154.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-palmer",
    "height": 160,
    "birthday": "3/21",
    "rlRecord": "9-5-2-22",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Let's have a good time! This Umamusume is upbeat and always there for friends.",
      "selfIntro": "I'm Mejiro Palmer! How ya doing? I'm always around if you need me, so don't be shy! ♪",
      "ears": "Can sense wind speed and direction",
      "tail": "Has a tendency to tickle people's legs",
      "strong": "Golf, digging holes",
      "weak": "Hurdles",
      "family": "Her father taught her how to golf, but her handicap is now lower than his",
      "secrets": [
        "Did you know? She writes down any slang she learns in her journal.",
        "Did you know? She's a strong proponent of using only the best sunscreen."
      ]
    }
  },
  "daitaku-helios": {
    "charId": 1065,
    "urlName": "daitaku-helios",
    "status": "playable",
    "colorMain": "#5b64d5",
    "colorSub": "#fbe247",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1065.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1065_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1065.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1065.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daitaku-helios-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daitaku-helios-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30071.png",
      "https://media.gametora.com/umamusume/supports/full/small/30116.png",
      "https://media.gametora.com/umamusume/supports/full/small/30155.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/daitaku-helios",
    "height": 156,
    "birthday": "4/10",
    "rlRecord": "10-6-1-18",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Good vibes only! For real, for real! No cap! ☆ Who's ready to party? This racer!",
      "selfIntro": "Wahey! Daitaku Helios in the hooouse! My running will have you vibing in no time! Now let me hear you shout! ☆",
      "ears": "They move around a ton on sunny days lol",
      "tail": "She and her friends make a heart shape with their tails when taking pics",
      "strong": "Outta this world at Old Maid, hype-inducing Umastagram filter expert",
      "weak": "Silence is sooo hard, but speaking formally is waaay harder",
      "family": "My parents always fall for it when I play dead haha",
      "secrets": [
        "Did you know? When she's bummed out, she gets clingy with her BFFs.",
        "Did you know? The longest she can sit seiza-style on her knees is only ten seconds."
      ]
    }
  },
  "twin-turbo": {
    "charId": 1066,
    "urlName": "twin-turbo",
    "status": "playable",
    "colorMain": "#1985d2",
    "colorSub": "#27b784",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1066.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1066_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1066.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1066.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/twin-turbo-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/twin-turbo-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30026.png",
      "https://media.gametora.com/umamusume/supports/full/small/30060.png",
      "https://media.gametora.com/umamusume/supports/full/small/30112.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/twin-turbo",
    "height": 146,
    "birthday": "4/13",
    "rlRecord": "6-2-0-27",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Turbo boost! This wild charger knows no limits!",
      "selfIntro": "Twin Turbo here about to take first place! Let's go! Turbo booost!",
      "ears": "Twitch with joy the more she's backed into a corner",
      "tail": "Lacking composure, her tail constantly moves to and fro",
      "strong": "Busting through any and all limits",
      "weak": "Japanese kanji",
      "family": "After seeing their daughter struggle with a weak constitution, they think of her going overboard as a sign of growth",
      "secrets": [
        "Did you know? She's great at moonwalking.",
        "Did you know? When she uses eye drops, she opens her mouth for some reason."
      ]
    }
  },
  "satono-diamond": {
    "charId": 1067,
    "urlName": "satono-diamond",
    "status": "playable",
    "colorMain": "#94bf01",
    "colorSub": "#f9eb39",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1067.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1067_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1067.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1067.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/satono-diamond-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/satono-diamond-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30029.png",
      "https://media.gametora.com/umamusume/supports/full/small/30088.png",
      "https://media.gametora.com/umamusume/supports/full/small/30179.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/satono-diamond",
    "height": 158,
    "birthday": "1/30",
    "rlRecord": "8-1-3-6",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Possesses a will harder than diamonds! She can handle any jinx!",
      "selfIntro": "My name is Satono Diamond. There's no such thing as fate. I intend to race my way into a bright shining future of my own making!",
      "ears": "Always have a glossy sheen to them",
      "tail": "Perfect to the touch (according to Kitasan Black)",
      "strong": "Never forgetting plans, claw machines",
      "weak": "Rain, walking through crowds",
      "family": "Her father is a prominent businessman known for his philanthropic contributions to the racing world",
      "secrets": [
        "Did you know? Her most prized possession is the jukebox her father gave her.",
        "Did you know? She's not very good at slurping up ramen noodles."
      ]
    }
  },
  "kitasan-black": {
    "charId": 1068,
    "urlName": "kitasan-black",
    "status": "playable",
    "colorMain": "#5a6065",
    "colorSub": "#fc6d31",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1068.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1068_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1068.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1068.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/kitasan-black-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/kitasan-black-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30028.png",
      "https://media.gametora.com/umamusume/supports/full/small/30180.png",
      "https://media.gametora.com/umamusume/supports/full/small/30189.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/kitasan-black",
    "height": 162,
    "birthday": "3/10",
    "rlRecord": "12-2-4-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Her smile brightens the room. A festival-loving bucket of sunshine.",
      "selfIntro": "I'm Kitasan Black. I always do my best to create a festive atmosphere that everyone can enjoy when I race!",
      "ears": "Excellent sense of pitch",
      "tail": "Even her tail can carry a heavy weight",
      "strong": "Giving massages",
      "weak": "Turning a blind eye",
      "family": "Including her father's pupils, her family home houses thirty people",
      "secrets": [
        "Did you know? She usually falls in love with things at first sight.",
        "Did you know? Once she starts eating candy, she can't stop."
      ]
    }
  },
  "sakura-chiyono-o": {
    "charId": 1069,
    "urlName": "sakura-chiyono-o",
    "status": "playable",
    "colorMain": "#f9879d",
    "colorSub": "#f7dde2",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1069.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/106901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1069_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1069.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1069.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-chiyono-o-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-chiyono-o-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30038.png",
      "https://media.gametora.com/umamusume/supports/full/small/30109.png",
      "https://media.gametora.com/umamusume/supports/full/small/30300.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sakura-chiyono-o",
    "height": 156,
    "birthday": "2/19",
    "rlRecord": "5-1-1-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Follow your dreams! This Umamusume is honest and hardworking.",
      "selfIntro": "I-I'm Sakura Chiyono O! My dream is to stand on the same stage as my hero! And I will make my dreams blossom!",
      "ears": "Quiver whenever she thinks of a good saying or proverb",
      "tail": "She treats it with the same oil that Maruzensky uses",
      "strong": "Making Japanese sweets, straightening up",
      "weak": "Cars, planes, etc. (motion sickness)",
      "family": "Her family often eats dinner around a big hot pot",
      "secrets": [
        "Did you know? Red cars always get her attention.",
        "Did you know? She's fine with wasabi but can't handle spicy mustard."
      ]
    }
  },
  "sirius-symboli": {
    "charId": 1070,
    "urlName": "sirius-symboli",
    "status": "playable",
    "colorMain": "#248379",
    "colorSub": "#e3628c",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1070.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1070_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1070.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1070.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sirius-symboli-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sirius-symboli-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30091.png",
      "https://media.gametora.com/umamusume/supports/full/small/20038.png",
      "https://media.gametora.com/umamusume/supports/full/small/10071.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sirius-symboli",
    "height": 167,
    "birthday": "3/26",
    "rlRecord": "4-4-2-16",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "She's gonna be the biggest star in the world! A charismatic Umamusume of great ambitions.",
      "selfIntro": "Sirius Symboli, ready to go! There's no room for complaining in a race. Just keep silent and watch—I'm gonna win and prove that I'm the greatest in the world.",
      "ears": "Needs earplugs to sleep",
      "tail": "Makes a disheveled mess of her tail when irritated",
      "strong": "Savate, training dogs",
      "weak": "Meaningless small talk, flattery, puns",
      "family": "Her father insisted on her home tutors changing daily",
      "secrets": [
        "Did you know? She has a pilot license.",
        "Did you know? She has several favorite pool halls, both inside and outside Japan."
      ]
    }
  },
  "mejiro-ardan": {
    "charId": 1071,
    "urlName": "mejiro-ardan",
    "status": "playable",
    "colorMain": "#28baa5",
    "colorSub": "#bfe4eb",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1071.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1071_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1071.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1071.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-ardan-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-ardan-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30119.png",
      "https://media.gametora.com/umamusume/supports/full/small/30234.png",
      "https://media.gametora.com/umamusume/supports/full/small/20034.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-ardan",
    "height": 162,
    "birthday": "3/28",
    "rlRecord": "4-3-2-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "She wants to shine bright, no matter how briefly! This well-to-do girl has legs of glass.",
      "selfIntro": "A pleasure. I'm Mejiro Ardan. My legs may be fragile, but I want to shine brightly on the track, even if only for a moment.",
      "ears": "Flip down at the sound of glass breaking",
      "tail": "Loves to use custom-made organic treatments",
      "strong": "Wrapping the perfect bandage",
      "weak": "Fighting, arguing, cherries",
      "family": "Her mother wants to invite all her academy friends to visit",
      "secrets": [
        "Did you know? She loves looking through bright and colorful sales flyers.",
        "Did you know? She can spend hours and hours staring into a kaleidoscope."
      ]
    }
  },
  "yaeno-muteki": {
    "charId": 1072,
    "urlName": "yaeno-muteki",
    "status": "playable",
    "colorMain": "#da483a",
    "colorSub": "#ffda93",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1072.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1072_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1072.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1072.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/yaeno-muteki-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/yaeno-muteki-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30032.png",
      "https://media.gametora.com/umamusume/supports/full/small/30120.png",
      "https://media.gametora.com/umamusume/supports/full/small/20074.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/yaeno-muteki",
    "height": 159,
    "birthday": "4/11",
    "rlRecord": "8-4-3-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "She runs with the dignity of a warrior. This Umamusume is rough and rugged.",
      "selfIntro": "I am Yaeno Muteki. As a student of the Kongo Yaegaki style, I am always in search of honorable opponents with whom to race. Let us fight fair and square!",
      "ears": "Turn ever so slightly red upon hearing a cute voice",
      "tail": "Strong enough to knock down incoming projectiles",
      "strong": "Sewing, wiping floors",
      "weak": "Kneeling, eating on the street",
      "family": "Always gives her grandfather a shoulder massage when she visits home",
      "secrets": [
        "Did you know? When she's agitated, it really shows in her handwriting.",
        "Did you know? She can't watch movies about animals, because just watching the trailer for one makes her cry."
      ]
    }
  },
  "tsurumaru-tsuyoshi": {
    "charId": 1073,
    "urlName": "tsurumaru-tsuyoshi",
    "status": "playable",
    "colorMain": "#8F4DAC",
    "colorSub": "#F5CD47",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1073.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1073_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1073.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1073.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tsurumaru-tsuyoshi-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tsurumaru-tsuyoshi-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30169.png",
      "https://media.gametora.com/umamusume/supports/full/small/20052.png",
      "https://media.gametora.com/umamusume/supports/full/small/10081.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tsurumaru-tsuyoshi",
    "height": 160,
    "birthday": "4/6",
    "rlRecord": "5-0-1-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Dreams of the Triple Crown! Always gives 110%! Knows no limits!",
      "selfIntro": "Tsurumaru Tsuyoshi here! I've always dreamed of winning the Triple Crown, and now I'm going all out to—cough, cough! I-I'm all right, just choked on air. Really, never felt better!",
      "ears": "Sways happily with a little bounce when someone relies on her",
      "tail": "If she doesn't dry it right after washing, she'll catch a cold",
      "strong": "Developing original smoothies",
      "weak": "The smell of medicated patches, low atmospheric pressure, 'strict bed rest'",
      "family": "Often sends care packages of fruit",
      "secrets": [
        "Did you know? She's secretly proud of the fact that people often ask her for directions.",
        "Did you know? She spends quite a lot of time fixing her white bangs every morning."
      ]
    }
  },
  "mejiro-bright": {
    "charId": 1074,
    "urlName": "mejiro-bright",
    "status": "playable",
    "colorMain": "#45C5C1",
    "colorSub": "#9F5F54",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1074.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1074_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1074.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1074.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-bright-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-bright-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30087.png",
      "https://media.gametora.com/umamusume/supports/full/small/30244.png",
      "https://media.gametora.com/umamusume/supports/full/small/10076.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-bright",
    "height": 157,
    "birthday": "4/19",
    "rlRecord": "8-8-3-6",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Hard determination wins at a slow pace! A lady of leisure.",
      "selfIntro": "...Oh? Is it time for self-introductions already? Teehee! My name is Mejiro Bright, and I will strive to live up to the Mejiro family name.",
      "ears": "A good ear cleaning puts her right to sleep",
      "tail": "Doesn't bother her when she's sitting on it",
      "strong": "Making doll clothes",
      "weak": "Eating ice cream before it melts",
      "family": "When the holidays roll around, her entire family is there to welcome her home",
      "secrets": [
        "Did you know? She loves to watch trains go by.",
        "Did you know? She wants to give solo travel a try one day."
      ]
    }
  },
  "daring-tact": {
    "charId": 1075,
    "urlName": "daring-tact",
    "status": "upcoming",
    "colorMain": "#79c6db",
    "colorSub": "#6c5953",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1075.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1075_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1075.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1075.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daring-tact-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daring-tact-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30248.png",
      "https://media.gametora.com/umamusume/supports/full/small/30293.png",
      "https://media.gametora.com/umamusume/supports/full/small/10120.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/daring-tact",
    "height": 158,
    "birthday": "4/15",
    "rlRecord": "5-1-3-4",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A pure, innocent child of Mother Nature",
      "selfIntro": "I'm Daring Tact. For the sake of my hometown that raised me so strictly yet warmly... my dream is big: to 'become an Umamusume who goes down in history!'",
      "ears": "Can distinguish the subtle calls of insects and animals",
      "tail": "Sometimes has leaves stuck to them",
      "strong": "Drawing illustrations of animals and plants that capture their essence",
      "weak": "Artificial sweeteners, managing social media accounts",
      "family": "Both father and daughter love the bird paintings her mother draws",
      "secrets": [
        "Secretly tapes a sheet of calligraphy paper with her dream written on it to the ceiling above her bed.",
        "Secretly, little birds gather around her when she plays her handmade wooden flute."
      ]
    }
  },
  "sakura-laurel": {
    "charId": 1076,
    "urlName": "sakura-laurel",
    "status": "playable",
    "colorMain": "#f0638a",
    "colorSub": "#fecdc9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1076.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1076_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1076.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1076.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-laurel-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-laurel-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30125.png",
      "https://media.gametora.com/umamusume/supports/full/small/30142.png",
      "https://media.gametora.com/umamusume/supports/full/small/20080.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sakura-laurel",
    "height": 162,
    "birthday": "5/8",
    "rlRecord": "9-5-4-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Calm yet persistent. Winter passes, the sakura bloom.",
      "selfIntro": "My name is Sakura Laurel, and I'm aiming for the top. In other words, the Prix de l'Arc de Triomphe! Hehe, while it may be just a dream for now, someday... I'll make sure it comes true.",
      "ears": "Her spine and ears straighten when she hears a trumpet",
      "tail": "Has a very fluffy tail, same as her mother",
      "strong": "Eating salad like it's wanko soba",
      "weak": "The moment the plane takes off (everything else is fine)",
      "family": "Learned how to make omelets and galettes directly from her father",
      "secrets": [
        "Did you know? She's studied French long enough to tour the country on her own.",
        "Did you know? She's actually a connoisseur of grilling meat."
      ]
    }
  },
  "narita-top-road": {
    "charId": 1077,
    "urlName": "narita-top-road",
    "status": "playable",
    "colorMain": "#ea5bc0",
    "colorSub": "#8f3d7d",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1077.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1077_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1077.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1077.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/narita-top-road-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/narita-top-road-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30086.png",
      "https://media.gametora.com/umamusume/supports/full/small/20053.png",
      "https://media.gametora.com/umamusume/supports/full/small/10077.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/narita-top-road",
    "height": 166,
    "birthday": "4/4",
    "rlRecord": "8-6-8-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "An energetic honor student! ...But also kind of a supporting character?",
      "selfIntro": "Hi, I'm Narita Top Road! I'm so thankful to all the people rooting for me. I'll do everything I can to make them proud!",
      "ears": "Once worked as an ear model",
      "tail": "Worries about it getting a little frizzy in the humidity",
      "strong": "Super long passes in soccer, making flashcards",
      "weak": "Cats, crows",
      "family": "She gets her sharp glare when angry from her father",
      "secrets": [
        "Did you know? Her face only resembles her father's when she's angry.",
        "Did you know? She challenges herself to jump over basically every puddle."
      ]
    }
  },
  "yamanin-zephyr": {
    "charId": 1078,
    "urlName": "yamanin-zephyr",
    "status": "playable",
    "colorMain": "#5192C1",
    "colorSub": "#AE4544",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1078.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1078_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1078.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1078.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/yamanin-zephyr-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/yamanin-zephyr-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30126.png",
      "https://media.gametora.com/umamusume/supports/full/small/30196.png",
      "https://media.gametora.com/umamusume/supports/full/small/10086.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/yamanin-zephyr",
    "height": 154,
    "birthday": "5/27",
    "rlRecord": "8-5-2-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Though she be gentle as a zephyr, in her soul howls a gale.",
      "selfIntro": "I'm Yamanin Zephyr... My goal is to be like the wind... running faster and more freely than anything. That's what I aspire to be.",
      "ears": "Butterflies and small creatures like perching on them",
      "tail": "Prefers to let it dry naturally",
      "strong": "Wind instruments, flying kites, song and dance improv",
      "weak": "AC units",
      "family": "Her house back home is famous for being a whimsical dwelling for fairies",
      "secrets": [
        "Did you know? She's quite good at playing the trumpet.",
        "Did you know? She's friends with a super popular Umamusume actress."
      ]
    }
  },
  "furioso": {
    "charId": 1079,
    "urlName": "furioso",
    "status": "upcoming",
    "colorMain": "#3f54bf",
    "colorSub": "#dd3543",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1079.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/107901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1079_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1079.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1079.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/furioso-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/furioso-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/furioso",
    "height": 161,
    "birthday": "5/1",
    "rlRecord": "11-14-2-12",
    "lore": {
      "class": "Senior Division",
      "dorm": "Lives alone",
      "tagline": "Unwavering love for Funabashi. A quiet transfer student from the countryside",
      "selfIntro": "I'm Furioso. I'm not from the central circuit—I'm a special exchange student from Funabashi. I will definitely prove it... the strength of Funabashi.",
      "ears": "Sways happily when she hears the sound of waves or feels the sea breeze",
      "tail": "When she's about to give in to emotion, she slaps her legs to scold herself",
      "strong": "Giving tours of Funabashi (with a handmade map)",
      "weak": "Jellyfish",
      "family": "The family's birthday cake is always a pear tart",
      "secrets": [
        "Secretly, she can tell if a carrot is from Funabashi or not with just one bite.",
        "Secretly, she's started talking to her pet crayfish more often since living alone."
      ]
    }
  },
  "transcend": {
    "charId": 1080,
    "urlName": "transcend",
    "status": "playable",
    "colorMain": "#13a9b0",
    "colorSub": "#f8475f",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1080.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1080_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1080.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1080.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/transcend-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/transcend-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30249.png",
      "https://media.gametora.com/umamusume/supports/full/small/10125.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/transcend",
    "height": 164,
    "birthday": "3/9",
    "rlRecord": "10-5-1-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Wants a thrill! An info broker seeking the unknown",
      "selfIntro": "So yeah, nice to meet ya, Trainer-chan! Let's go find something super thrilling and exciting together!",
      "ears": "Supersonic hearing!",
      "tail": "Tends to use it as a test subject for new tail care products",
      "strong": "Video editing, chopstick skills, cat's cradle",
      "weak": "Predictable outcomes, bubblegum",
      "family": "Deliberately doesn't follow her parents on social media",
      "secrets": [
        "Secretly the champion of the Ritto Dorm staring contest.",
        "Secretly finds the smell of New Polytrack kind of addictive and likes it."
      ]
    }
  },
  "espoir-city": {
    "charId": 1081,
    "urlName": "espoir-city",
    "status": "upcoming",
    "colorMain": "#d93842",
    "colorSub": "#293aab",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1081.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1081_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1081.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1081.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/espoir-city-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/espoir-city-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30222.png",
      "https://media.gametora.com/umamusume/supports/full/small/30251.png",
      "https://media.gametora.com/umamusume/supports/full/small/10110.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/espoir-city",
    "height": 153,
    "birthday": "4/22",
    "rlRecord": "17-10-3-10",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Don't underestimate me! A yappy, rebellious girl",
      "selfIntro": "I'm Espoir City! Bring on the races! I'll make 'em all gasp for air... Hey, bastard! Don't pat my head!",
      "ears": "Took a whole month to work up the nerve to get her first ear piercing",
      "tail": "Gives it a quick brush with Rickey's comb (good luck charm included!)",
      "strong": "Tidying up her room, dice stacking",
      "weak": "Personality quizzes, static electricity",
      "family": "At her younger brother's sports day, her family's cheering is the loudest of all",
      "secrets": [
        "Actually, she's not good with popping candy.",
        "Actually, whenever she sees snacks with prize-draw tickets, she can't help buying them."
      ]
    }
  },
  "north-flight": {
    "charId": 1082,
    "urlName": "north-flight",
    "status": "playable",
    "colorMain": "#ca3b61",
    "colorSub": "#32b5d6",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1082.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1082_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1082.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1082.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/north-flight-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/north-flight-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30185.png",
      "https://media.gametora.com/umamusume/supports/full/small/20081.png",
      "https://media.gametora.com/umamusume/supports/full/small/10102.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/north-flight",
    "height": 156,
    "birthday": "4/12",
    "rlRecord": "8-2-0-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Radiance is something you polish! A sparkling fashionista",
      "selfIntro": "Yes, I'm North Flight! Outfits, makeup, accessories, and tireless effort—please watch the radiance I've polished with everything I have!",
      "ears": "Keeps her circulation good with careful ear massages",
      "tail": "Has several different styling patterns for it",
      "strong": "Fashion coordination, yoga, Memory (matching card game)",
      "weak": "Foot massages",
      "family": "Her whole family is close with her older sister",
      "secrets": [
        "Actually, she's also interested in becoming a glass artisan.",
        "Actually, before meeting her \"big sis,\" she was pretty bad at being spoiled."
      ]
    }
  },
  "symboli-kris-s": {
    "charId": 1083,
    "urlName": "symboli-kris-s",
    "status": "playable",
    "colorMain": "#12762f",
    "colorSub": "#292d45",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1083.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1083_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1083.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1083.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/symboli-kris-s-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/symboli-kris-s-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30118.png",
      "https://media.gametora.com/umamusume/supports/full/small/30136.png",
      "https://media.gametora.com/umamusume/supports/full/small/30220.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/symboli-kris-s",
    "height": 170,
    "birthday": "1/21",
    "rlRecord": "8-2-4-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Overseas-born. Taciturn. Mission-driven.",
      "selfIntro": "...Symboli Kris S here. I owe the Symboli family a debt. As one of its members, I will fulfill both my own goals and carry out the missions I'm given.",
      "ears": "Keeps Umamusume with similar ears in her sights",
      "tail": "Scrubs it thoroughly with a special shampoo",
      "strong": "Making protein drinks",
      "weak": "Walking around barefoot",
      "family": "The entire family drinks black coffee for breakfast",
      "secrets": [
        "Did you know? She somehow ends up squinting in every picture of her."
      ]
    }
  },
  "tanino-gimlet": {
    "charId": 1084,
    "urlName": "tanino-gimlet",
    "status": "playable",
    "colorMain": "#dab610",
    "colorSub": "#173061",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1084.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1084_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1084.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1084.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tanino-gimlet-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tanino-gimlet-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30145.png",
      "https://media.gametora.com/umamusume/supports/full/small/30165.png",
      "https://media.gametora.com/umamusume/supports/full/small/20072.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tanino-gimlet",
    "height": 166,
    "birthday": "5/4",
    "rlRecord": "5-1-2-0",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Let my aesthetic overwhelm you! The embodiment of aesthetically divine destruction.",
      "selfIntro": "The name's Tanino Gimlet! I'm here to find the most ideal version of myself. Life's too short to live as a pale imitation! So kick down the walls, smash them to pieces, and run for Valhalla!",
      "ears": "Who can sing my praises better than I? (Ignoring the interviewer)",
      "tail": "Fight preconception! Raise the nation! (Trying to smash a fence with her tail)",
      "strong": "Mythology, philosophy, pronouncing \"v\" words, DIY",
      "weak": "Following established plans, soft-boiled eggs, apples",
      "family": "The nameplate in front of their house is made from recycled bits of destroyed fence (Mom's handiwork)",
      "secrets": [
        "Did you know? She's great at DIY carpentry... or as she describes it, her \"ritual to guide lingering spirits to the dawn.\""
      ]
    }
  },
  "daiichi-ruby": {
    "charId": 1085,
    "urlName": "daiichi-ruby",
    "status": "playable",
    "colorMain": "#d2445d",
    "colorSub": "#6946a9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1085.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1085_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1085.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1085.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daiichi-ruby-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daiichi-ruby-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30114.png",
      "https://media.gametora.com/umamusume/supports/full/small/30270.png",
      "https://media.gametora.com/umamusume/supports/full/small/10079.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/daiichi-ruby",
    "height": 141,
    "birthday": "4/15",
    "rlRecord": "6-6-1-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Victory is an inevitability with this scion of a glorious house.",
      "selfIntro": "Greetings. I am Daiichi Ruby. To be ever supreme is the duty of our house. With this calling as my guide, I shall go forth, undaunted.",
      "ears": "Sometimes perk up when she hears music",
      "tail": "The ends curl naturally into a noble style",
      "strong": "Writing with a fountain pen, chess",
      "weak": "Sun-showers, clothes that don't fit",
      "family": "Has photos of her mother and grandmother up in her room",
      "secrets": [
        "Did you know? Her dog Sapphy is said to be \"like THE cutest no cap.\"",
        "Did you know? Her hair ribbon costs as much as a school uniform."
      ]
    }
  },
  "mejiro-ramonu": {
    "charId": 1086,
    "urlName": "mejiro-ramonu",
    "status": "playable",
    "colorMain": "#4bb6af",
    "colorSub": "#3c5161",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1086.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1086_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1086.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1086.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-ramonu-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/mejiro-ramonu-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30134.png",
      "https://media.gametora.com/umamusume/supports/full/small/30175.png",
      "https://media.gametora.com/umamusume/supports/full/small/20083.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mejiro-ramonu",
    "height": 165,
    "birthday": "4/9",
    "rlRecord": "9-0-0-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "A bewitching flower with an unconditional love for racing, blooming in outstanding heights.",
      "selfIntro": "You wish to know about me? Then step onto the turf. There, you will learn all there is to know about Mejiro Ramonu.",
      "ears": "Has her massages done all the way to the tips of her ears",
      "tail": "Always a smooth, streamlined flow",
      "strong": "Oil painting, yoga, having her photo taken",
      "weak": "Artificial flowers, microwaves",
      "family": "The wintersweet planted in their garden is a family favorite",
      "secrets": [
        "Did you know? She always carries a pair of vintage glasses."
      ]
    }
  },
  "aston-machan": {
    "charId": 1087,
    "urlName": "aston-machan",
    "status": "playable",
    "colorMain": "#CF4436",
    "colorSub": "#E1DCCB",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1087.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1087_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1087.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1087.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/aston-machan-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/aston-machan-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30149.png",
      "https://media.gametora.com/umamusume/supports/full/small/30296.png",
      "https://media.gametora.com/umamusume/supports/full/small/20055.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/aston-machan",
    "height": 152,
    "birthday": "3/5",
    "rlRecord": "5-2-0-4",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Up-and-coming mascot. An ephemeral mystery.",
      "selfIntro": "I'm Machan. Aston Machan. One day, I'll be a mascot worthy of the world, so keep your eyes steady on me.",
      "ears": "Loses earrings often; this is her ninth one",
      "tail": "Looking for a style that'll look cute when her mascot goods are mass-produced",
      "strong": "Observing the natural world, darts",
      "weak": "Whistling",
      "family": "It was her job to carry her napping mother from the sofa to the bed",
      "secrets": [
        "Did you know? She's great at doing impressions, but she'll rarely demonstrate.",
        "Did you know? She secretly enjoys hearing about her younger sister's surprisingly complicated love life."
      ]
    }
  },
  "satono-crown": {
    "charId": 1088,
    "urlName": "satono-crown",
    "status": "playable",
    "colorMain": "#21713A",
    "colorSub": "#F3F19D",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1088.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1088_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1088.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1088.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/satono-crown-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/satono-crown-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/satono-crown",
    "height": 163,
    "birthday": "3/10",
    "rlRecord": "7-1-1-11",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "The magician of the turf! A reliable elite big sister",
      "selfIntro": "I'm Satono Crown. I will definitely bring the crown to Satono. To do that, I'll make every possible preparation and turn even adversity into my strength! Look forward to it!",
      "ears": "Has a habit of clenching them tight at the crucial moment",
      "tail": "Orders products favored by Satono-affiliated hotels",
      "strong": "Magic tricks (especially large-scale ones), multitasking",
      "weak": "Midsummer sunlight, days off with no plans",
      "family": "They share even trivial everyday stories with each other on social media",
      "secrets": [
        "Did you know? She likes collecting rain boots."
      ]
    }
  },
  "cheval-grand": {
    "charId": 1089,
    "urlName": "cheval-grand",
    "status": "playable",
    "colorMain": "#64C3C1",
    "colorSub": "#1E3872",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1089.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/108901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1089_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1089.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1089.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/cheval-grand-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/cheval-grand-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30193.png",
      "https://media.gametora.com/umamusume/supports/full/small/10105.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/cheval-grand",
    "height": 160,
    "birthday": "3/14",
    "rlRecord": "7-7-7-12",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Ambition held within a shy heart. Aiming to become a great Umamusume",
      "selfIntro": "...I'm Cheval Grand. ...Um, I know I'm aiming way above my station. But... someday—a g-great... no, I'll do my best.",
      "ears": "When she's alone, she takes off her hat to let them catch the breeze",
      "tail": "Her younger sister used to braid it without asking all the time",
      "strong": "Sea fishing, baseball, passing the time alone",
      "weak": "Self-introductions, weight management",
      "family": "For family trips abroad, they take turns deciding the destination",
      "secrets": [
        "Did you know? She calls her childhood friend in Australia whenever something good happens."
      ]
    }
  },
  "verxina": {
    "charId": 1090,
    "urlName": "verxina",
    "status": "playable",
    "colorMain": "#4747cc",
    "colorSub": "#84c6e7",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1090.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1090_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1090.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1090.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/verxina-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/verxina-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30205.png",
      "https://media.gametora.com/umamusume/supports/full/small/20070.png",
      "https://media.gametora.com/umamusume/supports/full/small/10097.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/verxina",
    "height": 158,
    "birthday": "3/5",
    "rlRecord": "5-5-2-9",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Toward the throne of \"Queen\" befitting her. A competitive celebrity Umamusume",
      "selfIntro": "I am Verxina. Until the day I break through everything and become Queen, I refuse to let myself be discouraged.",
      "ears": "Can tell which family member threw the ball just by the sound of it hitting the mitt",
      "tail": "When she was little, her mother often combed it for her",
      "strong": "Kickboxing, baseball, backflips",
      "weak": "Silver dragees, hard-boiled eggs",
      "family": "Tends to have heart-to-heart talks while playing catch",
      "secrets": [
        "Actually, she's a master at getting rid of bugs.",
        "Actually, she's not good with dry, crumbly foods."
      ]
    }
  },
  "vivlos": {
    "charId": 1091,
    "urlName": "vivlos",
    "status": "playable",
    "colorMain": "#404fb1",
    "colorSub": "#84d4e3",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1091.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1091_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1091.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1091.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/vivlos-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/vivlos-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30177.png",
      "https://media.gametora.com/umamusume/supports/full/small/30192.png",
      "https://media.gametora.com/umamusume/supports/full/small/30206.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/vivlos",
    "height": 156,
    "birthday": "4/9",
    "rlRecord": "4-6-0-7",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A natural at being spoiled, with dreams reaching far across the sea",
      "selfIntro": "I'm Vivlos! Someday, I'm definitely gonna run a glamorous celebrity race in sparkling Dubai♪ Come with me! I've already decided♪",
      "ears": "When she wants to be spoiled, they can't help fluttering back and forth",
      "tail": "Uses conditioner favored by celebrities",
      "strong": "Resistant to the cold, baseball, pretending to be a celebrity",
      "weak": "Loud noises, cleaning",
      "family": "Whenever the whole family gets together, they always have Dad's Salisbury steak",
      "secrets": [
        "Secretly has about 20 variations of \"Please? ♡\"",
        "Secretly practices acting spoiled for the day she grows taller than her older sisters."
      ]
    }
  },
  "dantsu-flame": {
    "charId": 1092,
    "urlName": "dantsu-flame",
    "status": "playable",
    "colorMain": "#e97d97",
    "colorSub": "#119d76",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1092.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1092_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1092.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1092.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/dantsu-flame-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/dantsu-flame-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30209.png",
      "https://media.gametora.com/umamusume/supports/full/small/30269.png",
      "https://media.gametora.com/umamusume/supports/full/small/30325.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/dantsu-flame",
    "height": 163,
    "birthday": "4/19",
    "rlRecord": "6-6-0-14",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Good-natured! The adorably round, easily pushed-around type",
      "selfIntro": "I'm Dantsu Flame. Come on, come on, don't fight. Let's eat something sweet and do our best, you know?",
      "ears": "Spent 3 days agonizing over the color of her ear covers",
      "tail": "Twitch and bounce when she hears ghost stories",
      "strong": "100% accuracy rate on guessing \"Did you change your hairstyle a little?\"",
      "weak": "Choosing clothes for herself",
      "family": "Everyone in her family packs for moving at a professional speed",
      "secrets": [
        "Secretly always carries her own stash of grated cheese.",
        "Secretly nicknamed \"Dantsu-sensei\" by the little kids in the neighborhood."
      ]
    }
  },
  "ks-miracle": {
    "charId": 1093,
    "urlName": "ksmiracle",
    "status": "playable",
    "colorMain": "#85aae1",
    "colorSub": "#ebd64a",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1093.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1093_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1093.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1093.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/ksmiracle-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/ksmiracle-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30130.png",
      "https://media.gametora.com/umamusume/supports/full/small/30195.png",
      "https://media.gametora.com/umamusume/supports/full/small/20051.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/ksmiracle",
    "height": 156,
    "birthday": "3/16",
    "rlRecord": "5-2-1-2",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "From kindness, miracles are born. A kindhearted, calm Umamusume.",
      "selfIntro": "...I'm K.S.Miracle. I vow to bring forth a miracle, for everyone who gave me the opportunity to live.",
      "ears": "Sways slightly when she hears laughter",
      "tail": "Smells like soap",
      "strong": "Giving directions, playing by ear",
      "weak": "Overly strong seasoning, the sound of sirens",
      "family": "Becomes just a little more talkative when speaking with her parents",
      "secrets": [
        "Did you know? Many of her belongings feature a swan motif due to her favorite picture book.",
        "Did you know? She talks very loudly in her sleep."
      ]
    }
  },
  "jungle-pocket": {
    "charId": 1094,
    "urlName": "jungle-pocket",
    "status": "playable",
    "colorMain": "#6ac43c",
    "colorSub": "#e6d734",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1094.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1094_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1094.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1094.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/jungle-pocket-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/jungle-pocket-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30147.png",
      "https://media.gametora.com/umamusume/supports/full/small/30158.png",
      "https://media.gametora.com/umamusume/supports/full/small/30203.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/jungle-pocket",
    "height": 158,
    "birthday": "5/7",
    "rlRecord": "5-3-2-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Full speed ahead to the very top! A delinquent graced with flawless charisma.",
      "selfIntro": "I'm Jungle Pocket. If it's a race you want, it's a race you'll get. Not that you'll be taking the top spot from me anytime soon.",
      "ears": "For some reason, little birds occasionally perch on them",
      "tail": "Tends to wag furiously in front of Fuji Kiseki",
      "strong": "Huddles, tree climbing, being the first to sing at karaoke!",
      "weak": "Gloomy stories, mint candies",
      "family": "Can't accept that her older brother is surprisingly popular",
      "secrets": [
        "Did you know? She starts licking her lips whenever she gets excited."
      ]
    }
  },
  "believe": {
    "charId": 1095,
    "urlName": "believe",
    "status": "upcoming",
    "colorMain": "#4baece",
    "colorSub": "#c63663",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1095.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1095_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1095.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1095.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/believe-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/believe-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30327.png",
      "https://media.gametora.com/umamusume/supports/full/small/10150.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/believe",
    "height": 156,
    "birthday": "4/26",
    "rlRecord": "10-3-5-10",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "\"Fastest\" is the pinnacle of craft. A steadfast, artisan Umamusume",
      "selfIntro": "I'm Believe. I hope to do a good job. ...Please take care of me.",
      "ears": "Relies on sound as well when mixing mortar",
      "tail": "Her grooming brush is a masterpiece by a master craftsman known only to those in the know",
      "strong": "Threading a needle, belaying",
      "weak": "Stories where dogs suffer a sad fate",
      "family": "The pillars at her grandparents' house still have the height-measuring marks",
      "secrets": [
        "Secretly often listens to the radio to study English conversation.",
        "Secretly belongs to the local mountain climbing club."
      ]
    }
  },
  "no-reason": {
    "charId": 1096,
    "urlName": "no-reason",
    "status": "upcoming",
    "colorMain": "#cb243e",
    "colorSub": "#9ad2f5",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1096.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1096_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1096.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1096.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/no-reason-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/no-reason-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30200.png",
      "https://media.gametora.com/umamusume/supports/full/small/30324.png",
      "https://media.gametora.com/umamusume/supports/full/small/10117.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/no-reason",
    "height": 160,
    "birthday": "6/4",
    "rlRecord": "3-1-0-8",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Unify the realm! You don't need a reason to chase a dream",
      "selfIntro": "Nya-ha-ha, I am none other than No Reason! I'll stop at nothing to rule the realm. Now, let the uprising begin~!",
      "ears": "Custom-orders helmets shaped to fit her ears",
      "tail": "Likes washing it with carbonated shampoo",
      "strong": "Appraising tea utensils, reading classical Chinese texts",
      "weak": "Super thin pillows, the scent of flower nectar",
      "family": "Her father cheers for her races at home with a war drum",
      "secrets": [
        "Secretly, her strategy planning goes smoothly when done on a sandy beach.",
        "Secretly uses the sound of a conch shell trumpet as her alarm clock."
      ]
    }
  },
  "still-in-love": {
    "charId": 1097,
    "urlName": "still-in-love",
    "status": "playable",
    "colorMain": "#d83a43",
    "colorSub": "#6fbbf1",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1097.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1097_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1097.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1097.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/still-in-love-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/still-in-love-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30215.png",
      "https://media.gametora.com/umamusume/supports/full/small/10096.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/still-in-love",
    "height": 153,
    "birthday": "5/2",
    "rlRecord": "5-2-1-8",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Torn between conscience and instinct. A bewitching lady who harbors a thirst",
      "selfIntro": "I am Still in Love... I... no. There is nothing in particular worth speaking of... All I have are, yes... things that must be kept secret...",
      "ears": "Always turned earnestly toward her Trainer",
      "tail": "Gives off a faint, pleasant scent when it sways",
      "strong": "Bobbin lace, making red berry jam",
      "weak": "Large full-length mirrors, strong-smelling food, full moons",
      "family": "Often has discussions about history with her father",
      "secrets": [
        "Truth is, having sweets makes her happy. Having coffee too makes her even happier.",
        "Truth is, she often practices smiling in front of the mirror."
      ]
    }
  },
  "copano-rickey": {
    "charId": 1098,
    "urlName": "copano-rickey",
    "status": "playable",
    "colorMain": "#eeb42a",
    "colorSub": "#d93c49",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1098.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1098_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1098.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1098.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/copano-rickey-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/copano-rickey-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30211.png",
      "https://media.gametora.com/umamusume/supports/full/small/20064.png",
      "https://media.gametora.com/umamusume/supports/full/small/10092.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/copano-rickey",
    "height": 165,
    "birthday": "3/24",
    "rlRecord": "16-3-3-11",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Rickey ☆ Lucky ☆ Super sweet feng shui guru ☆",
      "selfIntro": "Rickey! ☆ Lucky! ☆ Great omens abound! ☆ I'm Copano Rickey, and with the power of feng shui, I'll make you happy! ♪",
      "ears": "Her dad made her ear covers",
      "tail": "Flutters in that day's lucky direction",
      "strong": "Cleaning, decluttering, taking care of plants",
      "weak": "Dusty places",
      "family": "Has many siblings, so the house is always lively ☆",
      "secrets": [
        "Did you know? She enjoys mochi wrapped in oak leaves so much that she could eat just about an infinite number of them.",
        "Did you know? She's unwittingly been a lot of kids' first crush."
      ]
    }
  },
  "hokko-tarumae": {
    "charId": 1099,
    "urlName": "hokko-tarumae",
    "status": "playable",
    "colorMain": "#d94149",
    "colorSub": "#cddee0",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1099.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/109901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1099_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1099.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1099.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hokko-tarumae-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hokko-tarumae-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30182.png",
      "https://media.gametora.com/umamusume/supports/full/small/20092.png",
      "https://media.gametora.com/umamusume/supports/full/small/10090.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/hokko-tarumae",
    "height": 162,
    "birthday": "5/26",
    "rlRecord": "17-5-7-10",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Running to represent Tomakomai is the grounded hometown idol.",
      "selfIntro": "From the northern port she flies, a migratory bird on white paper wings. ♪ Hokko Tarumae, local idol and pride of Tomakomai at yer service! Hmm... Maybe I should try making it rhyme?",
      "ears": "Never forgets to accessorize",
      "tail": "Moves even more when she's in \"local idol mode\"",
      "strong": "Acing quizzes on Tomakomai, mountain climbing",
      "weak": "Relying on luck, riding boats",
      "family": "The care packages she receives always include cherished hometown sweets from Tomakomai",
      "secrets": [
        "Did you know? She believes the secret to good luck is not relying on luck at all.",
        "Did you know? She puts small objects on her head when she's stressed out."
      ]
    }
  },
  "wonder-acute": {
    "charId": 1100,
    "urlName": "wonder-acute",
    "status": "playable",
    "colorMain": "#d85081",
    "colorSub": "#d8d2d9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1100.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1100_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1100.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1100.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/wonder-acute-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/wonder-acute-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30156.png",
      "https://media.gametora.com/umamusume/supports/full/small/30212.png",
      "https://media.gametora.com/umamusume/supports/full/small/10093.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/wonder-acute",
    "height": 159,
    "birthday": "3/14",
    "rlRecord": "13-10-8-17",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Slow and steady wins the race. An Umamusume with a backbone of steel.",
      "selfIntro": "I'm Wonder Acute. I may take my sweet time, but I'll get there with slow and steady perseverance. It's lovely to meet you, dearie.",
      "ears": "React to the ringing of a gong",
      "tail": "Dexterously avoids contact with nearby objects",
      "strong": "Beadwork, cutting daikon radishes into fanciful shapes",
      "weak": "Reading newfangled Western terms, hi-tech gadgets",
      "family": "Within their family, her mother is the most laid-back",
      "secrets": [
        "Did you know? Her favorite hero is Tōyama no Kin-san.",
        "Did you know? She had to get dragged to the doctor's office by both of her parents when she was little."
      ]
    }
  },
  "samson-big": {
    "charId": 1101,
    "urlName": "samson-big",
    "status": "upcoming",
    "colorMain": "#3dc3c2",
    "colorSub": "#f0688e",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1101.png",
    "racingUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1101_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1101.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1101.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/samson-big-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/samson-big-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30316.png",
      "https://media.gametora.com/umamusume/supports/full/small/10148.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/samson-big",
    "height": 143,
    "birthday": "4/14",
    "rlRecord": "4-4-3-24",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Her dreams are bigger than anyone's! A little giant who keeps on challenging",
      "selfIntro": "I'm Samson Big! I'll take on any challenge and become a big-time Umamusume known all over the world!",
      "secrets": []
    }
  },
  "sounds-of-earth": {
    "charId": 1102,
    "urlName": "sounds-of-earth",
    "status": "playable",
    "colorMain": "#ca4640",
    "colorSub": "#305991",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1102.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1102_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1102.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1102.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sounds-of-earth-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sounds-of-earth-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30173.png",
      "https://media.gametora.com/umamusume/supports/full/small/30191.png",
      "https://media.gametora.com/umamusume/supports/full/small/10098.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sounds-of-earth",
    "height": 161,
    "birthday": "4/12",
    "rlRecord": "2-8-1-19",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Races are an ensemble! An artistic Umamusume who loves music",
      "selfIntro": "Oh, my beloved musicistas! Together with I, Sounds of Earth, let us weave our melodies together today as well!",
      "ears": "Her ear covers are made by a foreign brand with particular attention to the fabric",
      "tail": "Changes her tail cologne between casual wear and formal attire",
      "strong": "Escorting, maintaining silverware",
      "weak": "Wasabi, artificial sweeteners, taking notes",
      "family": "Often converses through musical jam sessions",
      "secrets": [
        "Truth is, her go-to companion while composing is a 'globe.'",
        "Truth is, she sends letters on stationery scented with cologne."
      ]
    }
  },
  "royce-and-royce": {
    "charId": 1103,
    "urlName": "royce-and-royce",
    "status": "playable",
    "colorMain": "#e69a22",
    "colorSub": "#cc382e",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1103.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1103_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1103.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1103.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/royce-and-royce-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/royce-and-royce-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/20071.png",
      "https://media.gametora.com/umamusume/supports/full/small/10100.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/royce-and-royce",
    "height": 159,
    "birthday": "3/10",
    "rlRecord": "3-9-7-9",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Create a legend! Aiming to be the strongest with a unique perspective",
      "selfIntro": "I have but one wish—the title of 'the strongest'! I want to be an Umamusume who remains in people's memories! And what's needed for that is... yes, self-production!",
      "ears": "Immediately catches wind of her own reputation!",
      "tail": "Blends her own tail cologne",
      "strong": "Organizing data (prefers spreadsheets), multitasking exercise",
      "weak": "'Tear here from any side'",
      "family": "In the past, she produced her younger sister's elementary school debut",
      "secrets": [
        "Truth is, she's good at flash mental arithmetic.",
        "Truth is, she's a collector of certifications."
      ]
    }
  },
  "katsuragi-ace": {
    "charId": 1104,
    "urlName": "katsuragi-ace",
    "status": "playable",
    "colorMain": "#7db0e0",
    "colorSub": "#f77696",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1104.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1104_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1104.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1104.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/katsuragi-ace-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/katsuragi-ace-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30135.png",
      "https://media.gametora.com/umamusume/supports/full/small/10091.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/katsuragi-ace",
    "height": 165,
    "birthday": "4/24",
    "rlRecord": "10-4-1-7",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "An energetic girl charging full speed ahead toward her ambition to be racing's top ace!",
      "selfIntro": "Katsuragi Ace, at your service! Don't be afraid to chase your dreams! I'll help you bust down those claustrophobic walls!",
      "ears": "Pumps herself up by putting her ear accessory on last when dressing",
      "tail": "Is always up for a good brushing session",
      "strong": "Working the soil, jump rope",
      "weak": "Prepackaged rice, transferring trains, moving walkways",
      "family": "Was so unruly as a child, she accidentally burned her hand; her family brings the incident up even now",
      "secrets": [
        "Did you know? She has a license to operate small motor vehicles."
      ]
    }
  },
  "neo-universe": {
    "charId": 1105,
    "urlName": "neo-universe",
    "status": "playable",
    "colorMain": "#5abae6",
    "colorSub": "#f8db55",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1105.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1105_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1105.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1105.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/neo-universe-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/neo-universe-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30198.png",
      "https://media.gametora.com/umamusume/supports/full/small/30287.png",
      "https://media.gametora.com/umamusume/supports/full/small/10106.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/neo-universe",
    "height": 160,
    "birthday": "5/21",
    "rlRecord": "7-0-3-3",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A cosmic Umamusume—is she somewhat or entirely out of this world?",
      "selfIntro": "Proposal: A friendly \"First Contact.\" Redefined: \"It Is Nice To Meet You.\"",
      "ears": "Signal received. Ears in optimal parabola formation.",
      "tail": "Becomes akin to a comet's \"dust tail\" when feeling down",
      "strong": "Forecasting the weather, falling block puzzles",
      "weak": "Normal conversation, wasabi",
      "family": "She and her father can understand each other's conversation about 54% of the time",
      "secrets": [
        "Truth is, she likes splitting food in half to share.",
        "Truth is, she has a handmade planetarium ready for a future sleepover."
      ]
    }
  },
  "hishi-miracle": {
    "charId": 1106,
    "urlName": "hishi-miracle",
    "status": "playable",
    "colorMain": "#4a71b2",
    "colorSub": "#bdd1e9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1106.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1106_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1106.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1106.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hishi-miracle-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/hishi-miracle-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30199.png",
      "https://media.gametora.com/umamusume/supports/full/small/10107.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/hishi-miracle",
    "height": 156,
    "birthday": "3/31",
    "rlRecord": "6-3-4-15",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A laid-back Umamusume. Another average day of rolling along.",
      "selfIntro": "Hey, Hishi Miracle here. I guess we could sort of try doing our best together? Anyway, looking forward to working with you.",
      "ears": "Takes time after waking for them to stand upright",
      "tail": "Considered dyeing her tail at one point",
      "strong": "Finding forest bathing spots, not getting called on in class",
      "weak": "Swimming...",
      "family": "Her parents sent her application to the academy before she could do it herself",
      "secrets": [
        "Truth is, she strictly takes local trains (so she can get a seat).",
        "Truth is, she once had trouble getting a ring-shaped snack off her finger."
      ]
    }
  },
  "tap-dance-city": {
    "charId": 1107,
    "urlName": "tap-dance-city",
    "status": "playable",
    "colorMain": "#d44853",
    "colorSub": "#4840ad",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1107.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1107_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1107.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1107.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tap-dance-city-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/tap-dance-city-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30166.png",
      "https://media.gametora.com/umamusume/supports/full/small/30298.png",
      "https://media.gametora.com/umamusume/supports/full/small/20075.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tap-dance-city",
    "height": 170,
    "birthday": "3/16",
    "rlRecord": "12-6-7-17",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Taking it all—friends, dreams, and gold! An Umamusume who lives for romance",
      "selfIntro": "Come on, a heart-pounding journey! Days of dancing with friends! Everyone! All you guys who want to dream—get aboard the ship of Tap Dance City!",
      "ears": "Moves around briskly in search of romance",
      "tail": "Treats it with oil so it looks great when she dances",
      "strong": "Cutting pizza, breaking up fights",
      "weak": "Being punctual, staring contests",
      "family": "Her mom's baked marshmallow pie is a flavor she's proud of",
      "secrets": [
        "Truth is, she doesn't get jet lag at all.",
        "Truth is, she's a body pillow person."
      ]
    }
  },
  "duramente": {
    "charId": 1108,
    "urlName": "duramente",
    "status": "playable",
    "colorMain": "#bf3344",
    "colorSub": "#4e4e4e",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1108.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1108_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1108.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1108.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/duramente-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/duramente-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30178.png",
      "https://media.gametora.com/umamusume/supports/full/small/30190.png",
      "https://media.gametora.com/umamusume/supports/full/small/30262.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/duramente",
    "height": 166,
    "birthday": "3/22",
    "rlRecord": "5-4-0-0",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Flowing through her is the blood of the strongest. The crystallization of a prestigious family",
      "selfIntro": "...I am Duramente. What I aim for is not victory, but 'the strongest' that lies beyond. ...That is all.",
      "ears": "Often perked straight up with dignity",
      "tail": "Decides on and maintains a weight suitable for exercise herself",
      "strong": "Physical fitness tests (especially side steps)",
      "weak": "Cracking eggs cleanly",
      "family": "On hot spring trips, the whole family has serious table tennis matches",
      "secrets": [
        "Truth is, she's quite the fair-weather girl.",
        "Truth is, even when she wears sunglasses, she tends to drop them while exercising."
      ]
    }
  },
  "rhein-kraft": {
    "charId": 1109,
    "urlName": "rhein-kraft",
    "status": "playable",
    "colorMain": "#f15b75",
    "colorSub": "#2c9679",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1109.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/110901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1109_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1109.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1109.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rhein-kraft-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rhein-kraft-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30194.png",
      "https://media.gametora.com/umamusume/supports/full/small/30253.png",
      "https://media.gametora.com/umamusume/supports/full/small/10114.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/rhein-kraft",
    "height": 157,
    "birthday": "4/4",
    "rlRecord": "6-3-2-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Toward a shining future! A sunshine girl dreaming of the Tiara",
      "selfIntro": "I'm Rhein Kraft! Inheriting feelings, paving the way, and connecting them to the future—that's the kind of Tiara Umamusume I want to be!",
      "ears": "They droop down and relax completely during skinship",
      "tail": "Always fluffy and soft",
      "strong": "All kinds of handmade crafts, rock climbing",
      "weak": "Bugs (especially flies), acting",
      "family": "A family picnic is the classic tradition whenever everyone gets together",
      "secrets": [
        "Secretly proud of the lightning-shaped stray hair sticking up on her head.",
        "Actually insanely good at marble battles."
      ]
    }
  },
  "cesario": {
    "charId": 1110,
    "urlName": "cesario",
    "status": "playable",
    "colorMain": "#948eab",
    "colorSub": "#0a3874",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1110.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1110_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1110.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1110.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/cesario-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/cesario-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30217.png",
      "https://media.gametora.com/umamusume/supports/full/small/10115.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/cesario",
    "height": 167,
    "birthday": "3/31",
    "rlRecord": "5-1-0-0",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A stern warrior and a gentle saint—an Umamusume with two faces",
      "selfIntro": "My lifelong wish is to be crowned with the Tiara and become the cornerstone of a radiant future. —I look forward to working with you♪",
      "ears": "Occasionally flatten back into airplane ears when no one lets her spoil them",
      "tail": "Uses deep-sea water shampoo",
      "strong": "Singing, eyeballing measurements, disguises",
      "weak": "Tragic love stories, winter mornings",
      "family": "Her glazed carrots follow a recipe passed down directly from her mother",
      "secrets": [
        "Actually quite fond of comedy plays.",
        "Secretly collects fèves (galette des rois trinkets) as a hobby."
      ]
    }
  },
  "air-messiah": {
    "charId": 1111,
    "urlName": "air-messiah",
    "status": "playable",
    "colorMain": "#2c2f9d",
    "colorSub": "#fffd8c",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1111.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1111_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1111.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1111.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/air-messiah-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/air-messiah-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30255.png",
      "https://media.gametora.com/umamusume/supports/full/small/10127.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/air-messiah",
    "height": 162,
    "birthday": "2/4",
    "rlRecord": "4-4-2-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Carrying her mother's hopes, steadily advancing... toward a long-cherished dream",
      "selfIntro": "My goal is to be a strong, graceful Umamusume... just like my mother. I, Air Messiah, will prove the greatness of what is inherited and the preciousness of the future it connects to.",
      "ears": "Actually become softer the more she lets her guard down around someone",
      "tail": "Silky, well-kept coat inherited from her mother",
      "strong": "Erasing chalkboards so thoroughly not a single speck of chalk remains",
      "weak": "Winking on the spot",
      "family": "Everyone in the family keeps a diary in some form or another",
      "secrets": [
        "Can actually walk briskly with a bucket of water balanced on her head.",
        "Actually thinks pineapple on pizza is, well, acceptable."
      ]
    }
  },
  "daring-heart": {
    "charId": 1112,
    "urlName": "daring-heart",
    "status": "playable",
    "colorMain": "#d0ba00",
    "colorSub": "#38312b",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1112.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1112_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1112.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1112.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daring-heart-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/daring-heart-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30254.png",
      "https://media.gametora.com/umamusume/supports/full/small/30294.png",
      "https://media.gametora.com/umamusume/supports/full/small/20087.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/daring-heart",
    "height": 165,
    "birthday": "3/9",
    "rlRecord": "4-4-4-14",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Sparkling with refined confidence—the Queen Heart!",
      "selfIntro": "Follow my lead! Just you watch. The Tiara's radiance is guaranteed to shine down on me—the future queen, Daring Heart!",
      "ears": "Throws a celebration party with her friends every time she redyes the tips",
      "tail": "Stays silky smooth and neatly styled even after washing it in river water",
      "strong": "Improvising songs on acoustic guitar, tail brushing",
      "weak": "The smell of newspaper ink",
      "family": "Has a favorite hidden cherry-blossom viewing spot taught to her by her brother",
      "secrets": [
        "Actually a shark movie fanatic.",
        "Actually a regular at a reptile café."
      ]
    }
  },
  "fusaichi-pandora": {
    "charId": 1113,
    "urlName": "fusaichi-pandora",
    "status": "playable",
    "colorMain": "#fd637f",
    "colorSub": "#fbd872",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1113.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1113_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1113.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1113.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fusaichi-pandora-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fusaichi-pandora-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30259.png",
      "https://media.gametora.com/umamusume/supports/full/small/30309.png",
      "https://media.gametora.com/umamusume/supports/full/small/10129.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/fusaichi-pandora",
    "height": 165,
    "birthday": "2/27",
    "rlRecord": "4-4-4-9",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Burst right out! Endless hope and a marshmallow heart♡",
      "selfIntro": "It's your girl Fusaichi Pandora~♡ I'm seriously a genius, so I'm totally low-maintenance♡ S~o~ let's steer clear of any guts-and-grit stuff, kay♡",
      "ears": "Droops them to the absolute limit when she's seriously begging for something",
      "tail": "How wildly it thrashes around while she's sleeping is feared by all",
      "strong": "Pretty much everything~♡ (Quick-changes, whistling",
      "weak": "Anything that's way too harsh or intense",
      "family": "The entire family is the type that can't sleep the night before a trip",
      "secrets": [
        "Actually a self-proclaimed lottery master. (Drawing from the bottom is the se-cret♡",
        "Actually buys any pillow that looks even slightly nice on the spot."
      ]
    }
  },
  "buena-vista": {
    "charId": 1114,
    "urlName": "buena-vista",
    "status": "playable",
    "colorMain": "#c0af3b",
    "colorSub": "#583d3e",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1114.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1114_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1114.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1114.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/buena-vista-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/buena-vista-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30216.png",
      "https://media.gametora.com/umamusume/supports/full/small/30250.png",
      "https://media.gametora.com/umamusume/supports/full/small/10118.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/buena-vista",
    "height": 159,
    "birthday": "3/14",
    "rlRecord": "9-8-3-3",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Toward the 'breathtaking view' someday. A devoted and beloved Umamusume.",
      "selfIntro": "I'm Buena Vista! My dream is to fulfill a promise... to reach that breathtaking view. Nice to meet you, Trainer! ...Hehe.",
      "ears": "Her ability to distinguish the voices of her fans is remarkably accurate.",
      "tail": "When walking with someone, she leans ever so slightly toward them.",
      "strong": "Making bento boxes, kyudo (Japanese archery).",
      "weak": "Traffic jams, suspense movies.",
      "family": "She went through a phase where she imitated everything her mother did.",
      "secrets": [
        "Actually, she's currently researching homemade salad dressings.",
        "Actually, she's not very fond of dates."
      ]
    }
  },
  "orfevre": {
    "charId": 1115,
    "urlName": "orfevre",
    "status": "playable",
    "colorMain": "#be4134",
    "colorSub": "#ecd898",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1115.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1115_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1115.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1115.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/orfevre-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/orfevre-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30187.png",
      "https://media.gametora.com/umamusume/supports/full/small/30280.png",
      "https://media.gametora.com/umamusume/supports/full/small/10103.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/orfevre",
    "height": 165,
    "birthday": "5/14",
    "rlRecord": "12-6-1-2",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Supreme above and below the heavens, a tyrant who calls herself the King of the Turf.",
      "selfIntro": "How impudent. Kneel at once. —Prostrate yourself and bear witness to the supreme path of I, Orfevre.",
      "ears": "Her ear ornaments were made by her father.",
      "tail": "Her older sister's grooming is always flawless.",
      "strong": "All things in this world, bending to her will.",
      "weak": "Humidity.",
      "family": "Her exceptional artistic sensibility is inherited from her parents.",
      "secrets": [
        "Actually, she can blow away a stone statue with just the wind pressure of a high kick.",
        "Actually, on humid days, she gets magnificent bedhead."
      ]
    }
  },
  "gentildonna": {
    "charId": 1116,
    "urlName": "gentildonna",
    "status": "playable",
    "colorMain": "#cf2f2b",
    "colorSub": "#533c3d",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1116.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1116_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1116.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1116.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gentildonna-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gentildonna-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30186.png",
      "https://media.gametora.com/umamusume/supports/full/small/10113.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/gentildonna",
    "height": 167,
    "birthday": "2/20",
    "rlRecord": "10-4-1-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A resolute and noble lady. Blooming boldly with sheer strength!",
      "selfIntro": "Process and logic are utterly meaningless. The victor is justice, wouldn't you agree? I, Gentildonna, shall bring all to their knees.",
      "ears": "She's so particular about her earmasks that she chooses her outfits to match them.",
      "tail": "She uses a needle-lace tail cover when sleeping.",
      "strong": "Diving, farriery, mascara.",
      "weak": "Leopard print, tapioca.",
      "family": "Her family rule for Mt. Fuji: 3rd station at age 3, 5th station at age 5, and the summit at age 7.",
      "secrets": [
        "Actually, she can crush walnuts with her toes.",
        "Actually, her family home has a closet dedicated to her earmask collection."
      ]
    }
  },
  "win-variation": {
    "charId": 1117,
    "urlName": "win-variation",
    "status": "playable",
    "colorMain": "#c1213c",
    "colorSub": "#bad7f4",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1117.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1117_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1117.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1117.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/win-variation-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/win-variation-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30261.png",
      "https://media.gametora.com/umamusume/supports/full/small/10131.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/win-variation",
    "height": 159,
    "birthday": "4/10",
    "rlRecord": "4-7-2-10",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Fall down seven times, get up eight. No matter how many times she loses, her spirit will never break!",
      "selfIntro": "I'm Win Variation! To become the star... the Principal, hard work is the only way! Everyone around me is super strong, but I won't let it get me down!",
      "ears": "She responds readily to classical music.",
      "tail": "She gets flustered, though she doesn't actually dislike being touched.",
      "strong": "Watermelon splitting, stretching exercises.",
      "weak": "Contemporary dance, runway walking.",
      "family": "She learned how to care for her nails from her mother.",
      "secrets": [
        "Actually, she can walk with her eyes closed in places she's familiar with.",
        "Actually, she's the type who can't forgive leaving the meat inside shijimi clams."
      ]
    }
  },
  "admire-groove": {
    "charId": 1118,
    "urlName": "admire-groove",
    "status": "upcoming",
    "colorMain": "#344d99",
    "colorSub": "#5cbac8",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1118.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1118_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1118.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1118.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/admire-groove-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/admire-groove-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30265.png",
      "https://media.gametora.com/umamusume/supports/full/small/30320.png",
      "https://media.gametora.com/umamusume/supports/full/small/10133.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/admire-groove",
    "height": 165,
    "birthday": "4/30",
    "rlRecord": "8-1-3-9",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Noble and dignified—a silver-blue flower blooming in solitude.",
      "selfIntro": "I'm Admire Groove. I have no need for coddling or kindness. I only want to elevate myself... that is all.",
      "ears": "She can't relax unless her earphones have noise cancellation.",
      "tail": "Her hair-cutting skills are professional-level.",
      "strong": "Origami.",
      "weak": "Press scrums, physical affection in general.",
      "family": "She has never once broken her bedtime.",
      "secrets": [
        "Actually, she believes chocolate is a devil that invites corruption.",
        "Actually, she sometimes stares intently at aquariums."
      ]
    }
  },
  "dream-journey": {
    "charId": 1119,
    "urlName": "dream-journey",
    "status": "playable",
    "colorMain": "#332d1f",
    "colorSub": "#e6e08a",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1119.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/111901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1119_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1119.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1119.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/dream-journey-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/dream-journey-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30246.png",
      "https://media.gametora.com/umamusume/supports/full/small/10119.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/dream-journey",
    "height": 144,
    "birthday": "2/24",
    "rlRecord": "9-3-5-14",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Never peer into the depths of her eyes, which brim with a smile as she journeys through dreams.",
      "selfIntro": "If you need advice for an expedition, leave it to me, Dream Journey... Let's make it a dreamlike journey. Because you are worth it.",
      "ears": "Do not touch",
      "tail": "Do not touch",
      "strong": "Listening to worries, packing",
      "weak": "Fruit flies",
      "family": "Not a day goes by that I don't think about them",
      "secrets": [
        "Actually, ■■■■■■■■■■.",
        "Actually, ——————If you wanted to know that, you could have just asked me directly."
      ]
    }
  },
  "calstone-light-o": {
    "charId": 1120,
    "urlName": "calstone-light-o",
    "status": "upcoming",
    "colorMain": "#131b4c",
    "colorSub": "#f7eb49",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1120.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/112001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1120_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1120.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1120.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/calstone-light-o-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/calstone-light-o-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30267.png",
      "https://media.gametora.com/umamusume/supports/full/small/20100.png",
      "https://media.gametora.com/umamusume/supports/full/small/10135.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/calstone-light-o",
    "height": 159,
    "birthday": "5/3",
    "rlRecord": "9-4-7-16",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Beyond the light! The straight-line boss charging toward top speed",
      "selfIntro": "Calstone Light O. My dream is to break my top speed. I like straightaways. That's all. Even my self-introduction is the fastest.",
      "ears": "Never misses a cat's meow, no matter how far away",
      "tail": "Uses a ruler when grooming to keep it strictly straight",
      "strong": "Floor-wiping, dizzy bat races",
      "weak": "Quadratic functions, diving",
      "family": "Can usually tell what her parents are thinking just from their expressions",
      "secrets": [
        "Actually, for some reason, only the white blaze on her bangs always curves to the right.",
        "Actually, it was recently discovered that all her PINs were set to 1111, so she was made to change them all."
      ]
    }
  },
  "durandal": {
    "charId": 1121,
    "urlName": "durandal",
    "status": "upcoming",
    "colorMain": "#efa605",
    "colorSub": "#d22630",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1121.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/112101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1121_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1121.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1121.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/durandal-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/durandal-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30268.png",
      "https://media.gametora.com/umamusume/supports/full/small/10136.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/durandal",
    "height": 162,
    "birthday": "5/25",
    "rlRecord": "8-4-1-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Behold! Twin twinkling legs, the holy sword of loyalty",
      "selfIntro": "My holy sword radiates a galloping brilliance, cutting down the darkness that threatens you! I am Durandal, knight of oaths and loyalty!",
      "ears": "Never misses a single word of praise",
      "tail": "Often ponders whether it could be used as a weapon",
      "strong": "Weeding, writing long analytical reviews of romance dramas",
      "weak": "Staring contests, solo travel, 'surrendering'",
      "family": "Decides chore duties with 'look that way' (acchi muite hoi)",
      "secrets": [
        "Actually, she can't eat tomatoes unless they're sliced super thin.",
        "Actually, she once tossed and turned so badly in her sleep that she tore her bedsheets to shreds."
      ]
    }
  },
  "bubble-gum-fellow": {
    "charId": 1124,
    "urlName": "bubble-gum-fellow",
    "status": "upcoming",
    "colorMain": "#e5bd00",
    "colorSub": "#0047bb",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1124.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/112401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1124_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1124.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1124.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/bubble-gum-fellow-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/bubble-gum-fellow-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30284.png",
      "https://media.gametora.com/umamusume/supports/full/small/20082.png",
      "https://media.gametora.com/umamusume/supports/full/small/10111.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/bubble-gum-fellow",
    "height": 166,
    "birthday": "4/11",
    "rlRecord": "7-2-3-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Swelling dreams, bursting fighting spirit—the vanguard captain!",
      "selfIntro": "I hereby declare: 'As the vanguard captain, I'll stir up a Four Heavenly Kings whirlwind!' Let's expand our dreams together!",
      "ears": "Has the sharpest hearing among the 'Four Heavenly Kings'",
      "tail": "Likes to accessorize with pastel-colored items",
      "strong": "Balloon art, a cappella covers of Western pop songs",
      "weak": "Hamsters",
      "family": "Everyone has a somewhat sweet and refined scent",
      "secrets": [
        "Actually, she subscribes to a monthly newspaper published by a dreamy-cute character brand.",
        "Actually, for some reason, listening to German songs always makes her sleepy."
      ]
    }
  },
  "sakura-chitose-o": {
    "charId": 1126,
    "urlName": "sakura-chitose-o",
    "status": "upcoming",
    "colorMain": "#fa83cb",
    "colorSub": "#d8c8d1",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1126.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1126_112601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1126_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1126.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1126.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-chitose-o-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sakura-chitose-o-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/20091.png",
      "https://media.gametora.com/umamusume/supports/full/small/10137.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sakura-chitose-o",
    "height": 164,
    "birthday": "5/11",
    "rlRecord": "9-3-3-6",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Food as medicine—the calm and composed sage Umamusume",
      "selfIntro": "I'm Sakura Chitose O. ...Oh my, your complexion? If you'd like, perhaps review your diet. Balancing your vital energy, blood, and fluids is the source of daily vitality.",
      "secrets": [
        "Actually, collecting candles is her hobby.",
        "Actually, she tries to clean her shoes every day if possible."
      ]
    }
  },
  "fenomeno": {
    "charId": 1127,
    "urlName": "fenomeno",
    "status": "upcoming",
    "colorMain": "#574a74",
    "colorSub": "#f4db4e",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1127.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/112701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1127_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1127.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1127.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fenomeno-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/fenomeno-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30279.png",
      "https://media.gametora.com/umamusume/supports/full/small/10139.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/fenomeno",
    "height": 171,
    "birthday": "4/20",
    "rlRecord": "7-2-0-9",
    "lore": {
      "class": "Senior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Strict justice—the tough-looking police officer on the run",
      "selfIntro": "Sir! I am Fenomeno, stationed at Central Tracen Academy! I will work my fingers to the bone to serve as a role model for the children!",
      "ears": "Her dignified coat is a secret favorite of hers",
      "tail": "Usually sways when in front of the Boss",
      "strong": "Calligraphy, writing letters of appreciation",
      "weak": "Hair wax, mint candies",
      "family": "The entire family prefers chunky red bean paste (tsubuan)",
      "secrets": [
        "Actually, she likes patterns of sliced fruits and vegetables.",
        "Actually, she strangely tends to run into spot-billed duck families crossing the road."
      ]
    }
  },
  "blast-onepiece": {
    "charId": 1128,
    "urlName": "blast-onepiece",
    "status": "upcoming",
    "colorMain": "#009cbd",
    "colorSub": "#0cb85f",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1128.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1128_112801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1128_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1128.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1128.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/blast-onepiece-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/blast-onepiece-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30232.png",
      "https://media.gametora.com/umamusume/supports/full/small/30303.png",
      "https://media.gametora.com/umamusume/supports/full/small/10116.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/blast-onepiece",
    "height": 174,
    "birthday": "4/2",
    "rlRecord": "7-0-1-10",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "A friendly Umamusume who connects with people through strong bonds",
      "selfIntro": "I'm Blast Onepiece! Humans are so kind, I loooove them! I want to interact more and become great friends!!",
      "secrets": [
        "Actually, she uses an empty tin of value-pack carrot cookies as a treasure box.",
        "Actually, the photos she posts on Umastagram are suuuper stylish."
      ]
    }
  },
  "almond-eye": {
    "charId": 1129,
    "urlName": "almond-eye",
    "status": "upcoming",
    "colorMain": "#69a9e9",
    "colorSub": "#cc3300",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1129.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/112901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1129_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1129.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1129.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/almond-eye-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/almond-eye-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30242.png",
      "https://media.gametora.com/umamusume/supports/full/small/30308.png",
      "https://media.gametora.com/umamusume/supports/full/small/10122.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/almond-eye",
    "height": 163,
    "birthday": "3/10",
    "rlRecord": "11-2-1-1",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "Super×9 hate to lose! The strongest challenger.",
      "selfIntro": "I'm Almond Eye. Even if my opponent is a legend, I will win. Because I myself—and no one else—believe it!",
      "ears": "For sun protection, she wears leather ear covers.",
      "tail": "Ties it up during yoga.",
      "strong": "Eye contact, spot-the-difference.",
      "weak": "Disguises, saunas.",
      "family": "During family drives, they get hyped up with hip-hop.",
      "secrets": [
        "Actually, she's good at puppet shows using Paka-Puchi.",
        "Actually, she's a rice porridge person in the morning."
      ]
    }
  },
  "lucky-lilac": {
    "charId": 1130,
    "urlName": "lucky-lilac",
    "status": "upcoming",
    "colorMain": "#454152",
    "colorSub": "#907594",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1130.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1130_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1130.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1130.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/lucky-lilac-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/lucky-lilac-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/20084.png",
      "https://media.gametora.com/umamusume/supports/full/small/10123.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/lucky-lilac",
    "height": 162,
    "birthday": "4/3",
    "rlRecord": "7-4-3-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "That flower endures the long winter and is sure to bloom nobly.",
      "selfIntro": "My name is Lucky Lilac. Aiming to be the star of the turf, I'll endure any trial. Pleased to meet you.",
      "ears": "Adjusts her walking style by listening to her own footsteps.",
      "tail": "Maintains it with camellia oil every day if possible.",
      "strong": "Making original cleaning goods.",
      "weak": "Slugs, abandoned ruins, and scary stories about creepy humans.",
      "family": "Going to comedy theaters is a regular family event.",
      "secrets": [
        "Actually, her pen name for submitting comedy prompts is 'Lalala no Nee-chan.'",
        "Actually, the oversized uniform she bought when enrolling became a perfect fit in no time."
      ]
    }
  },
  "gran-alegria": {
    "charId": 1131,
    "urlName": "gran-alegria",
    "status": "upcoming",
    "colorMain": "#53565a",
    "colorSub": "#ef4d60",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1131.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1131_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1131.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1131.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gran-alegria-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/gran-alegria-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30243.png",
      "https://media.gametora.com/umamusume/supports/full/small/30301.png",
      "https://media.gametora.com/umamusume/supports/full/small/10124.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/gran-alegria",
    "height": 160,
    "birthday": "1/24",
    "rlRecord": "9-2-2-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "The possibilities are infinite miles! The strongest mile Umamusume.",
      "selfIntro": "Yes, I'm Gran Alegria! Whether it's 0.75 miles or 1.25 miles, the future Mile Queen won't lose!",
      "ears": "Gets sleepy at lightning speed when given a massage.",
      "tail": "Before sleeping, she ties it all the way to the tips with a red ribbon.",
      "strong": "Sports in general, swirling soft-serve ice cream neatly.",
      "weak": "Deep-sea fish, quiet places, hide-and-seek.",
      "family": "They have an 'English Day' where the whole family speaks English.",
      "secrets": [
        "Actually, the kanji she thinks is the coolest is '哩' (mile).",
        "Actually, she gets a little disappointed when she thinks it's a mile, but it turns out to be a nautical mile."
      ]
    }
  },
  "loves-only-you": {
    "charId": 1132,
    "urlName": "loves-only-you",
    "status": "upcoming",
    "colorMain": "#424840",
    "colorSub": "#268745",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1132.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1132_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1132.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1132.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/loves-only-you-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/loves-only-you-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/loves-only-you",
    "height": 158,
    "birthday": "3/26",
    "rlRecord": "8-2-3-3",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Love me ♡ Love you ♡ A streamer overflowing with love.",
      "selfIntro": "I'm Loves Only You♪ My love isn't one-way—it goes both ways! Let's spread it all over the world through our streams♡",
      "ears": "Doesn't miss a single streaming noise in 360 degrees.",
      "tail": "Distracts the cat so it doesn't crash her stream.",
      "strong": "Video editing, collaborating with various people.",
      "weak": "Drawing, horror games, days off doing nothing.",
      "family": "On anniversaries, they shoot videos instead of taking photos.",
      "secrets": [
        "Actually, she's a beast at fighting games.",
        "Actually, she's been bad with pickled plums ever since she mistook one for a raspberry and bit into it."
      ]
    }
  },
  "chrono-genesis": {
    "charId": 1133,
    "urlName": "chrono-genesis",
    "status": "upcoming",
    "colorMain": "#464647",
    "colorSub": "#50a19f",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1133.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1133_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1133.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1133.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/chrono-genesis-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/chrono-genesis-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30266.png",
      "https://media.gametora.com/umamusume/supports/full/small/10134.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/chrono-genesis",
    "height": 152,
    "birthday": "3/6",
    "rlRecord": "8-3-4-2",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A rare lover of racing history. Towards the creation of a new era!",
      "selfIntro": "I'm Chrono Genesis. I love researching racing history... and I want to carve it too. My own hoofprints.",
      "ears": "Designing a ring that can hold a pen for taking notes.",
      "tail": "Starts keeping rhythm when the fanfare plays.",
      "strong": "Quick note-taking, time schedule management.",
      "weak": "Excessive humidity.",
      "family": "The whole family holes up in the study, and in the end, everyone falls asleep.",
      "secrets": [
        "Actually, her hair color has been getting lighter year by year.",
        "Actually, when passing through a ticket gate, she can't help saying 'In the gate...' in her head."
      ]
    }
  },
  "curren-bouquetdor": {
    "charId": 1134,
    "urlName": "curren-bouquetdor",
    "status": "upcoming",
    "colorMain": "#8e8180",
    "colorSub": "#473d3c",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1134.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1134_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1134.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1134.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/curren-bouquetdor-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/curren-bouquetdor-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30274.png",
      "https://media.gametora.com/umamusume/supports/full/small/30295.png",
      "https://media.gametora.com/umamusume/supports/full/small/20088.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/curren-bouquetdor",
    "height": 153,
    "birthday": "4/23",
    "rlRecord": "2-7-3-5",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "A lovely flower that runs, bundling together wishes and kindness.",
      "selfIntro": "I'm Curren Bouquetd'or. I like arranging flowers beautifully. And, well... I might be a little bad at fighting and competing.",
      "ears": "A little bit of flower-scented oil on the tips of her ears.",
      "tail": "Tends to synchronize her movements with people nearby.",
      "strong": "Making balm, braiding tails and hair.",
      "weak": "Crispy potato chips, audio feedback.",
      "family": "It's always sunny whenever she goes out with her mom",
      "secrets": [
        "Secretly hates the undersides of shiitake mushrooms.",
        "Is secretly insanely good at balance games."
      ]
    }
  },
  "stay-gold": {
    "charId": 1135,
    "urlName": "stay-gold",
    "status": "upcoming",
    "colorMain": "#bfb33e",
    "colorSub": "#49699c",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1135.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1135_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1135.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1135.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/stay-gold-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/stay-gold-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30264.png",
      "https://media.gametora.com/umamusume/supports/full/small/20102.png",
      "https://media.gametora.com/umamusume/supports/full/small/10132.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/stay-gold",
    "height": 142,
    "birthday": "3/24",
    "rlRecord": "7-12-8-23",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A free-spirited wanderer! Heading for the golden journey she once saw",
      "selfIntro": "Nice to meet you, I'm Stay Gold. Come on, let's make it a fun journey! A carefree golden voyage, right?",
      "ears": "Judges people's true intentions by the changes in their tone of voice",
      "tail": "Somehow stays silky smooth no matter what environment it's exposed to",
      "strong": "Appraising real vs. fake gold, napping, hitchhiking",
      "weak": "Health checkups",
      "family": "According to her younger sisters, her taste in souvenirs is questionable",
      "secrets": [
        "Secretly collects bear-themed souvenirs from all over the world.",
        "Has secretly never set an alarm clock."
      ]
    }
  },
  "red-desire": {
    "charId": 1136,
    "urlName": "red-desire",
    "status": "upcoming",
    "colorMain": "#cb3a43",
    "colorSub": "#802f2d",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1136.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1136_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1136.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1136.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/red-desire-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/red-desire-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30310.png",
      "https://media.gametora.com/umamusume/supports/full/small/20095.png",
      "https://media.gametora.com/umamusume/supports/full/small/10142.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/red-desire",
    "height": 160,
    "birthday": "4/19",
    "rlRecord": "4-3-3-4",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "An unyielding saint, destined to become a savior at the end of her trials",
      "selfIntro": "My name is Red Desire. The path ahead is full of trials, but I shall overcome them all and become a true saint!",
      "ears": "Manhattan Cafe's voice sounds crystal clear to her",
      "tail": "Purifies herself with cold water even in winter",
      "strong": "First aid, baking cookies, doing laundry",
      "weak": "Rough, scratchy tissues",
      "family": "Often visited her mother's sets and even worked as a child actor",
      "secrets": [
        "Secretly enjoys drinking grape juice out of a wine glass.",
        "Secretly insists on always naming game protagonists after herself."
      ]
    }
  },
  "kiseki": {
    "charId": 1137,
    "urlName": "kiseki",
    "status": "upcoming",
    "colorMain": "#2c9c46",
    "colorSub": "#c8dbe9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1137.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/113701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1137_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1137.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1137.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/kiseki-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/kiseki-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30307.png",
      "https://media.gametora.com/umamusume/supports/full/small/10145.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/kiseki",
    "height": 166,
    "birthday": "5/13",
    "rlRecord": "4-6-6-17",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A passionate creator who draws miracles",
      "selfIntro": "I'm Kiseki! Grueling training, passionate friendships, dramatic victories! In that world of racing, I'll become the main character!",
      "ears": "Reacts instantly to cool-sounding words",
      "tail": "Unconsciously touches them while working on manuscripts",
      "strong": "Book reports, autographs",
      "weak": "Waiting for results to be announced, rhythm games",
      "family": "Has a rule to go to bed first even if her parents come home late",
      "secrets": [
        "Secretly had five serialized manga running in her elementary school newspaper club.",
        "Secretly filled every single textbook she owns with flipbook animations."
      ]
    }
  },
  "forever-young": {
    "charId": 1138,
    "urlName": "forever-young",
    "status": "upcoming",
    "colorMain": "#822b4a",
    "colorSub": "#d8ced2",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1138.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1138_113801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1138_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1138.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1138.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/forever-young-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/forever-young-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30289.png",
      "https://media.gametora.com/umamusume/supports/full/small/10140.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/forever-young",
    "height": 167,
    "birthday": "2/24",
    "rlRecord": "12-1-3-1",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A charismatic gyaru Umamusume who brings about innovation",
      "selfIntro": "Hi! I'm Forever Young! The roadmap is ready to go! We've just gotta spark an innovation in the Umamusume world!",
      "secrets": [
        "Can secretly sleep on any pillow.",
        "Secretly has a weakness for getting caught at ticket gates."
      ]
    }
  },
  "casino-drive": {
    "charId": 1139,
    "urlName": "casino-drive",
    "status": "upcoming",
    "colorMain": "#5198b0",
    "colorSub": "#dde4e2",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1139.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1139_113901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1139_113901.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1139.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1139.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/casino-drive-uniform.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30290.png",
      "https://media.gametora.com/umamusume/supports/full/small/10141.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/casino-drive",
    "height": 165,
    "birthday": "3/7",
    "rlRecord": "4-1-1-5",
    "lore": {
      "tagline": "A project leader challenging the world's highest peak",
      "selfIntro": "I'm Casino Drive. No matter how high the peak, taking a step brings you closer to the goal. I await your courageous investment.",
      "secrets": [
        "Secretly used to be treated like a dress-up doll by her older sisters when she was little."
      ]
    }
  },
  "marche-lorraine": {
    "charId": 1140,
    "urlName": "marche-lorraine",
    "status": "upcoming",
    "colorMain": "#8b1538",
    "colorSub": "#e9a2b2",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1140.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1140_114001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1140_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1140.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1140.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/marche-lorraine-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/marche-lorraine-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30292.png",
      "https://media.gametora.com/umamusume/supports/full/small/10144.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/marche-lorraine",
    "height": 157,
    "birthday": "2/4",
    "rlRecord": "9-2-2-9",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Gazing out at the world from behind her puppet",
      "selfIntro": "U-um... well—'Hello☆ It's Maru-chan♪ I'll do my best together with my childhood friend Love-chan☆'",
      "secrets": [
        "Her best art medium is secretly acrylic paint.",
        "Her spare puppet secretly has a slightly sharper glare."
      ]
    }
  },
  "epiphaneia": {
    "charId": 1141,
    "urlName": "epiphaneia",
    "status": "upcoming",
    "colorMain": "#17af87",
    "colorSub": "#d0dee8",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1141.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/114101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1141_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1141.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1141.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/epiphaneia-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/epiphaneia-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/epiphaneia",
    "height": 159,
    "birthday": "2/11",
    "rlRecord": "6-2-1-5",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Hear this voice! A super runaway Umamusume beloved by fate",
      "selfIntro": "I'm Epiphaneia! With the blessing of the 'Voice of Fate,' I'll lead everyone to happiness! I'll spread fate to the ends of the universe! Right now!",
      "ears": "Loves how similar it is to Symboli Kris S's",
      "tail": "Uses the same deep-sea water shampoo as Cesario",
      "strong": "Finding others' good points, sailing yachts",
      "weak": "Tongue twisters, tying shoelaces",
      "family": "Her treasure is a Swiss wristwatch gifted by her father",
      "secrets": [
        "Secretly loves crispy galette des rois.",
        "Secretly never spills anyone else's secrets."
      ]
    }
  },
  "logotype": {
    "charId": 1142,
    "urlName": "logotype",
    "status": "upcoming",
    "colorMain": "#7e2d40",
    "colorSub": "#bd9b60",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1142.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1142_114201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1142_114201.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1142.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1142.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/logotype-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/logotype-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/logotype",
    "height": 160,
    "birthday": "3/10",
    "rlRecord": "6-4-4-16",
    "lore": {
      "secrets": [
        "Secretly has three pairs of denim jeans she's carefully breaking in.",
        "Secretly has a hard time keeping up with carrot discussions."
      ]
    }
  },
  "victoire-pisa": {
    "charId": 1143,
    "urlName": "victoire-pisa",
    "status": "upcoming",
    "colorMain": "#4146b8",
    "colorSub": "#f1eb9d",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1143.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/114301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1143_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1143.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1143.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/victoire-pisa-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/victoire-pisa-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30291.png",
      "https://media.gametora.com/umamusume/supports/full/small/10143.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/victoire-pisa",
    "height": 161,
    "birthday": "3/31",
    "rlRecord": "8-1-2-4",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "A messenger of hope connecting a warm circle",
      "selfIntro": "I am Victoire Pisa. I want to connect the world in a ring of hope so no one has to be 'all alone.' With my running.",
      "ears": "Fluffy, and often lets friends touch them",
      "tail": "The hair tie used to gather it has a turquoise stone",
      "strong": "Trumpet, dividing sweets equally",
      "weak": "Solving wire puzzles",
      "family": "The furniture layout at her parents' house is calculated to perfection",
      "secrets": [
        "Actually, her ring toss skills are a guaranteed bullseye.",
        "Actually, she's famous for her amazing driving technique in racing games."
      ]
    }
  },
  "rose-kingdom": {
    "charId": 1144,
    "urlName": "rose-kingdom",
    "status": "upcoming",
    "colorMain": "#cb363d",
    "colorSub": "#52606b",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1144.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/114401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1144_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1144.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1144.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rose-kingdom-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rose-kingdom-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/rose-kingdom",
    "height": 155,
    "birthday": "5/10",
    "rlRecord": "6-2-3-14",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The prince of roses carrying his family's cherished dream",
      "selfIntro": "Rose Kingdom. A member of the Rose Clan, and the one who will fulfill its long-cherished wish. ...I'm counting on your support.",
      "ears": "Prefers to wear ear caps in the bath whenever possible",
      "tail": "Smells like roses when fluttering in the wind",
      "strong": "Can eat without making a single sound with the tableware",
      "weak": "The smell of disinfectant",
      "family": "Everyone plants a commemorative rose on the day they are born",
      "secrets": [
        "Actually, she saw a fairy when she was little.",
        "Actually, she regularly receives herb cookies from her family's pastry chef."
      ]
    }
  },
  "rulership": {
    "charId": 1145,
    "urlName": "rulership",
    "status": "upcoming",
    "colorMain": "#beab08",
    "colorSub": "#3a4c5c",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1145.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/114501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1145_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1145.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1145.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rulership-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rulership-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30313.png",
      "https://media.gametora.com/umamusume/supports/full/small/10147.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/rulership",
    "height": 160,
    "birthday": "5/15",
    "rlRecord": "8-2-4-6",
    "lore": {
      "class": "Senior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "The shrewd ruler of the board, though with a heart made of glass",
      "selfIntro": "I am Rulership. With my flawless strategy, I shall magnificently dominate the board known as the Twinkle Series!",
      "ears": "Feels calmer when wearing a headset",
      "tail": "Often has marks from her sleeping bag",
      "strong": "Board games in general, swimming, psychology",
      "weak": "Cats, crowds, flying bugs",
      "family": "Her concentration improves when using her little brother's piano as BGM",
      "secrets": [
        "Actually, she has a go-to tailor in Italy.",
        "Actually, she chooses hotels based on the quality of their doormen."
      ]
    }
  },
  "efforia": {
    "charId": 1146,
    "urlName": "efforia",
    "status": "upcoming",
    "colorMain": "#3cbba7",
    "colorSub": "#b33137",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1146.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1146_114601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1146_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1146.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1146.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/efforia-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/efforia-racing.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30311.png",
      "https://media.gametora.com/umamusume/supports/full/small/10146.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/efforia",
    "height": 164,
    "birthday": "3/10",
    "rlRecord": "6-1-0-4",
    "lore": {
      "class": "Junior Division",
      "dorm": "Miho Dormitory",
      "tagline": "A lady of a prestigious family who runs in accordance with destiny",
      "selfIntro": "—I'm Efforia. No matter the race, I will always win. If that is the destiny I must follow.",
      "secrets": [
        "Actually, her kyudo skills are so good she can shoot down falling leaves."
      ]
    }
  },
  "titleholder": {
    "charId": 1148,
    "urlName": "titleholder",
    "status": "upcoming",
    "colorMain": "#4ea547",
    "colorSub": "#ebe367",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1148.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1148_114801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1148_114801.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1148.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1148.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/titleholder-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/titleholder-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/titleholder",
    "height": 155,
    "birthday": "2/10",
    "rlRecord": "7-3-1-8",
    "lore": {
      "secrets": [
        "Actually, if you want to know how she's doing lately, it's faster to check her sister's Umasta."
      ]
    }
  },
  "phalaenopsis": {
    "charId": 1149,
    "urlName": "phalaenopsis",
    "status": "upcoming",
    "colorMain": "#5ba4d9",
    "colorSub": "#ae4555",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1149.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/trainee/256/114901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1149_000005.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1149.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1149.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/phalaenopsis-uniform.png",
    "fullRacingArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/phalaenopsis-racing.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/phalaenopsis",
    "height": 151,
    "birthday": "4/4",
    "rlRecord": "7-1-1-7",
    "lore": {
      "class": "Junior Division",
      "dorm": "Ritto Dormitory",
      "tagline": "Mowing down the shackles, blooming fiercely is the flower of the battlefield",
      "selfIntro": "I'm Phalaenopsis. What do I care for misfortune or disadvantage? To repay a past debt of gratitude, I will crush everything in my path.",
      "ears": "Her ear covers are handmade by the kids from her old club",
      "tail": "Never forgets to tie it with a motoyui cord when going to bed",
      "strong": "Hanafuda, searching for hidden gem shops",
      "weak": "Closed rooms",
      "family": "There is a shinai in every room, always ready for battle",
      "secrets": [
        "Actually, her naming sense is like a samurai's."
      ]
    }
  },
  "maurice": {
    "charId": 1152,
    "urlName": "maurice",
    "status": "upcoming",
    "colorMain": "#B0495A",
    "colorSub": "#F5E2A4",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1152.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1152_115201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1152_115201.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1152.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1152.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/maurice",
    "height": 159,
    "birthday": "3/2",
    "rlRecord": "11-2-1-4",
    "lore": {
      "dorm": "Miho Dormitory",
      "tagline": "Gentle, humble powerhouse driven by extraordinary emotion-fueled concentration",
      "selfIntro": "I'm Maurice. I'm usually pretty easygoing, so just tell me clearly when it's time to lock in—I promise I'll give every honest stride when it counts.",
      "ears": "Tends to circle and massage her ears gently after intense concentration.",
      "tail": "Occasionally braids her tail on calm mornings.",
      "strong": "Making kids laugh with tongue-out funny faces, locking into extreme race-day focus",
      "weak": "Finding reminders of her own fame online; getting intimidated by Mejiro-family decor at home",
      "family": "Her father is an actor (a nod to Screen Hero); Miho Dorm roommate is Gran Alegria.",
      "secrets": [
        "Secretly flusters and closes the tab whenever she accidentally sees praise about herself online.",
        "Always circles and massages her ears right after finishing an intense focus session."
      ]
    }
  },
  "win-marilyn": {
    "charId": 1153,
    "urlName": "win-marilyn",
    "status": "upcoming",
    "colorMain": "#da483a",
    "colorSub": "#ffda93",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_1153.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1153_115301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/1153_115301.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/1153.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/1153.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/win-marilyn",
    "height": 158,
    "birthday": "5/23",
    "rlRecord": "6-2-1-13"
  },
  "happy-meek": {
    "charId": 2001,
    "urlName": "happy-meek",
    "status": "npc",
    "colorMain": "#FFFFFF",
    "colorSub": "#FFFFFF",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2001.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2001_200101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2001_000002.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2001.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2001.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/happy-meek-uniform.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/happy-meek",
    "height": 163,
    "birthday": "3/20",
    "lore": {
      "tagline": "The epitome of gentle. Talents of the greatest scale take time to bloom!",
      "secrets": [
        "Did you know? She's really good at tongue twisters."
      ]
    }
  },
  "bitter-glasse": {
    "charId": 2002,
    "urlName": "bitter-glasse",
    "status": "npc",
    "colorMain": "#ed4f44",
    "colorSub": "#674445",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2002.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2002_200201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2002_200201.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2002.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2002.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/bitter-glasse-uniform.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/bitter-glasse",
    "height": 160,
    "birthday": "4/1",
    "lore": {
      "secrets": [
        "Did you know? She's popular among foodies for her soba noodle blog."
      ]
    }
  },
  "little-cocon": {
    "charId": 2003,
    "urlName": "little-cocon",
    "status": "npc",
    "colorMain": "#6973ab",
    "colorSub": "#61c9f5",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2003.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2003_200301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2003_200301.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2003.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2003.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/little-cocon-uniform.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/little-cocon",
    "height": 154,
    "birthday": "3/14",
    "lore": {
      "secrets": [
        "Did you know? On social media she only posts pics of clothes she's bought or her nails after she's done them."
      ]
    }
  },
  "montjeu": {
    "charId": 2004,
    "urlName": "montjeu",
    "status": "npc",
    "colorMain": "#da483a",
    "colorSub": "#ffda93",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2004.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2004_200401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2004_200401.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2004.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2004.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/montjeu",
    "height": 172,
    "birthday": "4/4",
    "rlRecord": "11-2-0-3"
  },
  "venus-paques": {
    "charId": 2005,
    "urlName": "venus-paques",
    "status": "npc",
    "colorMain": "#215a95",
    "colorSub": "#db4977",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2005.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2005_200501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2005_200501.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2005.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2005.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/venus-paques-uniform.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/venus-paques",
    "height": 155,
    "birthday": "4/27",
    "lore": {
      "secrets": [
        "Actually, her private life is so sloppy that her master occasionally scolds her."
      ]
    }
  },
  "rigantona": {
    "charId": 2006,
    "urlName": "rigantona",
    "status": "npc",
    "colorMain": "#da6642",
    "colorSub": "#755151",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2006.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2006_200601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/2006_200601.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2006.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2006.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/rigantona-uniform.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/rigantona",
    "height": 170,
    "birthday": "4/22",
    "lore": {
      "secrets": [
        "Actually, she catches colds easily, so her loungewear is super fluffy."
      ]
    }
  },
  "sonon-elfie": {
    "charId": 2007,
    "urlName": "sonon-elfie",
    "status": "npc",
    "colorMain": "#f07736",
    "colorSub": "#ffa6d1",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2007.png",
    "racingUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2007.png",
    "uniformUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2007.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2007.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2007.png",
    "fullUniformArtUrl": "https://media.gametora.com/umamusume/characters/official-art/thumb/sonon-elfie-uniform.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/sonon-elfie",
    "height": 175,
    "birthday": "3/23",
    "lore": {
      "secrets": [
        "Actually, going out with Suzuka-san is her personal reward."
      ]
    }
  },
  "st-2": {
    "charId": 2008,
    "urlName": "st-2",
    "status": "npc",
    "colorMain": "#FFFFFF",
    "colorSub": "#FFFFFF",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2008.png",
    "racingUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2008.png",
    "uniformUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_2008.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/2008.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/2008.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/st-2",
    "height": 157,
    "birthday": "8/2"
  },
  "tazuna-hayakawa": {
    "charId": 9001,
    "urlName": "tazuna-hayakawa",
    "status": "npc",
    "colorMain": "#44A705",
    "colorSub": "#F3CD00",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9001.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9001_900101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9001_900101.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9001.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9001.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30021.png",
      "https://media.gametora.com/umamusume/supports/full/small/30305.png",
      "https://media.gametora.com/umamusume/supports/full/small/10021.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tazuna-hayakawa",
    "height": 166,
    "birthday": "5/2",
    "rlRecord": "10-0-0-0",
    "lore": {
      "tagline": "The secretary to the Tracen Academy director has a wonderful smile.",
      "selfIntro": "Hello. I'm Tazuna Hayakawa, the Tracen Academy director's secretary. I'm here to ensure that everyone has the best on-campus experience possible. ♪",
      "secrets": [
        "Did you know? On days when something good happens, she cooks dinner in a special clay pot to celebrate."
      ]
    }
  },
  "yayoi-akikawa": {
    "charId": 9002,
    "urlName": "yayoi-akikawa",
    "status": "npc",
    "colorMain": "#FC8056",
    "colorSub": "#D1BDBA",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9002.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9002_900201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9002_900201.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9002.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9002.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30207.png",
      "https://media.gametora.com/umamusume/supports/full/small/10109.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/yayoi-akikawa",
    "height": 140,
    "birthday": "3/15",
    "rlRecord": "5-2-3-10",
    "lore": {
      "tagline": "Welcome! The Tracen Academy Chairwoman overflowing with love for her students",
      "selfIntro": "I am Chairwoman Yayoi Akikawa! I vow to give my all for our school's students and the trainers who support them! Please, rely on me as much as you like!",
      "secrets": [
        "Did you know? She almost added a revolving sushi bar to the cafeteria, but was stopped."
      ]
    }
  },
  "etsuko-otonashi": {
    "charId": 9003,
    "urlName": "etsuko-otonashi",
    "status": "npc",
    "colorMain": "#FFFFFF",
    "colorSub": "#FFFFFF",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9003.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9003_900301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9003_900301.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9003.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9003.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/etsuko-otonashi",
    "height": 168,
    "birthday": "5/3",
    "lore": {
      "secrets": [
        "Did you know? She can speak seven languages."
      ]
    }
  },
  "aoi-kiryuin": {
    "charId": 9004,
    "urlName": "aoi-kiryuin",
    "status": "npc",
    "colorMain": "#464ed2",
    "colorSub": "#e48cfa",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9004.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9004_900401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9004_900401.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9004.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9004.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/20021.png",
      "https://media.gametora.com/umamusume/supports/full/small/10022.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/aoi-kiryuin",
    "height": 155,
    "birthday": "10/13",
    "lore": {
      "tagline": "Meeting challenges head-on! This trainer is highly motivated.",
      "selfIntro": "Hello. I'm Aoi Kiryuin, a new trainer here at Tracen Academy. I'm still learning as I go, but I'll do my absolute best!",
      "secrets": [
        "Did you know? She once received a letter of commendation for catching a purse snatcher."
      ]
    }
  },
  "sasami-anshinzawa": {
    "charId": 9005,
    "urlName": "sasami-anshinzawa",
    "status": "npc",
    "colorMain": "#df4945",
    "colorSub": "#c3cacd",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9005.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9005_900501.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9005_900501.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9005.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9005.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30080.png",
      "https://media.gametora.com/umamusume/supports/full/small/10074.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/sasami-anshinzawa",
    "height": 173,
    "birthday": "11/11",
    "lore": {
      "tagline": "The subject of pointed interest wherever she goes. World's greatest(?) acupuncturist.",
      "selfIntro": "Sasami Anshinzawa, (apprentice of a) legendary acupuncturist, at your service! With one little poke, I'll have you ready to take on the world! Wow, right? No worries! ☆",
      "secrets": [
        "Did you know? She makes all her own clothes."
      ]
    }
  },
  "riko-kashimoto": {
    "charId": 9006,
    "urlName": "riko-kashimoto",
    "status": "npc",
    "colorMain": "#54498c",
    "colorSub": "#8b9096",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9006.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9006_900601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9006_900601.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9006.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9006.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30036.png",
      "https://media.gametora.com/umamusume/supports/full/small/10060.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/riko-kashimoto",
    "height": 166,
    "birthday": "7/1",
    "lore": {
      "tagline": "A professional straight from the URA, she is firm yet kind.",
      "selfIntro": "I'm Riko Kashimoto. It is the role of a trainer to look after the health of their Umamusume. Therefore, it's appropriate to have some level of anxiety regarding one's work.",
      "secrets": [
        "Did you know? If she has more than two cups of coffee, she won't be able to sleep all night."
      ]
    }
  },
  "beauty-anshinzawa": {
    "charId": 9007,
    "urlName": "beauty-anshinzawa",
    "status": "npc",
    "colorMain": "#FFFFFF",
    "colorSub": "#FFFFFF",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9007.png",
    "racingUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9007.png",
    "uniformUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9007.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9007.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9007.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/beauty-anshinzawa",
    "height": 173,
    "birthday": "11/11",
    "lore": {
      "secrets": [
        "Actually, the first person in her life who gave her that 'ding!' spark was her older sister."
      ]
    }
  },
  "light-hello": {
    "charId": 9008,
    "urlName": "light-hello",
    "status": "npc",
    "colorMain": "#f482a2",
    "colorSub": "#92ddcd",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9008.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9008_900801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9008_900801.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9008.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9008.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30052.png",
      "https://media.gametora.com/umamusume/supports/full/small/10083.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/light-hello",
    "height": 157,
    "birthday": "3/25",
    "lore": {
      "tagline": "The event producer connecting hearts and creating stages where everyone can shine.",
      "selfIntro": "My name's Light Hello, and I'm mainly an event planner. I'd be happy to give everyone on stage a nudge so they can shine their brightest.",
      "secrets": [
        "Did you know? Her singing voice is like her grandmother's."
      ]
    }
  },
  "darley-arabian": {
    "charId": 9040,
    "urlName": "darley-arabian",
    "status": "npc",
    "colorMain": "#d84556",
    "colorSub": "#ddaa4d",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9040.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9040_904001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9040_904001.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9040.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9040.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30137.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/darley-arabian",
    "height": 165,
    "birthday": "2/24",
    "lore": {
      "tagline": "A cheerful and wise leader who values individuality.",
      "selfIntro": "I'm Darley Arabian. Every Umamusume has something that makes them special—each one a star. I'll help you fulfill their potential, little lamb!",
      "secrets": [
        "Did you know? She cheers up kids who seem down by giving them piggyback rides."
      ]
    }
  },
  "godolphin-barb": {
    "charId": 9041,
    "urlName": "godolphin-barb",
    "status": "npc",
    "colorMain": "#3381d8",
    "colorSub": "#20c8cf",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9041.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9041_904101.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9041_904101.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9041.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9041.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/godolphin-barb",
    "height": 160,
    "birthday": "2/24",
    "lore": {
      "tagline": "An elegant teacher brimming with an all-encompassing kindness.",
      "selfIntro": "Call me Godolphin Barb. It's our bonds with the people important to us that give us the impetus to run. I will lend you my strength too.",
      "secrets": [
        "Did you know? She often leads animal therapy sessions (especially ones with cats), but receives the most healing benefits herself."
      ]
    }
  },
  "byerley-turk": {
    "charId": 9042,
    "urlName": "byerley-turk",
    "status": "npc",
    "colorMain": "#bba61d",
    "colorSub": "#7874c9",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9042.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9042_904201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9042_904201.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9042.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9042.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/byerley-turk",
    "height": 167,
    "birthday": "2/24",
    "lore": {
      "tagline": "Beneath the tough, soldierly persona lies a heart with a deep love for her fellow Umamusume.",
      "selfIntro": "My name is Byerley Turk. Strength is of the utmost importance for an Umamusume. Those I train will become strong enough to carve their legends into the track.",
      "secrets": [
        "Did you know? She loves little accessories that resemble feathers or wings."
      ]
    }
  },
  "mei-satake": {
    "charId": 9043,
    "urlName": "mei-satake",
    "status": "npc",
    "colorMain": "#e4ac34",
    "colorSub": "#5e4b3c",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9043.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9043_904301.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9043_904301.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9043.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9043.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30160.png",
      "https://media.gametora.com/umamusume/supports/full/small/10094.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/mei-satake",
    "height": 141,
    "birthday": "4/11",
    "lore": {
      "tagline": "A dream-chasing leader who continues to challenge the world",
      "selfIntro": "I'm Mei Satake! Leave European race analysis to me. Let's make the unprecedented dream of conquering the Prix de l'Arc de Triomphe come true together!",
      "secrets": [
        "Actually, she's crazy strong at push-hands sumo."
      ]
    }
  },
  "ryoka-tsurugi": {
    "charId": 9044,
    "urlName": "ryoka-tsurugi",
    "status": "npc",
    "colorMain": "#b26fbd",
    "colorSub": "#ffad93",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9044.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9044_904401.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9044_904401.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9044.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9044.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30188.png",
      "https://media.gametora.com/umamusume/supports/full/small/10104.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/ryoka-tsurugi",
    "height": 160,
    "birthday": "9/30",
    "lore": {
      "tagline": "A capable producer aiming for the ultimate entertainment",
      "selfIntro": "I'm Ryoka Tsurugi. Every day, I produce a variety of content. I will deliver the ultimate excitement to all of you.",
      "secrets": [
        "Actually, she prefers eating sashimi with just wasabi."
      ]
    }
  },
  "sugar-lights": {
    "charId": 9045,
    "urlName": "sugar-lights",
    "status": "npc",
    "colorMain": "#5cc0ad",
    "colorSub": "#c85382",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9045.png",
    "racingUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9045.png",
    "uniformUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9045.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9045.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9045.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/sugar-lights",
    "height": 157,
    "birthday": "6/10",
    "lore": {
      "secrets": [
        "Actually, she likes online shopping, but she's bad at it."
      ]
    }
  },
  "st-lite": {
    "charId": 9046,
    "urlName": "st-lite",
    "status": "npc",
    "colorMain": "#5bb1de",
    "colorSub": "#ebc6ac",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9046.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9046_904601.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9046_904601.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9046.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9046.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/st-lite",
    "height": 158,
    "birthday": "4/2",
    "lore": {
      "tagline": "Japan's first Triple Crown Umamusume who showed how to achieve greatness",
      "selfIntro": "St Lite. As the first in Japan to claim the Triple Crown, I shall bestow wisdom and blessings upon you all.",
      "secrets": [
        "Actually a master of iaido."
      ]
    }
  },
  "speed-symboli": {
    "charId": 9047,
    "urlName": "speed-symboli",
    "status": "npc",
    "colorMain": "#10a546",
    "colorSub": "#e3e3e3",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9047.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9047_904701.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9047_904701.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9047.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9047.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30241.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/speed-symboli",
    "height": 170,
    "birthday": "5/3",
    "lore": {
      "tagline": "A legendary pioneer who paved the way to the world.",
      "selfIntro": "I'm Speed Symboli. I believe in the infinite potential sleeping within you. Now, shall we turn the world upside down?",
      "secrets": [
        "Actually, during her active racing days, she often got overwhelmed with emotion and shed tears after crossing the finish line."
      ]
    }
  },
  "haiseiko": {
    "charId": 9048,
    "urlName": "haiseiko",
    "status": "npc",
    "colorMain": "#c23c94",
    "colorSub": "#e3f5ff",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9048.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9048_904801.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9048_904801.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9048.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9048.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/haiseiko",
    "height": 167,
    "birthday": "3/6",
    "lore": {
      "tagline": "A national superstar☆ The monster idol who sparked a nationwide frenzy♪",
      "selfIntro": "Hello, I'm Haiseiko! The original 'Monster-chan' is~... going to steal your heart too. Chomp♪",
      "secrets": [
        "Actually, her go-to good-luck meal before a race is anything with garlic. (Just a secret between us♪)"
      ]
    }
  },
  "tucker-bryne": {
    "charId": 9049,
    "urlName": "tucker-bryne",
    "status": "npc",
    "colorMain": "#c4b076",
    "colorSub": "#00857d",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9049.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9049_904901.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9049_904901.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9049.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9049.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30257.png",
      "https://media.gametora.com/umamusume/supports/full/small/10128.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/tucker-bryne",
    "height": 168,
    "birthday": "6/21",
    "lore": {
      "tagline": "The manager of the Deserted Island Project, charging forward with a passionate heart.",
      "selfIntro": "My name is Tucker Bryne! Wishing for further leaps from you Umamusume, I've launched the Deserted Island Project! Now, unleash your instincts!",
      "secrets": [
        "Actually tried wearing contact lenses once, but gave up."
      ]
    }
  },
  "kiyoko-hoshina": {
    "charId": 9050,
    "urlName": "kiyoko-hoshina",
    "status": "npc",
    "colorMain": "#316757",
    "colorSub": "#343f3e",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9050.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9050_905001.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9050_905001.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9050.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9050.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30276.png",
      "https://media.gametora.com/umamusume/supports/full/small/10138.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/kiyoko-hoshina",
    "height": 170,
    "birthday": "4/7",
    "lore": {
      "tagline": "The hot spring goddess who has mastered the art of rest and relaxation.",
      "selfIntro": "I'm Kenko Hoshina, the proprietress of Yukoma Inn. Hot springs are wonderful for fatigue and injuries. Yes indeed, health comes first... oh my, hohoho!",
      "secrets": [
        "Actually goes to a hula dancing class once a week."
      ]
    }
  },
  "yunohana-bloom": {
    "charId": 9051,
    "urlName": "yunohana-bloom",
    "status": "npc",
    "colorMain": "#da483a",
    "colorSub": "#ffda93",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9051.png",
    "racingUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9051.png",
    "uniformUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9051.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9051.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9051.png",
    "supportArtUrls": [],
    "galleryUrl": "https://gametora.com/umamusume/characters/yunohana-bloom",
    "height": 162,
    "birthday": "6/26",
    "lore": {
      "secrets": [
        "Actually looks forward to the year-end comedy award shows months in advance."
      ]
    }
  },
  "azuma": {
    "charId": 9052,
    "urlName": "azuma",
    "status": "npc",
    "colorMain": "#de3b34",
    "colorSub": "#ddccb3",
    "iconUrl": "https://gametora.com/images/umamusume/characters/icons/chr_icon_9052.png",
    "racingUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9052_905201.png",
    "uniformUrl": "https://media.gametora.com/umamusume/characters/portrait/profile/thumb/9052_905201.png",
    "casualUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/thumb/9052.png",
    "casualFullUrl": "https://media.gametora.com/umamusume/characters/render/profile/idle/9052.png",
    "supportArtUrls": [
      "https://media.gametora.com/umamusume/supports/full/small/30323.png",
      "https://media.gametora.com/umamusume/supports/full/small/10149.png"
    ],
    "galleryUrl": "https://gametora.com/umamusume/characters/azuma",
    "height": 172,
    "lore": {
      "tagline": "A guide who appears once every twelve years, wishing for an eternal bond.",
      "selfIntro": "I am Azuma, the shrine maiden of the Shundaisai. Let us protect, cherish, and pass on the bond between Umamusume and humans to the next generation.",
      "secrets": []
    }
  }
};
