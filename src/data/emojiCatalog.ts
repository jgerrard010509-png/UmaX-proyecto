export type EmojiCategoryId =
  | 'recent'
  | 'smileys'
  | 'people'
  | 'animals'
  | 'food'
  | 'travel'
  | 'activities'
  | 'symbols'
  | 'flags';

export interface EmojiEntry {
  emoji: string;
  name: string;
  category: Exclude<EmojiCategoryId, 'recent'>;
  keywords: string[];
}

export const EMOJI_CATEGORIES: Array<{
  id: EmojiCategoryId;
  label: string;
  icon: string;
}> = [
  { id: 'recent', label: 'Recent', icon: '🕒' },
  { id: 'smileys', label: 'Smileys', icon: '😀' },
  { id: 'people', label: 'People', icon: '👋' },
  { id: 'animals', label: 'Nature', icon: '🌸' },
  { id: 'food', label: 'Food', icon: '🍎' },
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'activities', label: 'Objects', icon: '🏆' },
  { id: 'symbols', label: 'Symbols', icon: '❤️' },
  { id: 'flags', label: 'Flags', icon: '🇯🇵' },
];

export const EMOJI_CATALOG: EmojiEntry[] = [
  // --- Smileys & Emotion ---
  { emoji: '😀', name: 'Grinning Face', category: 'smileys', keywords: ['smile', 'happy', 'grin', 'joy'] },
  { emoji: '😃', name: 'Grinning Face with Big Eyes', category: 'smileys', keywords: ['smile', 'happy', 'excited'] },
  { emoji: '😄', name: 'Grinning Face with Smiling Eyes', category: 'smileys', keywords: ['happy', 'laugh', 'smile'] },
  { emoji: '😁', name: 'Beaming Face', category: 'smileys', keywords: ['grin', 'smile', 'cheese'] },
  { emoji: '😆', name: 'Grinning Squinting Face', category: 'smileys', keywords: ['laugh', 'xd', 'haha'] },
  { emoji: '😅', name: 'Grinning Face with Sweat', category: 'smileys', keywords: ['nervous', 'phew', 'awkward', 'sweat'] },
  { emoji: '🤣', name: 'Rolling on the Floor Laughing', category: 'smileys', keywords: ['rofl', 'lmao', 'laughing', 'funny'] },
  { emoji: '😂', name: 'Face with Tears of Joy', category: 'smileys', keywords: ['laughing', 'lol', 'funny', 'crying laughing', 'tears'] },
  { emoji: '🙂', name: 'Slightly Smiling Face', category: 'smileys', keywords: ['smile', 'fine', 'ok'] },
  { emoji: '🙃', name: 'Upside-Down Face', category: 'smileys', keywords: ['silly', 'sarcasm', 'ironic'] },
  { emoji: '😉', name: 'Winking Face', category: 'smileys', keywords: ['wink', 'flirt', 'tease'] },
  { emoji: '😊', name: 'Smiling Face with Smiling Eyes', category: 'smileys', keywords: ['blush', 'warm', 'happy', 'shy'] },
  { emoji: '😇', name: 'Smiling Face with Halo', category: 'smileys', keywords: ['angel', 'innocent', 'halo'] },
  { emoji: '🥰', name: 'Smiling Face with Hearts', category: 'smileys', keywords: ['love', 'adore', 'crush', 'affection', 'warm'] },
  { emoji: '😍', name: 'Heart Eyes', category: 'smileys', keywords: ['love', 'crush', 'heart', 'adore'] },
  { emoji: '🤩', name: 'Star-Struck', category: 'smileys', keywords: ['wow', 'amazed', 'star', 'excited'] },
  { emoji: '😘', name: 'Face Blowing a Kiss', category: 'smileys', keywords: ['kiss', 'love', 'muah', 'flirt'] },
  { emoji: '😗', name: 'Kissing Face', category: 'smileys', keywords: ['kiss', 'whistle'] },
  { emoji: '☺️', name: 'Smiling Face', category: 'smileys', keywords: ['blush', 'soft', 'happy'] },
  { emoji: '😋', name: 'Face Savoring Food', category: 'smileys', keywords: ['yum', 'delicious', 'hungry', 'food'] },
  { emoji: '😛', name: 'Face with Tongue', category: 'smileys', keywords: ['tongue', 'silly', 'blep'] },
  { emoji: '😜', name: 'Winking Face with Tongue', category: 'smileys', keywords: ['playful', 'tease', 'wink', 'silly'] },
  { emoji: '🤪', name: 'Zany Face', category: 'smileys', keywords: ['crazy', 'goofy', 'chaotic', 'gold ship'] },
  { emoji: '🤨', name: 'Raised Eyebrow', category: 'smileys', keywords: ['sus', 'skeptical', 'doubt', 'hmm'] },
  { emoji: '🧐', name: 'Face with Monocle', category: 'smileys', keywords: ['inspect', 'curious', 'detective', 'ikuno'] },
  { emoji: '🤓', name: 'Nerd Face', category: 'smileys', keywords: ['nerd', 'glasses', 'study', 'smart'] },
  { emoji: '😎', name: 'Smiling Face with Sunglasses', category: 'smileys', keywords: ['cool', 'sunglasses', 'swag', 'aura'] },
  { emoji: '😏', name: 'Smirking Face', category: 'smileys', keywords: ['smirk', 'smug', 'tease', 'flirt'] },
  { emoji: '😒', name: 'Unamused Face', category: 'smileys', keywords: ['annoyed', 'meh', 'bored', 'done'] },
  { emoji: '🙄', name: 'Face with Rolling Eyes', category: 'smileys', keywords: ['eye roll', 'sarcasm', 'sigh'] },
  { emoji: '😬', name: 'Grimacing Face', category: 'smileys', keywords: ['awkward', 'yikes', 'cringe', 'oops'] },
  { emoji: '😌', name: 'Relieved Face', category: 'smileys', keywords: ['relief', 'calm', 'peaceful', 'relaxed'] },
  { emoji: '😔', name: 'Pensive Face', category: 'smileys', keywords: ['sad', 'down', 'disappointed', 'sigh'] },
  { emoji: '😪', name: 'Sleepy Face', category: 'smileys', keywords: ['sleep', 'sleepy', 'tired', 'nap'] },
  { emoji: '😴', name: 'Sleeping Face', category: 'smileys', keywords: ['sleep', 'sleeping', 'zzz', 'nap', 'bedtime', 'tired'] },
  { emoji: '🤤', name: 'Drooling Face', category: 'smileys', keywords: ['drool', 'hungry', 'delicious'] },
  { emoji: '😷', name: 'Face with Medical Mask', category: 'smileys', keywords: ['sick', 'mask'] },
  { emoji: '🥴', name: 'Woozy Face', category: 'smileys', keywords: ['dizzy', 'tired', 'drunk', 'weird'] },
  { emoji: '😵', name: 'Knocked-Out Face', category: 'smileys', keywords: ['dead', 'shock', 'dizzy'] },
  { emoji: '🤯', name: 'Exploding Head', category: 'smileys', keywords: ['mind blown', 'shock', 'boom', 'crazy'] },
  { emoji: '🥳', name: 'Partying Face', category: 'smileys', keywords: ['party', 'celebrate', 'birthday', 'yay'] },
  { emoji: '🥺', name: 'Pleading Face', category: 'smileys', keywords: ['puppy eyes', 'please', 'shy', 'soft', 'cute'] },
  { emoji: '🥹', name: 'Face Holding Back Tears', category: 'smileys', keywords: ['emotional', 'touched', 'proud', 'tears'] },
  { emoji: '😳', name: 'Flushed Face', category: 'smileys', keywords: ['blush', 'flustered', 'shy', 'embarrassed', 'shock'] },
  { emoji: '😱', name: 'Face Screaming in Fear', category: 'smileys', keywords: ['shock', 'scared', 'omg', 'panic'] },
  { emoji: '😨', name: 'Fearful Face', category: 'smileys', keywords: ['nervous', 'afraid', 'panic'] },
  { emoji: '😰', name: 'Anxious Face with Sweat', category: 'smileys', keywords: ['nervous', 'anxious', 'sweat'] },
  { emoji: '😥', name: 'Sad but Relieved Face', category: 'smileys', keywords: ['sad', 'sweat', 'phew'] },
  { emoji: '😢', name: 'Crying Face', category: 'smileys', keywords: ['cry', 'sad', 'tear'] },
  { emoji: '😭', name: 'Loudly Crying Face', category: 'smileys', keywords: ['cry', 'crying', 'sob', 'sad', 'dramatic', 'laughing'] },
  { emoji: '😤', name: 'Face with Steam From Nose', category: 'smileys', keywords: ['proud', 'pout', 'huff', 'determined', 'tsundere'] },
  { emoji: '😠', name: 'Angry Face', category: 'smileys', keywords: ['angry', 'mad', 'annoyed'] },
  { emoji: '😡', name: 'Pouting Face', category: 'smileys', keywords: ['rage', 'furious', 'angry', 'red'] },
  { emoji: '🤔', name: 'Thinking Face', category: 'smileys', keywords: ['think', 'hmm', 'wonder', 'question'] },
  { emoji: '🤭', name: 'Face with Hand Over Mouth', category: 'smileys', keywords: ['giggle', 'oops', 'shy', 'teehee'] },
  { emoji: '🤫', name: 'Shushing Face', category: 'smileys', keywords: ['secret', 'quiet', 'shh'] },
  { emoji: '🫡', name: 'Saluting Face', category: 'smileys', keywords: ['salute', 'respect', 'yes sir', 'roger'] },
  { emoji: '🫠', name: 'Melting Face', category: 'smileys', keywords: ['melt', 'flustered', 'embarrassed', 'tired'] },
  { emoji: '🫣', name: 'Face with Peeking Eye', category: 'smileys', keywords: ['peek', 'shy', 'nervous', 'scared'] },
  { emoji: '💀', name: 'Skull', category: 'smileys', keywords: ['dead', 'skull', 'lmao', 'rip', 'funny'] },
  { emoji: '🤡', name: 'Clown Face', category: 'smileys', keywords: ['clown', 'fool', 'joke'] },
  { emoji: '👻', name: 'Ghost', category: 'smileys', keywords: ['ghost', 'spooky', 'boo'] },
  { emoji: '💤', name: 'ZZZ', category: 'smileys', keywords: ['sleep', 'zzz', 'sleeping', 'tired', 'nap', 'snore'] },

  // --- People & Body ---
  { emoji: '👋', name: 'Waving Hand', category: 'people', keywords: ['hi', 'hello', 'bye', 'wave'] },
  { emoji: '🤚', name: 'Raised Back of Hand', category: 'people', keywords: ['hand', 'stop'] },
  { emoji: '✌️', name: 'Victory Hand', category: 'people', keywords: ['peace', 'victory', 'win', 'v'] },
  { emoji: '🤞', name: 'Crossed Fingers', category: 'people', keywords: ['luck', 'hope', 'wish'] },
  { emoji: '🤟', name: 'Love-You Gesture', category: 'people', keywords: ['love', 'rock'] },
  { emoji: '👌', name: 'OK Hand', category: 'people', keywords: ['ok', 'perfect', 'nice'] },
  { emoji: '🤌', name: 'Pinched Fingers', category: 'people', keywords: ['chef kiss', 'italian', 'perfect'] },
  { emoji: '👍', name: 'Thumbs Up', category: 'people', keywords: ['like', 'yes', 'good', 'approve', 'nice', 'ok'] },
  { emoji: '👎', name: 'Thumbs Down', category: 'people', keywords: ['dislike', 'no', 'bad'] },
  { emoji: '👏', name: 'Clapping Hands', category: 'people', keywords: ['clap', 'applause', 'bravo', 'congrats'] },
  { emoji: '🙌', name: 'Raising Hands', category: 'people', keywords: ['hype', 'yay', 'celebrate', 'praise'] },
  { emoji: '🫶', name: 'Heart Hands', category: 'people', keywords: ['heart', 'love', 'support'] },
  { emoji: '🤝', name: 'Handshake', category: 'people', keywords: ['deal', 'agree', 'team', 'ally'] },
  { emoji: '🙏', name: 'Folded Hands', category: 'people', keywords: ['please', 'thanks', 'pray', 'grateful'] },
  { emoji: '💪', name: 'Flexed Biceps', category: 'people', keywords: ['strong', 'muscle', 'training', 'gym'] },
  { emoji: '👀', name: 'Eyes', category: 'people', keywords: ['eyes', 'look', 'tea', 'gossip', 'sus', 'watch'] },
  { emoji: '🫂', name: 'People Hugging', category: 'people', keywords: ['hug', 'comfort', 'warm', 'care'] },
  { emoji: '🏃‍♀️', name: 'Woman Running', category: 'people', keywords: ['run', 'running', 'sprint', 'race', 'uma', 'training'] },
  { emoji: '🫡', name: 'Salute', category: 'people', keywords: ['salute', 'respect', 'roger'] },
  { emoji: '💅', name: 'Nail Polish', category: 'people', keywords: ['slay', 'sassy', 'unbothered', 'diva'] },
  { emoji: '🤦‍♀️', name: 'Woman Facepalming', category: 'people', keywords: ['facepalm', 'sigh', 'smh'] },
  { emoji: '🤷', name: 'Shrug', category: 'people', keywords: ['shrug', 'idk', 'whatever'] },
  { emoji: '✋', name: 'Raised Hand', category: 'people', keywords: ['hi', 'wait', 'stop'] },
  { emoji: '👉', name: 'Backhand Index Pointing Right', category: 'people', keywords: ['point', 'right', 'shy'] },
  { emoji: '👈', name: 'Backhand Index Pointing Left', category: 'people', keywords: ['point', 'left', 'shy'] },

  // --- Animals & Nature ---
  { emoji: '🌹', name: 'Rose', category: 'animals', keywords: ['rose', 'flower', 'red', 'romance', 'love'] },
  { emoji: '🥀', name: 'Wilted Flower', category: 'animals', keywords: ['wilted rose', 'rose', 'wilted', 'dead rose', 'sad', 'rip', 'heartbreak', 'dramatic'] },
  { emoji: '🌸', name: 'Cherry Blossom', category: 'animals', keywords: ['sakura', 'flower', 'spring', 'japan', 'pink'] },
  { emoji: '🌺', name: 'Hibiscus', category: 'animals', keywords: ['flower', 'tropical'] },
  { emoji: '🌻', name: 'Sunflower', category: 'animals', keywords: ['flower', 'sun', 'bright', 'yellow'] },
  { emoji: '🌷', name: 'Tulip', category: 'animals', keywords: ['flower', 'spring', 'pink'] },
  { emoji: '💐', name: 'Bouquet', category: 'animals', keywords: ['flowers', 'gift', 'congrats', 'romance'] },
  { emoji: '🍀', name: 'Four Leaf Clover', category: 'animals', keywords: ['luck', 'clover', 'green'] },
  { emoji: '🌿', name: 'Herb', category: 'animals', keywords: ['leaf', 'green', 'nature'] },
  { emoji: '🍂', name: 'Fallen Leaf', category: 'animals', keywords: ['autumn', 'fall', 'leaf'] },
  { emoji: '☀️', name: 'Sun', category: 'animals', keywords: ['sun', 'sunny', 'morning', 'bright'] },
  { emoji: '🌙', name: 'Crescent Moon', category: 'animals', keywords: ['moon', 'night', 'sleep', 'calm'] },
  { emoji: '⭐', name: 'Star', category: 'animals', keywords: ['star', 'sparkle', 'favorite'] },
  { emoji: '🌟', name: 'Glowing Star', category: 'animals', keywords: ['star', 'shine', 'winner'] },
  { emoji: '🌧️', name: 'Cloud with Rain', category: 'animals', keywords: ['rain', 'weather', 'sad'] },
  { emoji: '⚡', name: 'High Voltage', category: 'animals', keywords: ['lightning', 'fast', 'speed', 'electric', 'energy'] },
  { emoji: '🔥', name: 'Fire', category: 'animals', keywords: ['fire', 'lit', 'hot', 'hype', 'amazing', 'flame'] },
  { emoji: '❄️', name: 'Snowflake', category: 'animals', keywords: ['snow', 'winter', 'cold', 'ice'] },
  { emoji: '🌈', name: 'Rainbow', category: 'animals', keywords: ['rainbow', 'color', 'happy'] },
  { emoji: '🐱', name: 'Cat Face', category: 'animals', keywords: ['cat', 'kitty', 'cute', 'meow'] },
  { emoji: '🐶', name: 'Dog Face', category: 'animals', keywords: ['dog', 'puppy', 'cute'] },
  { emoji: '🐰', name: 'Rabbit Face', category: 'animals', keywords: ['rabbit', 'bunny', 'cute'] },
  { emoji: '🦊', name: 'Fox Face', category: 'animals', keywords: ['fox', 'clever', 'sly'] },
  { emoji: '🐺', name: 'Wolf', category: 'animals', keywords: ['wolf', 'fierce'] },
  { emoji: '🦋', name: 'Butterfly', category: 'animals', keywords: ['butterfly', 'pretty', 'blue'] },
  { emoji: '👑', name: 'Crown', category: 'animals', keywords: ['crown', 'king', 'queen', 'winner', 'champion'] },
  { emoji: '🥕', name: 'Carrot', category: 'animals', keywords: ['carrot', 'uma', 'tracen', 'food', 'vegetable'] },

  // --- Food & Drink ---
  { emoji: '🍎', name: 'Red Apple', category: 'food', keywords: ['apple', 'red apple', 'fruit', 'food'] },
  { emoji: '🍏', name: 'Green Apple', category: 'food', keywords: ['apple', 'green apple', 'fruit'] },
  { emoji: '🍓', name: 'Strawberry', category: 'food', keywords: ['strawberry', 'berry', 'sweet', 'fruit'] },
  { emoji: '🍑', name: 'Peach', category: 'food', keywords: ['peach', 'fruit', 'sweet'] },
  { emoji: '🍒', name: 'Cherries', category: 'food', keywords: ['cherry', 'fruit', 'sweet'] },
  { emoji: '🍌', name: 'Banana', category: 'food', keywords: ['banana', 'fruit'] },
  { emoji: '🍇', name: 'Grapes', category: 'food', keywords: ['grapes', 'fruit'] },
  { emoji: '🍉', name: 'Watermelon', category: 'food', keywords: ['watermelon', 'summer', 'fruit'] },
  { emoji: '🍰', name: 'Shortcake', category: 'food', keywords: ['cake', 'dessert', 'sweet', 'birthday'] },
  { emoji: '🧁', name: 'Cupcake', category: 'food', keywords: ['cupcake', 'sweet', 'dessert'] },
  { emoji: '🍨', name: 'Ice Cream', category: 'food', keywords: ['parfait', 'ice cream', 'dessert', 'sweet'] },
  { emoji: '🍧', name: 'Shaved Ice', category: 'food', keywords: ['ice', 'summer', 'dessert'] },
  { emoji: '🍩', name: 'Doughnut', category: 'food', keywords: ['donut', 'sweet', 'snack'] },
  { emoji: '🍪', name: 'Cookie', category: 'food', keywords: ['cookie', 'snack', 'sweet'] },
  { emoji: '🍫', name: 'Chocolate Bar', category: 'food', keywords: ['chocolate', 'valentine', 'sweet'] },
  { emoji: '🍜', name: 'Steaming Bowl', category: 'food', keywords: ['ramen', 'noodles', 'dinner', 'soup'] },
  { emoji: '🍙', name: 'Rice Ball', category: 'food', keywords: ['onigiri', 'rice', 'japan', 'lunch'] },
  { emoji: '🍱', name: 'Bento Box', category: 'food', keywords: ['bento', 'lunch', 'japan'] },
  { emoji: '🍣', name: 'Sushi', category: 'food', keywords: ['sushi', 'japan', 'food'] },
  { emoji: '🍔', name: 'Hamburger', category: 'food', keywords: ['burger', 'fast food', 'dinner'] },
  { emoji: '🍟', name: 'French Fries', category: 'food', keywords: ['fries', 'snack'] },
  { emoji: '🍕', name: 'Pizza', category: 'food', keywords: ['pizza', 'food', 'party'] },
  { emoji: '☕', name: 'Hot Beverage', category: 'food', keywords: ['coffee', 'tea', 'cafe', 'morning'] },
  { emoji: '🍵', name: 'Teacup Without Handle', category: 'food', keywords: ['tea', 'matcha', 'green tea', 'calm'] },
  { emoji: '🧋', name: 'Bubble Tea', category: 'food', keywords: ['boba', 'drink', 'sweet'] },
  { emoji: '🥤', name: 'Cup with Straw', category: 'food', keywords: ['drink', 'soda', 'juice'] },
  { emoji: '🥕', name: 'Carrot Snack', category: 'food', keywords: ['carrot', 'vegetable', 'tracen', 'oguri'] },

  // --- Travel & Places ---
  { emoji: '✈️', name: 'Airplane', category: 'travel', keywords: ['plane', 'flight', 'travel'] },
  { emoji: '🚄', name: 'High-Speed Train', category: 'travel', keywords: ['shinkansen', 'train', 'japan', 'fast'] },
  { emoji: '🏟️', name: 'Stadium', category: 'travel', keywords: ['racecourse', 'track', 'stadium', 'g1', 'arima'] },
  { emoji: '🏫', name: 'School', category: 'travel', keywords: ['tracen', 'academy', 'school', 'campus'] },
  { emoji: '🏠', name: 'House', category: 'travel', keywords: ['home', 'dorm', 'house'] },
  { emoji: '🌃', name: 'Night with Stars', category: 'travel', keywords: ['tokyo', 'night', 'city', 'stars'] },
  { emoji: '🌅', name: 'Sunrise', category: 'travel', keywords: ['morning', 'dawn', 'sunrise'] },
  { emoji: '🌇', name: 'Sunset', category: 'travel', keywords: ['sunset', 'evening', 'twilight'] },
  { emoji: '⛩️', name: 'Shinto Shrine', category: 'travel', keywords: ['shrine', 'japan', 'new year', 'wish'] },
  { emoji: '🗼', name: 'Tokyo Tower', category: 'travel', keywords: ['tokyo', 'japan', 'tower'] },
  { emoji: '🏖️', name: 'Beach with Umbrella', category: 'travel', keywords: ['beach', 'summer', 'camp', 'vacation'] },
  { emoji: '☕', name: 'Cafe', category: 'travel', keywords: ['cafe', 'coffee', 'hangout'] },
  { emoji: '🌍', name: 'Globe Europe-Africa', category: 'travel', keywords: ['world', 'earth', 'europe'] },
  { emoji: '🗺️', name: 'World Map', category: 'travel', keywords: ['map', 'travel'] },
  { emoji: '🚗', name: 'Automobile', category: 'travel', keywords: ['car', 'drive'] },
  { emoji: '🚲', name: 'Bicycle', category: 'travel', keywords: ['bike', 'ride'] },

  // --- Activities & Objects ---
  { emoji: '🏆', name: 'Trophy', category: 'activities', keywords: ['trophy', 'winner', 'g1', 'champion', 'first', 'cup'] },
  { emoji: '🥇', name: '1st Place Medal', category: 'activities', keywords: ['gold', 'first', 'medal', 'winner'] },
  { emoji: '🥈', name: '2nd Place Medal', category: 'activities', keywords: ['silver', 'second', 'medal'] },
  { emoji: '🥉', name: '3rd Place Medal', category: 'activities', keywords: ['bronze', 'third', 'medal'] },
  { emoji: '🏅', name: 'Sports Medal', category: 'activities', keywords: ['medal', 'race', 'award'] },
  { emoji: '🎯', name: 'Bullseye', category: 'activities', keywords: ['target', 'goal', 'accurate', 'focus'] },
  { emoji: '🏁', name: 'Chequered Flag', category: 'activities', keywords: ['race', 'finish', 'goal', 'flag'] },
  { emoji: '⏱️', name: 'Stopwatch', category: 'activities', keywords: ['time', 'split', 'record', 'training'] },
  { emoji: '🎮', name: 'Video Game', category: 'activities', keywords: ['game', 'gaming', 'arcade', 'play'] },
  { emoji: '🎵', name: 'Musical Note', category: 'activities', keywords: ['music', 'song', 'winning live', 'concert'] },
  { emoji: '🎤', name: 'Microphone', category: 'activities', keywords: ['sing', 'concert', 'live', 'idol'] },
  { emoji: '🎧', name: 'Headphone', category: 'activities', keywords: ['music', 'listen', 'chill'] },
  { emoji: '📚', name: 'Books', category: 'activities', keywords: ['study', 'book', 'read', 'school'] },
  { emoji: '📝', name: 'Memo', category: 'activities', keywords: ['notes', 'write', 'plan'] },
  { emoji: '🎁', name: 'Wrapped Gift', category: 'activities', keywords: ['gift', 'present', 'birthday'] },
  { emoji: '🎉', name: 'Party Popper', category: 'activities', keywords: ['party', 'congrats', 'celebrate', 'yay'] },
  { emoji: '🎊', name: 'Confetti Ball', category: 'activities', keywords: ['celebrate', 'confetti', 'hype'] },
  { emoji: '📸', name: 'Camera with Flash', category: 'activities', keywords: ['photo', 'camera', 'selfie', 'pic'] },
  { emoji: '💌', name: 'Love Letter', category: 'activities', keywords: ['letter', 'love', 'message', 'confession'] },
  { emoji: '👓', name: 'Glasses', category: 'activities', keywords: ['glasses', 'ikuno', 'smart', 'reading'] },
  { emoji: '🧸', name: 'Teddy Bear', category: 'activities', keywords: ['plush', 'cute', 'bear', 'toy'] },
  { emoji: '💍', name: 'Ring', category: 'activities', keywords: ['ring', 'proposal', 'wedding', 'romance'] },

  // --- Symbols ---
  { emoji: '❤️', name: 'Red Heart', category: 'symbols', keywords: ['heart', 'love', 'red heart', 'like', 'affection'] },
  { emoji: '🩷', name: 'Pink Heart', category: 'symbols', keywords: ['heart', 'pink', 'love', 'cute'] },
  { emoji: '🧡', name: 'Orange Heart', category: 'symbols', keywords: ['heart', 'orange', 'warm'] },
  { emoji: '💛', name: 'Yellow Heart', category: 'symbols', keywords: ['heart', 'yellow', 'friendship'] },
  { emoji: '💚', name: 'Green Heart', category: 'symbols', keywords: ['heart', 'green', 'bond'] },
  { emoji: '💙', name: 'Blue Heart', category: 'symbols', keywords: ['heart', 'blue', 'trust'] },
  { emoji: '💜', name: 'Purple Heart', category: 'symbols', keywords: ['heart', 'purple', 'love'] },
  { emoji: '🖤', name: 'Black Heart', category: 'symbols', keywords: ['heart', 'black', 'cool'] },
  { emoji: '🤍', name: 'White Heart', category: 'symbols', keywords: ['heart', 'white', 'pure'] },
  { emoji: '💔', name: 'Broken Heart', category: 'symbols', keywords: ['heartbreak', 'sad', 'broken', 'hurt'] },
  { emoji: '❣️', name: 'Heart Exclamation', category: 'symbols', keywords: ['heart', 'love'] },
  { emoji: '💕', name: 'Two Hearts', category: 'symbols', keywords: ['hearts', 'love', 'affection'] },
  { emoji: '💖', name: 'Sparkling Heart', category: 'symbols', keywords: ['heart', 'sparkle', 'love'] },
  { emoji: '💗', name: 'Growing Heart', category: 'symbols', keywords: ['heart', 'crush', 'growing'] },
  { emoji: '💓', name: 'Beating Heart', category: 'symbols', keywords: ['heart', 'doki', 'blush'] },
  { emoji: '💘', name: 'Heart with Arrow', category: 'symbols', keywords: ['cupid', 'crush', 'love'] },
  { emoji: '✨', name: 'Sparkles', category: 'symbols', keywords: ['sparkle', 'shine', 'magic', 'pretty'] },
  { emoji: '💫', name: 'Dizzy', category: 'symbols', keywords: ['star', 'sparkle', 'dazed'] },
  { emoji: '💢', name: 'Anger Symbol', category: 'symbols', keywords: ['angry', 'vein', 'annoyed', 'anime'] },
  { emoji: '💥', name: 'Collision', category: 'symbols', keywords: ['boom', 'impact', 'pow'] },
  { emoji: '💯', name: 'Hundred Points', category: 'symbols', keywords: ['100', 'perfect', 'facts', 'real'] },
  { emoji: '✅', name: 'Check Mark Button', category: 'symbols', keywords: ['yes', 'done', 'check', 'ok'] },
  { emoji: '❌', name: 'Cross Mark', category: 'symbols', keywords: ['no', 'wrong', 'cancel', 'x'] },
  { emoji: '❗', name: 'Exclamation Mark', category: 'symbols', keywords: ['alert', 'important', 'wow'] },
  { emoji: '❓', name: 'Question Mark', category: 'symbols', keywords: ['question', 'what', 'huh'] },
  { emoji: '♾️', name: 'Infinity', category: 'symbols', keywords: ['forever', 'infinite', 'always'] },
  { emoji: '🎶', name: 'Musical Notes', category: 'symbols', keywords: ['music', 'sing', 'happy'] },
  { emoji: '💤', name: 'Sleeping ZZZ', category: 'symbols', keywords: ['sleep', 'zzz', 'nap', 'tired'] },

  // --- Flags ---
  { emoji: '🇯🇵', name: 'Japan Flag', category: 'flags', keywords: ['japan', 'jp', 'tokyo', 'flag', 'jra'] },
  { emoji: '🇧🇬', name: 'Bulgaria Flag', category: 'flags', keywords: ['bulgaria', 'bg', 'flag', 'sofia'] },
  { emoji: '🇺🇸', name: 'United States Flag', category: 'flags', keywords: ['usa', 'us', 'america', 'united states', 'flag'] },
  { emoji: '🇬🇧', name: 'United Kingdom Flag', category: 'flags', keywords: ['uk', 'britain', 'england', 'flag'] },
  { emoji: '🇫🇷', name: 'France Flag', category: 'flags', keywords: ['france', 'fr', 'paris', 'longchamp', 'flag'] },
  { emoji: '🇩🇪', name: 'Germany Flag', category: 'flags', keywords: ['germany', 'de', 'flag'] },
  { emoji: '🇮🇹', name: 'Italy Flag', category: 'flags', keywords: ['italy', 'it', 'flag'] },
  { emoji: '🇪🇸', name: 'Spain Flag', category: 'flags', keywords: ['spain', 'es', 'flag'] },
  { emoji: '🇵🇹', name: 'Portugal Flag', category: 'flags', keywords: ['portugal', 'pt', 'flag'] },
  { emoji: '🇲🇽', name: 'Mexico Flag', category: 'flags', keywords: ['mexico', 'mx', 'flag'] },
  { emoji: '🇧🇷', name: 'Brazil Flag', category: 'flags', keywords: ['brazil', 'br', 'flag'] },
  { emoji: '🇦🇷', name: 'Argentina Flag', category: 'flags', keywords: ['argentina', 'ar', 'flag'] },
  { emoji: '🇨🇱', name: 'Chile Flag', category: 'flags', keywords: ['chile', 'cl', 'flag'] },
  { emoji: '🇨🇴', name: 'Colombia Flag', category: 'flags', keywords: ['colombia', 'co', 'flag'] },
  { emoji: '🇨🇦', name: 'Canada Flag', category: 'flags', keywords: ['canada', 'ca', 'flag'] },
  { emoji: '🇦🇺', name: 'Australia Flag', category: 'flags', keywords: ['australia', 'au', 'flag'] },
  { emoji: '🇰🇷', name: 'South Korea Flag', category: 'flags', keywords: ['korea', 'south korea', 'kr', 'flag'] },
  { emoji: '🇨🇳', name: 'China Flag', category: 'flags', keywords: ['china', 'cn', 'flag'] },
  { emoji: '🇭🇰', name: 'Hong Kong Flag', category: 'flags', keywords: ['hong kong', 'hk', 'sha tin', 'flag'] },
  { emoji: '🇹🇼', name: 'Taiwan Flag', category: 'flags', keywords: ['taiwan', 'tw', 'flag'] },
  { emoji: '🇵🇭', name: 'Philippines Flag', category: 'flags', keywords: ['philippines', 'ph', 'flag'] },
  { emoji: '🇮🇩', name: 'Indonesia Flag', category: 'flags', keywords: ['indonesia', 'id', 'flag'] },
  { emoji: '🇹🇭', name: 'Thailand Flag', category: 'flags', keywords: ['thailand', 'th', 'flag'] },
  { emoji: '🇻🇳', name: 'Vietnam Flag', category: 'flags', keywords: ['vietnam', 'vn', 'flag'] },
  { emoji: '🇮🇳', name: 'India Flag', category: 'flags', keywords: ['india', 'in', 'flag'] },
  { emoji: '🇦🇪', name: 'United Arab Emirates Flag', category: 'flags', keywords: ['uae', 'dubai', 'meydan', 'flag'] },
  { emoji: '🇸🇦', name: 'Saudi Arabia Flag', category: 'flags', keywords: ['saudi', 'riyadh', 'flag'] },
  { emoji: '🇮🇪', name: 'Ireland Flag', category: 'flags', keywords: ['ireland', 'ie', 'flag'] },
  { emoji: '🇳🇱', name: 'Netherlands Flag', category: 'flags', keywords: ['netherlands', 'holland', 'nl', 'flag'] },
  { emoji: '🇧🇪', name: 'Belgium Flag', category: 'flags', keywords: ['belgium', 'be', 'flag'] },
  { emoji: '🇨🇭', name: 'Switzerland Flag', category: 'flags', keywords: ['switzerland', 'ch', 'flag'] },
  { emoji: '🇵🇱', name: 'Poland Flag', category: 'flags', keywords: ['poland', 'pl', 'flag'] },
  { emoji: '🇷🇴', name: 'Romania Flag', category: 'flags', keywords: ['romania', 'ro', 'flag'] },
  { emoji: '🇬🇷', name: 'Greece Flag', category: 'flags', keywords: ['greece', 'gr', 'flag'] },
  { emoji: '🇺🇦', name: 'Ukraine Flag', category: 'flags', keywords: ['ukraine', 'ua', 'flag'] },
  { emoji: '🇸🇪', name: 'Sweden Flag', category: 'flags', keywords: ['sweden', 'se', 'flag'] },
  { emoji: '🇳🇴', name: 'Norway Flag', category: 'flags', keywords: ['norway', 'no', 'flag'] },
  { emoji: '🇫🇮', name: 'Finland Flag', category: 'flags', keywords: ['finland', 'fi', 'flag'] },
  { emoji: '🇹🇷', name: 'Turkey Flag', category: 'flags', keywords: ['turkey', 'turkiye', 'tr', 'flag'] },
];

