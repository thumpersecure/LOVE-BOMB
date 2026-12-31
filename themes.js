/* LOVE BOMB — themes.
 * One object per theme. Everything a theme changes lives here; app.js only reads it.
 *   accent       main colour (hex)        particles  hearts | rainbow | balloons | stars | fireworks
 *   mood         assets/music/<mood>.mp3 (falls back to the in-browser music box)
 *   song         the theme's song pick — opened off-page, so no ads on the page
 *   extra        optional theme moment: sculpture | lovestar | history | countdown | world
 *   cards        optional replacement for the default affirmation deck
 */
var LB_DEFAULT_CARDS = [
  'You make the world gentler just by being in it.',
  "Someone's favourite memory has you in it.",
  "You've made it through every hard day so far. That's a perfect record.",
  "You don't have to earn love. It's already yours.",
  "Your heart is brave, even when it doesn't feel that way.",
  "You've made someone smile today without knowing it.",
  'The people who really know you are lucky.',
  'Rest counts. You are allowed to slow down.'
];

var LB_THEMES = {
  classic: {
    label: 'Classic', emoji: '💌', accent: '#ff5fa8', particles: 'hearts', mood: 'warm', bpm: 108,
    from: 'Someone who loves you', to: 'You, right now', re: 'What you need to hear today',
    hook: '',
    body: 'You are loved. Not in a generic way — someone specific thought of you and sent this on purpose. You matter. You are enough, right now, exactly as you are.',
    song: { title: 'Lovefool', artist: 'The Cardigans', url: 'https://www.youtube.com/watch?v=NI6aOFI7hms' }
  },
  nye: {
    label: 'NYE 2027', emoji: '🥂', accent: '#ffcf5a', particles: 'fireworks', mood: 'nye', bpm: 96, isNew: true,
    from: 'Someone who wants 2027 to be good to you', to: 'You, at the edge of a new year', re: 'One resolution worth keeping',
    hook: 'A New Year’s love bomb — for the last nights of 2026 and the first days of 2027.',
    body: 'Before the confetti and the countdown, someone wanted you to hear this: you made it through 2026, and you were loved the whole way. Whatever 2027 brings, you will not walk into it alone.',
    extra: 'countdown',
    cardsTitle: 'Pick a love resolution for 2027',
    cards: [
      'Say “I love you” before I hang up.',
      'Text one person a week just to say they matter.',
      'Forgive faster. Hold grudges shorter.',
      'Be as kind to myself as I am to my friends.',
      'Ask “how are you, really?” — and wait for the answer.',
      'Show up in person more than I post.',
      'Make peace with one person I lost touch with.',
      'Choose love first, especially when it’s hard.'
    ],
    song: { title: 'Auld Lang Syne', artist: 'Traditional', url: 'https://www.youtube.com/results?search_query=auld+lang+syne' }
  },
  friend: {
    label: 'Friend', emoji: '🤝', accent: '#5fe0a8', particles: 'hearts', mood: 'gentle', bpm: 87,
    from: 'Your friend, always in your corner', to: 'My favourite person to do life with', re: 'What your friend wants you to know',
    hook: 'A friendship love bomb — no romance, just proof that someone has your back.',
    body: 'I don’t say it enough, so here it is: I’m really glad you’re my friend. You show up. You make things lighter. Whatever today looks like, you’ve got me.',
    cards: [
      'You’re the friend people call when it matters.',
      'Your laugh is one of my favourite sounds.',
      'You don’t have to have it together to be loved here.',
      'I’d pick you for my team every single time.',
      'Thanks for being exactly who you are.',
      'Day one, still here.'
    ],
    song: { title: 'Lean on Me', artist: 'Bill Withers', url: 'https://www.youtube.com/watch?v=gOZgo8gMIoM' }
  },
  kids: {
    label: 'Kid-Friendly', emoji: '🧸', accent: '#ffd36b', particles: 'hearts', mood: 'gentle', bpm: 74,
    from: 'Someone who cares about you a whole lot', to: 'You — the brightest part of the room', re: 'Good things you deserve to hear',
    hook: 'Soft, simple and safe for all ages.',
    body: 'You are kind. You are brave. You are loved a whole lot, every single day — on good days and on hard days too.',
    cards: [
      'You are a good friend.',
      'Trying is a superpower.',
      'Your ideas are big and wonderful.',
      'It’s okay to have big feelings.',
      'You make people happy just by being you.',
      'Mistakes help us grow.'
    ],
    song: { title: 'Three Little Birds', artist: 'Bob Marley & The Wailers', url: 'https://www.youtube.com/watch?v=HNBCVM4KbUM' }
  },
  philly: {
    label: 'Philly', emoji: '💗', accent: '#ff4f7b', particles: 'hearts', mood: 'city', bpm: 70,
    from: 'Someone from the City of Brotherly Love', to: 'You, right now', re: 'Love, out loud',
    hook: 'Philadelphia put LOVE in the middle of the city where everyone could see it. Now it’s pointed at you.',
    body: 'This city was built on the idea that strangers can look out for each other. Somebody is looking out for you today. You are loved.',
    extra: 'sculpture',
    song: { title: 'What a Wonderful World', artist: 'Louis Armstrong', url: 'https://www.youtube.com/watch?v=rBrd_3VMC3c' }
  },
  nyc: {
    label: 'NYC', emoji: '🏙️', accent: '#ffb44f', particles: 'hearts', mood: 'city', bpm: 108,
    from: 'Someone in the city that never sleeps', to: 'You, out of 8 million', re: 'Stop for one second',
    hook: 'From Brooklyn to the Bronx — in a city of 8 million stories, someone stopped to send love to you.',
    body: 'Out of everyone on every train and every block, someone thought of you. That’s not small. You are loved.',
    song: { title: 'New York, New York', artist: 'Frank Sinatra', url: 'https://www.youtube.com/watch?v=btFfXgUdIzY' }
  },
  usa: {
    label: 'USA', emoji: '🇺🇸', accent: '#7f95ff', particles: 'hearts', mood: 'warm', bpm: 120,
    from: 'Someone across this country', to: 'You, wherever you are', re: 'Love crosses every mile',
    hook: 'Coast to coast, across every time zone — someone stopped their day for you.',
    body: 'Whatever state you’re in — on the map or in your head — someone wanted you to know: you are loved, and you belong here.',
    song: { title: 'Ain’t No Rest for the Wicked', artist: 'Cage The Elephant', url: 'https://www.youtube.com/watch?v=HKtsdZs9LJo' }
  },
  lgbtq: {
    label: 'LGBTQ+', emoji: '🏳️‍🌈', accent: '#ff8a3d', particles: 'rainbow', mood: 'disco', bpm: 122,
    from: 'Someone who sees you and loves every part', to: 'You — exactly as you are', re: 'What you deserve to hear',
    hook: 'From chosen family, with pride.',
    body: 'You don’t have to shrink, explain or earn it. Every part of you is welcome here. You are loved exactly as you are.',
    cards: [
      'You were never too much.',
      'Your chosen family is real family.',
      'Being yourself is brave. You do it every day.',
      'There is nothing about you that needs fixing.',
      'Your joy is a gift to the people around you.',
      'Love is love. Yours included.'
    ],
    song: { title: 'Born This Way', artist: 'Lady Gaga', url: 'https://www.youtube.com/watch?v=wV1FrqwZyKw' }
  },
  world: {
    label: 'Around the World', emoji: '🌍', accent: '#ffc46b', particles: 'hearts', mood: 'piano', bpm: 76,
    from: 'Someone who cares about you', to: 'You, wherever you are', re: 'Love needs no translation',
    hook: 'The same love bomb, in your language.',
    body: '', extra: 'world',
    song: { title: 'Imagine', artist: 'John Lennon', url: 'https://www.youtube.com/watch?v=Hwot-sobbFQ' }
  },
  redballoons: {
    label: 'Red Balloons', emoji: '🎈', accent: '#ff3b55', particles: 'balloons', mood: 'synth80s', bpm: 96,
    from: 'A note from 1983', to: 'All of us, right now', re: 'Choose love before fear escalates',
    hook: 'Inspired by 99 Luftballons: harmless balloons mistaken for a threat.',
    body: 'Fear reads every signal as an attack. Love asks one more question first. Most conflicts start small — a misread message, a wrong assumption — and patience is how they stay small.',
    extra: 'history',
    cards: [
      'Ask before you assume.',
      'A pause is not weakness.',
      'Most “attacks” are misunderstandings.',
      'You can disagree and still be kind.',
      'Curiosity beats fear.',
      'The first one to de-escalate wins.'
    ],
    song: { title: '99 Luftballons', artist: 'NENA', url: 'https://www.youtube.com/watch?v=Fpu5a0Bl8eY' }
  },
  starwars: {
    label: 'Star Wars', emoji: '✨', accent: '#4fc3f7', particles: 'stars', mood: 'cinematic', bpm: 84,
    from: 'A rebel commander, transmitting at lightspeed', to: 'You — somewhere in the galaxy', re: 'A message from the light side',
    hook: 'A long time ago in a galaxy far, far away… someone loved you.',
    body: 'Across every star system, through every dark stretch of space, one transmission got through: you are loved. Love is the force that holds the galaxy together.',
    extra: 'lovestar',
    cards: [
      'Fear leads to the dark side. Love leads home.',
      'You are more luminous than you know.',
      'Even the darkest heart can turn toward the light.',
      'Your crew is lucky to have you.',
      'May the love be with you. Always.'
    ],
    song: { title: 'Across the Stars', artist: 'John Williams', url: 'https://www.youtube.com/watch?v=7wMiMDBHnJ0' }
  }
};

/* Old ?v= values keep working. */
var LB_ALIASES = {
  '': 'classic', 'default': 'classic', 'classic': 'classic',
  'lgbtq+': 'lgbtq', 'newyork': 'nyc', 'new-york': 'nyc', 'us': 'usa',
  'multilang': 'world', 'country': 'world', 'countrylove': 'world', 'country-love': 'world', 'country_love': 'world',
  'red-balloons': 'redballoons', '99redballoons': 'redballoons', '99-red-balloons': 'redballoons',
  'star-wars': 'starwars', 'sw': 'starwars',
  'newyear': 'nye', 'new-year': 'nye', 'nye2027': 'nye', '2027': 'nye'
};

/* Around the World — written in, so the page makes no translation calls. */
var LB_LANGS = {
  en: { name: 'English',    title: 'Someone sent you love.', body: 'You are loved. You matter. You are enough, exactly as you are.', love: 'I love you' },
  es: { name: 'Español',    title: 'Alguien te envió amor.', body: 'Alguien te quiere de verdad. Importas. Eres suficiente, tal como eres.', love: 'Te quiero' },
  fr: { name: 'Français',   title: 'Quelqu’un t’a envoyé de l’amour.', body: 'On t’aime vraiment. Tu comptes. Tu suffis, exactement comme tu es.', love: 'Je t’aime' },
  pt: { name: 'Português',  title: 'Alguém te enviou amor.', body: 'Alguém te ama de verdade. Você importa. Você é suficiente do jeito que é.', love: 'Eu te amo' },
  it: { name: 'Italiano',   title: 'Qualcuno ti ha mandato amore.', body: 'Qualcuno ti vuole davvero bene. Sei importante. Vai bene così, esattamente come sei.', love: 'Ti voglio bene' },
  de: { name: 'Deutsch',    title: 'Jemand hat dir Liebe geschickt.', body: 'Jemand hat dich wirklich lieb. Du bist wichtig. Du bist genug, genau so, wie du bist.', love: 'Ich hab dich lieb' },
  nl: { name: 'Nederlands', title: 'Iemand heeft je liefde gestuurd.', body: 'Iemand houdt echt van je. Je doet ertoe. Je bent goed zoals je bent.', love: 'Ik hou van je' },
  sv: { name: 'Svenska',    title: 'Någon har skickat kärlek till dig.', body: 'Någon älskar dig på riktigt. Du betyder något. Du räcker, precis som du är.', love: 'Jag älskar dig' },
  pl: { name: 'Polski',     title: 'Ktoś przesłał ci miłość.', body: 'Ktoś naprawdę cię kocha. Masz znaczenie. Wystarczy, że jesteś sobą.', love: 'Kocham cię' },
  ru: { name: 'Русский',    title: 'Кто-то отправил тебе любовь.', body: 'Кто-то по-настоящему тебя любит. Ты много значишь. Быть собой — уже достаточно.', love: 'Я тебя люблю' },
  uk: { name: 'Українська', title: 'Хтось надіслав тобі любов.', body: 'Хтось по-справжньому тебе любить. Ти багато значиш. Бути собою — вже достатньо.', love: 'Я тебе кохаю' },
  el: { name: 'Ελληνικά',   title: 'Κάποιος σου έστειλε αγάπη.', body: 'Κάποιος σε αγαπά αληθινά. Μετράς. Αρκεί να είσαι ο εαυτός σου.', love: 'Σ’ αγαπώ' },
  tr: { name: 'Türkçe',     title: 'Biri sana sevgi gönderdi.', body: 'Biri seni gerçekten seviyor. Önemlisin. Olduğun gibi yeterlisin.', love: 'Seni seviyorum' },
  ar: { name: 'العربية', dir: 'rtl', title: 'أرسل لك أحدهم الحب.', body: 'هناك من يحبك حقًا. وجودك يعني الكثير.', love: 'أحبك' },
  he: { name: 'עברית', dir: 'rtl', title: 'מישהו שלח לך אהבה.', body: 'מישהו באמת אוהב אותך. יש לך ערך.', love: 'אהבה' },
  hi: { name: 'हिन्दी',      title: 'किसी ने तुम्हें प्यार भेजा है।', body: 'कोई तुमसे सच में प्यार करता है। तुम्हारा होना मायने रखता है।', love: 'प्यार' },
  zh: { name: '中文',        title: '有人给你送来了爱。', body: '有人真心爱着你。你很重要。做你自己，就已经足够。', love: '我爱你' },
  ja: { name: '日本語',      title: '誰かがあなたに愛を送りました。', body: 'あなたを心から大切に思っている人がいます。ありのままのあなたで十分です。', love: '大好きだよ' },
  ko: { name: '한국어',      title: '누군가 당신에게 사랑을 보냈어요.', body: '누군가 당신을 진심으로 사랑해요. 당신은 소중해요. 지금 모습 그대로 충분해요.', love: '사랑해' },
  vi: { name: 'Tiếng Việt', title: 'Có người đã gửi đến bạn tình yêu.', body: 'Có người thật lòng thương bạn. Bạn rất quan trọng. Bạn đã đủ, đúng như chính bạn.', love: 'Thương bạn' },
  id: { name: 'Indonesia',  title: 'Seseorang mengirimimu cinta.', body: 'Seseorang sungguh menyayangimu. Kamu berarti. Kamu sudah cukup, apa adanya.', love: 'Aku sayang kamu' },
  tl: { name: 'Filipino',   title: 'May nagpadala sa iyo ng pagmamahal.', body: 'May taong tunay na nagmamahal sa iyo. Mahalaga ka. Sapat ka na, kung sino ka man.', love: 'Mahal kita' },
  sw: { name: 'Kiswahili',  title: 'Mtu amekutumia upendo.', body: 'Kuna mtu anayekupenda kwa dhati. Wewe ni muhimu. Unatosha jinsi ulivyo.', love: 'Nakupenda' }
};