export const EMOJI_QUICK_REACTIONS = ['❤️', '👍', '😂', '😭', '🥀', '👀', '🔥'];

export const RECENT_EMOJI_STORAGE_KEY = 'umax_recent_emojis_v1';
const MAX_RECENT_EMOJIS = 24;

export function searchEmojiCatalog(query: string, category?: EmojiCategoryId): EmojiEntry[] {
  const q = String(query || '').trim().toLowerCase();
  const pool = q
    ? EMOJI_CATALOG
    : category && category !== 'recent'
      ? EMOJI_CATALOG.filter((e) => e.category === category)
      : EMOJI_CATALOG;

  if (!q) return pool;

  const scored: Array<{ entry: EmojiEntry; score: number }> = [];
  for (const entry of pool) {
    const nameLower = entry.name.toLowerCase();
    const keywords = entry.keywords.map((k) => k.toLowerCase());
    let score = 0;
    if (nameLower === q || keywords.includes(q)) score = 100;
    else if (nameLower.startsWith(q) || keywords.some((k) => k.startsWith(q))) score = 70;
    else if (nameLower.includes(q) || keywords.some((k) => k.includes(q))) score = 40;
    else if (entry.emoji === q) score = 100;
    if (score > 0) scored.push({ entry, score });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .map((s) => s.entry);
}

export function loadRecentEmojis(storage?: Pick<Storage, 'getItem'>): string[] {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return [];
    const raw = store.getItem(RECENT_EMOJI_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 16).slice(0, MAX_RECENT_EMOJIS);
  } catch {
    return [];
  }
}

export function recordRecentEmoji(
  emoji: string,
  storage?: Pick<Storage, 'getItem' | 'setItem'>
): string[] {
  const clean = String(emoji || '').trim();
  if (!clean || clean.length > 16) return loadRecentEmojis(storage);
  const existing = loadRecentEmojis(storage);
  const next = [clean, ...existing.filter((e) => e !== clean)].slice(0, MAX_RECENT_EMOJIS);
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(RECENT_EMOJI_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function insertTextAtCursor(params: {
  text: string;
  insertion: string;
  selectionStart?: number | null;
  selectionEnd?: number | null;
}): { nextText: string; nextCursor: number } {
  const { text, insertion } = params;
  const start =
    typeof params.selectionStart === 'number' && params.selectionStart >= 0
      ? Math.min(text.length, params.selectionStart)
      : text.length;
  const end =
    typeof params.selectionEnd === 'number' && params.selectionEnd >= start
      ? Math.min(text.length, params.selectionEnd)
      : start;
  const nextText = text.slice(0, start) + insertion + text.slice(end);
  return { nextText, nextCursor: start + insertion.length };
}