/* Old ?country=XX links → a language. Anything unlisted uses the browser language. */
var LB_COUNTRY_LANG = {
  US:'en',GB:'en',IE:'en',CA:'en',AU:'en',NZ:'en',ZA:'en',NG:'en',JM:'en',
  ES:'es',MX:'es',AR:'es',CO:'es',CL:'es',PE:'es',VE:'es',EC:'es',GT:'es',CU:'es',BO:'es',DO:'es',HN:'es',PY:'es',SV:'es',NI:'es',CR:'es',PA:'es',UY:'es',PR:'es',
  FR:'fr',BE:'fr',SN:'fr',CI:'fr',HT:'fr',LU:'fr',MC:'fr',
  BR:'pt',PT:'pt',AO:'pt',MZ:'pt', IT:'it',SM:'it', DE:'de',AT:'de',CH:'de',LI:'de', NL:'nl',SR:'nl',
  SE:'sv', PL:'pl', RU:'ru',BY:'ru',KZ:'ru', UA:'uk', GR:'el',CY:'el', TR:'tr',
  SA:'ar',EG:'ar',AE:'ar',MA:'ar',DZ:'ar',TN:'ar',JO:'ar',LB:'ar',IQ:'ar',KW:'ar',QA:'ar',OM:'ar',BH:'ar',
  IL:'he', IN:'hi', CN:'zh',TW:'zh',HK:'zh',SG:'zh', JP:'ja', KR:'ko', VN:'vi', ID:'id', PH:'tl', KE:'sw',TZ:'sw',UG:'sw'
};

/* Link previews — one card + one small page per theme (built by tools/make_og.py).
 *   title/desc  what chat apps show under the image     line  the headline on the card
 *   big         optional hero instead of the heart orb ('2027' or 'LOVE')   tagline  optional small line under the headline
 *   kicker      optional small label above the headline
 */
var LB_OG = {
  classic:     { title: 'You’ve been love bombed 💌', desc: 'Someone sent you a love bomb. Open it.', line: 'Someone just sent you a love bomb.' },
  nye:         { title: 'A New Year’s love bomb for you 🥂', desc: 'Watch midnight arrive around the world, live. Someone is sending you love into 2027.', line: 'Someone is sending you love into 2027.', big: '2027', kicker: 'A New Year’s love bomb' },
  friend:      { title: 'A friend sent you a love bomb 🤝', desc: 'No romance — just proof that someone has your back.', line: 'A friend just sent you a love bomb.' },
  kids:        { title: 'Someone sent you a gentle love bomb 🧸', desc: 'Soft, simple and safe for all ages.', line: 'Someone sent you a gentle love bomb.' },
  philly:      { title: 'A love bomb from Philly 💗', desc: 'Love, out loud — from the City of Brotherly Love.', line: 'Someone in Philly sent you a love bomb.', big: 'LOVE' },
  nyc:         { title: 'A love bomb from New York 🏙️', desc: 'Out of 8 million people, someone stopped to send love to you.', line: 'Someone in New York sent you a love bomb.' },
  usa:         { title: 'A love bomb from across the country 🇺🇸', desc: 'Coast to coast, someone stopped their day for you.', line: 'Love from across the country — for you.' },
  lgbtq:       { title: 'Love is love — and someone sent you some 🏳️‍🌈', desc: 'From chosen family, with pride.', line: 'Love is love. Someone sent you some.' },
  world:       { title: 'Someone sent you love, in your language 🌍', desc: 'Te quiero · Je t’aime · Ti voglio bene · 我爱你 · 사랑해', line: 'Someone sent you love, in your language.', tagline: 'Te quiero · Je t’aime · Ti voglio bene · Ich hab dich lieb · 我爱你 · 사랑해' },
  redballoons: { title: '99 balloons. One message: choose love 🎈', desc: 'A love bomb inspired by 99 Luftballons.', line: '99 balloons. One message: choose love.' },
  starwars:    { title: 'A transmission from a galaxy far, far away ✨', desc: 'One message got through: you are loved.', line: 'From a galaxy far, far away: you are loved.' }
};
