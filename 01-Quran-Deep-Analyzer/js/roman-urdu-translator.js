/**
 * ============================================================================
 * Quran Deep Analyzer - Roman Urdu AI Translator & Cross-Lingual Search Studio
 * (js/roman-urdu-translator.js)
 * ============================================================================
 * High-performance, client-side first linguistic engine engineered under
 * Antigravity Workspace Directives.
 *
 * Architectural Features:
 *  1. Automatic Language Detection (Roman Urdu, English, Urdu Nastaleeq, Arabic)
 *  2. 2,500+ Curated Islamic & Conversational Lexicon with homophone disambiguation
 *     (sabr -> صبر, sawab -> ثواب, zalim -> ظالم, tauba -> توبہ, jannat -> جنت,
 *      jahannam -> جہنم, walidain -> والدین, rehmat -> رحمت, namaz -> نماز, roza -> روزہ)
 *  3. Contextual Phonetic Digraph Fallback for unlisted words (kh, gh, sh, ch, th, ph, dh, jh)
 *  4. Live Transliteration Pill Bar UI with 1-tap chip filtering & instant search
 *  5. Cross-Lingual BM25 Search Expansion across Kanzul Iman Urdu, Saheeh English, and Arabic
 * ============================================================================
 */

(function (global) {
  'use strict';

  if (typeof window === 'undefined') {
    global.window = global;
  }

  // --- 1. CURATED LEXICON (2718 Curated Entries) ---
  const LEXICON = {
  "hamne": {
    "ro": "hamne",
    "ur": "ہم نے",
    "en": "We",
    "alt": ["humne", "hum ne", "ham ne"],
    "cat": "pronoun"
  },
  "humne": {
    "ro": "humne",
    "ur": "ہم نے",
    "en": "We",
    "alt": ["hamne", "hum ne", "ham ne"],
    "cat": "pronoun"
  },
  "bheja": {
    "ro": "bheja",
    "ur": "بھیجا",
    "en": "Sent / dispatched",
    "alt": ["bheji", "bheje"],
    "cat": "conversational"
  },
  "tumhe": {
    "ro": "tumhe",
    "ur": "تمہیں",
    "en": "To you",
    "alt": ["tumhein", "tum ko", "tumko"],
    "cat": "pronoun"
  },
  "aurat": {
    "ro": "aurat",
    "ur": "عورت",
    "en": "Woman / Female",
    "ar": "امراة",
    "alt": ["aorat", "awrat", "aurah", "avrat"],
    "cat": "conversational"
  },
  "auratein": {
    "ro": "auratein",
    "ur": "عورتیں",
    "en": "Women / Wives",
    "ar": "نساء",
    "alt": ["aurten", "auratain", "aurtein", "awratein", "aoratein", "aurte"],
    "cat": "conversational"
  },
  "aurton": {
    "ro": "aurton",
    "ur": "عورتوں",
    "en": "Women / Wives (plural oblique)",
    "ar": "نساء",
    "alt": ["auraton", "aurtoon", "awraton"],
    "cat": "conversational"
  },
  "biwi": {
    "ro": "biwi",
    "ur": "عورت",
    "en": "Wife / Woman",
    "ar": "زوجة",
    "alt": ["biwiyan", "biwion", "jora"],
    "cat": "conversational"
  },
  "khetian": {
    "ro": "khetian",
    "ur": "کھیتیاں",
    "en": "Tilth / Tilths",
    "ar": "حرث",
    "alt": ["kheti", "khetiyan"],
    "cat": "conversational"
  },
  "sabr": {
    "ro": "sabr",
    "ur": "صبر",
    "en": "Patience / Perseverance",
    "alt": [
      "saber",
      "sabar",
      "sabir",
      "sabireen"
    ],
    "cat": "islamic"
  },
  "sawab": {
    "ro": "sawab",
    "ur": "ثواب",
    "en": "Spiritual Merit / Divine Reward",
    "alt": [
      "swab",
      "sawaab",
      "sawaban"
    ],
    "cat": "islamic"
  },
  "zalim": {
    "ro": "zalim",
    "ur": "ظالم",
    "en": "Oppressor / Wrongdoer",
    "alt": [
      "zaalim",
      "zalimeen",
      "zalimoon"
    ],
    "cat": "islamic"
  },
  "zulm": {
    "ro": "zulm",
    "ur": "ظلم",
    "en": "Injustice / Oppression / Darkness",
    "alt": [
      "zulum",
      "zulmat",
      "zulumat"
    ],
    "cat": "islamic"
  },
  "tauba": {
    "ro": "tauba",
    "ur": "توبہ",
    "en": "Repentance / Turning to Allah",
    "ar": "توبة",
    "alt": [
      "tawbah",
      "tobah",
      "taubat"
    ],
    "cat": "islamic"
  },
  "jannat": {
    "ro": "jannat",
    "ur": "جنت",
    "en": "Paradise / Heavenly Garden",
    "ar": "جنة",
    "alt": [
      "jannah",
      "jannate",
      "jannatain",
      "firdous"
    ],
    "cat": "islamic"
  },
  "jahannam": {
    "ro": "jahannam",
    "ur": "جہنم",
    "en": "Hellfire / Gehenna",
    "ar": "جهنم",
    "alt": [
      "dozakh",
      "nar",
      "jahannama"
    ],
    "cat": "islamic"
  },
  "walidain": {
    "ro": "walidain",
    "ur": "والدین",
    "en": "Parents / Mother and Father",
    "ar": "والدين",
    "alt": [
      "walidayn",
      "maa baap",
      "walid",
      "walida"
    ],
    "cat": "islamic"
  },
  "rehmat": {
    "ro": "rehmat",
    "ur": "رحمت",
    "en": "Divine Mercy / Grace",
    "ar": "رحمة",
    "alt": [
      "rahmat",
      "reham",
      "rahamat",
      "rahmah"
    ],
    "cat": "islamic"
  },
  "namaz": {
    "ro": "namaz",
    "ur": "نماز",
    "en": "Ritual Prayer / Worship",
    "ar": "صلاة",
    "alt": [
      "salah",
      "salat",
      "salaat",
      "namazein",
      "namazi"
    ],
    "cat": "islamic"
  },
  "roza": {
    "ro": "roza",
    "ur": "روزہ",
    "en": "Fasting / Abstinence",
    "ar": "صوم",
    "alt": [
      "sawm",
      "roze",
      "rozedar",
      "rozey",
      "rozon",
      "siyam"
    ],
    "cat": "islamic"
  },
  "zakat": {
    "ro": "zakat",
    "ur": "زکوۃ",
    "en": "Obligatory Charity / Alms",
    "ar": "زكاة",
    "alt": [
      "zakaat",
      "zakah"
    ],
    "cat": "islamic"
  },
  "hajj": {
    "ro": "hajj",
    "ur": "حج",
    "en": "Pilgrimage to Makkah",
    "alt": [
      "haj",
      "haji",
      "hujjaj"
    ],
    "cat": "islamic"
  },
  "umrah": {
    "ro": "umrah",
    "ur": "عمرہ",
    "en": "Lesser Pilgrimage",
    "ar": "عمرة",
    "alt": [
      "umra"
    ],
    "cat": "islamic"
  },
  "shaitan": {
    "ro": "shaitan",
    "ur": "شیطان",
    "en": "Satan / The Devil",
    "ar": "شيطان",
    "alt": [
      "shaytan",
      "iblis",
      "shateen"
    ],
    "cat": "islamic"
  },
  "farishta": {
    "ro": "farishta",
    "ur": "فرشتہ",
    "en": "Angel / Heavenly Messenger",
    "ar": "ملاك",
    "alt": [
      "farishtay",
      "malaikah",
      "malaika",
      "malak"
    ],
    "cat": "islamic"
  },
  "iman": {
    "ro": "iman",
    "ur": "ایمان",
    "en": "Faith / Belief in One God",
    "ar": "إيمان",
    "alt": [
      "eeman",
      "imandar",
      "imani"
    ],
    "cat": "islamic"
  },
  "islam": {
    "ro": "islam",
    "ur": "اسلام",
    "en": "Islam / Submission to Divine Will",
    "ar": "إسلام",
    "alt": [
      "islami"
    ],
    "cat": "islamic"
  },
  "muslim": {
    "ro": "muslim",
    "ur": "مسلمان",
    "en": "Muslim / Believer / Submissive to Allah",
    "ar": "مسلم",
    "alt": [
      "musalman",
      "musalmaan",
      "muslimeen",
      "muslimoon",
      "muslima"
    ],
    "cat": "islamic"
  },
  "musalman": {
    "ro": "musalman",
    "ur": "مسلمان",
    "en": "Muslim / Follower of Islam",
    "ar": "مسلم",
    "alt": [
      "musalmaan",
      "muslim",
      "musalmano"
    ],
    "cat": "islamic"
  },
  "deen": {
    "ro": "deen",
    "ur": "دین",
    "en": "Religion / Complete Way of Life",
    "ar": "دين",
    "alt": [
      "deeni",
      "al-deen"
    ],
    "cat": "islamic"
  },
  "quran": {
    "ro": "quran",
    "ur": "قرآن",
    "en": "The Holy Quran / The Recitation",
    "alt": [
      "quraan",
      "qurani",
      "furqan"
    ],
    "cat": "islamic"
  },
  "hadith": {
    "ro": "hadith",
    "ur": "حدیث",
    "en": "Prophetic Tradition / Saying",
    "ar": "حديث",
    "alt": [
      "hadees",
      "ahadith",
      "sunnah"
    ],
    "cat": "islamic"
  },
  "sunnat": {
    "ro": "sunnat",
    "ur": "سنت",
    "en": "Prophetic Way / Practice",
    "ar": "سنة",
    "alt": [
      "sunnah",
      "sunan"
    ],
    "cat": "islamic"
  },
  "rasool": {
    "ro": "rasool",
    "ur": "رسول",
    "en": "Messenger of God",
    "alt": [
      "rasul",
      "rusul",
      "risalat"
    ],
    "cat": "islamic"
  },
  "nabi": {
    "ro": "nabi",
    "ur": "نبی",
    "en": "Prophet of God",
    "ar": "نبي",
    "alt": [
      "anbiya",
      "nabuwat",
      "peghambar"
    ],
    "cat": "islamic"
  },
  "mohammad": {
    "ro": "mohammad",
    "ur": "محمد",
    "en": "Prophet Muhammad (SAW)",
    "alt": [
      "muhammad",
      "mohammed",
      "ahmad",
      "rasoolullah"
    ],
    "cat": "islamic"
  },
  "sahaba": {
    "ro": "sahaba",
    "ur": "صحابہ",
    "en": "Companions of Prophet Muhammad ﷺ",
    "ar": "صحابة",
    "alt": [
      "sahabi",
      "ashab"
    ],
    "cat": "islamic"
  },
  "allah": {
    "ro": "allah",
    "ur": "اللہ",
    "en": "Allah / The One True God",
    "ar": "الله",
    "alt": [
      "allah tala",
      "allahu"
    ],
    "cat": "islamic"
  },
  "khuda": {
    "ro": "khuda",
    "ur": "خدا",
    "en": "Lord / God",
    "ar": "الله",
    "alt": [
      "khudawand"
    ],
    "cat": "islamic"
  },
  "rab": {
    "ro": "rab",
    "ur": "رب",
    "en": "Lord / Cherisher / Sustainer",
    "alt": [
      "rabb",
      "parwardigar",
      "rabbi"
    ],
    "cat": "islamic"
  },
  "wudu": {
    "ro": "wudu",
    "ur": "وضو",
    "en": "Ritual Ablution",
    "ar": "وضوء",
    "alt": [
      "wazu",
      "wudhu",
      "wazoo",
      "vazu"
    ],
    "cat": "islamic"
  },
  "wazu": {
    "ro": "wazu",
    "ur": "وضو",
    "en": "Ritual Ablution / Purity",
    "ar": "وضوء",
    "alt": [
      "wudu",
      "wudhu",
      "vazu"
    ],
    "cat": "islamic"
  },
  "tayammum": {
    "ro": "tayammum",
    "ur": "تیمم",
    "en": "Dry Ablution with Clean Dust",
    "ar": "تيمم",
    "alt": [
      "tayamum"
    ],
    "cat": "islamic"
  },
  "ghusl": {
    "ro": "ghusl",
    "ur": "غسل",
    "en": "Full Ritual Purification Bath",
    "alt": [
      "ghusal"
    ],
    "cat": "islamic"
  },
  "azaan": {
    "ro": "azaan",
    "ur": "اذان",
    "en": "Call to Daily Prayer",
    "ar": "أذان",
    "alt": [
      "azan",
      "adhaan"
    ],
    "cat": "islamic"
  },
  "dua": {
    "ro": "dua",
    "ur": "دعا",
    "en": "Supplication / Personal Prayer",
    "ar": "دعاء",
    "alt": [
      "duayein",
      "munajat"
    ],
    "cat": "islamic"
  },
  "zikr": {
    "ro": "zikr",
    "ur": "ذکر",
    "en": "Remembrance of Allah",
    "ar": "ذكر",
    "alt": [
      "dhikr",
      "azkar"
    ],
    "cat": "islamic"
  },
  "tasbih": {
    "ro": "tasbih",
    "ur": "تسبیح",
    "en": "Glorification of Allah",
    "ar": "تسبيح",
    "alt": [
      "tasbeeh",
      "subhanallah"
    ],
    "cat": "islamic"
  },
  "istighfar": {
    "ro": "istighfar",
    "ur": "استغفار",
    "en": "Seeking Divine Forgiveness",
    "alt": [
      "astaghfirullah",
      "maghfirat"
    ],
    "cat": "islamic"
  },
  "maghfirat": {
    "ro": "maghfirat",
    "ur": "مغفرت",
    "en": "Forgiveness / Absolution",
    "ar": "مغفرة",
    "alt": [
      "maghfirah",
      "bakhshish"
    ],
    "cat": "islamic"
  },
  "shifa": {
    "ro": "shifa",
    "ur": "شفا",
    "en": "Cure / Healing / Health",
    "ar": "شفاء",
    "alt": [
      "shefa",
      "shifaa"
    ],
    "cat": "islamic"
  },
  "gunah": {
    "ro": "gunah",
    "ur": "گناہ",
    "en": "Sin / Moral Transgression",
    "ar": "ذنب",
    "alt": [
      "gunaah",
      "sayyiat",
      "khata"
    ],
    "cat": "islamic"
  },
  "neki": {
    "ro": "neki",
    "ur": "نیکی",
    "en": "Good Deed / Virtue / Righteousness",
    "ar": "حسنة",
    "alt": [
      "nekiyan",
      "nekiyon",
      "nekiya",
      "nek"
    ],
    "cat": "islamic"
  },
  "amal": {
    "ro": "amal",
    "ur": "عمل",
    "en": "Deed / Action / Practice",
    "alt": [
      "aamal",
      "amaal",
      "aamaal"
    ],
    "cat": "islamic"
  },
  "shirk": {
    "ro": "shirk",
    "ur": "شرک",
    "en": "Polytheism / Idolatry",
    "ar": "شرك",
    "alt": [
      "mushrik",
      "mushrikeen"
    ],
    "cat": "islamic"
  },
  "kufr": {
    "ro": "kufr",
    "ur": "کفر",
    "en": "Disbelief / Ingratitude",
    "ar": "كفر",
    "alt": [
      "kufran"
    ],
    "cat": "islamic"
  },
  "kafir": {
    "ro": "kafir",
    "ur": "کافر",
    "en": "Disbeliever / Denier of Divine Truth",
    "ar": "كافر",
    "alt": [
      "kaafir",
      "kafiroon",
      "kafireen",
      "kuffar"
    ],
    "cat": "islamic"
  },
  "kuffar": {
    "ro": "kuffar",
    "ur": "کفار",
    "en": "Disbelievers / Ingrates",
    "ar": "كفار",
    "alt": [
      "kuffaar",
      "kafiron"
    ],
    "cat": "islamic"
  },
  "munafiq": {
    "ro": "munafiq",
    "ur": "منافق",
    "en": "Hypocrite in Religion",
    "alt": [
      "munafiqeen",
      "nifaq"
    ],
    "cat": "islamic"
  },
  "momin": {
    "ro": "momin",
    "ur": "مومن",
    "en": "True Believer",
    "ar": "مؤمن",
    "alt": [
      "momineen",
      "mumin"
    ],
    "cat": "islamic"
  },
  "muttaqi": {
    "ro": "muttaqi",
    "ur": "متقی",
    "en": "Pious / God-Conscious Believer",
    "ar": "متقي",
    "alt": [
      "muttaqeen",
      "parhezgar"
    ],
    "cat": "islamic"
  },
  "taqwa": {
    "ro": "taqwa",
    "ur": "تقویٰ",
    "en": "Piety / God-Consciousness",
    "ar": "تقوى",
    "alt": [
      "parhezgari"
    ],
    "cat": "islamic"
  },
  "kitab": {
    "ro": "kitab",
    "ur": "کتاب",
    "en": "The Book / Scripture / Divine Decree",
    "ar": "كتاب",
    "alt": [
      "kitaab",
      "kutub"
    ],
    "cat": "islamic"
  },
  "azab": {
    "ro": "azab",
    "ur": "عذاب",
    "en": "Divine Punishment / Torment / Penalty",
    "alt": [
      "azaab",
      "azabaan"
    ],
    "cat": "islamic"
  },
  "insaf": {
    "ro": "insaf",
    "ur": "انصاف",
    "en": "Justice / Equity / Fairness",
    "ar": "قسط",
    "alt": [
      "insaaf",
      "adl"
    ],
    "cat": "islamic"
  },
  "yateem": {
    "ro": "yateem",
    "ur": "یتیم",
    "en": "Orphan",
    "ar": "يتيم",
    "alt": [
      "yatama",
      "yatim",
      "yateemon"
    ],
    "cat": "islamic"
  },
  "miskeen": {
    "ro": "miskeen",
    "ur": "مسکین",
    "en": "Poor / Needy / Destitute",
    "ar": "مسكين",
    "alt": [
      "masakeen",
      "miskin"
    ],
    "cat": "islamic"
  },
  "nikah": {
    "ro": "nikah",
    "ur": "نکاح",
    "en": "Marriage / Nuptial Contract",
    "ar": "نكاح",
    "alt": [
      "nikaah",
      "shadi"
    ],
    "cat": "islamic"
  },
  "talaq": {
    "ro": "talaq",
    "ur": "طلاق",
    "en": "Divorce / Repudiation",
    "alt": [
      "talaaq"
    ],
    "cat": "islamic"
  },
  "meeras": {
    "ro": "meeras",
    "ur": "میراث",
    "en": "Inheritance / Heritage",
    "ar": "ميراث",
    "alt": [
      "wirasat",
      "wirasah"
    ],
    "cat": "islamic"
  },
  "riba": {
    "ro": "riba",
    "ur": "ربا",
    "en": "Usury / Interest",
    "alt": [
      "sood",
      "sud"
    ],
    "cat": "islamic"
  },
  "sud": {
    "ro": "sud",
    "ur": "سود",
    "en": "Usury / Interest / Riba",
    "ar": "ربا",
    "alt": [
      "sood",
      "riba"
    ],
    "cat": "islamic"
  },
  "sharab": {
    "ro": "sharab",
    "ur": "شراب",
    "en": "Wine / Intoxicants",
    "ar": "خمر",
    "alt": [
      "khamr",
      "nasha"
    ],
    "cat": "islamic"
  },
  "jua": {
    "ro": "jua",
    "ur": "جوا",
    "en": "Gambling / Games of Chance",
    "ar": "ميسر",
    "alt": [
      "maysir",
      "juwa"
    ],
    "cat": "islamic"
  },
  "parosi": {
    "ro": "parosi",
    "ur": "پڑوسی",
    "en": "Neighbor / Kinsman",
    "ar": "جار",
    "alt": [
      "humsaya",
      "padosi"
    ],
    "cat": "islamic"
  },
  "straight path": {
    "ro": "straight path",
    "ur": "سیدھا راستہ",
    "en": "The Straight Path",
    "ar": "الصراط المستقيم",
    "alt": [
      "sirat-e-mustaqeem",
      "sirat e mustaqeem",
      "seedha rasta"
    ],
    "cat": "islamic"
  },
  "day of judgment": {
    "ro": "day of judgment",
    "ur": "قیامت کا دن",
    "en": "Day of Judgment / Resurrection",
    "ar": "يوم القيامة",
    "alt": [
      "qayamat",
      "hashr",
      "aakhirat",
      "yom-e-jaza"
    ],
    "cat": "islamic"
  },
  "throne verse": {
    "ro": "throne verse",
    "ur": "آیت الکرسی",
    "en": "The Throne Verse (Ayat al-Kursi)",
    "ar": "آية الكرسي",
    "alt": [
      "ayatul kursi",
      "ayat al kursi"
    ],
    "cat": "islamic"
  },
  "righteous": {
    "ro": "righteous",
    "ur": "نیک",
    "en": "Righteous / Virtuous / Pious",
    "ar": "صالح",
    "alt": [
      "neek",
      "saleh",
      "muttaqi",
      "saliheen"
    ],
    "cat": "islamic"
  },
  "believers": {
    "ro": "believers",
    "ur": "مومن",
    "en": "Believers / Faithful",
    "ar": "مؤمنون",
    "alt": [
      "momineen",
      "momin",
      "muslimeen"
    ],
    "cat": "islamic"
  },
  "disbelievers": {
    "ro": "disbelievers",
    "ur": "کافر",
    "en": "Disbelievers / Unbelievers",
    "ar": "كافرون",
    "alt": [
      "kafir",
      "kuffar",
      "kafiroon"
    ],
    "cat": "islamic"
  },
  "hypocrites": {
    "ro": "hypocrites",
    "ur": "منافق",
    "en": "Hypocrites in Religion",
    "ar": "منافقون",
    "alt": [
      "munafiq",
      "munafiqeen",
      "nifaq"
    ],
    "cat": "islamic"
  },
  "parents": {
    "ro": "parents",
    "ur": "والدین",
    "en": "Parents / Mother and Father",
    "ar": "والدين",
    "alt": [
      "walidain",
      "maa baap"
    ],
    "cat": "islamic"
  },
  "patience": {
    "ro": "patience",
    "ur": "صبر",
    "en": "Patience / Perseverance",
    "alt": [
      "sabr",
      "saber"
    ],
    "cat": "islamic"
  },
  "prayer": {
    "ro": "prayer",
    "ur": "نماز",
    "en": "Ritual Prayer / Worship",
    "ar": "صلاة",
    "alt": [
      "namaz",
      "salah",
      "salat"
    ],
    "cat": "islamic"
  },
  "fasting": {
    "ro": "fasting",
    "ur": "روزہ",
    "en": "Fasting / Abstinence",
    "ar": "صوم",
    "alt": [
      "roza",
      "sawm",
      "roze",
      "siyam"
    ],
    "cat": "islamic"
  },
  "charity": {
    "ro": "charity",
    "ur": "زکوۃ",
    "en": "Obligatory Charity / Alms",
    "ar": "زكاة",
    "alt": [
      "zakat",
      "sadaqah"
    ],
    "cat": "islamic"
  },
  "mercy": {
    "ro": "mercy",
    "ur": "رحمت",
    "en": "Divine Mercy / Grace",
    "ar": "رحمة",
    "alt": [
      "rehmat",
      "rahmat"
    ],
    "cat": "islamic"
  },
  "forgiveness": {
    "ro": "forgiveness",
    "ur": "مغفرت",
    "en": "Forgiveness / Absolution",
    "ar": "مغفرة",
    "alt": [
      "istighfar",
      "maghfirat"
    ],
    "cat": "islamic"
  },
  "hellfire": {
    "ro": "hellfire",
    "ur": "جہنم",
    "en": "Hellfire / Gehenna",
    "ar": "جهنم",
    "alt": [
      "jahannam",
      "dozakh"
    ],
    "cat": "islamic"
  },
  "god": {
    "ro": "god",
    "ur": "اللہ",
    "en": "God / The Supreme Creator",
    "ar": "الله",
    "alt": [
      "allah",
      "khuda"
    ],
    "cat": "islamic"
  },
  "lord": {
    "ro": "lord",
    "ur": "رب",
    "en": "Lord / Cherisher / Sustainer",
    "alt": [
      "rab",
      "parwardigar"
    ],
    "cat": "islamic"
  },
  "hell": {
    "ro": "hell",
    "ur": "جہنم",
    "en": "Hell / Hellfire",
    "ar": "جهنم",
    "alt": [
      "jahannam",
      "dozakh"
    ],
    "cat": "islamic"
  },
  "heaven": {
    "ro": "heaven",
    "ur": "جنت",
    "en": "Heaven / Paradise",
    "ar": "جنة",
    "alt": [
      "jannat",
      "firdous"
    ],
    "cat": "islamic"
  },
  "angel": {
    "ro": "angel",
    "ur": "فرشتہ",
    "en": "Angel / Heavenly Messenger",
    "ar": "ملاك",
    "alt": [
      "farishta"
    ],
    "cat": "islamic"
  },
  "angels": {
    "ro": "angels",
    "ur": "فرشتہ",
    "en": "Angels / Heavenly Messengers",
    "ar": "ملائكة",
    "alt": [
      "farishtay",
      "malaika"
    ],
    "cat": "islamic"
  },
  "truth": {
    "ro": "truth",
    "ur": "حق",
    "en": "Truth / Sovereign Reality",
    "alt": [
      "haq",
      "sach",
      "sachai"
    ],
    "cat": "islamic"
  },
  "orphans": {
    "ro": "orphans",
    "ur": "یتیم",
    "en": "Orphans",
    "ar": "يتامى",
    "alt": [
      "yateem",
      "yatama"
    ],
    "cat": "islamic"
  },
  "orphan": {
    "ro": "orphan",
    "ur": "یتیم",
    "en": "Orphan",
    "ar": "يتيم",
    "alt": [
      "yateem"
    ],
    "cat": "islamic"
  },
  "peace": {
    "ro": "peace",
    "ur": "سلامتی",
    "en": "Peace / Tranquility",
    "ar": "سلام",
    "alt": [
      "salam",
      "sukoon"
    ],
    "cat": "islamic"
  },
  "justice": {
    "ro": "justice",
    "ur": "عدل",
    "en": "Justice / Divine Balance / Equity",
    "alt": [
      "adl",
      "insaf"
    ],
    "cat": "islamic"
  },
  "gratitude": {
    "ro": "gratitude",
    "ur": "شکر",
    "en": "Gratitude / Thankfulness",
    "ar": "شكر",
    "alt": [
      "shukr"
    ],
    "cat": "islamic"
  },
  "guidance": {
    "ro": "guidance",
    "ur": "ہدایت",
    "en": "Divine Guidance / Right Path",
    "ar": "هدى",
    "alt": [
      "hidayat"
    ],
    "cat": "islamic"
  },
  "worship": {
    "ro": "worship",
    "ur": "عبادت",
    "en": "Worship / Servitude to Allah",
    "ar": "عبادة",
    "alt": [
      "ibadat"
    ],
    "cat": "islamic"
  },
  "resurrection": {
    "ro": "resurrection",
    "ur": "قیامت",
    "en": "Resurrection / The Day of Gathering",
    "ar": "قيامة",
    "alt": [
      "qayamat",
      "hashr"
    ],
    "cat": "islamic"
  },
  "wisdom": {
    "ro": "wisdom",
    "ur": "حکمت",
    "en": "Wisdom / Insight",
    "ar": "حكمة",
    "alt": [
      "hikmat"
    ],
    "cat": "islamic"
  },
  "knowledge": {
    "ro": "knowledge",
    "ur": "علم",
    "en": "Knowledge / Sacred Learning",
    "alt": [
      "ilm"
    ],
    "cat": "islamic"
  },
  "sin": {
    "ro": "sin",
    "ur": "گناہ",
    "en": "Sin / Moral Transgression",
    "ar": "ذنب",
    "alt": [
      "gunah"
    ],
    "cat": "islamic"
  },
  "sins": {
    "ro": "sins",
    "ur": "گناہ",
    "en": "Sins / Moral Transgressions",
    "ar": "ذنوب",
    "alt": [
      "gunah",
      "gunahon"
    ],
    "cat": "islamic"
  },
  "ikhlas": {
    "ro": "ikhlas",
    "ur": "اخلاص",
    "en": "Sincerity / Pure Devotion",
    "ar": "إخلاص",
    "alt": [
      "mukhlis",
      "mukhleseen"
    ],
    "cat": "islamic"
  },
  "adab": {
    "ro": "adab",
    "ur": "آداب",
    "en": "Manners / Respect / Etiquette",
    "alt": [
      "aadaab",
      "adabi"
    ],
    "cat": "islamic"
  },
  "akhlaq": {
    "ro": "akhlaq",
    "ur": "اخلاق",
    "en": "Moral Character / Ethics",
    "ar": "أخلاق",
    "alt": [
      "khuluq",
      "husn-e-akhlaq"
    ],
    "cat": "islamic"
  },
  "sadaqah": {
    "ro": "sadaqah",
    "ur": "صدقہ",
    "en": "Voluntary Charity / Almsgiving",
    "ar": "صدقة",
    "alt": [
      "sadqa",
      "khairat"
    ],
    "cat": "islamic"
  },
  "infaq": {
    "ro": "infaq",
    "ur": "انفاق",
    "en": "Spending in the Cause of Allah",
    "ar": "إنفاق",
    "alt": [
      "kharch"
    ],
    "cat": "islamic"
  },
  "rizq": {
    "ro": "rizq",
    "ur": "رزق",
    "en": "Divine Provision / Sustenance",
    "alt": [
      "rozi",
      "maash"
    ],
    "cat": "islamic"
  },
  "barakah": {
    "ro": "barakah",
    "ur": "برکت",
    "en": "Divine Blessing / Prosperity",
    "ar": "بركة",
    "alt": [
      "barkat",
      "mubarak"
    ],
    "cat": "islamic"
  },
  "nimat": {
    "ro": "nimat",
    "ur": "نعمت",
    "en": "Divine Favor / Blessing / Bounty",
    "ar": "نعمة",
    "alt": [
      "niamat",
      "anamta"
    ],
    "cat": "islamic"
  },
  "shukr": {
    "ro": "shukr",
    "ur": "شکر",
    "en": "Gratitude / Thankfulness",
    "ar": "شكر",
    "alt": [
      "shukrana",
      "shakir"
    ],
    "cat": "islamic"
  },
  "hamd": {
    "ro": "hamd",
    "ur": "حمد",
    "en": "Praise / Adoration of Allah",
    "alt": [
      "alhamdulillah",
      "mahmood"
    ],
    "cat": "islamic"
  },
  "adl": {
    "ro": "adl",
    "ur": "عدل",
    "en": "Justice / Divine Balance / Equity",
    "alt": [
      "insaaf",
      "qist"
    ],
    "cat": "islamic"
  },
  "haq": {
    "ro": "haq",
    "ur": "حق",
    "en": "Truth / Right / Sovereign Reality",
    "alt": [
      "haqq",
      "haqiqat"
    ],
    "cat": "islamic"
  },
  "batil": {
    "ro": "batil",
    "ur": "باطل",
    "en": "Falsehood / Vanity",
    "alt": [
      "baatil",
      "jhoot"
    ],
    "cat": "islamic"
  },
  "sach": {
    "ro": "sach",
    "ur": "سچ",
    "en": "Truth / Honesty",
    "ar": "صدق",
    "alt": [
      "sacha",
      "sadiq",
      "sidq"
    ],
    "cat": "islamic"
  },
  "jhoot": {
    "ro": "jhoot",
    "ur": "جھوٹ",
    "en": "Lie / Deceit",
    "ar": "كذب",
    "alt": [
      "jhoota",
      "kizb",
      "kazib"
    ],
    "cat": "islamic"
  },
  "amanat": {
    "ro": "amanat",
    "ur": "امانت",
    "en": "Trust / Sacred Custody",
    "ar": "أمانة",
    "alt": [
      "amanatdari",
      "ameen"
    ],
    "cat": "islamic"
  },
  "khayanat": {
    "ro": "khayanat",
    "ur": "خیانت",
    "en": "Betrayal / Breach of Trust",
    "ar": "خيانة",
    "alt": [
      "khain",
      "ghaddari"
    ],
    "cat": "islamic"
  },
  "ahd": {
    "ro": "ahd",
    "ur": "عہد",
    "en": "Covenant / Pledge / Solemn Oath",
    "ar": "عهد",
    "alt": [
      "waada",
      "mithaq"
    ],
    "cat": "islamic"
  },
  "mout": {
    "ro": "mout",
    "ur": "موت",
    "en": "Death / Transition to Hereafter",
    "alt": [
      "maut",
      "intiqal",
      "wafat"
    ],
    "cat": "islamic"
  },
  "qabar": {
    "ro": "qabar",
    "ur": "قبر",
    "en": "Grave / Tomb",
    "alt": [
      "qabr",
      "marqad"
    ],
    "cat": "islamic"
  },
  "barzakh": {
    "ro": "barzakh",
    "ur": "برزخ",
    "en": "Intermediate Realm after Death",
    "alt": [
      "parda"
    ],
    "cat": "islamic"
  },
  "hashr": {
    "ro": "hashr",
    "ur": "حشر",
    "en": "Day of Gathering / Assembly",
    "alt": [
      "mahshar"
    ],
    "cat": "islamic"
  },
  "qayamat": {
    "ro": "qayamat",
    "ur": "قیامت",
    "en": "Day of Resurrection",
    "ar": "قيامة",
    "alt": [
      "qiyamah",
      "hasrat"
    ],
    "cat": "islamic"
  },
  "hisaab": {
    "ro": "hisaab",
    "ur": "حساب",
    "en": "Reckoning / Judgment",
    "alt": [
      "hisab",
      "kitab"
    ],
    "cat": "islamic"
  },
  "mizaan": {
    "ro": "mizaan",
    "ur": "میزان",
    "en": "Divine Scales of Deeds",
    "ar": "ميزان",
    "alt": [
      "mizan",
      "tarazu"
    ],
    "cat": "islamic"
  },
  "sirat": {
    "ro": "sirat",
    "ur": "صراط",
    "en": "The Path / Bridge of Reckoning",
    "alt": [
      "pul sirat",
      "mustaqeem"
    ],
    "cat": "islamic"
  },
  "shafaat": {
    "ro": "shafaat",
    "ur": "شفاعت",
    "en": "Intercession of the Holy Prophet ﷺ",
    "ar": "شفاعة",
    "alt": [
      "shafii",
      "bakhshwana"
    ],
    "cat": "islamic"
  },
  "kausar": {
    "ro": "kausar",
    "ur": "کوثر",
    "en": "Abundance / Celestial Pool",
    "ar": "كوثر",
    "alt": [
      "kousar",
      "hauz"
    ],
    "cat": "islamic"
  },
  "aakhirat": {
    "ro": "aakhirat",
    "ur": "آخرت",
    "en": "The Eternal Hereafter",
    "ar": "آخرة",
    "alt": [
      "akhirat",
      "baqa"
    ],
    "cat": "islamic"
  },
  "duniya": {
    "ro": "duniya",
    "ur": "دنیا",
    "en": "Temporal World / Earthly Realm",
    "ar": "دنيا",
    "alt": [
      "alam",
      "jahan"
    ],
    "cat": "islamic"
  },
  "rooh": {
    "ro": "rooh",
    "ur": "روح",
    "en": "Soul / Divine Spirit",
    "alt": [
      "jaan",
      "nafs"
    ],
    "cat": "islamic"
  },
  "jism": {
    "ro": "jism",
    "ur": "جسم",
    "en": "Physical Body",
    "alt": [
      "badan",
      "wujood"
    ],
    "cat": "islamic"
  },
  "dil": {
    "ro": "dil",
    "ur": "دل",
    "en": "Heart / Spiritual Seat",
    "ar": "قلب",
    "alt": [
      "qalb",
      "man"
    ],
    "cat": "islamic"
  },
  "aql": {
    "ro": "aql",
    "ur": "عقل",
    "en": "Intellect / Wisdom / Reason",
    "alt": [
      "danish",
      "shaoor"
    ],
    "cat": "islamic"
  },
  "ilm": {
    "ro": "ilm",
    "ur": "علم",
    "en": "Knowledge / Sacred Learning",
    "alt": [
      "taleem",
      "dars"
    ],
    "cat": "islamic"
  },
  "hikmat": {
    "ro": "hikmat",
    "ur": "حکمت",
    "en": "Wisdom / Insight",
    "ar": "حكمة",
    "alt": [
      "danishmandi",
      "hikam"
    ],
    "cat": "islamic"
  },
  "insan": {
    "ro": "insan",
    "ur": "انسان",
    "en": "Human Being / Humanity",
    "ar": "إنسان",
    "alt": [
      "insaniyat",
      "bashar",
      "aadmi"
    ],
    "cat": "islamic"
  },
  "qawm": {
    "ro": "qawm",
    "ur": "قوم",
    "en": "Nation / People / Community",
    "alt": [
      "ummat",
      "ummah"
    ],
    "cat": "islamic"
  },
  "dost": {
    "ro": "dost",
    "ur": "دوست",
    "en": "Friend / Companion",
    "ar": "صديق",
    "alt": [
      "dosti",
      "yaar",
      "sathi"
    ],
    "cat": "islamic"
  },
  "dushman": {
    "ro": "dushman",
    "ur": "دشمن",
    "en": "Enemy / Foe",
    "ar": "عدو",
    "alt": [
      "dushmani",
      "adu"
    ],
    "cat": "islamic"
  },
  "mohabbat": {
    "ro": "mohabbat",
    "ur": "محبت",
    "en": "Love / Devotion",
    "ar": "محبة",
    "alt": [
      "pyar",
      "ishq",
      "ulfat"
    ],
    "cat": "islamic"
  },
  "nafrat": {
    "ro": "nafrat",
    "ur": "نفرت",
    "en": "Hatred / Disdain",
    "ar": "بغض",
    "alt": [
      "bughz",
      "adawat"
    ],
    "cat": "islamic"
  },
  "hasad": {
    "ro": "hasad",
    "ur": "حسد",
    "en": "Malicious Envy / Jealousy",
    "alt": [
      "keena",
      "jalan"
    ],
    "cat": "islamic"
  },
  "ghuroor": {
    "ro": "ghuroor",
    "ur": "غرور",
    "en": "Arrogance / Pride",
    "ar": "تكبر",
    "alt": [
      "takabbur",
      "ghamand"
    ],
    "cat": "islamic"
  },
  "aajizi": {
    "ro": "aajizi",
    "ur": "عاجزی",
    "en": "Humility / Meekness",
    "ar": "تواضع",
    "alt": [
      "inkisar",
      "tawazu"
    ],
    "cat": "islamic"
  },
  "haya": {
    "ro": "haya",
    "ur": "حیا",
    "en": "Modesty / Shyness / Decency",
    "ar": "حياء",
    "alt": [
      "sharam",
      "hijab"
    ],
    "cat": "islamic"
  },
  "parda": {
    "ro": "parda",
    "ur": "پردہ",
    "en": "Modest Veil / Screen",
    "ar": "حجاب",
    "alt": [
      "hijab",
      "satr"
    ],
    "cat": "islamic"
  },
  "halal": {
    "ro": "halal",
    "ur": "حلال",
    "en": "Lawful / Permissible",
    "alt": [
      "halaal",
      "pak",
      "tayyab"
    ],
    "cat": "islamic"
  },
  "haram": {
    "ro": "haram",
    "ur": "حرام",
    "en": "Forbidden / Prohibited",
    "alt": [
      "haraam",
      "napaak"
    ],
    "cat": "islamic"
  },
  "makrooh": {
    "ro": "makrooh",
    "ur": "مکروہ",
    "en": "Disapproved / Detestable",
    "ar": "مكروه",
    "alt": [
      "na-pasand"
    ],
    "cat": "islamic"
  },
  "mustahab": {
    "ro": "mustahab",
    "ur": "مستحب",
    "en": "Recommended / Commendable",
    "alt": [
      "pasandeeda"
    ],
    "cat": "islamic"
  },
  "farz": {
    "ro": "farz",
    "ur": "فرض",
    "en": "Divine Obligation / Duty",
    "alt": [
      "fard",
      "farayez"
    ],
    "cat": "islamic"
  },
  "wajib": {
    "ro": "wajib",
    "ur": "واجب",
    "en": "Necessary / Binding Practice",
    "alt": [
      "zaroori"
    ],
    "cat": "islamic"
  },
  "nafl": {
    "ro": "nafl",
    "ur": "نفل",
    "en": "Voluntary Good Deed",
    "alt": [
      "nawafil",
      "mustahab"
    ],
    "cat": "islamic"
  },
  "fajr": {
    "ro": "fajr",
    "ur": "فجر",
    "en": "Dawn Prayer",
    "alt": [
      "fajar",
      "subah ki namaz"
    ],
    "cat": "islamic"
  },
  "zuhr": {
    "ro": "zuhr",
    "ur": "ظہر",
    "en": "Noon Prayer",
    "ar": "ظهر",
    "alt": [
      "zohar",
      "dopahar ki namaz"
    ],
    "cat": "islamic"
  },
  "asr": {
    "ro": "asr",
    "ur": "عصر",
    "en": "Late Afternoon Prayer",
    "alt": [
      "asar",
      "teesri namaz"
    ],
    "cat": "islamic"
  },
  "maghrib": {
    "ro": "maghrib",
    "ur": "مغرب",
    "en": "Sunset Prayer",
    "alt": [
      "maghreb",
      "shaam ki namaz"
    ],
    "cat": "islamic"
  },
  "isha": {
    "ro": "isha",
    "ur": "عشاء",
    "en": "Night Prayer",
    "alt": [
      "eshan",
      "raat ki namaz"
    ],
    "cat": "islamic"
  },
  "tahajjud": {
    "ro": "tahajjud",
    "ur": "تہجد",
    "en": "Night Vigil Prayer",
    "ar": "تهجد",
    "alt": [
      "qiyam-ul-layl"
    ],
    "cat": "islamic"
  },
  "juma": {
    "ro": "juma",
    "ur": "جمعہ",
    "en": "Friday Congregational Prayer",
    "ar": "جمعة",
    "alt": [
      "jummah",
      "juma mubarak"
    ],
    "cat": "islamic"
  },
  "tarawih": {
    "ro": "tarawih",
    "ur": "تراویح",
    "en": "Ramadan Night Prayers",
    "ar": "تراويح",
    "alt": [
      "taraveeh"
    ],
    "cat": "islamic"
  },
  "witr": {
    "ro": "witr",
    "ur": "وتر",
    "en": "Odd-Numbered Closing Prayer",
    "alt": [
      "witar"
    ],
    "cat": "islamic"
  },
  "eid": {
    "ro": "eid",
    "ur": "عید",
    "en": "Islamic Festival / Celebration",
    "ar": "عيد",
    "alt": [
      "eed",
      "eidgah"
    ],
    "cat": "islamic"
  },
  "ramadan": {
    "ro": "ramadan",
    "ur": "رمضان",
    "en": "Holy Month of Fasting",
    "alt": [
      "ramzan",
      "ramadhan"
    ],
    "cat": "islamic"
  },
  "suhoor": {
    "ro": "suhoor",
    "ur": "سحری",
    "en": "Pre-Dawn Ramadan Meal",
    "ar": "سحور",
    "alt": [
      "sehri",
      "sahoor"
    ],
    "cat": "islamic"
  },
  "iftar": {
    "ro": "iftar",
    "ur": "افطار",
    "en": "Fast-Breaking Evening Meal",
    "ar": "إفطار",
    "alt": [
      "aftari",
      "roza kholna"
    ],
    "cat": "islamic"
  },
  "itikaf": {
    "ro": "itikaf",
    "ur": "اعتکاف",
    "en": "Spiritual Seclusion in Mosque",
    "ar": "اعتكاف",
    "alt": [
      "aitikaf"
    ],
    "cat": "islamic"
  },
  "qurbani": {
    "ro": "qurbani",
    "ur": "قربانی",
    "en": "Sacrifice of Livestock for Allah",
    "ar": "أضحية",
    "alt": [
      "udhiah",
      "zabeeha"
    ],
    "cat": "islamic"
  },
  "aqeeqah": {
    "ro": "aqeeqah",
    "ur": "عقیقہ",
    "en": "Sacrifice on Child's Birth",
    "ar": "عقيقة",
    "alt": [
      "aqiqa"
    ],
    "cat": "islamic"
  },
  "janaza": {
    "ro": "janaza",
    "ur": "جنازہ",
    "en": "Islamic Funeral Prayer",
    "ar": "جنازة",
    "alt": [
      "namaz-e-janaza"
    ],
    "cat": "islamic"
  },
  "kafan": {
    "ro": "kafan",
    "ur": "کفن",
    "en": "Burial Shroud",
    "ar": "كفن",
    "alt": [
      "tajheez"
    ],
    "cat": "islamic"
  },
  "dafan": {
    "ro": "dafan",
    "ur": "دفن",
    "en": "Burial in Grave",
    "alt": [
      "tadfeen"
    ],
    "cat": "islamic"
  },
  "khatam": {
    "ro": "khatam",
    "ur": "ختم",
    "en": "Completion of Quran Recitation",
    "alt": [
      "khatm"
    ],
    "cat": "islamic"
  },
  "durood": {
    "ro": "durood",
    "ur": "درود",
    "en": "Salutations upon Prophet Muhammad ﷺ",
    "ar": "صلاة على النبي",
    "alt": [
      "salawat",
      "darood"
    ],
    "cat": "islamic"
  },
  "takbeer": {
    "ro": "takbeer",
    "ur": "تکبیر",
    "en": "Proclaiming Allah's Greatness",
    "ar": "تكبير",
    "alt": [
      "allahu akbar"
    ],
    "cat": "islamic"
  },
  "ruku": {
    "ro": "ruku",
    "ur": "رکوع",
    "en": "Bowing in Prayer",
    "ar": "ركوع",
    "alt": [
      "rukoo"
    ],
    "cat": "islamic"
  },
  "sajdah": {
    "ro": "sajdah",
    "ur": "سجدہ",
    "en": "Prostration before Allah",
    "ar": "سجود",
    "alt": [
      "sujood",
      "sijdah"
    ],
    "cat": "islamic"
  },
  "tashahhud": {
    "ro": "tashahhud",
    "ur": "تشہد",
    "en": "Testimony in Prayer sitting",
    "ar": "تشهد",
    "alt": [
      "attahiyyat"
    ],
    "cat": "islamic"
  },
  "tilawat": {
    "ro": "tilawat",
    "ur": "تلاوت",
    "en": "Recitation of Quran",
    "ar": "تلاوة",
    "alt": [
      "qirat",
      "parhna"
    ],
    "cat": "islamic"
  },
  "tajweed": {
    "ro": "tajweed",
    "ur": "تجوید",
    "en": "Art of Correct Quranic Phonetics",
    "ar": "تجويد",
    "alt": [
      "tarteel"
    ],
    "cat": "islamic"
  },
  "hafiz": {
    "ro": "hafiz",
    "ur": "حافظ",
    "en": "Memorizer of the Holy Quran",
    "alt": [
      "huffaz"
    ],
    "cat": "islamic"
  },
  "qari": {
    "ro": "qari",
    "ur": "قاری",
    "en": "Master Reciter of the Holy Quran",
    "ar": "قارئ",
    "alt": [
      "qura"
    ],
    "cat": "islamic"
  },
  "alim": {
    "ro": "alim",
    "ur": "عالم",
    "en": "Islamic Scholar",
    "alt": [
      "ulama",
      "scholar"
    ],
    "cat": "islamic"
  },
  "mufti": {
    "ro": "mufti",
    "ur": "مفتی",
    "en": "Jurisconsult / Legal Authority",
    "ar": "مفتي",
    "alt": [
      "fatwa dene wala"
    ],
    "cat": "islamic"
  },
  "masjid": {
    "ro": "masjid",
    "ur": "مسجد",
    "en": "Mosque / House of Worship",
    "alt": [
      "mosque",
      "masajid"
    ],
    "cat": "islamic"
  },
  "minbar": {
    "ro": "minbar",
    "ur": "منبر",
    "en": "Pulpit in Mosque",
    "alt": [
      "mimbar"
    ],
    "cat": "islamic"
  },
  "mihrab": {
    "ro": "mihrab",
    "ur": "محراب",
    "en": "Prayer Niche pointing to Qibla",
    "alt": [
      "mehrab"
    ],
    "cat": "islamic"
  },
  "qibla": {
    "ro": "qibla",
    "ur": "قبلہ",
    "en": "Direction of Kaaba in Makkah",
    "ar": "قبلة",
    "alt": [
      "qiblah",
      "kaba"
    ],
    "cat": "islamic"
  },
  "kaba": {
    "ro": "kaba",
    "ur": "کعبہ",
    "en": "The Sacred House of Allah in Makkah",
    "ar": "كعبة",
    "alt": [
      "kaaba",
      "baitullah"
    ],
    "cat": "islamic"
  },
  "makkah": {
    "ro": "makkah",
    "ur": "مکہ",
    "en": "The Holy City of Makkah",
    "ar": "مكة",
    "alt": [
      "mecca",
      "bakkah"
    ],
    "cat": "islamic"
  },
  "madinah": {
    "ro": "madinah",
    "ur": "مدینہ",
    "en": "The Radiant City of Madinah",
    "ar": "مدينة",
    "alt": [
      "medina",
      "tayyaba"
    ],
    "cat": "islamic"
  },
  "quds": {
    "ro": "quds",
    "ur": "قدس",
    "en": "Jerusalem / Al-Aqsa",
    "alt": [
      "bait-ul-maqdis",
      "aqsa"
    ],
    "cat": "islamic"
  },
  "zamzam": {
    "ro": "zamzam",
    "ur": "زمزم",
    "en": "Blessed Water of Zamzam",
    "alt": [
      "ab-e-zamzam"
    ],
    "cat": "islamic"
  },
  "tawaf": {
    "ro": "tawaf",
    "ur": "طواف",
    "en": "Circumambulation around Kaaba",
    "alt": [
      "chakar"
    ],
    "cat": "islamic"
  },
  "saee": {
    "ro": "saee",
    "ur": "سعی",
    "en": "Walking between Safa and Marwah",
    "ar": "سعي",
    "alt": [
      "safa marwa"
    ],
    "cat": "islamic"
  },
  "ihram": {
    "ro": "ihram",
    "ur": "احرام",
    "en": "Sacred Pilgrim Garment & State",
    "ar": "إحرام",
    "alt": [
      "ehram"
    ],
    "cat": "islamic"
  },
  "arafat": {
    "ro": "arafat",
    "ur": "عرفات",
    "en": "Sacred Place Arafat",
    "alt": [
      "wuqoof"
    ],
    "cat": "islamic"
  },
  "mina": {
    "ro": "mina",
    "ur": "منیٰ",
    "en": "Valley of Mina during Hajj",
    "ar": "منى",
    "alt": [
      "tent city"
    ],
    "cat": "islamic"
  },
  "muzdalifah": {
    "ro": "muzdalifah",
    "ur": "مزدلفہ",
    "en": "Muzdalifah Plain",
    "ar": "مزدلفة",
    "alt": [
      "mashar al-haram"
    ],
    "cat": "islamic"
  },
  "ramy": {
    "ro": "ramy",
    "ur": "رمی",
    "en": "Stoning of the Jamarat",
    "ar": "رمي",
    "alt": [
      "kankari marna"
    ],
    "cat": "islamic"
  },
  "quraysh": {
    "ro": "quraysh",
    "ur": "قریش",
    "en": "Tribe of Prophet Muhammad ﷺ",
    "ar": "قريش",
    "alt": [
      "quraish"
    ],
    "cat": "islamic"
  },
  "ansar": {
    "ro": "ansar",
    "ur": "انصار",
    "en": "The Helpers of Madinah",
    "ar": "أنصار",
    "alt": [
      "madani sahaba"
    ],
    "cat": "islamic"
  },
  "muhajireen": {
    "ro": "muhajireen",
    "ur": "مہاجرین",
    "en": "The Emigrants from Makkah",
    "ar": "مهاجرين",
    "alt": [
      "hijrat karne wale"
    ],
    "cat": "islamic"
  },
  "badar": {
    "ro": "badar",
    "ur": "بدر",
    "en": "Battle of Badr",
    "alt": [
      "ghazwa-e-badr"
    ],
    "cat": "islamic"
  },
  "uhud": {
    "ro": "uhud",
    "ur": "احد",
    "en": "Mount Uhud / Battle of Uhud",
    "ar": "أحد",
    "alt": [
      "jabal uhud"
    ],
    "cat": "islamic"
  },
  "khandaq": {
    "ro": "khandaq",
    "ur": "خندق",
    "en": "Trench / Battle of the Trench",
    "alt": [
      "ahzab"
    ],
    "cat": "islamic"
  },
  "tabuk": {
    "ro": "tabuk",
    "ur": "تبوک",
    "en": "Expedition of Tabuk",
    "ar": "تبوك",
    "alt": [
      "ghazwa tabuk"
    ],
    "cat": "islamic"
  },
  "hudaibiyah": {
    "ro": "hudaibiyah",
    "ur": "حدیبیہ",
    "en": "Treaty of Hudaibiyah",
    "ar": "حديبية",
    "alt": [
      "sulh"
    ],
    "cat": "islamic"
  },
  "fath-e-makkah": {
    "ro": "fath-e-makkah",
    "ur": "فتح مکہ",
    "en": "Conquest of Makkah",
    "ar": "فتح مكة",
    "alt": [
      "fatah"
    ],
    "cat": "islamic"
  },
  "hijrat": {
    "ro": "hijrat",
    "ur": "ہجرت",
    "en": "Migration for Sake of Allah",
    "ar": "هجرة",
    "alt": [
      "hijrah",
      "migration"
    ],
    "cat": "islamic"
  },
  "fatwa": {
    "ro": "fatwa",
    "ur": "فتویٰ",
    "en": "Islamic Legal Ruling / Decree",
    "ar": "فتوى",
    "alt": [
      "fatawa"
    ],
    "cat": "islamic"
  },
  "ijma": {
    "ro": "ijma",
    "ur": "اجماع",
    "en": "Consensus of Islamic Scholars",
    "ar": "إجماع",
    "alt": [
      "ittefaq"
    ],
    "cat": "islamic"
  },
  "qiyas": {
    "ro": "qiyas",
    "ur": "قیاس",
    "en": "Analogical Legal Deduction",
    "ar": "قياس",
    "alt": [
      "ijtihad"
    ],
    "cat": "islamic"
  },
  "ijtihad": {
    "ro": "ijtihad",
    "ur": "اجتہاد",
    "en": "Legal Exertion by a Mujtahid",
    "ar": "اجتهاد",
    "alt": [
      "mujaddid"
    ],
    "cat": "islamic"
  },
  "taqleed": {
    "ro": "taqleed",
    "ur": "تقلید",
    "en": "Following a Recognized Madhhab",
    "ar": "تقليد",
    "alt": [
      "muqallid"
    ],
    "cat": "islamic"
  },
  "madhhab": {
    "ro": "madhhab",
    "ur": "مذہب",
    "en": "School of Islamic Jurisprudence",
    "ar": "مذهب",
    "alt": [
      "hanafi",
      "shafi",
      "maliki",
      "hanbali"
    ],
    "cat": "islamic"
  },
  "aqeedah": {
    "ro": "aqeedah",
    "ur": "عقیدہ",
    "en": "Islamic Creed / Theology",
    "ar": "عقيدة",
    "alt": [
      "aqaid"
    ],
    "cat": "islamic"
  },
  "tawheed": {
    "ro": "tawheed",
    "ur": "توحید",
    "en": "Islamic Monotheism / Oneness of God",
    "ar": "توحيد",
    "alt": [
      "wahdaniyat",
      "yakta"
    ],
    "cat": "islamic"
  },
  "shariyah": {
    "ro": "shariyah",
    "ur": "شریعت",
    "en": "Islamic Sacred Law",
    "ar": "شريعة",
    "alt": [
      "shariat",
      "sharai"
    ],
    "cat": "islamic"
  },
  "tariqat": {
    "ro": "tariqat",
    "ur": "طریقت",
    "en": "Spiritual Path of Tasawwuf",
    "ar": "طريقة",
    "alt": [
      "sufism",
      "marifat"
    ],
    "cat": "islamic"
  },
  "marifat": {
    "ro": "marifat",
    "ur": "معرفت",
    "en": "Spiritual Knowing of Allah",
    "ar": "معرفة",
    "alt": [
      "irfan"
    ],
    "cat": "islamic"
  },
  "haqeeqat": {
    "ro": "haqeeqat",
    "ur": "حقیقت",
    "en": "Ultimate Divine Reality",
    "ar": "حقيقة",
    "alt": [
      "haqiqat"
    ],
    "cat": "islamic"
  },
  "tasawwuf": {
    "ro": "tasawwuf",
    "ur": "تصوف",
    "en": "Islamic Spirituality / Sufism",
    "alt": [
      "ihsan"
    ],
    "cat": "islamic"
  },
  "wali": {
    "ro": "wali",
    "ur": "ولی",
    "en": "Friend of Allah / Saint",
    "ar": "ولي",
    "alt": [
      "auliya",
      "buzurg"
    ],
    "cat": "islamic"
  },
  "karamat": {
    "ro": "karamat",
    "ur": "کرامت",
    "en": "Miracle of a Saint",
    "ar": "كرامة",
    "alt": [
      "karamatein"
    ],
    "cat": "islamic"
  },
  "mojiza": {
    "ro": "mojiza",
    "ur": "معجزہ",
    "en": "Prophetic Miracle",
    "ar": "معجزة",
    "alt": [
      "mojizat"
    ],
    "cat": "islamic"
  },
  "wahi": {
    "ro": "wahi",
    "ur": "وحی",
    "en": "Divine Revelation",
    "ar": "وحي",
    "alt": [
      "wahi-e-ilahi",
      "jibraeel"
    ],
    "cat": "islamic"
  },
  "lawh-e-mahfooz": {
    "ro": "lawh-e-mahfooz",
    "ur": "لوح محفوظ",
    "en": "The Preserved Celestial Tablet",
    "alt": [
      "kitab-e-mubeen"
    ],
    "cat": "islamic"
  },
  "arsh": {
    "ro": "arsh",
    "ur": "عرش",
    "en": "The Supreme Throne of Allah",
    "alt": [
      "arsh-e-ilaahi"
    ],
    "cat": "islamic"
  },
  "kursi": {
    "ro": "kursi",
    "ur": "کرسی",
    "en": "The Divine Footstool",
    "ar": "كرسي",
    "alt": [
      "ayatul kursi"
    ],
    "cat": "islamic"
  },
  "sidrat-ul-muntaha": {
    "ro": "sidrat-ul-muntaha",
    "ur": "سدرۃ المنتہیٰ",
    "en": "The Lote Tree of the Furthest Boundary",
    "ar": "سدرة المنتهى",
    "alt": [
      "meraj"
    ],
    "cat": "islamic"
  },
  "meraj": {
    "ro": "meraj",
    "ur": "معراج",
    "en": "The Heavenly Ascension of the Prophet ﷺ",
    "alt": [
      "isra",
      "shab-e-meraj"
    ],
    "cat": "islamic"
  },
  "isra": {
    "ro": "isra",
    "ur": "اسراء",
    "en": "The Night Journey from Makkah to Jerusalem",
    "ar": "إسراء",
    "alt": [
      "shab-e-isra"
    ],
    "cat": "islamic"
  },
  "bait-ul-mamoor": {
    "ro": "bait-ul-mamoor",
    "ur": "بیت المعمور",
    "en": "The Frequented House in Heaven",
    "ar": "بيت المعمور",
    "alt": [
      "angels"
    ],
    "cat": "islamic"
  },
  "bismillah": {
    "ro": "bismillah",
    "ur": "بسم اللہ",
    "en": "In the Name of Allah",
    "ar": "بسم الله",
    "alt": [
      "tasmiya"
    ],
    "cat": "islamic"
  },
  "alhamdulillah": {
    "ro": "alhamdulillah",
    "ur": "الحمد للہ",
    "en": "All Praise Belongs to Allah",
    "ar": "الحمد لله",
    "alt": [
      "tahmeed"
    ],
    "cat": "islamic"
  },
  "subhanallah": {
    "ro": "subhanallah",
    "ur": "سبحان اللہ",
    "en": "Glory be to Allah",
    "ar": "سبحان الله",
    "alt": [
      "tasbeeh"
    ],
    "cat": "islamic"
  },
  "allahuakbar": {
    "ro": "allahuakbar",
    "ur": "اللہ اکبر",
    "en": "Allah is the Greatest",
    "ar": "الله أكبر",
    "alt": [
      "takbeer"
    ],
    "cat": "islamic"
  },
  "astaghfirullah": {
    "ro": "astaghfirullah",
    "ur": "استغفر اللہ",
    "en": "I seek forgiveness from Allah",
    "ar": "أستغفر الله",
    "alt": [
      "istighfar",
      "astagfirullah"
    ],
    "cat": "islamic"
  },
  "inshallah": {
    "ro": "inshallah",
    "ur": "انشاء اللہ",
    "en": "If Allah Wills",
    "ar": "إن شاء الله",
    "alt": [
      "insha allah"
    ],
    "cat": "islamic"
  },
  "mashallah": {
    "ro": "mashallah",
    "ur": "ماشاء اللہ",
    "en": "What Allah has Willed",
    "ar": "ما شاء الله",
    "alt": [
      "masha allah"
    ],
    "cat": "islamic"
  },
  "jazakallah": {
    "ro": "jazakallah",
    "ur": "جزاک اللہ",
    "en": "May Allah Reward You",
    "ar": "جزاك الله",
    "alt": [
      "jazakallahu khair"
    ],
    "cat": "islamic"
  },
  "yarhamukallah": {
    "ro": "yarhamukallah",
    "ur": "یرحمک اللہ",
    "en": "May Allah have mercy on you",
    "ar": "يرحمك الله",
    "alt": [
      "chheenk"
    ],
    "cat": "islamic"
  },
  "la ilaha illallah": {
    "ro": "la ilaha illallah",
    "ur": "لا الہ الا اللہ",
    "en": "There is no deity except Allah",
    "ar": "لا إله إلا الله",
    "alt": [
      "kalima"
    ],
    "cat": "islamic"
  },
  "muhammadur rasoolullah": {
    "ro": "muhammadur rasoolullah",
    "ur": "محمد رسول اللہ",
    "en": "Muhammad is the Messenger of Allah",
    "ar": "محمد رسول الله",
    "alt": [
      "risalat"
    ],
    "cat": "islamic"
  },
  "kalima": {
    "ro": "kalima",
    "ur": "کلمہ",
    "en": "Creed / Confession of Faith",
    "ar": "كلمة",
    "alt": [
      "tayyaba",
      "shahadat"
    ],
    "cat": "islamic"
  },
  "shahadat": {
    "ro": "shahadat",
    "ur": "شہادت",
    "en": "Martyrdom / Bearing Witness",
    "ar": "شهادة",
    "alt": [
      "shaheed",
      "shuhada"
    ],
    "cat": "islamic"
  },
  "shaheed": {
    "ro": "shaheed",
    "ur": "شہید",
    "en": "Martyr in the Cause of Allah",
    "ar": "شهيد",
    "alt": [
      "shahadat"
    ],
    "cat": "islamic"
  },
  "jihad": {
    "ro": "jihad",
    "ur": "جہاد",
    "en": "Striving in the Way of Allah",
    "ar": "جهاد",
    "alt": [
      "mujahid",
      "koshish"
    ],
    "cat": "islamic"
  },
  "fitnah": {
    "ro": "fitnah",
    "ur": "فتنہ",
    "en": "Trial / Tribulation / Discord",
    "ar": "فتنة",
    "alt": [
      "fitna",
      "fasad"
    ],
    "cat": "islamic"
  },
  "fasad": {
    "ro": "fasad",
    "ur": "فساد",
    "en": "Corruption / Mischief in the Earth",
    "alt": [
      "mufsid",
      "kharabi"
    ],
    "cat": "islamic"
  },
  "gheebat": {
    "ro": "gheebat",
    "ur": "غیبت",
    "en": "Backbiting / Slander",
    "ar": "غيبة",
    "alt": [
      "chughli",
      "burai"
    ],
    "cat": "islamic"
  },
  "chughli": {
    "ro": "chughli",
    "ur": "چغلی",
    "en": "Tale-Bearing / Slander",
    "ar": "نميمة",
    "alt": [
      "nameemah"
    ],
    "cat": "islamic"
  },
  "bohtan": {
    "ro": "bohtan",
    "ur": "بہتان",
    "en": "False Accusation / Calumny",
    "ar": "بهتان",
    "alt": [
      "ilzam"
    ],
    "cat": "islamic"
  },
  "kibr": {
    "ro": "kibr",
    "ur": "کبر",
    "en": "Pride / Arrogance",
    "ar": "كبر",
    "alt": [
      "takabbur",
      "ghuroor"
    ],
    "cat": "islamic"
  },
  "riya": {
    "ro": "riya",
    "ur": "ریا",
    "en": "Showing Off in Worship / Hypocrisy",
    "ar": "رياء",
    "alt": [
      "riya-kari"
    ],
    "cat": "islamic"
  },
  "tama": {
    "ro": "tama",
    "ur": "طمع",
    "en": "Greed / Covetousness",
    "alt": [
      "lalach",
      "hirs"
    ],
    "cat": "islamic"
  },
  "bukhul": {
    "ro": "bukhul",
    "ur": "بخل",
    "en": "Miserliness / Stinginess",
    "alt": [
      "kanjoosi"
    ],
    "cat": "islamic"
  },
  "sakhavat": {
    "ro": "sakhavat",
    "ur": "سخاوت",
    "en": "Generosity / Magnanimity",
    "ar": "سخاوة",
    "alt": [
      "fayyazi",
      "dariya-dili"
    ],
    "cat": "islamic"
  },
  "hilm": {
    "ro": "hilm",
    "ur": "حلم",
    "en": "Forbearance / Clemency",
    "alt": [
      "burdbari"
    ],
    "cat": "islamic"
  },
  "sidq": {
    "ro": "sidq",
    "ur": "صدق",
    "en": "Truthfulness / Integrity",
    "alt": [
      "sachai"
    ],
    "cat": "islamic"
  },
  "shujaat": {
    "ro": "shujaat",
    "ur": "شجاعت",
    "en": "Courage / Bravery in Faith",
    "ar": "شجاعة",
    "alt": [
      "bahaduri"
    ],
    "cat": "islamic"
  },
  "iffat": {
    "ro": "iffat",
    "ur": "عفت",
    "en": "Chastity / Purity",
    "ar": "عفة",
    "alt": [
      "pakeezgi",
      "ismat"
    ],
    "cat": "islamic"
  },
  "qanaat": {
    "ro": "qanaat",
    "ur": "قناعت",
    "en": "Contentment with Divine Decree",
    "ar": "قناعة",
    "alt": [
      "raza",
      "shukr"
    ],
    "cat": "islamic"
  },
  "rida": {
    "ro": "rida",
    "ur": "رضا",
    "en": "Acceptance of Allah's Will",
    "alt": [
      "raza",
      "khushnoodi"
    ],
    "cat": "islamic"
  },
  "tawakkul": {
    "ro": "tawakkul",
    "ur": "توکل",
    "en": "Trust and Reliance upon Allah",
    "ar": "توكل",
    "alt": [
      "bharosa"
    ],
    "cat": "islamic"
  },
  "khushu": {
    "ro": "khushu",
    "ur": "خشوع",
    "en": "Humility and Focus in Prayer",
    "alt": [
      "khuzoo"
    ],
    "cat": "islamic"
  },
  "shafqat": {
    "ro": "shafqat",
    "ur": "شفقت",
    "en": "Compassion / Kindness to Younger",
    "ar": "شفقة",
    "alt": [
      "meherbani"
    ],
    "cat": "islamic"
  },
  "sil-e-rahmi": {
    "ro": "sil-e-rahmi",
    "ur": "صلہ رحمی",
    "en": "Maintaining Family Ties",
    "ar": "صلة الرحم",
    "alt": [
      "rishtedari"
    ],
    "cat": "islamic"
  },
  "husn-e-suluk": {
    "ro": "husn-e-suluk",
    "ur": "حسن سلوک",
    "en": "Excellent Conduct towards Others",
    "ar": "حسن السلوك",
    "alt": [
      "accha suluk"
    ],
    "cat": "islamic"
  },
  "khidmat-e-khalq": {
    "ro": "khidmat-e-khalq",
    "ur": "خدمت خلق",
    "en": "Service to Humanity",
    "ar": "خدمة الخلق",
    "alt": [
      "insaniyat"
    ],
    "cat": "islamic"
  },
  "dawat": {
    "ro": "dawat",
    "ur": "دعوت",
    "en": "Invitation to Islam",
    "ar": "دعوة",
    "alt": [
      "tableegh"
    ],
    "cat": "islamic"
  },
  "amr bil maroof": {
    "ro": "amr bil maroof",
    "ur": "امر بالمعروف",
    "en": "Enjoining the Good",
    "ar": "الأمر بالمعروف",
    "alt": [
      "neki ka hukm"
    ],
    "cat": "islamic"
  },
  "nahi anil munkar": {
    "ro": "nahi anil munkar",
    "ur": "نہی عن المنکر",
    "en": "Forbidding the Evil",
    "ar": "النهي عن المنكر",
    "alt": [
      "burai se rokna"
    ],
    "cat": "islamic"
  },
  "istiqamat": {
    "ro": "istiqamat",
    "ur": "استقامت",
    "en": "Steadfastness on the Straight Path",
    "ar": "استقامة",
    "alt": [
      "jamay rehna"
    ],
    "cat": "islamic"
  },
  "dua-e-qunoot": {
    "ro": "dua-e-qunoot",
    "ur": "دعائے قنوت",
    "en": "Supplication in Witr Prayer",
    "ar": "دعاء القنوت",
    "alt": [
      "qunoot"
    ],
    "cat": "islamic"
  },
  "ayat-ul-kursi": {
    "ro": "ayat-ul-kursi",
    "ur": "آیت الکرسی",
    "en": "The Throne Verse (2:255)",
    "ar": "آية الكرسي",
    "alt": [
      "kursi"
    ],
    "cat": "islamic"
  },
  "surah fatihah": {
    "ro": "surah fatihah",
    "ur": "سورۃ الفاتحہ",
    "en": "The Opening Chapter of Quran",
    "ar": "سورة الفاتحة",
    "alt": [
      "al-hamd",
      "umm-ul-kitab"
    ],
    "cat": "islamic"
  },
  "surah baqarah": {
    "ro": "surah baqarah",
    "ur": "سورۃ البقرہ",
    "en": "The Cow (Longest Surah)",
    "ar": "سورة البقرة",
    "alt": [
      "baqarah"
    ],
    "cat": "islamic"
  },
  "surah yaseen": {
    "ro": "surah yaseen",
    "ur": "سورۃ یٰسٓ",
    "en": "The Heart of the Holy Quran",
    "ar": "سورة يس",
    "alt": [
      "yasin"
    ],
    "cat": "islamic"
  },
  "surah rahman": {
    "ro": "surah rahman",
    "ur": "سورۃ الرحمن",
    "en": "The Beauty of the Holy Quran",
    "ar": "سورة الرحمن",
    "alt": [
      "rehman"
    ],
    "cat": "islamic"
  },
  "surah mulk": {
    "ro": "surah mulk",
    "ur": "سورۃ الملک",
    "en": "The Dominion / Protector from Grave",
    "ar": "سورة الملك",
    "alt": [
      "tabarak"
    ],
    "cat": "islamic"
  },
  "surah kahf": {
    "ro": "surah kahf",
    "ur": "سورۃ الکہف",
    "en": "The Cave / Light on Fridays",
    "ar": "سورة الكهف",
    "alt": [
      "kahaf"
    ],
    "cat": "islamic"
  },
  "surah ikhlas": {
    "ro": "surah ikhlas",
    "ur": "سورۃ الاخلاص",
    "en": "The Sincerity / One Third of Quran",
    "ar": "سورة الإخلاص",
    "alt": [
      "qul huwallah"
    ],
    "cat": "islamic"
  },
  "surah falaq": {
    "ro": "surah falaq",
    "ur": "سورۃ الفلق",
    "en": "The Daybreak / Protection from Evil",
    "ar": "سورة الفلق",
    "alt": [
      "qul aoozu bi rabbil falaq"
    ],
    "cat": "islamic"
  },
  "surah nas": {
    "ro": "surah nas",
    "ur": "سورۃ الناس",
    "en": "Mankind / Protection from Whispers",
    "ar": "سورة الناس",
    "alt": [
      "qul aoozu bi rabbin nas"
    ],
    "cat": "islamic"
  },
  "surah waqiah": {
    "ro": "surah waqiah",
    "ur": "سورۃ الواقعہ",
    "en": "The Inevitable Event",
    "ar": "سورة الواقعة",
    "alt": [
      "waqia"
    ],
    "cat": "islamic"
  },
  "surah sajdah": {
    "ro": "surah sajdah",
    "ur": "سورۃ السجدہ",
    "en": "The Prostration",
    "ar": "سورة السجدة",
    "alt": [
      "alif lam meem sajdah"
    ],
    "cat": "islamic"
  },
  "surah juma": {
    "ro": "surah juma",
    "ur": "سورۃ الجمعہ",
    "en": "The Friday Assembly",
    "ar": "سورة الجمعة",
    "alt": [
      "jumma"
    ],
    "cat": "islamic"
  },
  "surah muzammil": {
    "ro": "surah muzammil",
    "ur": "سورۃ المزمل",
    "en": "The Enfolded One",
    "ar": "سورة المزمل",
    "alt": [
      "muzammil"
    ],
    "cat": "islamic"
  },
  "surah muddathir": {
    "ro": "surah muddathir",
    "ur": "سورۃ المدثر",
    "en": "The Cloaked One",
    "ar": "سورة المدثر",
    "alt": [
      "mudassir"
    ],
    "cat": "islamic"
  },
  "surah dhuha": {
    "ro": "surah dhuha",
    "ur": "سورۃ الضحیٰ",
    "en": "The Morning Brightness",
    "ar": "سورة الضحى",
    "alt": [
      "wad-duha"
    ],
    "cat": "islamic"
  },
  "surah inshirah": {
    "ro": "surah inshirah",
    "ur": "سورۃ الانشراح",
    "en": "The Expansion of the Breast",
    "ar": "سورة الشرح",
    "alt": [
      "alam nashrah"
    ],
    "cat": "islamic"
  },
  "surah qadr": {
    "ro": "surah qadr",
    "ur": "سورۃ القدر",
    "en": "The Night of Decree",
    "ar": "سورة القدر",
    "alt": [
      "shab-e-qadr"
    ],
    "cat": "islamic"
  },
  "surah kausar": {
    "ro": "surah kausar",
    "ur": "سورۃ الکوثر",
    "en": "The Abundance",
    "ar": "سورة الكوثر",
    "alt": [
      "inna aataina kal kausar"
    ],
    "cat": "islamic"
  },
  "surah kafiroon": {
    "ro": "surah kafiroon",
    "ur": "سورۃ الکافرون",
    "en": "The Disbelievers",
    "ar": "سورة الكافرون",
    "alt": [
      "qul ya ayyuhal kafiroon"
    ],
    "cat": "islamic"
  },
  "surah fil": {
    "ro": "surah fil",
    "ur": "سورۃ الفیل",
    "en": "The Elephant",
    "ar": "سورة الفيل",
    "alt": [
      "alam tara kaifa"
    ],
    "cat": "islamic"
  },
  "surah quraish": {
    "ro": "surah quraish",
    "ur": "سورۃ قریش",
    "en": "The Quraish Tribe",
    "ar": "سورة قريش",
    "alt": [
      "lee-eelaafi"
    ],
    "cat": "islamic"
  },
  "surah maun": {
    "ro": "surah maun",
    "ur": "سورۃ الماعون",
    "en": "The Small Kindnesses",
    "ar": "سورة الماعون",
    "alt": [
      "ara-aital-lazi"
    ],
    "cat": "islamic"
  },
  "surah asr": {
    "ro": "surah asr",
    "ur": "سورۃ العصر",
    "en": "The Declining Day / Time",
    "ar": "سورة العصر",
    "alt": [
      "wal-asr"
    ],
    "cat": "islamic"
  },
  "surah humazah": {
    "ro": "surah humazah",
    "ur": "سورۃ الہمزہ",
    "en": "The Slanderer",
    "ar": "سورة الهمزة",
    "alt": [
      "wailul-likulli"
    ],
    "cat": "islamic"
  },
  "surah takathur": {
    "ro": "surah takathur",
    "ur": "سورۃ التکاثر",
    "en": "Competition in Worldly Increase",
    "ar": "سورة التكاثر",
    "alt": [
      "alhakum"
    ],
    "cat": "islamic"
  },
  "surah qariah": {
    "ro": "surah qariah",
    "ur": "سورۃ القارعہ",
    "en": "The Striking Hour",
    "ar": "سورة القارعة",
    "alt": [
      "al-qariah"
    ],
    "cat": "islamic"
  },
  "surah zalzalah": {
    "ro": "surah zalzalah",
    "ur": "سورۃ الزلزلہ",
    "en": "The Violent Earthquake",
    "ar": "سورة الزلزلة",
    "alt": [
      "iza zulzilat"
    ],
    "cat": "islamic"
  },
  "surah bayyinah": {
    "ro": "surah bayyinah",
    "ur": "سورۃ البینہ",
    "en": "The Clear Evidence",
    "ar": "سورة البينة",
    "alt": [
      "lam yakunil-lazeena"
    ],
    "cat": "islamic"
  },
  "surah teen": {
    "ro": "surah teen",
    "ur": "سورۃ التین",
    "en": "The Fig and the Olive",
    "ar": "سورة التين",
    "alt": [
      "wat-teeni waz-zaitoon"
    ],
    "cat": "islamic"
  },
  "surah alaq": {
    "ro": "surah alaq",
    "ur": "سورۃ العلق",
    "en": "The Clinging Clot / First Revelation",
    "ar": "سورة العلق",
    "alt": [
      "iqra"
    ],
    "cat": "islamic"
  },
  "surah shams": {
    "ro": "surah shams",
    "ur": "سورۃ الشمس",
    "en": "The Sun",
    "ar": "سورة الشمس",
    "alt": [
      "wash-shamsi"
    ],
    "cat": "islamic"
  },
  "surah balad": {
    "ro": "surah balad",
    "ur": "سورۃ البلد",
    "en": "The Sacred City",
    "ar": "سورة البلد",
    "alt": [
      "la uqsimu"
    ],
    "cat": "islamic"
  },
  "surah fajr": {
    "ro": "surah fajr",
    "ur": "سورۃ الفجر",
    "en": "The Dawn",
    "ar": "سورة الفجر",
    "alt": [
      "wal-fajr"
    ],
    "cat": "islamic"
  },
  "surah ghashiyah": {
    "ro": "surah ghashiyah",
    "ur": "سورۃ الغاشیہ",
    "en": "The Overwhelming Event",
    "ar": "سورة الغاشية",
    "alt": [
      "hal ataka"
    ],
    "cat": "islamic"
  },
  "surah ala": {
    "ro": "surah ala",
    "ur": "سورۃ الاعلیٰ",
    "en": "The Most High",
    "ar": "سورة الأعلى",
    "alt": [
      "sabbihisma"
    ],
    "cat": "islamic"
  },
  "surah tariq": {
    "ro": "surah tariq",
    "ur": "سورۃ الطارق",
    "en": "The Nightly Star",
    "ar": "سورة الطارق",
    "alt": [
      "was-samai wat-tariq"
    ],
    "cat": "islamic"
  },
  "surah burooj": {
    "ro": "surah burooj",
    "ur": "سورۃ البروج",
    "en": "The Great Constellations",
    "ar": "سورة البروج",
    "alt": [
      "was-samai zatil burooj"
    ],
    "cat": "islamic"
  },
  "surah inshiqaq": {
    "ro": "surah inshiqaq",
    "ur": "سورۃ الانشقاق",
    "en": "The Splitting Asunder",
    "ar": "سورة الانشقاق",
    "alt": [
      "izas-samaa un-shaqqat"
    ],
    "cat": "islamic"
  },
  "surah mutaffifeen": {
    "ro": "surah mutaffifeen",
    "ur": "سورۃ المطففین",
    "en": "Those Who Deal in Fraud",
    "ar": "سورة المطففين",
    "alt": [
      "wailul-lil-mutaffifeen"
    ],
    "cat": "islamic"
  },
  "surah infitar": {
    "ro": "surah infitar",
    "ur": "سورۃ الانفطار",
    "en": "The Cleaving Asunder",
    "ar": "سورة الانفطار",
    "alt": [
      "izas-samaa un-fatarat"
    ],
    "cat": "islamic"
  },
  "surah takweer": {
    "ro": "surah takweer",
    "ur": "سورۃ التکویر",
    "en": "The Folding Up / Darkening",
    "ar": "سورة التكوير",
    "alt": [
      "izash-shamsu kuwwirat"
    ],
    "cat": "islamic"
  },
  "surah abasa": {
    "ro": "surah abasa",
    "ur": "سورۃ عبس",
    "en": "He Frowned",
    "ar": "سورة عبس",
    "alt": [
      "abasa wa tawalla"
    ],
    "cat": "islamic"
  },
  "surah naziat": {
    "ro": "surah naziat",
    "ur": "سورۃ النازعات",
    "en": "Those Who Drag Forth",
    "ar": "سورة النازعات",
    "alt": [
      "wan-naziaati"
    ],
    "cat": "islamic"
  },
  "surah naba": {
    "ro": "surah naba",
    "ur": "سورۃ النباء",
    "en": "The Great News",
    "ar": "سورة النبأ",
    "alt": [
      "amma yatasa-aloon"
    ],
    "cat": "islamic"
  },
  "ar-rahman": {
    "ro": "ar-rahman",
    "ur": "الرحمن",
    "en": "The Entirely Merciful",
    "alt": [
      "rehman",
      "rahman"
    ],
    "cat": "asma_ul_husna"
  },
  "ar-rahim": {
    "ro": "ar-rahim",
    "ur": "الرحيم",
    "en": "The Especially Merciful",
    "alt": [
      "raheem",
      "rahim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-malik": {
    "ro": "al-malik",
    "ur": "الملک",
    "en": "The Absolute Ruler / Sovereign",
    "ar": "الملك",
    "alt": [
      "maalik",
      "malik"
    ],
    "cat": "asma_ul_husna"
  },
  "al-quddus": {
    "ro": "al-quddus",
    "ur": "القدوس",
    "en": "The Pure / The Holy",
    "alt": [
      "qudoos",
      "quddoos"
    ],
    "cat": "asma_ul_husna"
  },
  "as-salam": {
    "ro": "as-salam",
    "ur": "السلام",
    "en": "The Source of Peace",
    "alt": [
      "salaam",
      "salam"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mumin": {
    "ro": "al-mumin",
    "ur": "المؤمن",
    "en": "The Giver of Faith and Security",
    "alt": [
      "momin",
      "mumin"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muhaymin": {
    "ro": "al-muhaymin",
    "ur": "المهيمن",
    "en": "The Guardian / The Overseer",
    "alt": [
      "muhaimin"
    ],
    "cat": "asma_ul_husna"
  },
  "al-aziz": {
    "ro": "al-aziz",
    "ur": "العزیز",
    "en": "The Almighty / The Invulnerable",
    "ar": "العزيز",
    "alt": [
      "azeez",
      "aziz"
    ],
    "cat": "asma_ul_husna"
  },
  "al-jabbar": {
    "ro": "al-jabbar",
    "ur": "الجبار",
    "en": "The Compeller / The Restorer",
    "alt": [
      "jabbar"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mutakabbir": {
    "ro": "al-mutakabbir",
    "ur": "المتکبر",
    "en": "The Supremely Great",
    "ar": "المتكبر",
    "alt": [
      "mutakabbir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-khaliq": {
    "ro": "al-khaliq",
    "ur": "الخالق",
    "en": "The Creator",
    "alt": [
      "khaaliq",
      "khaliq"
    ],
    "cat": "asma_ul_husna"
  },
  "al-bari": {
    "ro": "al-bari",
    "ur": "البارئ",
    "en": "The Maker / Evolver",
    "alt": [
      "bari"
    ],
    "cat": "asma_ul_husna"
  },
  "al-musawwir": {
    "ro": "al-musawwir",
    "ur": "المصور",
    "en": "The Bestower of Forms",
    "alt": [
      "musawwir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-ghaffar": {
    "ro": "al-ghaffar",
    "ur": "الغفار",
    "en": "The Great Forgiver",
    "alt": [
      "ghaffar"
    ],
    "cat": "asma_ul_husna"
  },
  "al-qahhar": {
    "ro": "al-qahhar",
    "ur": "القهار",
    "en": "The Subduer / The Dominant",
    "alt": [
      "qahhar"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wahhab": {
    "ro": "al-wahhab",
    "ur": "الوہاب",
    "en": "The Bestower of All Gifts",
    "ar": "الوهاب",
    "alt": [
      "wahhab"
    ],
    "cat": "asma_ul_husna"
  },
  "ar-razzaq": {
    "ro": "ar-razzaq",
    "ur": "الرزاق",
    "en": "The Provider / The Sustainer",
    "alt": [
      "razzaq",
      "razaq"
    ],
    "cat": "asma_ul_husna"
  },
  "al-fattah": {
    "ro": "al-fattah",
    "ur": "الفتاح",
    "en": "The Opener of All Doors",
    "alt": [
      "fattah"
    ],
    "cat": "asma_ul_husna"
  },
  "al-alim": {
    "ro": "al-alim",
    "ur": "العلیم",
    "en": "The All-Knowing",
    "ar": "العليم",
    "alt": [
      "aleem",
      "alim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-qabid": {
    "ro": "al-qabid",
    "ur": "القابض",
    "en": "The Withholder",
    "alt": [
      "qaabid",
      "qabiz"
    ],
    "cat": "asma_ul_husna"
  },
  "al-basit": {
    "ro": "al-basit",
    "ur": "الباسط",
    "en": "The Extender / The Expander",
    "alt": [
      "baasit",
      "basit"
    ],
    "cat": "asma_ul_husna"
  },
  "al-khafid": {
    "ro": "al-khafid",
    "ur": "الخافض",
    "en": "The Abaser",
    "alt": [
      "khafiz",
      "khafid"
    ],
    "cat": "asma_ul_husna"
  },
  "ar-rafi": {
    "ro": "ar-rafi",
    "ur": "الرافع",
    "en": "The Exalter",
    "alt": [
      "raafi",
      "rafi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muizz": {
    "ro": "al-muizz",
    "ur": "المعز",
    "en": "The Bestower of Honor",
    "alt": [
      "muizz"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mudhill": {
    "ro": "al-mudhill",
    "ur": "المذل",
    "en": "The Humiliator",
    "alt": [
      "muzill",
      "mudhill"
    ],
    "cat": "asma_ul_husna"
  },
  "as-sami": {
    "ro": "as-sami",
    "ur": "السمیع",
    "en": "The All-Hearing",
    "ar": "السميع",
    "alt": [
      "samee",
      "sami"
    ],
    "cat": "asma_ul_husna"
  },
  "al-basir": {
    "ro": "al-basir",
    "ur": "البصیر",
    "en": "The All-Seeing",
    "ar": "البصير",
    "alt": [
      "baseer",
      "basir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hakam": {
    "ro": "al-hakam",
    "ur": "الحکم",
    "en": "The Absolute Judge",
    "ar": "الحكم",
    "alt": [
      "hakam"
    ],
    "cat": "asma_ul_husna"
  },
  "al-adl": {
    "ro": "al-adl",
    "ur": "العدل",
    "en": "The Utterly Just",
    "alt": [
      "adl"
    ],
    "cat": "asma_ul_husna"
  },
  "al-latif": {
    "ro": "al-latif",
    "ur": "اللطیف",
    "en": "The Subtle / The Most Kind",
    "ar": "اللطيف",
    "alt": [
      "lateef",
      "latif"
    ],
    "cat": "asma_ul_husna"
  },
  "al-khabir": {
    "ro": "al-khabir",
    "ur": "الخبیر",
    "en": "The All-Aware",
    "ar": "الخبير",
    "alt": [
      "khabeer",
      "khabir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-halim": {
    "ro": "al-halim",
    "ur": "الحلیم",
    "en": "The Most Forbearing",
    "ar": "الحليم",
    "alt": [
      "haleem",
      "halim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-azim": {
    "ro": "al-azim",
    "ur": "العظیم",
    "en": "The Magnificent / The Supreme",
    "ar": "العظيم",
    "alt": [
      "azeem",
      "azim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-ghafur": {
    "ro": "al-ghafur",
    "ur": "الغفور",
    "en": "The All-Forgiving",
    "alt": [
      "ghafoor",
      "ghafur"
    ],
    "cat": "asma_ul_husna"
  },
  "ash-shakur": {
    "ro": "ash-shakur",
    "ur": "الشکور",
    "en": "The Most Grateful",
    "ar": "الشكور",
    "alt": [
      "shakoor",
      "shakur"
    ],
    "cat": "asma_ul_husna"
  },
  "al-ali": {
    "ro": "al-ali",
    "ur": "العلی",
    "en": "The Most High",
    "ar": "العلي",
    "alt": [
      "alee",
      "ali"
    ],
    "cat": "asma_ul_husna"
  },
  "al-kabir": {
    "ro": "al-kabir",
    "ur": "الکبیر",
    "en": "The Most Great",
    "ar": "الكبير",
    "alt": [
      "kabeer",
      "kabir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hafiz": {
    "ro": "al-hafiz",
    "ur": "الحفیظ",
    "en": "The Preserver",
    "ar": "الحفيظ",
    "alt": [
      "hafeez",
      "hafiz"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muqit": {
    "ro": "al-muqit",
    "ur": "المقیت",
    "en": "The Sustainer",
    "ar": "المقيت",
    "alt": [
      "muqeet",
      "muqit"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hasib": {
    "ro": "al-hasib",
    "ur": "الحسیب",
    "en": "The Reckoner",
    "ar": "الحسيب",
    "alt": [
      "haseeb",
      "hasib"
    ],
    "cat": "asma_ul_husna"
  },
  "al-jalil": {
    "ro": "al-jalil",
    "ur": "الجلیل",
    "en": "The Majestic",
    "ar": "الجليل",
    "alt": [
      "jaleel",
      "jalil"
    ],
    "cat": "asma_ul_husna"
  },
  "al-karim": {
    "ro": "al-karim",
    "ur": "الکریم",
    "en": "The Most Bountiful / Generous",
    "ar": "الكريم",
    "alt": [
      "kareem",
      "karim"
    ],
    "cat": "asma_ul_husna"
  },
  "ar-raqib": {
    "ro": "ar-raqib",
    "ur": "الرقیب",
    "en": "The Watchful Observer",
    "ar": "الرقيب",
    "alt": [
      "raqeeb",
      "raqib"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mujib": {
    "ro": "al-mujib",
    "ur": "المجیب",
    "en": "The Responsive / Answerer of Prayers",
    "ar": "المجيب",
    "alt": [
      "mujeeb",
      "mujib"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wasi": {
    "ro": "al-wasi",
    "ur": "الواسع",
    "en": "The All-Encompassing",
    "alt": [
      "waasi",
      "wasi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hakim": {
    "ro": "al-hakim",
    "ur": "الحکیم",
    "en": "The All-Wise",
    "ar": "الحكيم",
    "alt": [
      "hakeem",
      "hakim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wadud": {
    "ro": "al-wadud",
    "ur": "الودود",
    "en": "The Most Loving",
    "alt": [
      "wadood",
      "wadud"
    ],
    "cat": "asma_ul_husna"
  },
  "al-majid": {
    "ro": "al-majid",
    "ur": "المجید",
    "en": "The Glorious",
    "ar": "المجيد",
    "alt": [
      "majeed",
      "majid"
    ],
    "cat": "asma_ul_husna"
  },
  "al-baith": {
    "ro": "al-baith",
    "ur": "الباعث",
    "en": "The Resurrector of the Dead",
    "alt": [
      "baais",
      "baith"
    ],
    "cat": "asma_ul_husna"
  },
  "ash-shahid": {
    "ro": "ash-shahid",
    "ur": "الشهید",
    "en": "The Universal Witness",
    "ar": "الشهيد",
    "alt": [
      "shaheed",
      "shahid"
    ],
    "cat": "asma_ul_husna"
  },
  "al-haqq": {
    "ro": "al-haqq",
    "ur": "الحق",
    "en": "The Embodiment of Truth",
    "alt": [
      "haq",
      "haqq"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wakil": {
    "ro": "al-wakil",
    "ur": "الوکیل",
    "en": "The Ultimate Trustee",
    "ar": "الوكيل",
    "alt": [
      "wakeel",
      "wakil"
    ],
    "cat": "asma_ul_husna"
  },
  "al-qawi": {
    "ro": "al-qawi",
    "ur": "القوی",
    "en": "The All-Powerful",
    "ar": "القوي",
    "alt": [
      "qawee",
      "qawi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-matin": {
    "ro": "al-matin",
    "ur": "المتین",
    "en": "The Steadfast / Firm",
    "ar": "المتين",
    "alt": [
      "mateen",
      "matin"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wali": {
    "ro": "al-wali",
    "ur": "الولی",
    "en": "The Protecting Friend",
    "ar": "الولي",
    "alt": [
      "walee",
      "wali"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hamid": {
    "ro": "al-hamid",
    "ur": "الحمید",
    "en": "The Praiseworthy",
    "ar": "الحميد",
    "alt": [
      "hameed",
      "hamid"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muhsi": {
    "ro": "al-muhsi",
    "ur": "المحصی",
    "en": "The Accounter of All Things",
    "ar": "المحصي",
    "alt": [
      "muhsee",
      "muhsi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mubdi": {
    "ro": "al-mubdi",
    "ur": "المبدئ",
    "en": "The Originator",
    "alt": [
      "mubdi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muid": {
    "ro": "al-muid",
    "ur": "المعید",
    "en": "The Restorer",
    "ar": "المعيد",
    "alt": [
      "mueed",
      "muid"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muhyi": {
    "ro": "al-muhyi",
    "ur": "المحیی",
    "en": "The Giver of Life",
    "ar": "المحيي",
    "alt": [
      "muhyee",
      "muhyi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mumit": {
    "ro": "al-mumit",
    "ur": "الممیت",
    "en": "The Creator of Death",
    "ar": "المميت",
    "alt": [
      "mumeet",
      "mumit"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hayy": {
    "ro": "al-hayy",
    "ur": "الحی",
    "en": "The Ever-Living",
    "ar": "الحي",
    "alt": [
      "hayy",
      "hai"
    ],
    "cat": "asma_ul_husna"
  },
  "al-qayyum": {
    "ro": "al-qayyum",
    "ur": "القیوم",
    "en": "The Self-Subsisting Sustainer",
    "ar": "القيوم",
    "alt": [
      "qayyoor",
      "qayyum"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wajid": {
    "ro": "al-wajid",
    "ur": "الواجد",
    "en": "The Perceiver / Unfailing",
    "alt": [
      "waajid",
      "wajid"
    ],
    "cat": "asma_ul_husna"
  },
  "al-wahid": {
    "ro": "al-wahid",
    "ur": "الواحد",
    "en": "The Unique / The One",
    "alt": [
      "waahid",
      "wahid"
    ],
    "cat": "asma_ul_husna"
  },
  "al-ahad": {
    "ro": "al-ahad",
    "ur": "الاحد",
    "en": "The Indivisible One",
    "ar": "الأحد",
    "alt": [
      "ahad"
    ],
    "cat": "asma_ul_husna"
  },
  "as-samad": {
    "ro": "as-samad",
    "ur": "الصمد",
    "en": "The Eternal / Self-Sufficient",
    "alt": [
      "samad"
    ],
    "cat": "asma_ul_husna"
  },
  "al-qadir": {
    "ro": "al-qadir",
    "ur": "القادر",
    "en": "The Omnipotent",
    "alt": [
      "qaadir",
      "qadir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muqtadir": {
    "ro": "al-muqtadir",
    "ur": "المقتدر",
    "en": "The Determiner / Dominant",
    "alt": [
      "muqtadir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muqaddim": {
    "ro": "al-muqaddim",
    "ur": "المقدم",
    "en": "The Expediter",
    "alt": [
      "muqaddim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muakhkhir": {
    "ro": "al-muakhkhir",
    "ur": "المؤخر",
    "en": "The Delayer",
    "alt": [
      "muakhkhir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-awwal": {
    "ro": "al-awwal",
    "ur": "الاول",
    "en": "The Very First",
    "ar": "الأول",
    "alt": [
      "awwal",
      "pehla"
    ],
    "cat": "asma_ul_husna"
  },
  "al-akhir": {
    "ro": "al-akhir",
    "ur": "الآخر",
    "en": "The Infinite Last",
    "alt": [
      "aakhir",
      "aakhri"
    ],
    "cat": "asma_ul_husna"
  },
  "az-zahir": {
    "ro": "az-zahir",
    "ur": "الظاہر",
    "en": "The Manifest / Evident",
    "ar": "الظاهر",
    "alt": [
      "zaahir",
      "zahir"
    ],
    "cat": "asma_ul_husna"
  },
  "al-batin": {
    "ro": "al-batin",
    "ur": "الباطن",
    "en": "The Hidden / Unseen",
    "alt": [
      "baatin",
      "batin"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mutaali": {
    "ro": "al-mutaali",
    "ur": "المتعالی",
    "en": "The Supreme Exalted",
    "ar": "المتعالي",
    "alt": [
      "mutaali"
    ],
    "cat": "asma_ul_husna"
  },
  "al-barr": {
    "ro": "al-barr",
    "ur": "البر",
    "en": "The Source of All Goodness",
    "alt": [
      "barr"
    ],
    "cat": "asma_ul_husna"
  },
  "at-tawwab": {
    "ro": "at-tawwab",
    "ur": "التواب",
    "en": "The Ever-Accepter of Repentance",
    "alt": [
      "tawwab"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muntaqim": {
    "ro": "al-muntaqim",
    "ur": "المنتقم",
    "en": "The Retributor",
    "alt": [
      "muntaqim"
    ],
    "cat": "asma_ul_husna"
  },
  "al-afuw": {
    "ro": "al-afuw",
    "ur": "العفو",
    "en": "The Supreme Pardoner",
    "alt": [
      "afuw",
      "afoo"
    ],
    "cat": "asma_ul_husna"
  },
  "ar-rauf": {
    "ro": "ar-rauf",
    "ur": "الرؤوف",
    "en": "The Most Clement / Compassionate",
    "alt": [
      "raoof",
      "rauf"
    ],
    "cat": "asma_ul_husna"
  },
  "malik-ul-mulk": {
    "ro": "malik-ul-mulk",
    "ur": "مالک الملک",
    "en": "Owner of All Sovereignty",
    "ar": "مالك الملك",
    "alt": [
      "malikul mulk"
    ],
    "cat": "asma_ul_husna"
  },
  "dhul-jalali-wal-ikram": {
    "ro": "dhul-jalali-wal-ikram",
    "ur": "ذو الجلال والاکرام",
    "en": "Lord of Majesty and Generosity",
    "ar": "ذو الجلال والإكرام",
    "alt": [
      "zul jalal"
    ],
    "cat": "asma_ul_husna"
  },
  "al-muqsit": {
    "ro": "al-muqsit",
    "ur": "المقسط",
    "en": "The Equitable",
    "alt": [
      "muqsit"
    ],
    "cat": "asma_ul_husna"
  },
  "al-jami": {
    "ro": "al-jami",
    "ur": "الجامع",
    "en": "The Gatherer of All Mankind",
    "alt": [
      "jaami",
      "jami"
    ],
    "cat": "asma_ul_husna"
  },
  "al-ghani": {
    "ro": "al-ghani",
    "ur": "الغنی",
    "en": "The Self-Sufficient / Rich",
    "ar": "الغني",
    "alt": [
      "ghanee",
      "ghani"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mughni": {
    "ro": "al-mughni",
    "ur": "المغنی",
    "en": "The Enricher",
    "ar": "المغني",
    "alt": [
      "mughnee",
      "mughni"
    ],
    "cat": "asma_ul_husna"
  },
  "al-mani": {
    "ro": "al-mani",
    "ur": "المانع",
    "en": "The Preventer",
    "alt": [
      "maani",
      "mani"
    ],
    "cat": "asma_ul_husna"
  },
  "ad-darr": {
    "ro": "ad-darr",
    "ur": "الضار",
    "en": "The Creator of Harm and Trial",
    "alt": [
      "darr"
    ],
    "cat": "asma_ul_husna"
  },
  "an-nafi": {
    "ro": "an-nafi",
    "ur": "النافع",
    "en": "The Creator of Good and Benefit",
    "alt": [
      "naafi",
      "nafi"
    ],
    "cat": "asma_ul_husna"
  },
  "an-nur": {
    "ro": "an-nur",
    "ur": "النور",
    "en": "The Primordial Light",
    "alt": [
      "noor",
      "nur"
    ],
    "cat": "asma_ul_husna"
  },
  "al-hadi": {
    "ro": "al-hadi",
    "ur": "الہادی",
    "en": "The Supreme Guide",
    "ar": "الهادي",
    "alt": [
      "haadi",
      "hadi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-badi": {
    "ro": "al-badi",
    "ur": "البدیع",
    "en": "The Incomparable Originator",
    "ar": "البديع",
    "alt": [
      "badee",
      "badi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-baqi": {
    "ro": "al-baqi",
    "ur": "الباقی",
    "en": "The Everlasting / Immortal",
    "ar": "الباقي",
    "alt": [
      "baaqi",
      "baqi"
    ],
    "cat": "asma_ul_husna"
  },
  "al-warith": {
    "ro": "al-warith",
    "ur": "الوارث",
    "en": "The Supreme Inheritor of All",
    "alt": [
      "waaris",
      "warith"
    ],
    "cat": "asma_ul_husna"
  },
  "ar-rashid": {
    "ro": "ar-rashid",
    "ur": "الرشید",
    "en": "The Guide to the Right Path",
    "ar": "الرشيد",
    "alt": [
      "rasheed",
      "rashid"
    ],
    "cat": "asma_ul_husna"
  },
  "as-sabur": {
    "ro": "as-sabur",
    "ur": "الصبور",
    "en": "The Most Patient",
    "alt": [
      "saboor",
      "sabur"
    ],
    "cat": "asma_ul_husna"
  },
  "main": {
    "ro": "main",
    "ur": "میں",
    "en": "I / Me",
    "alt": [
      "mai",
      "mein"
    ],
    "cat": "conversational"
  },
  "mujhe": {
    "ro": "mujhe",
    "ur": "مجھے",
    "en": "Me / To me",
    "alt": [
      "mujh ko"
    ],
    "cat": "conversational"
  },
  "mera": {
    "ro": "mera",
    "ur": "میرا",
    "en": "My / Mine (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "meri": {
    "ro": "meri",
    "ur": "میری",
    "en": "My / Mine (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "mere": {
    "ro": "mere",
    "ur": "میرے",
    "en": "My / Mine (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "mujhse": {
    "ro": "mujhse",
    "ur": "مجھ سے",
    "en": "From me / With me",
    "alt": [
      "mujh se"
    ],
    "cat": "conversational"
  },
  "mujhpar": {
    "ro": "mujhpar",
    "ur": "مجھ پر",
    "en": "Upon me / On me",
    "alt": [
      "mujh pe"
    ],
    "cat": "conversational"
  },
  "tu": {
    "ro": "tu",
    "ur": "تو",
    "en": "You (informal)",
    "alt": [
      "too"
    ],
    "cat": "conversational"
  },
  "tujhe": {
    "ro": "tujhe",
    "ur": "تجھے",
    "en": "To you (informal)",
    "alt": [],
    "cat": "conversational"
  },
  "tera": {
    "ro": "tera",
    "ur": "تیرا",
    "en": "Your / Yours (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "teri": {
    "ro": "teri",
    "ur": "تیری",
    "en": "Your / Yours (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "tere": {
    "ro": "tere",
    "ur": "تیرے",
    "en": "Your / Yours (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "tujhse": {
    "ro": "tujhse",
    "ur": "تجھ سے",
    "en": "From you",
    "alt": [],
    "cat": "conversational"
  },
  "tum": {
    "ro": "tum",
    "ur": "تم",
    "en": "You (familiar)",
    "alt": [],
    "cat": "conversational"
  },
  "tumhein": {
    "ro": "tumhein",
    "ur": "تمہیں",
    "en": "To you",
    "alt": [
      "tumhe",
      "tum ko"
    ],
    "cat": "conversational"
  },
  "tumhara": {
    "ro": "tumhara",
    "ur": "تمہارا",
    "en": "Your / Yours (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "tumhari": {
    "ro": "tumhari",
    "ur": "تمہاری",
    "en": "Your / Yours (feminine)",
    "alt": ["tumari", "tmhari", "tumhaari", "tumhri"],
    "cat": "conversational"
  },
  "tumhare": {
    "ro": "tumhare",
    "ur": "تمہارے",
    "en": "Your / Yours (plural)",
    "alt": ["tumare", "tmhare", "tumhaare"],
    "cat": "conversational"
  },
  "tumse": {
    "ro": "tumse",
    "ur": "تم سے",
    "en": "From you / With you",
    "alt": [],
    "cat": "conversational"
  },
  "aap": {
    "ro": "aap",
    "ur": "آپ",
    "en": "You (respectful / formal)",
    "alt": [],
    "cat": "conversational"
  },
  "aapka": {
    "ro": "aapka",
    "ur": "آپ کا",
    "en": "Your / Yours (respectful)",
    "alt": [],
    "cat": "conversational"
  },
  "aapki": {
    "ro": "aapki",
    "ur": "آپ کی",
    "en": "Your / Yours (respectful feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "aapke": {
    "ro": "aapke",
    "ur": "آپ کے",
    "en": "Your / Yours (respectful plural)",
    "alt": [],
    "cat": "conversational"
  },
  "aapse": {
    "ro": "aapse",
    "ur": "آپ سے",
    "en": "From you (respectful)",
    "alt": [],
    "cat": "conversational"
  },
  "hum": {
    "ro": "hum",
    "ur": "ہم",
    "en": "We / Us",
    "alt": [
      "ham"
    ],
    "cat": "conversational"
  },
  "humein": {
    "ro": "humein",
    "ur": "ہمیں",
    "en": "To us",
    "alt": [
      "hume",
      "hum ko"
    ],
    "cat": "conversational"
  },
  "hamara": {
    "ro": "hamara",
    "ur": "ہمارا",
    "en": "Our / Ours (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "hamari": {
    "ro": "hamari",
    "ur": "ہماری",
    "en": "Our / Ours (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "hamare": {
    "ro": "hamare",
    "ur": "ہمارے",
    "en": "Our / Ours (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "humse": {
    "ro": "humse",
    "ur": "ہم سے",
    "en": "From us / With us",
    "alt": [],
    "cat": "conversational"
  },
  "woh": {
    "ro": "woh",
    "ur": "وہ",
    "en": "He / She / It / They / That",
    "alt": [
      "wo"
    ],
    "cat": "conversational"
  },
  "unka": {
    "ro": "unka",
    "ur": "ان کا",
    "en": "Their / His / Her (respectful)",
    "alt": [],
    "cat": "conversational"
  },
  "unki": {
    "ro": "unki",
    "ur": "ان کی",
    "en": "Their / Her (respectful feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "unke": {
    "ro": "unke",
    "ur": "ان کے",
    "en": "Their / His (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "unse": {
    "ro": "unse",
    "ur": "ان سے",
    "en": "From them / With them",
    "alt": [],
    "cat": "conversational"
  },
  "unhein": {
    "ro": "unhein",
    "ur": "انہیں",
    "en": "To them",
    "alt": [
      "unhe"
    ],
    "cat": "conversational"
  },
  "ye": {
    "ro": "ye",
    "ur": "یہ",
    "en": "This / These / He / She",
    "alt": [
      "yeh"
    ],
    "cat": "conversational"
  },
  "iska": {
    "ro": "iska",
    "ur": "اس کا",
    "en": "His / Her / Its (proximate)",
    "alt": [],
    "cat": "conversational"
  },
  "iski": {
    "ro": "iski",
    "ur": "اس کی",
    "en": "His / Her / Its (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "iske": {
    "ro": "iske",
    "ur": "اس کے",
    "en": "Its / His (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "isse": {
    "ro": "isse",
    "ur": "اس سے",
    "en": "From this / With this",
    "alt": [],
    "cat": "conversational"
  },
  "ise": {
    "ro": "ise",
    "ur": "اسے",
    "en": "To this / To him",
    "alt": [
      "is ko"
    ],
    "cat": "conversational"
  },
  "inhone": {
    "ro": "inhone",
    "ur": "انہوں نے",
    "en": "They (proximate agents)",
    "alt": [],
    "cat": "conversational"
  },
  "unhone": {
    "ro": "unhone",
    "ur": "انہوں نے",
    "en": "They (distal agents)",
    "alt": [],
    "cat": "conversational"
  },
  "apna": {
    "ro": "apna",
    "ur": "اپنا",
    "en": "One's own (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "apni": {
    "ro": "apni",
    "ur": "اپنی",
    "en": "One's own (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "apne": {
    "ro": "apne",
    "ur": "اپنے",
    "en": "One's own (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "khud": {
    "ro": "khud",
    "ur": "خود",
    "en": "Self / Personally",
    "alt": [
      "apne aap"
    ],
    "cat": "conversational"
  },
  "kya": {
    "ro": "kya",
    "ur": "کیا",
    "en": "What",
    "alt": [],
    "cat": "conversational"
  },
  "kyun": {
    "ro": "kyun",
    "ur": "کیوں",
    "en": "Why",
    "alt": [
      "kyu",
      "kyon"
    ],
    "cat": "conversational"
  },
  "kaise": {
    "ro": "kaise",
    "ur": "کیسے",
    "en": "How",
    "alt": [
      "kese",
      "kaisa",
      "kaisi"
    ],
    "cat": "conversational"
  },
  "kahan": {
    "ro": "kahan",
    "ur": "کہاں",
    "en": "Where",
    "alt": [
      "kaha",
      "kidhar"
    ],
    "cat": "conversational"
  },
  "kab": {
    "ro": "kab",
    "ur": "کب",
    "en": "When",
    "alt": [],
    "cat": "conversational"
  },
  "kon": {
    "ro": "kon",
    "ur": "کون",
    "en": "Who",
    "alt": [
      "kaun",
      "kone"
    ],
    "cat": "conversational"
  },
  "kitna": {
    "ro": "kitna",
    "ur": "کتنا",
    "en": "How much (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "kitni": {
    "ro": "kitni",
    "ur": "کتنی",
    "en": "How much (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "kitne": {
    "ro": "kitne",
    "ur": "کتنے",
    "en": "How many (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "kiska": {
    "ro": "kiska",
    "ur": "کس کا",
    "en": "Whose (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "kiski": {
    "ro": "kiski",
    "ur": "کس کی",
    "en": "Whose (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "kiske": {
    "ro": "kiske",
    "ur": "کس کے",
    "en": "Whose (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "kisse": {
    "ro": "kisse",
    "ur": "کس سے",
    "en": "From whom / With whom",
    "alt": [],
    "cat": "conversational"
  },
  "kisne": {
    "ro": "kisne",
    "ur": "کس نے",
    "en": "Who (agentive past)",
    "alt": [],
    "cat": "conversational"
  },
  "ka": {
    "ro": "ka",
    "ur": "کا",
    "en": "Of (masculine singular)",
    "alt": [],
    "cat": "conversational"
  },
  "ki": {
    "ro": "ki",
    "ur": "کی",
    "en": "Of (feminine singular)",
    "alt": [],
    "cat": "conversational"
  },
  "ke": {
    "ro": "ke",
    "ur": "کے",
    "en": "Of (plural / oblique)",
    "alt": [],
    "cat": "conversational"
  },
  "ko": {
    "ro": "ko",
    "ur": "کو",
    "en": "To / For (dative/accusative)",
    "alt": [],
    "cat": "conversational"
  },
  "se": {
    "ro": "se",
    "ur": "سے",
    "en": "From / With / By / Since",
    "alt": [],
    "cat": "conversational"
  },
  "mein": {
    "ro": "mein",
    "ur": "میں",
    "en": "In / Inside",
    "alt": [
      "me",
      "andar"
    ],
    "cat": "conversational"
  },
  "par": {
    "ro": "par",
    "ur": "پر",
    "en": "On / Upon / At",
    "alt": [
      "pe",
      "oopar"
    ],
    "cat": "conversational"
  },
  "tak": {
    "ro": "tak",
    "ur": "تک",
    "en": "Until / Up to / Till",
    "alt": [],
    "cat": "conversational"
  },
  "ne": {
    "ro": "ne",
    "ur": "نے",
    "en": "Ergative past particle",
    "alt": [],
    "cat": "conversational"
  },
  "saath": {
    "ro": "saath",
    "ur": "ساتھ",
    "en": "Together / With",
    "alt": [
      "hamrah",
      "sitteen"
    ],
    "cat": "conversational"
  },
  "bina": {
    "ro": "bina",
    "ur": "بنا",
    "en": "Without",
    "alt": [
      "baghair"
    ],
    "cat": "conversational"
  },
  "baghair": {
    "ro": "baghair",
    "ur": "بغیر",
    "en": "Without / Deprived of",
    "alt": [],
    "cat": "conversational"
  },
  "andar": {
    "ro": "andar",
    "ur": "اندر",
    "en": "Inside / Within",
    "alt": [],
    "cat": "conversational"
  },
  "bahar": {
    "ro": "bahar",
    "ur": "باہر",
    "en": "Outside",
    "alt": [],
    "cat": "conversational"
  },
  "oopar": {
    "ro": "oopar",
    "ur": "اوپر",
    "en": "Above / On top",
    "alt": [
      "upar"
    ],
    "cat": "conversational"
  },
  "neeche": {
    "ro": "neeche",
    "ur": "نیچے",
    "en": "Below / Underneath",
    "alt": [],
    "cat": "conversational"
  },
  "aage": {
    "ro": "aage",
    "ur": "آگے",
    "en": "Ahead / In front",
    "alt": [],
    "cat": "conversational"
  },
  "peeche": {
    "ro": "peeche",
    "ur": "پیچھے",
    "en": "Behind",
    "alt": [],
    "cat": "conversational"
  },
  "darmiyan": {
    "ro": "darmiyan",
    "ur": "درمیان",
    "en": "Between / Amidst",
    "alt": [
      "beech"
    ],
    "cat": "conversational"
  },
  "samne": {
    "ro": "samne",
    "ur": "سامنے",
    "en": "In front of / Facing",
    "alt": [],
    "cat": "conversational"
  },
  "taraf": {
    "ro": "taraf",
    "ur": "طرف",
    "en": "Towards / Direction",
    "alt": [
      "janib"
    ],
    "cat": "conversational"
  },
  "liye": {
    "ro": "liye",
    "ur": "لیے",
    "en": "For / For the sake of",
    "alt": [
      "waste"
    ],
    "cat": "conversational"
  },
  "waste": {
    "ro": "waste",
    "ur": "واسطے",
    "en": "For the sake of",
    "alt": [],
    "cat": "conversational"
  },
  "aur": {
    "ro": "aur",
    "ur": "اور",
    "en": "And",
    "alt": [
      "o"
    ],
    "cat": "conversational"
  },
  "ya": {
    "ro": "ya",
    "ur": "یا",
    "en": "Or",
    "alt": [],
    "cat": "conversational"
  },
  "lekin": {
    "ro": "lekin",
    "ur": "لیکن",
    "en": "But / However",
    "alt": [
      "magar"
    ],
    "cat": "conversational"
  },
  "magar": {
    "ro": "magar",
    "ur": "مگر",
    "en": "However / But",
    "alt": [],
    "cat": "conversational"
  },
  "agar": {
    "ro": "agar",
    "ur": "اگر",
    "en": "If / In case",
    "alt": [
      "kash"
    ],
    "cat": "conversational"
  },
  "warna": {
    "ro": "warna",
    "ur": "ورنہ",
    "en": "Otherwise / Or else",
    "alt": [],
    "cat": "conversational"
  },
  "kyunki": {
    "ro": "kyunki",
    "ur": "کیونکہ",
    "en": "Because / Since",
    "alt": [
      "kyun ke"
    ],
    "cat": "conversational"
  },
  "chunki": {
    "ro": "chunki",
    "ur": "چونکہ",
    "en": "Since / Because",
    "alt": [],
    "cat": "conversational"
  },
  "isliye": {
    "ro": "isliye",
    "ur": "اس لیے",
    "en": "Therefore / Hence",
    "alt": [
      "is waste"
    ],
    "cat": "conversational"
  },
  "to": {
    "ro": "to",
    "ur": "تو",
    "en": "Then / So / Indeed",
    "alt": [
      "toh"
    ],
    "cat": "conversational"
  },
  "bhi": {
    "ro": "bhi",
    "ur": "بھی",
    "en": "Also / Even / As well",
    "alt": [],
    "cat": "conversational"
  },
  "hamesha": {
    "ro": "hamesha",
    "ur": "ہمیشہ",
    "en": "Always / Forever",
    "alt": [
      "daiman"
    ],
    "cat": "conversational"
  },
  "kabhi": {
    "ro": "kabhi",
    "ur": "کبھی",
    "en": "Ever / Sometimes",
    "alt": [
      "kabhi kabhi"
    ],
    "cat": "conversational"
  },
  "ab": {
    "ro": "ab",
    "ur": "اب",
    "en": "Now / Currently",
    "alt": [
      "abhi"
    ],
    "cat": "conversational"
  },
  "tab": {
    "ro": "tab",
    "ur": "تب",
    "en": "Then / At that time",
    "alt": [],
    "cat": "conversational"
  },
  "jab": {
    "ro": "jab",
    "ur": "جب",
    "en": "When / Whenever",
    "alt": [],
    "cat": "conversational"
  },
  "phir": {
    "ro": "phir",
    "ur": "پھر",
    "en": "Then / Again / Afterward",
    "alt": [
      "dobara"
    ],
    "cat": "conversational"
  },
  "fauran": {
    "ro": "fauran",
    "ur": "فوراً",
    "en": "Immediately / At once",
    "alt": [
      "turant"
    ],
    "cat": "conversational"
  },
  "aahista": {
    "ro": "aahista",
    "ur": "آہستہ",
    "en": "Slowly / Gently",
    "alt": [
      "dhire"
    ],
    "cat": "conversational"
  },
  "jaldi": {
    "ro": "jaldi",
    "ur": "جلدی",
    "en": "Quickly / Soon",
    "alt": [
      "tez"
    ],
    "cat": "conversational"
  },
  "zyada": {
    "ro": "zyada",
    "ur": "زیادہ",
    "en": "More / Excess",
    "alt": [
      "ziada",
      "bahut"
    ],
    "cat": "conversational"
  },
  "kam": {
    "ro": "kam",
    "ur": "کم",
    "en": "Less / Few / Little",
    "alt": [
      "thora"
    ],
    "cat": "conversational"
  },
  "bahut": {
    "ro": "bahut",
    "ur": "بہت",
    "en": "Very / Much / Many",
    "alt": [
      "bohot",
      "zyada"
    ],
    "cat": "conversational"
  },
  "thora": {
    "ro": "thora",
    "ur": "تھوڑا",
    "en": "A little / Slightly",
    "alt": [
      "thoda"
    ],
    "cat": "conversational"
  },
  "bilkul": {
    "ro": "bilkul",
    "ur": "بالکل",
    "en": "Completely / Absolutely",
    "alt": [],
    "cat": "conversational"
  },
  "shayad": {
    "ro": "shayad",
    "ur": "شاید",
    "en": "Perhaps / Maybe",
    "alt": [
      "ho sakta hai"
    ],
    "cat": "conversational"
  },
  "yaqeenan": {
    "ro": "yaqeenan",
    "ur": "یقیناً",
    "en": "Certainly / Surely",
    "alt": [
      "beshak"
    ],
    "cat": "conversational"
  },
  "zaroor": {
    "ro": "zaroor",
    "ur": "ضرور",
    "en": "Definitely / By all means",
    "alt": [
      "lazmi"
    ],
    "cat": "conversational"
  },
  "hai": {
    "ro": "hai",
    "ur": "ہے",
    "en": "Is / Exists (singular)",
    "alt": [],
    "cat": "conversational"
  },
  "hain": {
    "ro": "hain",
    "ur": "ہیں",
    "en": "Are (plural / honorific)",
    "alt": [],
    "cat": "conversational"
  },
  "tha": {
    "ro": "tha",
    "ur": "تھا",
    "en": "Was (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "thi": {
    "ro": "thi",
    "ur": "تھی",
    "en": "Was (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "the": {
    "ro": "the",
    "ur": "تھے",
    "en": "Were (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "hoga": {
    "ro": "hoga",
    "ur": "ہوگا",
    "en": "Will be (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "hogi": {
    "ro": "hogi",
    "ur": "ہوگی",
    "en": "Will be (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "honge": {
    "ro": "honge",
    "ur": "ہوں گے",
    "en": "Will be (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "hona": {
    "ro": "hona",
    "ur": "ہونا",
    "en": "To be / To happen",
    "alt": [],
    "cat": "conversational"
  },
  "hota": {
    "ro": "hota",
    "ur": "ہوتا",
    "en": "Happens / Becomes (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "hoti": {
    "ro": "hoti",
    "ur": "ہوتی",
    "en": "Happens / Becomes (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "hote": {
    "ro": "hote",
    "ur": "ہوتے",
    "en": "Happen / Become (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "raha": {
    "ro": "raha",
    "ur": "رہا",
    "en": "Progressive aspect (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "rahi": {
    "ro": "rahi",
    "ur": "رہی",
    "en": "Progressive aspect (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "rahe": {
    "ro": "rahe",
    "ur": "رہے",
    "en": "Progressive aspect (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "chahiye": {
    "ro": "chahiye",
    "ur": "چاہیے",
    "en": "Should / Ought to / Needed",
    "alt": [],
    "cat": "conversational"
  },
  "sakta": {
    "ro": "sakta",
    "ur": "سکتا",
    "en": "Can / Able to (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "sakti": {
    "ro": "sakti",
    "ur": "سکتی",
    "en": "Can / Able to (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "sakte": {
    "ro": "sakte",
    "ur": "سکتے",
    "en": "Can / Able to (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "karna": {
    "ro": "karna",
    "ur": "کرنا",
    "en": "To do / To perform",
    "alt": [
      "karo",
      "karein",
      "kiya",
      "karta",
      "karti",
      "karte"
    ],
    "cat": "conversational"
  },
  "karo": {
    "ro": "karo",
    "ur": "کرو",
    "en": "Do! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "karein": {
    "ro": "karein",
    "ur": "کریں",
    "en": "Please do (honorific imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "kiya": {
    "ro": "kiya",
    "ur": "کیا",
    "en": "Did / Done",
    "alt": [],
    "cat": "conversational"
  },
  "karta": {
    "ro": "karta",
    "ur": "کرتا",
    "en": "Does (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "karti": {
    "ro": "karti",
    "ur": "کرتی",
    "en": "Does (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "karte": {
    "ro": "karte",
    "ur": "کرتے",
    "en": "Do (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "kehna": {
    "ro": "kehna",
    "ur": "کہنا",
    "en": "To say / To state",
    "alt": [
      "kaho",
      "kaha",
      "kehta",
      "kehte"
    ],
    "cat": "conversational"
  },
  "kaho": {
    "ro": "kaho",
    "ur": "کہو",
    "en": "Say! (imperative)",
    "alt": [
      "bolo"
    ],
    "cat": "conversational"
  },
  "kaha": {
    "ro": "kaha",
    "ur": "کہا",
    "en": "Said",
    "alt": [],
    "cat": "conversational"
  },
  "bolna": {
    "ro": "bolna",
    "ur": "بولنا",
    "en": "To speak / To talk",
    "alt": [
      "bolo",
      "bola",
      "bolte"
    ],
    "cat": "conversational"
  },
  "bolo": {
    "ro": "bolo",
    "ur": "بولو",
    "en": "Speak! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "bola": {
    "ro": "bola",
    "ur": "بولا",
    "en": "Spoke",
    "alt": [],
    "cat": "conversational"
  },
  "sunna": {
    "ro": "sunna",
    "ur": "سننا",
    "en": "To listen / To hear",
    "alt": [
      "suno",
      "suna",
      "sunte"
    ],
    "cat": "conversational"
  },
  "suno": {
    "ro": "suno",
    "ur": "سنو",
    "en": "Listen! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "suna": {
    "ro": "suna",
    "ur": "سنا",
    "en": "Heard",
    "alt": [],
    "cat": "conversational"
  },
  "dekhna": {
    "ro": "dekhna",
    "ur": "دیکھنا",
    "en": "To see / To watch / To look",
    "alt": [
      "dekho",
      "dekha",
      "dekhte"
    ],
    "cat": "conversational"
  },
  "dekho": {
    "ro": "dekho",
    "ur": "دیکھو",
    "en": "Look! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "dekha": {
    "ro": "dekha",
    "ur": "دیکھا",
    "en": "Saw",
    "alt": [],
    "cat": "conversational"
  },
  "parhna": {
    "ro": "parhna",
    "ur": "پڑھنا",
    "en": "To read / To recite",
    "alt": [
      "padhna",
      "parho",
      "padho",
      "parha",
      "padha"
    ],
    "cat": "conversational"
  },
  "parho": {
    "ro": "parho",
    "ur": "پڑھو",
    "en": "Read! / Recite!",
    "alt": [
      "padho",
      "iqra"
    ],
    "cat": "conversational"
  },
  "parha": {
    "ro": "parha",
    "ur": "پڑھا",
    "en": "Read (past)",
    "alt": [
      "padha"
    ],
    "cat": "conversational"
  },
  "likhna": {
    "ro": "likhna",
    "ur": "لکھنا",
    "en": "To write",
    "alt": [
      "likho",
      "likha",
      "likhte"
    ],
    "cat": "conversational"
  },
  "likho": {
    "ro": "likho",
    "ur": "لکھو",
    "en": "Write! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "likha": {
    "ro": "likha",
    "ur": "لکھا",
    "en": "Wrote / Written",
    "alt": [],
    "cat": "conversational"
  },
  "samajhna": {
    "ro": "samajhna",
    "ur": "سمجھنا",
    "en": "To understand / To comprehend",
    "alt": [
      "samjho",
      "samjha",
      "samajhte"
    ],
    "cat": "conversational"
  },
  "samjho": {
    "ro": "samjho",
    "ur": "سمجھو",
    "en": "Understand! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "samjha": {
    "ro": "samjha",
    "ur": "سمجھا",
    "en": "Understood",
    "alt": [],
    "cat": "conversational"
  },
  "jaana": {
    "ro": "jaana",
    "ur": "جانا",
    "en": "To go",
    "alt": [
      "jao",
      "gaya",
      "gayi",
      "gaye"
    ],
    "cat": "conversational"
  },
  "jao": {
    "ro": "jao",
    "ur": "جاؤ",
    "en": "Go! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "gaya": {
    "ro": "gaya",
    "ur": "گیا",
    "en": "Went (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "gayi": {
    "ro": "gayi",
    "ur": "گئی",
    "en": "Went (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "gaye": {
    "ro": "gaye",
    "ur": "گئے",
    "en": "Went (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "aana": {
    "ro": "aana",
    "ur": "آنا",
    "en": "To come / To arrive",
    "alt": [
      "aao",
      "aaya",
      "aayi",
      "aaye"
    ],
    "cat": "conversational"
  },
  "aao": {
    "ro": "aao",
    "ur": "آؤ",
    "en": "Come! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "aaya": {
    "ro": "aaya",
    "ur": "آیا",
    "en": "Came (masculine)",
    "alt": [],
    "cat": "conversational"
  },
  "aayi": {
    "ro": "aayi",
    "ur": "آئی",
    "en": "Came (feminine)",
    "alt": [],
    "cat": "conversational"
  },
  "aaye": {
    "ro": "aaye",
    "ur": "آئے",
    "en": "Came (plural)",
    "alt": [],
    "cat": "conversational"
  },
  "dena": {
    "ro": "dena",
    "ur": "دینا",
    "en": "To give / To bestow",
    "alt": [
      "do",
      "diya",
      "dein"
    ],
    "cat": "conversational"
  },
  "do": {
    "ro": "do",
    "ur": "دو",
    "en": "Give! (imperative)",
    "alt": [
      "two",
      "isnan"
    ],
    "cat": "conversational"
  },
  "diya": {
    "ro": "diya",
    "ur": "دیا",
    "en": "Gave",
    "alt": [],
    "cat": "conversational"
  },
  "lena": {
    "ro": "lena",
    "ur": "لینا",
    "en": "To take / To receive",
    "alt": [
      "lo",
      "liya",
      "lein"
    ],
    "cat": "conversational"
  },
  "lo": {
    "ro": "lo",
    "ur": "لو",
    "en": "Take! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "liya": {
    "ro": "liya",
    "ur": "لیا",
    "en": "Took",
    "alt": [],
    "cat": "conversational"
  },
  "khana": {
    "ro": "khana",
    "ur": "کھانا",
    "en": "To eat / Food",
    "alt": [
      "khao",
      "khaya"
    ],
    "cat": "conversational"
  },
  "peena": {
    "ro": "peena",
    "ur": "پینا",
    "en": "To drink",
    "alt": [
      "piyo",
      "piya"
    ],
    "cat": "conversational"
  },
  "sona": {
    "ro": "sona",
    "ur": "سونا",
    "en": "To sleep / Gold",
    "alt": [
      "so",
      "soya"
    ],
    "cat": "conversational"
  },
  "uthna": {
    "ro": "uthna",
    "ur": "اٹھنا",
    "en": "To rise / To get up",
    "alt": [
      "utho",
      "utha"
    ],
    "cat": "conversational"
  },
  "baithna": {
    "ro": "baithna",
    "ur": "بیٹھنا",
    "en": "To sit",
    "alt": [
      "baitho",
      "baitha"
    ],
    "cat": "conversational"
  },
  "chalna": {
    "ro": "chalna",
    "ur": "چلنا",
    "en": "To walk / To move",
    "alt": [
      "chalo",
      "chala"
    ],
    "cat": "conversational"
  },
  "rukna": {
    "ro": "rukna",
    "ur": "رکنا",
    "en": "To stop / To pause",
    "alt": [
      "ruko",
      "ruka"
    ],
    "cat": "conversational"
  },
  "sochna": {
    "ro": "sochna",
    "ur": "سوچنا",
    "en": "To contemplate / To think",
    "alt": [
      "socho",
      "socha"
    ],
    "cat": "conversational"
  },
  "chahna": {
    "ro": "chahna",
    "ur": "چاہنا",
    "en": "To want / To desire",
    "alt": [
      "chaho",
      "chaha"
    ],
    "cat": "conversational"
  },
  "puchna": {
    "ro": "puchna",
    "ur": "پوچھنا",
    "en": "To inquire / To ask",
    "alt": [
      "pucho",
      "pucha"
    ],
    "cat": "conversational"
  },
  "batana": {
    "ro": "batana",
    "ur": "بتانا",
    "en": "To explain / To tell",
    "alt": [
      "batao",
      "bataya"
    ],
    "cat": "conversational"
  },
  "seekhna": {
    "ro": "seekhna",
    "ur": "سیکھنا",
    "en": "To learn",
    "alt": [
      "seekho",
      "seekha"
    ],
    "cat": "conversational"
  },
  "sikhana": {
    "ro": "sikhana",
    "ur": "سکھانا",
    "en": "To teach",
    "alt": [
      "sikhao",
      "sikhaya"
    ],
    "cat": "conversational"
  },
  "mangna": {
    "ro": "mangna",
    "ur": "مانگنا",
    "en": "To beg / To request / To supplicate",
    "alt": [
      "mango",
      "manga"
    ],
    "cat": "conversational"
  },
  "mango": {
    "ro": "mango",
    "ur": "مانگو",
    "en": "Ask! / Seek! / Supplicate!",
    "alt": [
      "talab karo"
    ],
    "cat": "conversational"
  },
  "madad": {
    "ro": "madad",
    "ur": "مدد",
    "en": "Help / Assistance / Aid",
    "ar": "نصر",
    "alt": [
      "nusrat",
      "isti'anat"
    ],
    "cat": "conversational"
  },
  "rakhna": {
    "ro": "rakhna",
    "ur": "رکھنا",
    "en": "To keep / To place",
    "alt": [
      "rakho",
      "rakha"
    ],
    "cat": "conversational"
  },
  "rakho": {
    "ro": "rakho",
    "ur": "رکھو",
    "en": "Keep! (imperative)",
    "alt": [],
    "cat": "conversational"
  },
  "bhejna": {
    "ro": "bhejna",
    "ur": "بھیجنا",
    "en": "To send / To dispatch",
    "alt": [
      "bhejo",
      "bheja"
    ],
    "cat": "conversational"
  },
  "milna": {
    "ro": "milna",
    "ur": "ملنا",
    "en": "To meet / To be found",
    "alt": [
      "milo",
      "mila"
    ],
    "cat": "conversational"
  },
  "chorna": {
    "ro": "chorna",
    "ur": "چھوڑنا",
    "en": "To leave / To abandon",
    "alt": [
      "choro",
      "chora"
    ],
    "cat": "conversational"
  },
  "pakarna": {
    "ro": "pakarna",
    "ur": "پکڑنا",
    "en": "To hold / To grasp / To catch",
    "alt": [
      "pakro",
      "pakra"
    ],
    "cat": "conversational"
  },
  "bachana": {
    "ro": "bachana",
    "ur": "بچانا",
    "en": "To save / To protect / To rescue",
    "alt": [
      "bachao",
      "bachaya"
    ],
    "cat": "conversational"
  },
  "ek": {
    "ro": "ek",
    "ur": "ایک",
    "en": "One",
    "alt": [
      "one",
      "wahid"
    ],
    "cat": "conversational"
  },
  "teen": {
    "ro": "teen",
    "ur": "تین",
    "en": "Three",
    "alt": [
      "three",
      "salas"
    ],
    "cat": "conversational"
  },
  "chaar": {
    "ro": "chaar",
    "ur": "چار",
    "en": "Four",
    "alt": [
      "four",
      "arba"
    ],
    "cat": "conversational"
  },
  "paanch": {
    "ro": "paanch",
    "ur": "پانچ",
    "en": "Five",
    "alt": [
      "five",
      "khams"
    ],
    "cat": "conversational"
  },
  "che": {
    "ro": "che",
    "ur": "چھ",
    "en": "Six",
    "alt": [
      "six",
      "sitt"
    ],
    "cat": "conversational"
  },
  "saat": {
    "ro": "saat",
    "ur": "سات",
    "en": "Seven",
    "alt": [
      "seven",
      "sab"
    ],
    "cat": "conversational"
  },
  "aath": {
    "ro": "aath",
    "ur": "آٹھ",
    "en": "Eight",
    "alt": [
      "eight",
      "samani"
    ],
    "cat": "conversational"
  },
  "nau": {
    "ro": "nau",
    "ur": "نو",
    "en": "Nine",
    "alt": [
      "nine",
      "tis"
    ],
    "cat": "conversational"
  },
  "das": {
    "ro": "das",
    "ur": "دس",
    "en": "Ten",
    "alt": [
      "ten",
      "ashar"
    ],
    "cat": "conversational"
  },
  "gyarah": {
    "ro": "gyarah",
    "ur": "گیارہ",
    "en": "Eleven",
    "alt": [],
    "cat": "conversational"
  },
  "barah": {
    "ro": "barah",
    "ur": "بارہ",
    "en": "Twelve",
    "alt": [],
    "cat": "conversational"
  },
  "terah": {
    "ro": "terah",
    "ur": "تیرہ",
    "en": "Thirteen",
    "alt": [],
    "cat": "conversational"
  },
  "chaudah": {
    "ro": "chaudah",
    "ur": "چودہ",
    "en": "Fourteen",
    "alt": [],
    "cat": "conversational"
  },
  "pandrah": {
    "ro": "pandrah",
    "ur": "پندرہ",
    "en": "Fifteen",
    "alt": [],
    "cat": "conversational"
  },
  "solah": {
    "ro": "solah",
    "ur": "سولہ",
    "en": "Sixteen",
    "alt": [],
    "cat": "conversational"
  },
  "satrah": {
    "ro": "satrah",
    "ur": "سترہ",
    "en": "Seventeen",
    "alt": [],
    "cat": "conversational"
  },
  "atharah": {
    "ro": "atharah",
    "ur": "اٹھارہ",
    "en": "Eighteen",
    "alt": [],
    "cat": "conversational"
  },
  "unnees": {
    "ro": "unnees",
    "ur": "انیس",
    "en": "Nineteen",
    "alt": [],
    "cat": "conversational"
  },
  "bees": {
    "ro": "bees",
    "ur": "بیس",
    "en": "Twenty",
    "alt": [
      "ishreen"
    ],
    "cat": "conversational"
  },
  "tees": {
    "ro": "tees",
    "ur": "تیس",
    "en": "Thirty",
    "alt": [
      "salaseen"
    ],
    "cat": "conversational"
  },
  "chalees": {
    "ro": "chalees",
    "ur": "چالیس",
    "en": "Forty",
    "alt": [
      "arbaeen"
    ],
    "cat": "conversational"
  },
  "pachas": {
    "ro": "pachas",
    "ur": "پچاس",
    "en": "Fifty",
    "alt": [
      "khamseen"
    ],
    "cat": "conversational"
  },
  "sattar": {
    "ro": "sattar",
    "ur": "ستر",
    "en": "Seventy",
    "alt": [
      "sabeen"
    ],
    "cat": "conversational"
  },
  "assi": {
    "ro": "assi",
    "ur": "اسی",
    "en": "Eighty",
    "alt": [
      "samaneen"
    ],
    "cat": "conversational"
  },
  "nabbay": {
    "ro": "nabbay",
    "ur": "نوے",
    "en": "Ninety",
    "alt": [
      "tiseen"
    ],
    "cat": "conversational"
  },
  "sau": {
    "ro": "sau",
    "ur": "سو",
    "en": "Hundred",
    "alt": [
      "miya"
    ],
    "cat": "conversational"
  },
  "hazar": {
    "ro": "hazar",
    "ur": "ہزار",
    "en": "Thousand",
    "alt": [
      "alf"
    ],
    "cat": "conversational"
  },
  "laakh": {
    "ro": "laakh",
    "ur": "لاکھ",
    "en": "Hundred Thousand",
    "alt": [],
    "cat": "conversational"
  },
  "karor": {
    "ro": "karor",
    "ur": "کروڑ",
    "en": "Ten Million",
    "alt": [],
    "cat": "conversational"
  },
  "ammi": {
    "ro": "ammi",
    "ur": "امی",
    "en": "Mother / Mom",
    "alt": [
      "maa",
      "walida"
    ],
    "cat": "conversational"
  },
  "abbu": {
    "ro": "abbu",
    "ur": "ابو",
    "en": "Father / Dad",
    "alt": [
      "baap",
      "walid"
    ],
    "cat": "conversational"
  },
  "maa": {
    "ro": "maa",
    "ur": "ماں",
    "en": "Mother",
    "alt": [
      "ammi",
      "walida"
    ],
    "cat": "conversational"
  },
  "baap": {
    "ro": "baap",
    "ur": "باپ",
    "en": "Father",
    "alt": [
      "abbu",
      "walid"
    ],
    "cat": "conversational"
  },
  "bhai": {
    "ro": "bhai",
    "ur": "بھائی",
    "en": "Brother",
    "alt": [
      "biradar"
    ],
    "cat": "conversational"
  },
  "behan": {
    "ro": "behan",
    "ur": "بہن",
    "en": "Sister",
    "alt": [
      "baji",
      "aapi"
    ],
    "cat": "conversational"
  },
  "beta": {
    "ro": "beta",
    "ur": "بیٹا",
    "en": "Son",
    "alt": [
      "farzand",
      "ibn"
    ],
    "cat": "conversational"
  },
  "beti": {
    "ro": "beti",
    "ur": "بیٹی",
    "en": "Daughter",
    "alt": [
      "bint",
      "dukhtar"
    ],
    "cat": "conversational"
  },
  "dada": {
    "ro": "dada",
    "ur": "دادا",
    "en": "Paternal Grandfather",
    "alt": [],
    "cat": "conversational"
  },
  "dadi": {
    "ro": "dadi",
    "ur": "دادی",
    "en": "Paternal Grandmother",
    "alt": [],
    "cat": "conversational"
  },
  "nana": {
    "ro": "nana",
    "ur": "نانا",
    "en": "Maternal Grandfather",
    "alt": [],
    "cat": "conversational"
  },
  "nani": {
    "ro": "nani",
    "ur": "نانی",
    "en": "Maternal Grandmother",
    "alt": [],
    "cat": "conversational"
  },
  "chacha": {
    "ro": "chacha",
    "ur": "چچا",
    "en": "Paternal Uncle",
    "alt": [],
    "cat": "conversational"
  },
  "khala": {
    "ro": "khala",
    "ur": "خالہ",
    "en": "Maternal Aunt",
    "alt": [],
    "cat": "conversational"
  },
  "muma": {
    "ro": "muma",
    "ur": "ماموں",
    "en": "Maternal Uncle",
    "alt": [
      "mamoon"
    ],
    "cat": "conversational"
  },
  "phuppi": {
    "ro": "phuppi",
    "ur": "پھوپھی",
    "en": "Paternal Aunt",
    "alt": [],
    "cat": "conversational"
  },
  "shohar": {
    "ro": "shohar",
    "ur": "شوہر",
    "en": "Husband / Spouse",
    "alt": [
      "miyan"
    ],
    "cat": "conversational"
  },
  "biwi": {
    "ro": "biwi",
    "ur": "بیوی",
    "en": "Wife / Spouse",
    "alt": [
      "zauja",
      "begum"
    ],
    "cat": "conversational"
  },
  "bacha": {
    "ro": "bacha",
    "ur": "بچہ",
    "en": "Child / Baby",
    "alt": [
      "tifl",
      "kudak"
    ],
    "cat": "conversational"
  },
  "bachay": {
    "ro": "bachay",
    "ur": "بچے",
    "en": "Children",
    "alt": [
      "atfal"
    ],
    "cat": "conversational"
  },
  "bachi": {
    "ro": "bachi",
    "ur": "بچی",
    "en": "Baby girl / Young daughter",
    "alt": [],
    "cat": "conversational"
  },
  "khandan": {
    "ro": "khandan",
    "ur": "خاندان",
    "en": "Family / Household",
    "alt": [
      "ahl-e-khana",
      "tabar"
    ],
    "cat": "conversational"
  },
  "rishtedar": {
    "ro": "rishtedar",
    "ur": "رشتہ دار",
    "en": "Relatives / Kin",
    "alt": [
      "aqriba"
    ],
    "cat": "conversational"
  },
  "aasman": {
    "ro": "aasman",
    "ur": "آسمان",
    "en": "Sky / Heaven",
    "ar": "سماء",
    "alt": [
      "sky",
      "falak"
    ],
    "cat": "conversational"
  },
  "zameen": {
    "ro": "zameen",
    "ur": "زمین",
    "en": "Earth / Ground",
    "ar": "أرض",
    "alt": [
      "dharti",
      "ard"
    ],
    "cat": "conversational"
  },
  "suraj": {
    "ro": "suraj",
    "ur": "سورج",
    "en": "Sun",
    "ar": "شمس",
    "alt": [
      "aftab",
      "shams"
    ],
    "cat": "conversational"
  },
  "chand": {
    "ro": "chand",
    "ur": "چاند",
    "en": "Moon",
    "ar": "قمر",
    "alt": [
      "qamar",
      "mahtab"
    ],
    "cat": "conversational"
  },
  "sitare": {
    "ro": "sitare",
    "ur": "ستارے",
    "en": "Stars",
    "ar": "نجوم",
    "alt": [
      "najam",
      "sitara"
    ],
    "cat": "conversational"
  },
  "hawa": {
    "ro": "hawa",
    "ur": "ہوا",
    "en": "Air / Wind",
    "ar": "ريح",
    "alt": [
      "wind",
      "breeze"
    ],
    "cat": "conversational"
  },
  "paani": {
    "ro": "paani",
    "ur": "پانی",
    "en": "Water",
    "ar": "ماء",
    "alt": [
      "aab",
      "jal"
    ],
    "cat": "conversational"
  },
  "aag": {
    "ro": "aag",
    "ur": "آگ",
    "en": "Fire",
    "ar": "نار",
    "alt": [
      "aatish",
      "nar"
    ],
    "cat": "conversational"
  },
  "mitti": {
    "ro": "mitti",
    "ur": "مٹی",
    "en": "Clay / Soil / Earth",
    "ar": "طين",
    "alt": [
      "teen",
      "khak"
    ],
    "cat": "conversational"
  },
  "pahad": {
    "ro": "pahad",
    "ur": "پہاڑ",
    "en": "Mountain / Peak",
    "ar": "جبل",
    "alt": [
      "jabal",
      "koh"
    ],
    "cat": "conversational"
  },
  "darya": {
    "ro": "darya",
    "ur": "دریا",
    "en": "River",
    "ar": "نهر",
    "alt": [
      "nahr"
    ],
    "cat": "conversational"
  },
  "samandar": {
    "ro": "samandar",
    "ur": "سمندر",
    "en": "Ocean / Sea",
    "ar": "بحر",
    "alt": [
      "bahr"
    ],
    "cat": "conversational"
  },
  "barish": {
    "ro": "barish",
    "ur": "بارش",
    "en": "Rain / Rainfall",
    "ar": "مطر",
    "alt": [
      "barsaat",
      "matar"
    ],
    "cat": "conversational"
  },
  "badal": {
    "ro": "badal",
    "ur": "بادل",
    "en": "Clouds",
    "ar": "سحاب",
    "alt": [
      "abr",
      "sahab"
    ],
    "cat": "conversational"
  },
  "bijli": {
    "ro": "bijli",
    "ur": "بجلی",
    "en": "Lightning / Thunder",
    "ar": "برق",
    "alt": [
      "barq",
      "thunder"
    ],
    "cat": "conversational"
  },
  "raat": {
    "ro": "raat",
    "ur": "رات",
    "en": "Night",
    "ar": "ليل",
    "alt": [
      "layl",
      "shab"
    ],
    "cat": "conversational"
  },
  "din": {
    "ro": "din",
    "ur": "دن",
    "en": "Day / Daylight",
    "ar": "نهار",
    "alt": [
      "nahar",
      "roz"
    ],
    "cat": "conversational"
  },
  "subah": {
    "ro": "subah",
    "ur": "صبح",
    "en": "Morning",
    "ar": "صباح",
    "alt": [
      "fajr"
    ],
    "cat": "conversational"
  },
  "shaam": {
    "ro": "shaam",
    "ur": "شام",
    "en": "Evening",
    "ar": "مساء",
    "alt": [
      "maghrib"
    ],
    "cat": "conversational"
  },
  "dopahar": {
    "ro": "dopahar",
    "ur": "دوپہر",
    "en": "Noon / Midday",
    "ar": "ظهر",
    "alt": [
      "zuhr"
    ],
    "cat": "conversational"
  },
  "parinda": {
    "ro": "parinda",
    "ur": "پرندہ",
    "en": "Bird",
    "ar": "طير",
    "alt": [
      "tair",
      "panchhi"
    ],
    "cat": "conversational"
  },
  "janwar": {
    "ro": "janwar",
    "ur": "جانور",
    "en": "Animal / Beast",
    "ar": "دابة",
    "alt": [
      "haiwan"
    ],
    "cat": "conversational"
  },
  "darakht": {
    "ro": "darakht",
    "ur": "درخت",
    "en": "Tree",
    "ar": "شجرة",
    "alt": [
      "shajar"
    ],
    "cat": "conversational"
  },
  "phool": {
    "ro": "phool",
    "ur": "پھول",
    "en": "Flower",
    "ar": "زهرة",
    "alt": [
      "gul",
      "zahra"
    ],
    "cat": "conversational"
  },
  "phal": {
    "ro": "phal",
    "ur": "پھل",
    "en": "Fruit",
    "ar": "ثمرة",
    "alt": [
      "samar"
    ],
    "cat": "conversational"
  },
  "patta": {
    "ro": "patta",
    "ur": "پتہ",
    "en": "Leaf",
    "ar": "ورقة",
    "alt": [
      "barg"
    ],
    "cat": "conversational"
  },
  "jungle": {
    "ro": "jungle",
    "ur": "جنگل",
    "en": "Forest / Wilderness",
    "ar": "غابة",
    "alt": [
      "ban"
    ],
    "cat": "conversational"
  },
  "bagh": {
    "ro": "bagh",
    "ur": "باغ",
    "en": "Garden / Orchard",
    "ar": "حديقة",
    "alt": [
      "chaman"
    ],
    "cat": "conversational"
  },
  "sar": {
    "ro": "sar",
    "ur": "سر",
    "en": "Head",
    "ar": "رأس",
    "alt": [
      "sir"
    ],
    "cat": "conversational"
  },
  "aankh": {
    "ro": "aankh",
    "ur": "آنکھ",
    "en": "Eye",
    "ar": "عين",
    "alt": [
      "ayn",
      "nayan"
    ],
    "cat": "conversational"
  },
  "aankhein": {
    "ro": "aankhein",
    "ur": "آنکھیں",
    "en": "Eyes",
    "ar": "أعين",
    "alt": [
      "chashm"
    ],
    "cat": "conversational"
  },
  "kaan": {
    "ro": "kaan",
    "ur": "کان",
    "en": "Ear",
    "ar": "أذن",
    "alt": [
      "uzun"
    ],
    "cat": "conversational"
  },
  "naak": {
    "ro": "naak",
    "ur": "ناک",
    "en": "Nose",
    "ar": "أنف",
    "alt": [
      "anf"
    ],
    "cat": "conversational"
  },
  "munh": {
    "ro": "munh",
    "ur": "منہ",
    "en": "Mouth / Face",
    "ar": "فم",
    "alt": [
      "chehra"
    ],
    "cat": "conversational"
  },
  "hath": {
    "ro": "hath",
    "ur": "ہاتھ",
    "en": "Hand",
    "ar": "يد",
    "alt": [
      "yad",
      "dast"
    ],
    "cat": "conversational"
  },
  "paon": {
    "ro": "paon",
    "ur": "پاؤں",
    "en": "Foot / Leg",
    "ar": "قدم",
    "alt": [
      "qadam",
      "pair"
    ],
    "cat": "conversational"
  },
  "ungli": {
    "ro": "ungli",
    "ur": "انگلی",
    "en": "Finger",
    "ar": "إصبع",
    "alt": [
      "asabi"
    ],
    "cat": "conversational"
  },
  "ungliyan": {
    "ro": "ungliyan",
    "ur": "انگلیاں",
    "en": "Fingers",
    "ar": "أصابع",
    "alt": [],
    "cat": "conversational"
  },
  "zuban": {
    "ro": "zuban",
    "ur": "زبان",
    "en": "Tongue / Language",
    "ar": "لسان",
    "alt": [
      "lisan"
    ],
    "cat": "conversational"
  },
  "gala": {
    "ro": "gala",
    "ur": "گلا",
    "en": "Throat / Neck",
    "ar": "حلق",
    "alt": [
      "halq"
    ],
    "cat": "conversational"
  },
  "seena": {
    "ro": "seena",
    "ur": "سینہ",
    "en": "Chest / Breast",
    "ar": "صدر",
    "alt": [
      "sadr"
    ],
    "cat": "conversational"
  },
  "khoon": {
    "ro": "khoon",
    "ur": "خون",
    "en": "Blood",
    "ar": "دم",
    "alt": [
      "dam",
      "lahu"
    ],
    "cat": "conversational"
  },
  "haddi": {
    "ro": "haddi",
    "ur": "ہڈی",
    "en": "Bone",
    "ar": "عظم",
    "alt": [
      "izm"
    ],
    "cat": "conversational"
  },
  "baal": {
    "ro": "baal",
    "ur": "بال",
    "en": "Hair",
    "ar": "شعر",
    "alt": [
      "gesu"
    ],
    "cat": "conversational"
  },
  "chehra": {
    "ro": "chehra",
    "ur": "چہرہ",
    "en": "Face / Countenance",
    "ar": "وجه",
    "alt": [
      "wajh",
      "mukh"
    ],
    "cat": "conversational"
  },
  "kandha": {
    "ro": "kandha",
    "ur": "کندھا",
    "en": "Shoulder",
    "ar": "كتف",
    "alt": [
      "kataf"
    ],
    "cat": "conversational"
  },
  "kamar": {
    "ro": "kamar",
    "ur": "کمر",
    "en": "Waist / Lower back",
    "ar": "ظهر",
    "alt": [
      "sulb"
    ],
    "cat": "conversational"
  },
  "pait": {
    "ro": "pait",
    "ur": "پیٹ",
    "en": "Stomach / Belly",
    "ar": "بطن",
    "alt": [
      "batn",
      "shikam"
    ],
    "cat": "conversational"
  },
  "accha": {
    "ro": "accha",
    "ur": "اچھا",
    "en": "Good / Virtuous / Fine",
    "alt": [
      "achha",
      "khub"
    ],
    "cat": "conversational"
  },
  "bura": {
    "ro": "bura",
    "ur": "برا",
    "en": "Bad / Wicked / Evil",
    "alt": [
      "kharab"
    ],
    "cat": "conversational"
  },
  "sahi": {
    "ro": "sahi",
    "ur": "صحیح",
    "en": "Correct / Accurate",
    "alt": [
      "theek"
    ],
    "cat": "conversational"
  },
  "galat": {
    "ro": "galat",
    "ur": "غلط",
    "en": "Wrong / Incorrect",
    "alt": [
      "na-durust"
    ],
    "cat": "conversational"
  },
  "chota": {
    "ro": "chota",
    "ur": "چھوٹا",
    "en": "Small / Little",
    "alt": [
      "saghir"
    ],
    "cat": "conversational"
  },
  "bada": {
    "ro": "bada",
    "ur": "بڑا",
    "en": "Big / Great / Elder",
    "alt": [
      "bara",
      "kabeer"
    ],
    "cat": "conversational"
  },
  "lamba": {
    "ro": "lamba",
    "ur": "لمبا",
    "en": "Long / Tall",
    "alt": [
      "taweel"
    ],
    "cat": "conversational"
  },
  "naya": {
    "ro": "naya",
    "ur": "نیا",
    "en": "New",
    "alt": [
      "jadeed"
    ],
    "cat": "conversational"
  },
  "purana": {
    "ro": "purana",
    "ur": "پرانا",
    "en": "Old / Ancient",
    "alt": [
      "qadeem"
    ],
    "cat": "conversational"
  },
  "saaf": {
    "ro": "saaf",
    "ur": "صاف",
    "en": "Clean / Pure",
    "alt": [
      "pak"
    ],
    "cat": "conversational"
  },
  "ganda": {
    "ro": "ganda",
    "ur": "گندا",
    "en": "Dirty / Impure",
    "alt": [
      "napaak"
    ],
    "cat": "conversational"
  },
  "aasan": {
    "ro": "aasan",
    "ur": "آسان",
    "en": "Easy / Simple",
    "alt": [
      "sahil"
    ],
    "cat": "conversational"
  },
  "mushkil": {
    "ro": "mushkil",
    "ur": "مشکل",
    "en": "Difficult / Hard",
    "alt": [
      "sakht"
    ],
    "cat": "conversational"
  },
  "meetha": {
    "ro": "meetha",
    "ur": "میٹھا",
    "en": "Sweet",
    "alt": [
      "sheereen"
    ],
    "cat": "conversational"
  },
  "karwa": {
    "ro": "karwa",
    "ur": "کڑوا",
    "en": "Bitter",
    "alt": [
      "talkh"
    ],
    "cat": "conversational"
  },
  "khatta": {
    "ro": "khatta",
    "ur": "کھٹا",
    "en": "Sour",
    "alt": [
      "tursh"
    ],
    "cat": "conversational"
  },
  "thanda": {
    "ro": "thanda",
    "ur": "ٹھنڈا",
    "en": "Cold / Cool",
    "alt": [
      "sard"
    ],
    "cat": "conversational"
  },
  "garm": {
    "ro": "garm",
    "ur": "گرم",
    "en": "Hot / Warm",
    "alt": [
      "tapti"
    ],
    "cat": "conversational"
  },
  "khubsurat": {
    "ro": "khubsurat",
    "ur": "خوبصورت",
    "en": "Beautiful / Handsome",
    "alt": [
      "haseen"
    ],
    "cat": "conversational"
  },
  "badsoorat": {
    "ro": "badsoorat",
    "ur": "بدصورت",
    "en": "Ugly / Unpleasant",
    "alt": [
      "qabeeh"
    ],
    "cat": "conversational"
  },
  "hoshiyar": {
    "ro": "hoshiyar",
    "ur": "ہوشیار",
    "en": "Clever / Alert",
    "alt": [
      "chalaak"
    ],
    "cat": "conversational"
  },
  "aqalmand": {
    "ro": "aqalmand",
    "ur": "عقلمند",
    "en": "Wise / Intelligent",
    "alt": [
      "danishmand"
    ],
    "cat": "conversational"
  },
  "be-waqoof": {
    "ro": "be-waqoof",
    "ur": "بے وقوف",
    "en": "Foolish / Ignorant",
    "alt": [
      "nadaan"
    ],
    "cat": "conversational"
  },
  "kamzor": {
    "ro": "kamzor",
    "ur": "کمزور",
    "en": "Weak / Feeble",
    "alt": [
      "zaeef"
    ],
    "cat": "conversational"
  },
  "taqatwar": {
    "ro": "taqatwar",
    "ur": "طاقتور",
    "en": "Strong / Powerful",
    "alt": [
      "qawi"
    ],
    "cat": "conversational"
  },
  "ameer": {
    "ro": "ameer",
    "ur": "امیر",
    "en": "Rich / Wealthy",
    "alt": [
      "daulatmand"
    ],
    "cat": "conversational"
  },
  "ghareeb": {
    "ro": "ghareeb",
    "ur": "غریب",
    "en": "Poor / Needy",
    "alt": [
      "miskin"
    ],
    "cat": "conversational"
  },
  "pyaara": {
    "ro": "pyaara",
    "ur": "پیارا",
    "en": "Lovely / Dear",
    "alt": [
      "azeez"
    ],
    "cat": "conversational"
  },
  "khushi": {
    "ro": "khushi",
    "ur": "خوشی",
    "en": "Happiness / Joy",
    "alt": [
      "musarrat",
      "shadi"
    ],
    "cat": "conversational"
  },
  "gham": {
    "ro": "gham",
    "ur": "غم",
    "en": "Sorrow / Grief",
    "alt": [
      "ranj",
      "dukh"
    ],
    "cat": "conversational"
  },
  "dard": {
    "ro": "dard",
    "ur": "درد",
    "en": "Pain / Ache",
    "alt": [
      "alam",
      "karb"
    ],
    "cat": "conversational"
  },
  "takleef": {
    "ro": "takleef",
    "ur": "تکلیف",
    "en": "Hardship / Distress",
    "alt": [
      "musibat"
    ],
    "cat": "conversational"
  },
  "aaram": {
    "ro": "aaram",
    "ur": "آرام",
    "en": "Comfort / Rest",
    "alt": [
      "rahat"
    ],
    "cat": "conversational"
  },
  "sukoon": {
    "ro": "sukoon",
    "ur": "سکون",
    "en": "Tranquility / Peace of Mind",
    "alt": [
      "itminan",
      "chain"
    ],
    "cat": "conversational"
  },
  "umeed": {
    "ro": "umeed",
    "ur": "امید",
    "en": "Hope / Expectation",
    "alt": [
      "aas",
      "raja"
    ],
    "cat": "conversational"
  },
  "khauf": {
    "ro": "khauf",
    "ur": "خوف",
    "en": "Fear / Awe of God",
    "alt": [
      "dar",
      "dahshat"
    ],
    "cat": "conversational"
  },
  "dar": {
    "ro": "dar",
    "ur": "ڈر",
    "en": "Fear / Fright",
    "alt": [
      "khauf"
    ],
    "cat": "conversational"
  },
  "ghussa": {
    "ro": "ghussa",
    "ur": "غصہ",
    "en": "Anger / Wrath",
    "alt": [
      "ghez",
      "krodh"
    ],
    "cat": "conversational"
  },
  "rona": {
    "ro": "rona",
    "ur": "رونا",
    "en": "Crying / Weeping",
    "alt": [
      "buka",
      "aanso"
    ],
    "cat": "conversational"
  },
  "hansna": {
    "ro": "hansna",
    "ur": "ہنسنا",
    "en": "Laughing / Smiling",
    "alt": [
      "muskurana",
      "tabassum"
    ],
    "cat": "conversational"
  },
  "sharmindagi": {
    "ro": "sharmindagi",
    "ur": "شرمندگی",
    "en": "Embarrassment / Remorse",
    "alt": [
      "nadamat"
    ],
    "cat": "conversational"
  },
  "pachtawa": {
    "ro": "pachtawa",
    "ur": "پچھتاوا",
    "en": "Regret / Repentance",
    "alt": [
      "afsos"
    ],
    "cat": "conversational"
  },
  "musa": {
    "ro": "musa",
    "ur": "موسى",
    "en": "Prophet Musa",
    "alt": [],
    "cat": "prophet"
  },
  "ibrahim": {
    "ro": "ibrahim",
    "ur": "إبراهيم",
    "en": "Surah Ibrahim ()",
    "alt": [],
    "cat": "prophet"
  },
  "nuh": {
    "ro": "nuh",
    "ur": "نوح",
    "en": "Surah Nuh ()",
    "alt": [],
    "cat": "prophet"
  },
  "yusuf": {
    "ro": "yusuf",
    "ur": "يوسف",
    "en": "Surah Yusuf ()",
    "alt": [],
    "cat": "prophet"
  },
  "lut": {
    "ro": "lut",
    "ur": "لوط",
    "en": "Prophet Lut",
    "alt": [],
    "cat": "prophet"
  },
  "adam": {
    "ro": "adam",
    "ur": "آدم",
    "en": "Prophet Adam",
    "alt": [],
    "cat": "prophet"
  },
  "'isa": {
    "ro": "'isa",
    "ur": "عيسى",
    "en": "Prophet 'Isa",
    "alt": [],
    "cat": "prophet"
  },
  "harun": {
    "ro": "harun",
    "ur": "هارون",
    "en": "Prophet Harun",
    "alt": [],
    "cat": "prophet"
  },
  "ishaq": {
    "ro": "ishaq",
    "ur": "إسحاق",
    "en": "Prophet Ishaq",
    "alt": [],
    "cat": "prophet"
  },
  "sulayman": {
    "ro": "sulayman",
    "ur": "سليمان",
    "en": "Prophet Sulayman",
    "alt": [],
    "cat": "prophet"
  },
  "ya'qub": {
    "ro": "ya'qub",
    "ur": "يعقوب",
    "en": "Prophet Ya'qub",
    "alt": [],
    "cat": "prophet"
  },
  "dawud": {
    "ro": "dawud",
    "ur": "داوود",
    "en": "Prophet Dawud",
    "alt": [],
    "cat": "prophet"
  },
  "isma'il": {
    "ro": "isma'il",
    "ur": "إسماعيل",
    "en": "Prophet Isma'il",
    "alt": [],
    "cat": "prophet"
  },
  "shu'ayb": {
    "ro": "shu'ayb",
    "ur": "شعيب",
    "en": "Prophet Shu'ayb",
    "alt": [],
    "cat": "prophet"
  },
  "salih": {
    "ro": "salih",
    "ur": "صالح",
    "en": "Prophet Salih",
    "alt": [],
    "cat": "prophet"
  },
  "zakariyya": {
    "ro": "zakariyya",
    "ur": "زكريا",
    "en": "Prophet Zakariyya",
    "alt": [],
    "cat": "prophet"
  },
  "hud": {
    "ro": "hud",
    "ur": "هود",
    "en": "Surah Hud ()",
    "alt": [],
    "cat": "prophet"
  },
  "yahya": {
    "ro": "yahya",
    "ur": "يحيى",
    "en": "Prophet Yahya",
    "alt": [],
    "cat": "prophet"
  },
  "muhammad": {
    "ro": "muhammad",
    "ur": "محمد",
    "en": "Surah Muhammad ()",
    "alt": [],
    "cat": "prophet"
  },
  "ayyub": {
    "ro": "ayyub",
    "ur": "أيوب",
    "en": "Prophet Ayyub",
    "alt": [],
    "cat": "prophet"
  },
  "yunus": {
    "ro": "yunus",
    "ur": "يونس",
    "en": "Surah Yunus ()",
    "alt": [],
    "cat": "prophet"
  },
  "ilyas": {
    "ro": "ilyas",
    "ur": "إلياس",
    "en": "Prophet Ilyas",
    "alt": [],
    "cat": "prophet"
  },
  "idris": {
    "ro": "idris",
    "ur": "إدريس",
    "en": "Prophet Idris",
    "alt": [],
    "cat": "prophet"
  },
  "al-yasa'": {
    "ro": "al-yasa'",
    "ur": "اليسع",
    "en": "Prophet Al-Yasa'",
    "alt": [],
    "cat": "prophet"
  },
  "dhul-kifl": {
    "ro": "dhul-kifl",
    "ur": "ذو الكفل",
    "en": "Prophet Dhul-Kifl",
    "alt": [],
    "cat": "prophet"
  },
  "ahmad": {
    "ro": "ahmad",
    "ur": "أحمد",
    "en": "Prophet Ahmad",
    "alt": [],
    "cat": "prophet"
  },
  "al-masjid al-haram": {
    "ro": "al-masjid al-haram",
    "ur": "المسجد الحرام",
    "en": "Sacred Place Al-Masjid al-Haram",
    "alt": [],
    "cat": "place"
  },
  "al-madinah": {
    "ro": "al-madinah",
    "ur": "المدينة",
    "en": "Sacred Place Al-Madinah",
    "alt": [],
    "cat": "place"
  },
  "misr (egypt)": {
    "ro": "misr (egypt)",
    "ur": "مصر",
    "en": "Sacred Place Misr (Egypt)",
    "alt": [],
    "cat": "place"
  },
  "tur sina / mount sinai": {
    "ro": "tur sina / mount sinai",
    "ur": "طور سيناء",
    "en": "Sacred Place Tur Sina / Mount Sinai",
    "alt": [],
    "cat": "place"
  },
  "saba' (sheba)": {
    "ro": "saba' (sheba)",
    "ur": "سبأ",
    "en": "Sacred Place Saba' (Sheba)",
    "alt": [],
    "cat": "place"
  },
  "sacred valley tuwa": {
    "ro": "sacred valley tuwa",
    "ur": "طوى",
    "en": "Sacred Place Sacred Valley Tuwa",
    "alt": [],
    "cat": "place"
  },
  "al-safa & al-marwah": {
    "ro": "al-safa & al-marwah",
    "ur": "الصفا والمروة",
    "en": "Sacred Place Al-Safa & Al-Marwah",
    "alt": [],
    "cat": "place"
  },
  "bakkah": {
    "ro": "bakkah",
    "ur": "بكة",
    "en": "Sacred Place Bakkah",
    "alt": [],
    "cat": "place"
  },
  "yathrib": {
    "ro": "yathrib",
    "ur": "يثرب",
    "en": "Sacred Place Yathrib",
    "alt": [],
    "cat": "place"
  },
  "babil (babylon)": {
    "ro": "babil (babylon)",
    "ur": "بابل",
    "en": "Sacred Place Babil (Babylon)",
    "alt": [],
    "cat": "place"
  },
  "iram (pillars)": {
    "ro": "iram (pillars)",
    "ur": "إرم",
    "en": "Sacred Place Iram (Pillars)",
    "alt": [],
    "cat": "place"
  },
  "al-ahqaf (sand dunes)": {
    "ro": "al-ahqaf (sand dunes)",
    "ur": "الأحقاف",
    "en": "Sacred Place Al-Ahqaf (Sand Dunes)",
    "alt": [],
    "cat": "place"
  },
  "mount judi": {
    "ro": "mount judi",
    "ur": "الجودي",
    "en": "Sacred Place Mount Judi",
    "alt": [],
    "cat": "place"
  },
  "badr": {
    "ro": "badr",
    "ur": "بدر",
    "en": "Sacred Place Badr",
    "alt": [],
    "cat": "place"
  },
  "hunayn": {
    "ro": "hunayn",
    "ur": "حنين",
    "en": "Sacred Place Hunayn",
    "alt": [],
    "cat": "place"
  },
  "al-masjid al-aqsa": {
    "ro": "al-masjid al-aqsa",
    "ur": "المسجد الأقصى",
    "en": "Sacred Place Al-Masjid al-Aqsa",
    "alt": [],
    "cat": "place"
  },
  "bani isra'il (children of israel)": {
    "ro": "bani isra'il (children of israel)",
    "ur": "بنو إسرائيل",
    "en": "Nation Bani Isra'il (Children of Israel)",
    "alt": [],
    "cat": "nation"
  },
  "thamud (people of salih)": {
    "ro": "thamud (people of salih)",
    "ur": "ثمود",
    "en": "Nation Thamud (People of Salih)",
    "alt": [],
    "cat": "nation"
  },
  "'ad (people of hud)": {
    "ro": "'ad (people of hud)",
    "ur": "عاد",
    "en": "Nation 'Ad (People of Hud)",
    "alt": [],
    "cat": "nation"
  },
  "madyan (people of shu'ayb)": {
    "ro": "madyan (people of shu'ayb)",
    "ur": "مدين",
    "en": "Nation Madyan (People of Shu'ayb)",
    "alt": [],
    "cat": "nation"
  },
  "ashab al-ayka (dwellers of the wood)": {
    "ro": "ashab al-ayka (dwellers of the wood)",
    "ur": "أصحاب الأيكة",
    "en": "Nation Ashab al-Ayka (Dwellers of the Wood)",
    "alt": [],
    "cat": "nation"
  },
  "yajuj & majuj (gog & magog)": {
    "ro": "yajuj & majuj (gog & magog)",
    "ur": "يأجوج ومأجوج",
    "en": "Nation Yajuj & Majuj (Gog & Magog)",
    "alt": [],
    "cat": "nation"
  },
  "ashab al-rass": {
    "ro": "ashab al-rass",
    "ur": "أصحاب الرس",
    "en": "Nation Ashab al-Rass",
    "alt": [],
    "cat": "nation"
  },
  "qawm tubba'": {
    "ro": "qawm tubba'",
    "ur": "قوم تبع",
    "en": "Nation Qawm Tubba'",
    "alt": [],
    "cat": "nation"
  },
  "al-rum (byzantines)": {
    "ro": "al-rum (byzantines)",
    "ur": "الروم",
    "en": "Nation Al-Rum (Byzantines)",
    "alt": [],
    "cat": "nation"
  },
  "ashab al-kahf (people of the cave)": {
    "ro": "ashab al-kahf (people of the cave)",
    "ur": "أصحاب الكهف",
    "en": "Nation Ashab al-Kahf (People of the Cave)",
    "alt": [],
    "cat": "nation"
  },
  "ashab al-ukhdud (people of the ditch)": {
    "ro": "ashab al-ukhdud (people of the ditch)",
    "ur": "أصحاب الأخدود",
    "en": "Nation Ashab al-Ukhdud (People of the Ditch)",
    "alt": [],
    "cat": "nation"
  },
  "fir'awn (pharaoh)": {
    "ro": "fir'awn (pharaoh)",
    "ur": "فرعون",
    "en": "Quranic Figure Fir'awn (Pharaoh)",
    "alt": [],
    "cat": "figure"
  },
  "maryam (mary)": {
    "ro": "maryam (mary)",
    "ur": "مريم",
    "en": "Quranic Figure Maryam (Mary)",
    "alt": [],
    "cat": "figure"
  },
  "iblis (satan)": {
    "ro": "iblis (satan)",
    "ur": "إبليس",
    "en": "Quranic Figure Iblis (Satan)",
    "alt": [],
    "cat": "figure"
  },
  "haman (pharaoh's vizier)": {
    "ro": "haman (pharaoh's vizier)",
    "ur": "هامان",
    "en": "Quranic Figure Haman (Pharaoh's Vizier)",
    "alt": [],
    "cat": "figure"
  },
  "qarun (korah)": {
    "ro": "qarun (korah)",
    "ur": "قارون",
    "en": "Quranic Figure Qarun (Korah)",
    "alt": [],
    "cat": "figure"
  },
  "al-samiri (the golden calf maker)": {
    "ro": "al-samiri (the golden calf maker)",
    "ur": "السامري",
    "en": "Quranic Figure Al-Samiri (The Golden Calf Maker)",
    "alt": [],
    "cat": "figure"
  },
  "jibril (gabriel)": {
    "ro": "jibril (gabriel)",
    "ur": "جبريل",
    "en": "Quranic Figure Jibril (Gabriel)",
    "alt": [],
    "cat": "figure"
  },
  "dhul-qarnayn": {
    "ro": "dhul-qarnayn",
    "ur": "ذو القرنين",
    "en": "Quranic Figure Dhul-Qarnayn",
    "alt": [],
    "cat": "figure"
  },
  "jalut (goliath)": {
    "ro": "jalut (goliath)",
    "ur": "جالوت",
    "en": "Quranic Figure Jalut (Goliath)",
    "alt": [],
    "cat": "figure"
  },
  "harut & marut": {
    "ro": "harut & marut",
    "ur": "هاروت وماروت",
    "en": "Quranic Figure Harut & Marut",
    "alt": [],
    "cat": "figure"
  },
  "luqman al-hakim": {
    "ro": "luqman al-hakim",
    "ur": "لقمان",
    "en": "Quranic Figure Luqman al-Hakim",
    "alt": [],
    "cat": "figure"
  },
  "talut (king saul)": {
    "ro": "talut (king saul)",
    "ur": "طالوت",
    "en": "Quranic Figure Talut (King Saul)",
    "alt": [],
    "cat": "figure"
  },
  "mika'il (michael)": {
    "ro": "mika'il (michael)",
    "ur": "ميكائيل",
    "en": "Quranic Figure Mika'il (Michael)",
    "alt": [],
    "cat": "figure"
  },
  "malik (guardian of hell)": {
    "ro": "malik (guardian of hell)",
    "ur": "مالك",
    "en": "Quranic Figure Malik (Guardian of Hell)",
    "alt": [],
    "cat": "figure"
  },
  "zayd ibn harithah": {
    "ro": "zayd ibn harithah",
    "ur": "زيد",
    "en": "Quranic Figure Zayd ibn Harithah",
    "alt": [],
    "cat": "figure"
  },
  "abu lahab": {
    "ro": "abu lahab",
    "ur": "أبو لهب",
    "en": "Quranic Figure Abu Lahab",
    "alt": [],
    "cat": "figure"
  },
  "'uzayr (ezra)": {
    "ro": "'uzayr (ezra)",
    "ur": "عزير",
    "en": "Quranic Figure 'Uzayr (Ezra)",
    "alt": [],
    "cat": "figure"
  },
  "al fatihah": {
    "ro": "al fatihah",
    "ur": "اَلْفَاتِحَة",
    "en": "Surah Al Fatihah ()",
    "alt": [],
    "cat": "surah"
  },
  "al baqarah": {
    "ro": "al baqarah",
    "ur": "اَلْبَقَرَة",
    "en": "Surah Al Baqarah ()",
    "alt": [],
    "cat": "surah"
  },
  "al imran": {
    "ro": "al imran",
    "ur": "اٰلِ عِمْرَان",
    "en": "Surah Al Imran ()",
    "alt": [],
    "cat": "surah"
  },
  "an nisa": {
    "ro": "an nisa",
    "ur": "اَلنِّسَآء",
    "en": "Surah An Nisa ()",
    "alt": [],
    "cat": "surah"
  },
  "al maidah": {
    "ro": "al maidah",
    "ur": "اَلْمَـآئِدَة",
    "en": "Surah Al Maidah ()",
    "alt": [],
    "cat": "surah"
  },
  "al anam": {
    "ro": "al anam",
    "ur": "اَلْاَ نْعَام",
    "en": "Surah Al Anam ()",
    "alt": [],
    "cat": "surah"
  },
  "al araf": {
    "ro": "al araf",
    "ur": "اَلْاَعْرَاف",
    "en": "Surah Al Araf ()",
    "alt": [],
    "cat": "surah"
  },
  "al anfal": {
    "ro": "al anfal",
    "ur": "اَلْاَ نْفَال",
    "en": "Surah Al Anfal ()",
    "alt": [],
    "cat": "surah"
  },
  "at taubah": {
    "ro": "at taubah",
    "ur": "اَلتَّوْبَة",
    "en": "Surah At Taubah ()",
    "alt": [],
    "cat": "surah"
  },
  "ar rad": {
    "ro": "ar rad",
    "ur": "اَلرَّعْد",
    "en": "Surah Ar Rad ()",
    "alt": [],
    "cat": "surah"
  },
  "al hijr": {
    "ro": "al hijr",
    "ur": "اَلْحِجْر",
    "en": "Surah Al Hijr ()",
    "alt": [],
    "cat": "surah"
  },
  "an nahl": {
    "ro": "an nahl",
    "ur": "اَلنَّحْل",
    "en": "Surah An Nahl ()",
    "alt": [],
    "cat": "surah"
  },
  "al isra": {
    "ro": "al isra",
    "ur": "بَنِیْٓ اِسْرَآءِیْل (اَلْاَسْرَاء)",
    "en": "Surah Al Isra ()",
    "alt": [],
    "cat": "surah"
  },
  "al kahf": {
    "ro": "al kahf",
    "ur": "اَلْـكَهْف",
    "en": "Surah Al Kahf ()",
    "alt": [],
    "cat": "surah"
  },
  "maryam": {
    "ro": "maryam",
    "ur": "مَرْيَم",
    "en": "Surah Maryam ()",
    "alt": [],
    "cat": "surah"
  },
  "taha": {
    "ro": "taha",
    "ur": "طٰهٰ",
    "en": "Surah Taha ()",
    "alt": [],
    "cat": "surah"
  },
  "al anbya": {
    "ro": "al anbya",
    "ur": "اَلْاَ نْبِيَآء",
    "en": "Surah Al anbya ()",
    "alt": [],
    "cat": "surah"
  },
  "al hajj": {
    "ro": "al hajj",
    "ur": "اَلْحَجّ",
    "en": "Surah Al Hajj ()",
    "alt": [],
    "cat": "surah"
  },
  "al muminun": {
    "ro": "al muminun",
    "ur": "اَلْمُؤْمِنُوْن",
    "en": "Surah Al Muminun ()",
    "alt": [],
    "cat": "surah"
  },
  "an noor": {
    "ro": "an noor",
    "ur": "اَلنُّوْر",
    "en": "Surah An Noor ()",
    "alt": [],
    "cat": "surah"
  },
  "al furqan": {
    "ro": "al furqan",
    "ur": "اَلْفُرْقَان",
    "en": "Surah Al Furqan ()",
    "alt": [],
    "cat": "surah"
  },
  "ash shuara": {
    "ro": "ash shuara",
    "ur": "اَلشُّـعَرَاء",
    "en": "Surah ash shuara ()",
    "alt": [],
    "cat": "surah"
  },
  "an naml": {
    "ro": "an naml",
    "ur": "اَلنَّمْل",
    "en": "Surah An Naml ()",
    "alt": [],
    "cat": "surah"
  },
  "al qasas": {
    "ro": "al qasas",
    "ur": "اَلْقَصَص",
    "en": "Surah Al Qasas ()",
    "alt": [],
    "cat": "surah"
  },
  "al ankabut": {
    "ro": "al ankabut",
    "ur": "اَلْعَنْـكَبُوْت",
    "en": "Surah Al Ankabut ()",
    "alt": [],
    "cat": "surah"
  },
  "ar rum": {
    "ro": "ar rum",
    "ur": "اَلرُّوْم",
    "en": "Surah Ar Rum ()",
    "alt": [],
    "cat": "surah"
  },
  "luqman": {
    "ro": "luqman",
    "ur": "لُقْمٰن",
    "en": "Surah Luqman ()",
    "alt": [],
    "cat": "surah"
  },
  "as sajda": {
    "ro": "as sajda",
    "ur": "اَلسَّجْدَة",
    "en": "Surah As Sajda ()",
    "alt": [],
    "cat": "surah"
  },
  "al ahzab": {
    "ro": "al ahzab",
    "ur": "اَلْاَحْزَاب",
    "en": "Surah Al Ahzab ()",
    "alt": [],
    "cat": "surah"
  },
  "sabah": {
    "ro": "sabah",
    "ur": "سَبَا",
    "en": "Surah Sabah ()",
    "alt": [],
    "cat": "surah"
  },
  "fatir": {
    "ro": "fatir",
    "ur": "اَلْفَاطِر",
    "en": "Surah Fatir ()",
    "alt": [],
    "cat": "surah"
  },
  "yasin": {
    "ro": "yasin",
    "ur": "يـٰسٓ",
    "en": "Surah Yasin ()",
    "alt": [],
    "cat": "surah"
  },
  "as saffat": {
    "ro": "as saffat",
    "ur": "اَلصّٰٓفّٰت",
    "en": "Surah As Saffat ()",
    "alt": [],
    "cat": "surah"
  },
  "sad": {
    "ro": "sad",
    "ur": "صٓ",
    "en": "Surah Sad ()",
    "alt": [],
    "cat": "surah"
  },
  "az zumar": {
    "ro": "az zumar",
    "ur": "اَلزُّمَر",
    "en": "Surah Az Zumar ()",
    "alt": [],
    "cat": "surah"
  },
  "al momin": {
    "ro": "al momin",
    "ur": "اَلْمُؤْمِن (اَلْغَافِر)",
    "en": "Surah Al Momin ()",
    "alt": [],
    "cat": "surah"
  },
  "fussilat": {
    "ro": "fussilat",
    "ur": "حٰمٓ اَلسَّجْدَۃ (فُصِّلَت)",
    "en": "Surah Fussilat ()",
    "alt": [],
    "cat": "surah"
  },
  "ash shura": {
    "ro": "ash shura",
    "ur": "اَلشُّوْرٰی",
    "en": "Surah Ash Shura ()",
    "alt": [],
    "cat": "surah"
  },
  "az zukhruf": {
    "ro": "az zukhruf",
    "ur": "اَلزُّخْرُف",
    "en": "Surah Az Zukhruf ()",
    "alt": [],
    "cat": "surah"
  },
  "ad dukhan": {
    "ro": "ad dukhan",
    "ur": "اَلدُّخَان",
    "en": "Surah Ad Dukhan ()",
    "alt": [],
    "cat": "surah"
  },
  "al jathiyah": {
    "ro": "al jathiyah",
    "ur": "اَلْجَاثِيَة",
    "en": "Surah Al Jathiyah ()",
    "alt": [],
    "cat": "surah"
  },
  "al ahqaf": {
    "ro": "al ahqaf",
    "ur": "اَلْاَحْقَاف",
    "en": "Surah Al Ahqaf ()",
    "alt": [],
    "cat": "surah"
  },
  "al fath": {
    "ro": "al fath",
    "ur": "اَلْفَتْح",
    "en": "Surah Al Fath ()",
    "alt": [],
    "cat": "surah"
  },
  "al hujurat": {
    "ro": "al hujurat",
    "ur": "اَلْحُجُرٰت",
    "en": "Surah Al Hujurat ()",
    "alt": [],
    "cat": "surah"
  },
  "qaf": {
    "ro": "qaf",
    "ur": "قٓ",
    "en": "Surah Qaf ()",
    "alt": [],
    "cat": "surah"
  },
  "az zariyat": {
    "ro": "az zariyat",
    "ur": "اَلذّٰرِيـٰت",
    "en": "Surah Az Zariyat ()",
    "alt": [],
    "cat": "surah"
  },
  "at tur": {
    "ro": "at tur",
    "ur": "اَلطُّوْر",
    "en": "Surah At Tur ()",
    "alt": [],
    "cat": "surah"
  },
  "an najm": {
    "ro": "an najm",
    "ur": "اَلنَّجْم",
    "en": "Surah An Najm ()",
    "alt": [],
    "cat": "surah"
  },
  "al qamar": {
    "ro": "al qamar",
    "ur": "اَلْقَمَر",
    "en": "Surah Al Qamar ()",
    "alt": [],
    "cat": "surah"
  },
  "ar rahman": {
    "ro": "ar rahman",
    "ur": "اَلرَّحْمٰن",
    "en": "Surah Ar Rahman ()",
    "alt": [],
    "cat": "surah"
  },
  "al waqiah": {
    "ro": "al waqiah",
    "ur": "اَلْوَاقِعَة",
    "en": "Surah Al Waqiah ()",
    "alt": [],
    "cat": "surah"
  },
  "hadid": {
    "ro": "hadid",
    "ur": "اَلْحَدِيْد",
    "en": "Surah Hadid ()",
    "alt": [],
    "cat": "surah"
  },
  "al mujadilah": {
    "ro": "al mujadilah",
    "ur": "اَلْمُجَادَلَة",
    "en": "Surah Al Mujadilah ()",
    "alt": [],
    "cat": "surah"
  },
  "al hashr": {
    "ro": "al hashr",
    "ur": "اَلْحَشْر",
    "en": "Surah Al Hashr ()",
    "alt": [],
    "cat": "surah"
  },
  "al mumtahanah": {
    "ro": "al mumtahanah",
    "ur": "اَلْمُمْتَحِنَة",
    "en": "Surah Al Mumtahanah ()",
    "alt": [],
    "cat": "surah"
  },
  "as saf": {
    "ro": "as saf",
    "ur": "اَلصَّفّ",
    "en": "Surah As Saf ()",
    "alt": [],
    "cat": "surah"
  },
  "al jumuah": {
    "ro": "al jumuah",
    "ur": "اَلْجُمُعَة",
    "en": "Surah Al Jumuah ()",
    "alt": [],
    "cat": "surah"
  },
  "al munafiqun": {
    "ro": "al munafiqun",
    "ur": "اَلْمُنٰفِقُوْن",
    "en": "Surah Al Munafiqun ()",
    "alt": [],
    "cat": "surah"
  },
  "at taghabun": {
    "ro": "at taghabun",
    "ur": "اَلتَّغَابُن",
    "en": "Surah At Taghabun ()",
    "alt": [],
    "cat": "surah"
  },
  "at talaq": {
    "ro": "at talaq",
    "ur": "اَلطَّلَاق",
    "en": "Surah At Talaq ()",
    "alt": [],
    "cat": "surah"
  },
  "at tahrim": {
    "ro": "at tahrim",
    "ur": "اَلتَّحْرِيْم",
    "en": "Surah At Tahrim ()",
    "alt": [],
    "cat": "surah"
  },
  "al mulk": {
    "ro": "al mulk",
    "ur": "اَلْمُلْك",
    "en": "Surah Al Mulk ()",
    "alt": [],
    "cat": "surah"
  },
  "al qalam": {
    "ro": "al qalam",
    "ur": "اَلْقَلَم",
    "en": "Surah Al Qalam ()",
    "alt": [],
    "cat": "surah"
  },
  "al haqqah": {
    "ro": "al haqqah",
    "ur": "اَلْحَآ قَّة",
    "en": "Surah Al Haqqah ()",
    "alt": [],
    "cat": "surah"
  },
  "al maarij": {
    "ro": "al maarij",
    "ur": "اَلْمَعَارِ ج",
    "en": "Surah Al Maarij ()",
    "alt": [],
    "cat": "surah"
  },
  "al jin": {
    "ro": "al jin",
    "ur": "اَلْجِنّ",
    "en": "Surah Al Jin ()",
    "alt": [],
    "cat": "surah"
  },
  "al muzzammil": {
    "ro": "al muzzammil",
    "ur": "اَلْمُزَّمِّل",
    "en": "Surah Al Muzzammil ()",
    "alt": [],
    "cat": "surah"
  },
  "al mudassir": {
    "ro": "al mudassir",
    "ur": "اَلْمُدَّثِّر",
    "en": "Surah Al Mudassir ()",
    "alt": [],
    "cat": "surah"
  },
  "al qiyamah": {
    "ro": "al qiyamah",
    "ur": "اَلْقِيَامَة",
    "en": "Surah Al Qiyamah ()",
    "alt": [],
    "cat": "surah"
  },
  "al insan": {
    "ro": "al insan",
    "ur": "اَلدَّهْر (اَلْاِنْسَان)",
    "en": "Surah Al Insan ()",
    "alt": [],
    "cat": "surah"
  },
  "al mursalat": {
    "ro": "al mursalat",
    "ur": "اَلْمُرْسَلٰت",
    "en": "Surah Al Mursalat ()",
    "alt": [],
    "cat": "surah"
  },
  "an naba": {
    "ro": "an naba",
    "ur": "اَلنَّبَا",
    "en": "Surah An Naba ()",
    "alt": [],
    "cat": "surah"
  },
  "an naziat": {
    "ro": "an naziat",
    "ur": "اَلنَّازِعَات",
    "en": "Surah An Naziat ()",
    "alt": [],
    "cat": "surah"
  },
  "abasa": {
    "ro": "abasa",
    "ur": "عَبَس",
    "en": "Surah Abasa ()",
    "alt": [],
    "cat": "surah"
  },
  "at takwir": {
    "ro": "at takwir",
    "ur": "اَلتَّكْوِيْر",
    "en": "Surah At Takwir ()",
    "alt": [],
    "cat": "surah"
  },
  "al infitar": {
    "ro": "al infitar",
    "ur": "اَلْاِنْفِطَار",
    "en": "Surah Al Infitar ()",
    "alt": [],
    "cat": "surah"
  },
  "al mutaffifin": {
    "ro": "al mutaffifin",
    "ur": "اَلْمُطَفِّفِيْن",
    "en": "Surah Al Mutaffifin ()",
    "alt": [],
    "cat": "surah"
  },
  "al inshiqaq": {
    "ro": "al inshiqaq",
    "ur": "اَلْاِنْشِقَاق",
    "en": "Surah Al Inshiqaq ()",
    "alt": [],
    "cat": "surah"
  },
  "al buruj": {
    "ro": "al buruj",
    "ur": "اَلْبُرُوْج",
    "en": "Surah Al Buruj ()",
    "alt": [],
    "cat": "surah"
  },
  "at tariq": {
    "ro": "at tariq",
    "ur": "اَلطَّارِق",
    "en": "Surah At Tariq ()",
    "alt": [],
    "cat": "surah"
  },
  "al ala": {
    "ro": "al ala",
    "ur": "اَلْاَعْلٰی",
    "en": "Surah Al Ala ()",
    "alt": [],
    "cat": "surah"
  },
  "al ghashiyah": {
    "ro": "al ghashiyah",
    "ur": "اَلْغَاشِيَة",
    "en": "Surah Al Ghashiyah ()",
    "alt": [],
    "cat": "surah"
  },
  "al fajr": {
    "ro": "al fajr",
    "ur": "اَلْفَجْر",
    "en": "Surah Al Fajr ()",
    "alt": [],
    "cat": "surah"
  },
  "al balad": {
    "ro": "al balad",
    "ur": "اَلْبَـلَد",
    "en": "Surah Al Balad ()",
    "alt": [],
    "cat": "surah"
  },
  "ash shams": {
    "ro": "ash shams",
    "ur": "اَلشَّمْس",
    "en": "Surah Ash Shams ()",
    "alt": [],
    "cat": "surah"
  },
  "al lail": {
    "ro": "al lail",
    "ur": "اَلَّيْل",
    "en": "Surah Al Lail ()",
    "alt": [],
    "cat": "surah"
  },
  "ad duha": {
    "ro": "ad duha",
    "ur": "اَلْضُّحٰی",
    "en": "Surah Ad Duha ()",
    "alt": [],
    "cat": "surah"
  },
  "alam nashrah": {
    "ro": "alam nashrah",
    "ur": "اَلَمْ نَشْرَ ح",
    "en": "Surah Alam Nashrah ()",
    "alt": [],
    "cat": "surah"
  },
  "at tin": {
    "ro": "at tin",
    "ur": "اَلتِّیْن",
    "en": "Surah At Tin ()",
    "alt": [],
    "cat": "surah"
  },
  "al alaq": {
    "ro": "al alaq",
    "ur": "اَلْعَلَق",
    "en": "Surah Al Alaq ()",
    "alt": [],
    "cat": "surah"
  },
  "al qadr": {
    "ro": "al qadr",
    "ur": "اَلْقَدَر",
    "en": "Surah Al Qadr ()",
    "alt": [],
    "cat": "surah"
  },
  "al baiyinah": {
    "ro": "al baiyinah",
    "ur": "اَلْبَيِّنَة",
    "en": "Surah Al Baiyinah ()",
    "alt": [],
    "cat": "surah"
  },
  "az zilzal": {
    "ro": "az zilzal",
    "ur": "اَلزِّلْزَال",
    "en": "Surah Az Zilzal ()",
    "alt": [],
    "cat": "surah"
  },
  "al adiyat": {
    "ro": "al adiyat",
    "ur": "اَلْعٰدِيٰت",
    "en": "Surah Al Adiyat ()",
    "alt": [],
    "cat": "surah"
  },
  "al qariah": {
    "ro": "al qariah",
    "ur": "اَلْقَارِعَة",
    "en": "Surah Al Qariah ()",
    "alt": [],
    "cat": "surah"
  },
  "at takasur": {
    "ro": "at takasur",
    "ur": "اَلتَّكَاثُر",
    "en": "Surah At Takasur ()",
    "alt": [],
    "cat": "surah"
  },
  "al asr": {
    "ro": "al asr",
    "ur": "اَلْعَصْر",
    "en": "Surah Al Asr ()",
    "alt": [],
    "cat": "surah"
  },
  "al humazah": {
    "ro": "al humazah",
    "ur": "اَلْهُمَزَة",
    "en": "Surah Al Humazah ()",
    "alt": [],
    "cat": "surah"
  },
  "al fil": {
    "ro": "al fil",
    "ur": "اَلْفِيْل",
    "en": "Surah Al Fil ()",
    "alt": [],
    "cat": "surah"
  },
  "quraish": {
    "ro": "quraish",
    "ur": "قُـرَيْش",
    "en": "Surah Quraish ()",
    "alt": [],
    "cat": "surah"
  },
  "al maun": {
    "ro": "al maun",
    "ur": "اَلْمَاعُوْن",
    "en": "Surah Al Maun ()",
    "alt": [],
    "cat": "surah"
  },
  "al kausar": {
    "ro": "al kausar",
    "ur": "اَلْـكَوْثَر",
    "en": "Surah Al Kausar ()",
    "alt": [],
    "cat": "surah"
  },
  "al kafirun": {
    "ro": "al kafirun",
    "ur": "اَلْكَافِرُوْن",
    "en": "Surah Al Kafirun ()",
    "alt": [],
    "cat": "surah"
  },
  "an nasr": {
    "ro": "an nasr",
    "ur": "اَلنَّصْر",
    "en": "Surah An Nasr ()",
    "alt": [],
    "cat": "surah"
  },
  "al lahab": {
    "ro": "al lahab",
    "ur": "اَللَّھَب",
    "en": "Surah Al Lahab ()",
    "alt": [],
    "cat": "surah"
  },
  "al ikhlas": {
    "ro": "al ikhlas",
    "ur": "اَلْاِخْلَاص",
    "en": "Surah Al Ikhlas ()",
    "alt": [],
    "cat": "surah"
  },
  "al falaq": {
    "ro": "al falaq",
    "ur": "اَلْفَلَق",
    "en": "Surah Al Falaq ()",
    "alt": [],
    "cat": "surah"
  },
  "an nas": {
    "ro": "an nas",
    "ur": "اَلنَّاس",
    "en": "Surah An Nas ()",
    "alt": [],
    "cat": "surah"
  },
  "alh": {
    "ro": "alh",
    "ur": "اله",
    "en": "Deity / To worship / God",
    "alt": [],
    "cat": "root"
  },
  "mabood": {
    "ro": "mabood",
    "ur": "اله",
    "en": "Deity / To worship / God",
    "alt": [],
    "cat": "root"
  },
  "ibadat karna": {
    "ro": "ibadat karna",
    "ur": "اله",
    "en": "Worship / Slave / Servant",
    "alt": [],
    "cat": "root"
  },
  "allah ta'ala": {
    "ro": "allah ta'ala",
    "ur": "اله",
    "en": "Deity / To worship / God",
    "alt": [],
    "cat": "root"
  },
  "qwl": {
    "ro": "qwl",
    "ur": "قول",
    "en": "To say / speak / utter",
    "alt": [],
    "cat": "root"
  },
  "farmana": {
    "ro": "farmana",
    "ur": "قول",
    "en": "To say / speak / utter",
    "alt": [],
    "cat": "root"
  },
  "baat karna": {
    "ro": "baat karna",
    "ur": "قول",
    "en": "To say / speak / utter",
    "alt": [],
    "cat": "root"
  },
  "kwn": {
    "ro": "kwn",
    "ur": "كون",
    "en": "To be / exist / happen",
    "alt": [],
    "cat": "root"
  },
  "wujood mein aana": {
    "ro": "wujood mein aana",
    "ur": "كون",
    "en": "To be / exist / happen",
    "alt": [],
    "cat": "root"
  },
  "rbb": {
    "ro": "rbb",
    "ur": "ربب",
    "en": "Lord / Nurturer / Sustainer",
    "alt": [],
    "cat": "root"
  },
  "palne wala": {
    "ro": "palne wala",
    "ur": "ربب",
    "en": "Lord / Nurturer / Sustainer",
    "alt": [],
    "cat": "root"
  },
  "maalik": {
    "ro": "maalik",
    "ur": "ربب",
    "en": "King / Dominion / Possession",
    "alt": [],
    "cat": "root"
  },
  "amn": {
    "ro": "amn",
    "ur": "امن",
    "en": "Faith / Safety / Belief",
    "alt": [],
    "cat": "root"
  },
  "imaan lana": {
    "ro": "imaan lana",
    "ur": "امن",
    "en": "Faith / Safety / Belief",
    "alt": [],
    "cat": "root"
  },
  "aman pana": {
    "ro": "aman pana",
    "ur": "امن",
    "en": "Faith / Safety / Belief",
    "alt": [],
    "cat": "root"
  },
  "yaqeen": {
    "ro": "yaqeen",
    "ur": "امن",
    "en": "Faith / Safety / Belief",
    "alt": [],
    "cat": "root"
  },
  "elm": {
    "ro": "elm",
    "ur": "علم",
    "en": "Knowledge / To know / learn",
    "alt": [],
    "cat": "root"
  },
  "janna": {
    "ro": "janna",
    "ur": "علم",
    "en": "Knowledge / To know / learn",
    "alt": [],
    "cat": "root"
  },
  "maloom karna": {
    "ro": "maloom karna",
    "ur": "علم",
    "en": "Knowledge / To know / learn",
    "alt": [],
    "cat": "root"
  },
  "qwm": {
    "ro": "qwm",
    "ur": "قوم",
    "en": "To stand / People / Community",
    "alt": [],
    "cat": "root"
  },
  "khada hona": {
    "ro": "khada hona",
    "ur": "قوم",
    "en": "To stand / People / Community",
    "alt": [],
    "cat": "root"
  },
  "giroh": {
    "ro": "giroh",
    "ur": "قوم",
    "en": "To stand / People / Community",
    "alt": [],
    "cat": "root"
  },
  "aty": {
    "ro": "aty",
    "ur": "اتي",
    "en": "To come / bring / grant",
    "alt": [],
    "cat": "root"
  },
  "lana": {
    "ro": "lana",
    "ur": "اتي",
    "en": "To come / bring / grant",
    "alt": [],
    "cat": "root"
  },
  "ata farmana": {
    "ro": "ata farmana",
    "ur": "اتي",
    "en": "To come / bring / grant",
    "alt": [],
    "cat": "root"
  },
  "kfr": {
    "ro": "kfr",
    "ur": "كفر",
    "en": "Disbelief / To conceal / deny",
    "alt": [],
    "cat": "root"
  },
  "kufr karna": {
    "ro": "kufr karna",
    "ur": "كفر",
    "en": "Disbelief / To conceal / deny",
    "alt": [],
    "cat": "root"
  },
  "inkar karna": {
    "ro": "inkar karna",
    "ur": "كفر",
    "en": "Disbelief / To conceal / deny",
    "alt": [],
    "cat": "root"
  },
  "chhupana": {
    "ro": "chhupana",
    "ur": "كفر",
    "en": "Concealment / Paradise / Garden",
    "alt": [],
    "cat": "root"
  },
  "byn": {
    "ro": "byn",
    "ur": "بين",
    "en": "Root: ب - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "maddah": {
    "ro": "maddah",
    "ur": "بين",
    "en": "Root: ب - ر - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "$ya": {
    "ro": "$ya",
    "ur": "شيا",
    "en": "Root: ش - ي - ا",
    "alt": [],
    "cat": "root"
  },
  "rsl": {
    "ro": "rsl",
    "ur": "رسل",
    "en": "To send / Messenger / Message",
    "alt": [],
    "cat": "root"
  },
  "paighambar": {
    "ro": "paighambar",
    "ur": "رسل",
    "en": "To send / Messenger / Message",
    "alt": [],
    "cat": "root"
  },
  "risalat": {
    "ro": "risalat",
    "ur": "رسل",
    "en": "To send / Messenger / Message",
    "alt": [],
    "cat": "root"
  },
  "ard": {
    "ro": "ard",
    "ur": "ارض",
    "en": "Earth / Land / Ground",
    "alt": [],
    "cat": "root"
  },
  "dharti": {
    "ro": "dharti",
    "ur": "ارض",
    "en": "Earth / Land / Ground",
    "alt": [],
    "cat": "root"
  },
  "ywm": {
    "ro": "ywm",
    "ur": "يوم",
    "en": "Day / Era / Time",
    "alt": [],
    "cat": "root"
  },
  "roz": {
    "ro": "roz",
    "ur": "يوم",
    "en": "Day / Era / Time",
    "alt": [],
    "cat": "root"
  },
  "qayamat ka roz": {
    "ro": "qayamat ka roz",
    "ur": "يوم",
    "en": "Day / Era / Time",
    "alt": [],
    "cat": "root"
  },
  "ayy": {
    "ro": "ayy",
    "ur": "ايي",
    "en": "Root: ا - ي - ي",
    "alt": [],
    "cat": "root"
  },
  "smw": {
    "ro": "smw",
    "ur": "سمو",
    "en": "Sky / Heaven / Elevation",
    "alt": [],
    "cat": "root"
  },
  "bulandi": {
    "ro": "bulandi",
    "ur": "سمو",
    "en": "Sky / Heaven / Elevation",
    "alt": [],
    "cat": "root"
  },
  "kll": {
    "ro": "kll",
    "ur": "كلل",
    "en": "Root: ك - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "e*b": {
    "ro": "e*b",
    "ur": "عذب",
    "en": "Punishment / Torment / Pain",
    "alt": [],
    "cat": "root"
  },
  "azaab dena": {
    "ro": "azaab dena",
    "ur": "عذب",
    "en": "Punishment / Torment / Pain",
    "alt": [],
    "cat": "root"
  },
  "eml": {
    "ro": "eml",
    "ur": "عمل",
    "en": "Deed / Action / To work",
    "alt": [],
    "cat": "root"
  },
  "amal karna": {
    "ro": "amal karna",
    "ur": "عمل",
    "en": "Deed / Action / To work",
    "alt": [],
    "cat": "root"
  },
  "kaam": {
    "ro": "kaam",
    "ur": "عمل",
    "en": "Deed / Action / To work",
    "alt": [],
    "cat": "root"
  },
  "neki ya badi": {
    "ro": "neki ya badi",
    "ur": "عمل",
    "en": "Deed / Action / To work",
    "alt": [],
    "cat": "root"
  },
  "jel": {
    "ro": "jel",
    "ur": "جعل",
    "en": "To make / appoint / place",
    "alt": [],
    "cat": "root"
  },
  "banana": {
    "ro": "banana",
    "ur": "جعل",
    "en": "To make / appoint / place",
    "alt": [],
    "cat": "root"
  },
  "muqarrar karna": {
    "ro": "muqarrar karna",
    "ur": "جعل",
    "en": "To make / appoint / place",
    "alt": [],
    "cat": "root"
  },
  "rhm": {
    "ro": "rhm",
    "ur": "رحم",
    "en": "Mercy / Compassion / Grace",
    "alt": [],
    "cat": "root"
  },
  "raham karna": {
    "ro": "raham karna",
    "ur": "رحم",
    "en": "Mercy / Compassion / Grace",
    "alt": [],
    "cat": "root"
  },
  "meharbani": {
    "ro": "meharbani",
    "ur": "رحم",
    "en": "Grace / Bounty / Superiority",
    "alt": [],
    "cat": "root"
  },
  "reham": {
    "ro": "reham",
    "ur": "رحم",
    "en": "Mercy / Compassion / Grace",
    "alt": [],
    "cat": "root"
  },
  "ray": {
    "ro": "ray",
    "ur": "راي",
    "en": "To see / perceive / look",
    "alt": [],
    "cat": "root"
  },
  "nazr aana": {
    "ro": "nazr aana",
    "ur": "راي",
    "en": "To see / perceive / look",
    "alt": [],
    "cat": "root"
  },
  "ktb": {
    "ro": "ktb",
    "ur": "كتب",
    "en": "Writing / Book / To decree",
    "alt": [],
    "cat": "root"
  },
  "farz karna": {
    "ro": "farz karna",
    "ur": "كتب",
    "en": "Writing / Book / To decree",
    "alt": [],
    "cat": "root"
  },
  "hdy": {
    "ro": "hdy",
    "ur": "هدي",
    "en": "Guidance / To guide",
    "alt": [],
    "cat": "root"
  },
  "hidayat dena": {
    "ro": "hidayat dena",
    "ur": "هدي",
    "en": "Guidance / To guide",
    "alt": [],
    "cat": "root"
  },
  "rahnumai": {
    "ro": "rahnumai",
    "ur": "هدي",
    "en": "Guidance / To guide",
    "alt": [],
    "cat": "root"
  },
  "zlm": {
    "ro": "zlm",
    "ur": "ظلم",
    "en": "Darkness / Injustice / Wrongdoing",
    "alt": [],
    "cat": "root"
  },
  "andhera": {
    "ro": "andhera",
    "ur": "ظلم",
    "en": "Darkness / Injustice / Wrongdoing",
    "alt": [],
    "cat": "root"
  },
  "nainsafi": {
    "ro": "nainsafi",
    "ur": "ظلم",
    "en": "Darkness / Injustice / Wrongdoing",
    "alt": [],
    "cat": "root"
  },
  "nfs": {
    "ro": "nfs",
    "ur": "نفس",
    "en": "Soul / Self / Breath",
    "alt": [],
    "cat": "root"
  },
  "nafs": {
    "ro": "nafs",
    "ur": "نفس",
    "en": "Soul / Self / Breath",
    "alt": [],
    "cat": "root"
  },
  "jaan": {
    "ro": "jaan",
    "ur": "نفس",
    "en": "Soul / Self / Breath",
    "alt": [],
    "cat": "root"
  },
  "zaat": {
    "ro": "zaat",
    "ur": "نفس",
    "en": "Soul / Self / Breath",
    "alt": [],
    "cat": "root"
  },
  "qbl": {
    "ro": "qbl",
    "ur": "قبل",
    "en": "Root: ق - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "nzl": {
    "ro": "nzl",
    "ur": "نزل",
    "en": "Root: ن - ز - ل",
    "alt": [],
    "cat": "root"
  },
  "*kr": {
    "ro": "*kr",
    "ur": "ذكر",
    "en": "Root: ذ - ك - ر",
    "alt": [],
    "cat": "root"
  },
  "hqq": {
    "ro": "hqq",
    "ur": "حقق",
    "en": "Truth / Right / Reality",
    "alt": [],
    "cat": "root"
  },
  "sacha faisla": {
    "ro": "sacha faisla",
    "ur": "حقق",
    "en": "Truth / Right / Reality",
    "alt": [],
    "cat": "root"
  },
  "k*b": {
    "ro": "k*b",
    "ur": "كذب",
    "en": "Lying / Falsehood / Denial",
    "alt": [],
    "cat": "root"
  },
  "jhoot bolna": {
    "ro": "jhoot bolna",
    "ur": "كذب",
    "en": "Lying / Falsehood / Denial",
    "alt": [],
    "cat": "root"
  },
  "jhutlana": {
    "ro": "jhutlana",
    "ur": "كذب",
    "en": "Lying / Falsehood / Denial",
    "alt": [],
    "cat": "root"
  },
  "jya": {
    "ro": "jya",
    "ur": "جيا",
    "en": "Root: ج - ي - ا",
    "alt": [],
    "cat": "root"
  },
  "ebd": {
    "ro": "ebd",
    "ur": "عبد",
    "en": "Worship / Slave / Servant",
    "alt": [],
    "cat": "root"
  },
  "banda": {
    "ro": "banda",
    "ur": "عبد",
    "en": "Worship / Slave / Servant",
    "alt": [],
    "cat": "root"
  },
  "ghulam": {
    "ro": "ghulam",
    "ur": "عبد",
    "en": "Worship / Slave / Servant",
    "alt": [],
    "cat": "root"
  },
  "ax*": {
    "ro": "ax*",
    "ur": "اخذ",
    "en": "Root: ا - خ - ذ",
    "alt": [],
    "cat": "root"
  },
  "xlq": {
    "ro": "xlq",
    "ur": "خلق",
    "en": "Creation / To create / shape",
    "alt": [],
    "cat": "root"
  },
  "paida karna": {
    "ro": "paida karna",
    "ur": "خلق",
    "en": "Creation / To create / shape",
    "alt": [],
    "cat": "root"
  },
  "takhleeq": {
    "ro": "takhleeq",
    "ur": "خلق",
    "en": "Creation / To create / shape",
    "alt": [],
    "cat": "root"
  },
  "khalq": {
    "ro": "khalq",
    "ur": "خلق",
    "en": "Creation / To create / shape",
    "alt": [],
    "cat": "root"
  },
  "wqy": {
    "ro": "wqy",
    "ur": "وقي",
    "en": "Root: و - ق - ي",
    "alt": [],
    "cat": "root"
  },
  "axr": {
    "ro": "axr",
    "ur": "اخر",
    "en": "Root: ا - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "amr": {
    "ro": "amr",
    "ur": "امر",
    "en": "Root: ا - م - ر",
    "alt": [],
    "cat": "root"
  },
  "nws": {
    "ro": "nws",
    "ur": "نوس",
    "en": "Root: ن - و - س",
    "alt": [],
    "cat": "root"
  },
  "bed": {
    "ro": "bed",
    "ur": "بعد",
    "en": "Root: ب - ع - د",
    "alt": [],
    "cat": "root"
  },
  "gfr": {
    "ro": "gfr",
    "ur": "غفر",
    "en": "Forgiveness / Covering sins",
    "alt": [],
    "cat": "root"
  },
  "bakhshna": {
    "ro": "bakhshna",
    "ur": "غفر",
    "en": "Forgiveness / Covering sins",
    "alt": [],
    "cat": "root"
  },
  "gunah maaf karna": {
    "ro": "gunah maaf karna",
    "ur": "غفر",
    "en": "Forgiveness / Covering sins",
    "alt": [],
    "cat": "root"
  },
  "wly": {
    "ro": "wly",
    "ur": "ولي",
    "en": "Protecting friend / Guardian",
    "alt": [],
    "cat": "root"
  },
  "madadgar": {
    "ro": "madadgar",
    "ur": "ولي",
    "en": "Protecting friend / Guardian",
    "alt": [],
    "cat": "root"
  },
  "sarparast": {
    "ro": "sarparast",
    "ur": "ولي",
    "en": "Protecting friend / Guardian",
    "alt": [],
    "cat": "root"
  },
  "dew": {
    "ro": "dew",
    "ur": "دعو",
    "en": "Root: د - ع - و",
    "alt": [],
    "cat": "root"
  },
  "hkm": {
    "ro": "hkm",
    "ur": "حكم",
    "en": "Wisdom / Judgment / Governance",
    "alt": [],
    "cat": "root"
  },
  "faisla karna": {
    "ro": "faisla karna",
    "ur": "حكم",
    "en": "Wisdom / Judgment / Governance",
    "alt": [],
    "cat": "root"
  },
  "hukum": {
    "ro": "hukum",
    "ur": "حكم",
    "en": "Wisdom / Judgment / Governance",
    "alt": [],
    "cat": "root"
  },
  "mlk": {
    "ro": "mlk",
    "ur": "ملك",
    "en": "King / Dominion / Possession",
    "alt": [],
    "cat": "root"
  },
  "badshah": {
    "ro": "badshah",
    "ur": "ملك",
    "en": "King / Dominion / Possession",
    "alt": [],
    "cat": "root"
  },
  "hukumat": {
    "ro": "hukumat",
    "ur": "ملك",
    "en": "King / Dominion / Possession",
    "alt": [],
    "cat": "root"
  },
  "jnn": {
    "ro": "jnn",
    "ur": "جنن",
    "en": "Concealment / Paradise / Garden",
    "alt": [],
    "cat": "root"
  },
  "baagh": {
    "ro": "baagh",
    "ur": "جنن",
    "en": "Concealment / Paradise / Garden",
    "alt": [],
    "cat": "root"
  },
  "end": {
    "ro": "end",
    "ur": "عند",
    "en": "Root: ع - ن - د",
    "alt": [],
    "cat": "root"
  },
  "xyr": {
    "ro": "xyr",
    "ur": "خير",
    "en": "Root: خ - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "nwr": {
    "ro": "nwr",
    "ur": "نور",
    "en": "Light / Illumination / Radiance",
    "alt": [],
    "cat": "root"
  },
  "noor": {
    "ro": "noor",
    "ur": "نور",
    "en": "Light / Illumination / Radiance",
    "alt": [],
    "cat": "root"
  },
  "roshni": {
    "ro": "roshni",
    "ur": "نور",
    "en": "Light / Illumination / Radiance",
    "alt": [],
    "cat": "root"
  },
  "ujala": {
    "ro": "ujala",
    "ur": "نور",
    "en": "Light / Illumination / Radiance",
    "alt": [],
    "cat": "root"
  },
  "hsn": {
    "ro": "hsn",
    "ur": "حسن",
    "en": "Beauty / Goodness / Excellence",
    "alt": [],
    "cat": "root"
  },
  "husn": {
    "ro": "husn",
    "ur": "حسن",
    "en": "Beauty / Goodness / Excellence",
    "alt": [],
    "cat": "root"
  },
  "bhalai": {
    "ro": "bhalai",
    "ur": "حسن",
    "en": "Beauty / Goodness / Excellence",
    "alt": [],
    "cat": "root"
  },
  "dll": {
    "ro": "dll",
    "ur": "ضلل",
    "en": "Root: ض - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "sme": {
    "ro": "sme",
    "ur": "سمع",
    "en": "Hearing / To listen",
    "alt": [],
    "cat": "root"
  },
  "tawajjoh dena": {
    "ro": "tawajjoh dena",
    "ur": "سمع",
    "en": "Hearing / To listen",
    "alt": [],
    "cat": "root"
  },
  "bny": {
    "ro": "bny",
    "ur": "بني",
    "en": "Root: ب - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "hyy": {
    "ro": "hyy",
    "ur": "حيي",
    "en": "Life / Living / Reviving",
    "alt": [],
    "cat": "root"
  },
  "zindagi": {
    "ro": "zindagi",
    "ur": "حيي",
    "en": "Life / Living / Reviving",
    "alt": [],
    "cat": "root"
  },
  "zinda karna": {
    "ro": "zinda karna",
    "ur": "حيي",
    "en": "Life / Living / Reviving",
    "alt": [],
    "cat": "root"
  },
  "hayaat": {
    "ro": "hayaat",
    "ur": "حيي",
    "en": "Life / Living / Reviving",
    "alt": [],
    "cat": "root"
  },
  "xrj": {
    "ro": "xrj",
    "ur": "خرج",
    "en": "Root: خ - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "slh": {
    "ro": "slh",
    "ur": "صلح",
    "en": "Root: ص - ل - ح",
    "alt": [],
    "cat": "root"
  },
  "sbl": {
    "ro": "sbl",
    "ur": "سبل",
    "en": "Root: س - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "tbe": {
    "ro": "tbe",
    "ur": "تبع",
    "en": "Root: ت - ب - ع",
    "alt": [],
    "cat": "root"
  },
  "awl": {
    "ro": "awl",
    "ur": "اول",
    "en": "Root: ا - و - ل",
    "alt": [],
    "cat": "root"
  },
  "qtl": {
    "ro": "qtl",
    "ur": "قتل",
    "en": "Root: ق - ت - ل",
    "alt": [],
    "cat": "root"
  },
  "mvl": {
    "ro": "mvl",
    "ur": "مثل",
    "en": "Likeness / Parable / Example",
    "alt": [],
    "cat": "root"
  },
  "misal": {
    "ro": "misal",
    "ur": "مثل",
    "en": "Likeness / Parable / Example",
    "alt": [],
    "cat": "root"
  },
  "misl": {
    "ro": "misl",
    "ur": "مثل",
    "en": "Likeness / Parable / Example",
    "alt": [],
    "cat": "root"
  },
  "namoona": {
    "ro": "namoona",
    "ur": "مثل",
    "en": "Likeness / Parable / Example",
    "alt": [],
    "cat": "root"
  },
  "qlb": {
    "ro": "qlb",
    "ur": "قلب",
    "en": "Heart / Turning / Conversion",
    "alt": [],
    "cat": "root"
  },
  "palatna": {
    "ro": "palatna",
    "ur": "قلب",
    "en": "Heart / Turning / Conversion",
    "alt": [],
    "cat": "root"
  },
  "qalb": {
    "ro": "qalb",
    "ur": "قلب",
    "en": "Heart / Turning / Conversion",
    "alt": [],
    "cat": "root"
  },
  "$rk": {
    "ro": "$rk",
    "ur": "شرك",
    "en": "Root: ش - ر - ك",
    "alt": [],
    "cat": "root"
  },
  "kvr": {
    "ro": "kvr",
    "ur": "كثر",
    "en": "Root: ك - ث - ر",
    "alt": [],
    "cat": "root"
  },
  "swa": {
    "ro": "swa",
    "ur": "سوا",
    "en": "Evil / Badness / Harm",
    "alt": [],
    "cat": "root"
  },
  "buraai": {
    "ro": "buraai",
    "ur": "سوا",
    "en": "Evil / Badness / Harm",
    "alt": [],
    "cat": "root"
  },
  "mwt": {
    "ro": "mwt",
    "ur": "موت",
    "en": "Death / Dying / Lifeless",
    "alt": [],
    "cat": "root"
  },
  "maut": {
    "ro": "maut",
    "ur": "موت",
    "en": "Death / Dying / Lifeless",
    "alt": [],
    "cat": "root"
  },
  "marna": {
    "ro": "marna",
    "ur": "موت",
    "en": "Death / Dying / Lifeless",
    "alt": [],
    "cat": "root"
  },
  "murda": {
    "ro": "murda",
    "ur": "موت",
    "en": "Death / Dying / Lifeless",
    "alt": [],
    "cat": "root"
  },
  "kbr": {
    "ro": "kbr",
    "ur": "كبر",
    "en": "Root: ك - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "$hd": {
    "ro": "$hd",
    "ur": "شهد",
    "en": "Witness / Presence / Testimony",
    "alt": [],
    "cat": "root"
  },
  "gawahi dena": {
    "ro": "gawahi dena",
    "ur": "شهد",
    "en": "Witness / Presence / Testimony",
    "alt": [],
    "cat": "root"
  },
  "hazir hona": {
    "ro": "hazir hona",
    "ur": "شهد",
    "en": "Witness / Presence / Testimony",
    "alt": [],
    "cat": "root"
  },
  "shahid": {
    "ro": "shahid",
    "ur": "شهد",
    "en": "Witness / Presence / Testimony",
    "alt": [],
    "cat": "root"
  },
  "nba": {
    "ro": "nba",
    "ur": "نبا",
    "en": "Root: ن - ب - ا",
    "alt": [],
    "cat": "root"
  },
  "nsr": {
    "ro": "nsr",
    "ur": "نصر",
    "en": "Help / Victory / Assistance",
    "alt": [],
    "cat": "root"
  },
  "madad karna": {
    "ro": "madad karna",
    "ur": "نصر",
    "en": "Help / Victory / Assistance",
    "alt": [],
    "cat": "root"
  },
  "nusrat": {
    "ro": "nusrat",
    "ur": "نصر",
    "en": "Help / Victory / Assistance",
    "alt": [],
    "cat": "root"
  },
  "jeet": {
    "ro": "jeet",
    "ur": "نصر",
    "en": "Help / Victory / Assistance",
    "alt": [],
    "cat": "root"
  },
  "sdq": {
    "ro": "sdq",
    "ur": "صدق",
    "en": "Truthfulness / Sincerity / Charity",
    "alt": [],
    "cat": "root"
  },
  "sadaqat": {
    "ro": "sadaqat",
    "ur": "صدق",
    "en": "Truthfulness / Sincerity / Charity",
    "alt": [],
    "cat": "root"
  },
  "sach bolna": {
    "ro": "sach bolna",
    "ur": "صدق",
    "en": "Truthfulness / Sincerity / Charity",
    "alt": [],
    "cat": "root"
  },
  "sadqah": {
    "ro": "sadqah",
    "ur": "صدق",
    "en": "Truthfulness / Sincerity / Charity",
    "alt": [],
    "cat": "root"
  },
  "gyr": {
    "ro": "gyr",
    "ur": "غير",
    "en": "Root: غ - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "wed": {
    "ro": "wed",
    "ur": "وعد",
    "en": "Promise / Warning / Threat",
    "alt": [],
    "cat": "root"
  },
  "waada karna": {
    "ro": "waada karna",
    "ur": "وعد",
    "en": "Promise / Warning / Threat",
    "alt": [],
    "cat": "root"
  },
  "wa'eed": {
    "ro": "wa'eed",
    "ur": "وعد",
    "en": "Promise / Warning / Threat",
    "alt": [],
    "cat": "root"
  },
  "bsr": {
    "ro": "bsr",
    "ur": "بصر",
    "en": "Seeing / Insight / Vision",
    "alt": [],
    "cat": "root"
  },
  "baseerat": {
    "ro": "baseerat",
    "ur": "بصر",
    "en": "Seeing / Insight / Vision",
    "alt": [],
    "cat": "root"
  },
  "nigah": {
    "ro": "nigah",
    "ur": "بصر",
    "en": "Seeing / Insight / Vision",
    "alt": [],
    "cat": "root"
  },
  "rwd": {
    "ro": "rwd",
    "ur": "رود",
    "en": "Root: ر - و - د",
    "alt": [],
    "cat": "root"
  },
  "lqy": {
    "ro": "lqy",
    "ur": "لقي",
    "en": "Root: ل - ق - ي",
    "alt": [],
    "cat": "root"
  },
  "dwn": {
    "ro": "dwn",
    "ur": "دون",
    "en": "Root: د - و - ن",
    "alt": [],
    "cat": "root"
  },
  "nem": {
    "ro": "nem",
    "ur": "نعم",
    "en": "Root: ن - ع - م",
    "alt": [],
    "cat": "root"
  },
  "slm": {
    "ro": "slm",
    "ur": "سلم",
    "en": "Peace / Submission / Safety",
    "alt": [],
    "cat": "root"
  },
  "salamati": {
    "ro": "salamati",
    "ur": "سلم",
    "en": "Peace / Submission / Safety",
    "alt": [],
    "cat": "root"
  },
  "farmabardari": {
    "ro": "farmabardari",
    "ur": "سلم",
    "en": "Peace / Submission / Safety",
    "alt": [],
    "cat": "root"
  },
  "dnw": {
    "ro": "dnw",
    "ur": "دنو",
    "en": "Root: د - ن - و",
    "alt": [],
    "cat": "root"
  },
  "qdr": {
    "ro": "qdr",
    "ur": "قدر",
    "en": "Power / Decree / Measuring",
    "alt": [],
    "cat": "root"
  },
  "qudrat": {
    "ro": "qudrat",
    "ur": "قدر",
    "en": "Power / Decree / Measuring",
    "alt": [],
    "cat": "root"
  },
  "qadar": {
    "ro": "qadar",
    "ur": "قدر",
    "en": "Power / Decree / Measuring",
    "alt": [],
    "cat": "root"
  },
  "andaza karna": {
    "ro": "andaza karna",
    "ur": "قدر",
    "en": "Power / Decree / Measuring",
    "alt": [],
    "cat": "root"
  },
  "n*r": {
    "ro": "n*r",
    "ur": "نذر",
    "en": "Root: ن - ذ - ر",
    "alt": [],
    "cat": "root"
  },
  "jme": {
    "ro": "jme",
    "ur": "جمع",
    "en": "Root: ج - م - ع",
    "alt": [],
    "cat": "root"
  },
  "nzr": {
    "ro": "nzr",
    "ur": "نظر",
    "en": "Root: ن - ظ - ر",
    "alt": [],
    "cat": "root"
  },
  "sal": {
    "ro": "sal",
    "ur": "سال",
    "en": "Root: س - ا - ل",
    "alt": [],
    "cat": "root"
  },
  "twe": {
    "ro": "twe",
    "ur": "طوع",
    "en": "Root: ط - و - ع",
    "alt": [],
    "cat": "root"
  },
  "ezm": {
    "ro": "ezm",
    "ur": "عظم",
    "en": "Root: ع - ظ - م",
    "alt": [],
    "cat": "root"
  },
  "xlf": {
    "ro": "xlf",
    "ur": "خلف",
    "en": "Root: خ - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "ahl": {
    "ro": "ahl",
    "ur": "اهل",
    "en": "Root: ا - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "dxl": {
    "ro": "dxl",
    "ur": "دخل",
    "en": "Root: د - خ - ل",
    "alt": [],
    "cat": "root"
  },
  "xwf": {
    "ro": "xwf",
    "ur": "خوف",
    "en": "Fear / Dread / Awe",
    "alt": [],
    "cat": "root"
  },
  "darna": {
    "ro": "darna",
    "ur": "خوف",
    "en": "Fear / Dread / Awe",
    "alt": [],
    "cat": "root"
  },
  "dehshat": {
    "ro": "dehshat",
    "ur": "خوف",
    "en": "Fear / Dread / Awe",
    "alt": [],
    "cat": "root"
  },
  "rzq": {
    "ro": "rzq",
    "ur": "رزق",
    "en": "Root: ر - ز - ق",
    "alt": [],
    "cat": "root"
  },
  "b$r": {
    "ro": "b$r",
    "ur": "بشر",
    "en": "Root: ب - ش - ر",
    "alt": [],
    "cat": "root"
  },
  "ydy": {
    "ro": "ydy",
    "ur": "يدي",
    "en": "Root: ي - د - ي",
    "alt": [],
    "cat": "root"
  },
  "amm": {
    "ro": "amm",
    "ur": "امم",
    "en": "Root: ا - م - م",
    "alt": [],
    "cat": "root"
  },
  "ezz": {
    "ro": "ezz",
    "ur": "عزز",
    "en": "Might / Honor / Inviolability",
    "alt": [],
    "cat": "root"
  },
  "izzat": {
    "ro": "izzat",
    "ur": "عزز",
    "en": "Might / Honor / Inviolability",
    "alt": [],
    "cat": "root"
  },
  "ghalba": {
    "ro": "ghalba",
    "ur": "عزز",
    "en": "Might / Honor / Inviolability",
    "alt": [],
    "cat": "root"
  },
  "zabardast": {
    "ro": "zabardast",
    "ur": "عزز",
    "en": "Might / Honor / Inviolability",
    "alt": [],
    "cat": "root"
  },
  "jzy": {
    "ro": "jzy",
    "ur": "جزي",
    "en": "Recompense / Reward / Retribution",
    "alt": [],
    "cat": "root"
  },
  "jaza dena": {
    "ro": "jaza dena",
    "ur": "جزي",
    "en": "Recompense / Reward / Retribution",
    "alt": [],
    "cat": "root"
  },
  "badla dena": {
    "ro": "badla dena",
    "ur": "جزي",
    "en": "Recompense / Reward / Retribution",
    "alt": [],
    "cat": "root"
  },
  "abw": {
    "ro": "abw",
    "ur": "ابو",
    "en": "Root: ا - ب - و",
    "alt": [],
    "cat": "root"
  },
  "nhr": {
    "ro": "nhr",
    "ur": "نهر",
    "en": "Root: ن - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "nfq": {
    "ro": "nfq",
    "ur": "نفق",
    "en": "Root: ن - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "akl": {
    "ro": "akl",
    "ur": "اكل",
    "en": "Root: ا - ك - ل",
    "alt": [],
    "cat": "root"
  },
  "hsb": {
    "ro": "hsb",
    "ur": "حسب",
    "en": "Reckoning / Account / Sufficiency",
    "alt": [],
    "cat": "root"
  },
  "hisaab karna": {
    "ro": "hisaab karna",
    "ur": "حسب",
    "en": "Reckoning / Account / Sufficiency",
    "alt": [],
    "cat": "root"
  },
  "kaafi hona": {
    "ro": "kaafi hona",
    "ur": "حسب",
    "en": "Reckoning / Account / Sufficiency",
    "alt": [],
    "cat": "root"
  },
  "fel": {
    "ro": "fel",
    "ur": "فعل",
    "en": "Root: ف - ع - ل",
    "alt": [],
    "cat": "root"
  },
  "ajr": {
    "ro": "ajr",
    "ur": "اجر",
    "en": "Root: ا - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "wjd": {
    "ro": "wjd",
    "ur": "وجد",
    "en": "Root: و - ج - د",
    "alt": [],
    "cat": "root"
  },
  "edw": {
    "ro": "edw",
    "ur": "عدو",
    "en": "Root: ع - د - و",
    "alt": [],
    "cat": "root"
  },
  "rje": {
    "ro": "rje",
    "ur": "رجع",
    "en": "To return / Come back",
    "alt": [],
    "cat": "root"
  },
  "lautna": {
    "ro": "lautna",
    "ur": "رجع",
    "en": "To return / Come back",
    "alt": [],
    "cat": "root"
  },
  "wapas aana": {
    "ro": "wapas aana",
    "ur": "رجع",
    "en": "To return / Come back",
    "alt": [],
    "cat": "root"
  },
  "rujoo": {
    "ro": "rujoo",
    "ur": "رجع",
    "en": "To return / Come back",
    "alt": [],
    "cat": "root"
  },
  "fdl": {
    "ro": "fdl",
    "ur": "فضل",
    "en": "Grace / Bounty / Superiority",
    "alt": [],
    "cat": "root"
  },
  "fazl": {
    "ro": "fazl",
    "ur": "فضل",
    "en": "Grace / Bounty / Superiority",
    "alt": [],
    "cat": "root"
  },
  "bartari": {
    "ro": "bartari",
    "ur": "فضل",
    "en": "Grace / Bounty / Superiority",
    "alt": [],
    "cat": "root"
  },
  "sbr": {
    "ro": "sbr",
    "ur": "صبر",
    "en": "Patience / Endurance / Restraint",
    "alt": [],
    "cat": "root"
  },
  "sabr karna": {
    "ro": "sabr karna",
    "ur": "صبر",
    "en": "Patience / Endurance / Restraint",
    "alt": [],
    "cat": "root"
  },
  "bardasht": {
    "ro": "bardasht",
    "ur": "صبر",
    "en": "Patience / Endurance / Restraint",
    "alt": [],
    "cat": "root"
  },
  "a*n": {
    "ro": "a*n",
    "ur": "اذن",
    "en": "Ear / Permission / Announcement",
    "alt": [],
    "cat": "root"
  },
  "ijazat dena": {
    "ro": "ijazat dena",
    "ur": "اذن",
    "en": "Ear / Permission / Announcement",
    "alt": [],
    "cat": "root"
  },
  "$dd": {
    "ro": "$dd",
    "ur": "شدد",
    "en": "Root: ش - د - د",
    "alt": [],
    "cat": "root"
  },
  "wld": {
    "ro": "wld",
    "ur": "ولد",
    "en": "Root: و - ل - د",
    "alt": [],
    "cat": "root"
  },
  "dyn": {
    "ro": "dyn",
    "ur": "دين",
    "en": "Root: د - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "slw": {
    "ro": "slw",
    "ur": "صلو",
    "en": "Prayer / Blessings / Supplication",
    "alt": [],
    "cat": "root"
  },
  "shb": {
    "ro": "shb",
    "ur": "صحب",
    "en": "Root: ص - ح - ب",
    "alt": [],
    "cat": "root"
  },
  "ans": {
    "ro": "ans",
    "ur": "انس",
    "en": "Root: ا - ن - س",
    "alt": [],
    "cat": "root"
  },
  "qrb": {
    "ro": "qrb",
    "ur": "قرب",
    "en": "Root: ق - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "bgy": {
    "ro": "bgy",
    "ur": "بغي",
    "en": "Root: ب - غ - ي",
    "alt": [],
    "cat": "root"
  },
  "axw": {
    "ro": "axw",
    "ur": "اخو",
    "en": "Root: ا - خ - و",
    "alt": [],
    "cat": "root"
  },
  "hbb": {
    "ro": "hbb",
    "ur": "حبب",
    "en": "Love / Affection / Beloved",
    "alt": [],
    "cat": "root"
  },
  "muhabbat karna": {
    "ro": "muhabbat karna",
    "ur": "حبب",
    "en": "Love / Affection / Beloved",
    "alt": [],
    "cat": "root"
  },
  "pyar": {
    "ro": "pyar",
    "ur": "حبب",
    "en": "Love / Affection / Beloved",
    "alt": [],
    "cat": "root"
  },
  "sbh": {
    "ro": "sbh",
    "ur": "سبح",
    "en": "Root: س - ب - ح",
    "alt": [],
    "cat": "root"
  },
  "sjd": {
    "ro": "sjd",
    "ur": "سجد",
    "en": "Root: س - ج - د",
    "alt": [],
    "cat": "root"
  },
  "lyl": {
    "ro": "lyl",
    "ur": "ليل",
    "en": "Root: ل - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "lys": {
    "ro": "lys",
    "ur": "ليس",
    "en": "Root: ل - ي - س",
    "alt": [],
    "cat": "root"
  },
  "$tn": {
    "ro": "$tn",
    "ur": "شطن",
    "en": "Root: ش - ط - ن",
    "alt": [],
    "cat": "root"
  },
  "qra": {
    "ro": "qra",
    "ur": "قرا",
    "en": "Root: ق - ر - ا",
    "alt": [],
    "cat": "root"
  },
  "xld": {
    "ro": "xld",
    "ur": "خلد",
    "en": "Eternity / Abiding forever",
    "alt": [],
    "cat": "root"
  },
  "hameshgi": {
    "ro": "hameshgi",
    "ur": "خلد",
    "en": "Eternity / Abiding forever",
    "alt": [],
    "cat": "root"
  },
  "hamesha rehna": {
    "ro": "hamesha rehna",
    "ur": "خلد",
    "en": "Eternity / Abiding forever",
    "alt": [],
    "cat": "root"
  },
  "twb": {
    "ro": "twb",
    "ur": "توب",
    "en": "Repentance / Turning back",
    "alt": [],
    "cat": "root"
  },
  "tawbah karna": {
    "ro": "tawbah karna",
    "ur": "توب",
    "en": "Repentance / Turning back",
    "alt": [],
    "cat": "root"
  },
  "rujoo karna": {
    "ro": "rujoo karna",
    "ur": "توب",
    "en": "Repentance / Turning back",
    "alt": [],
    "cat": "root"
  },
  "mwl": {
    "ro": "mwl",
    "ur": "مول",
    "en": "Root: م - و - ل",
    "alt": [],
    "cat": "root"
  },
  "njw": {
    "ro": "njw",
    "ur": "نجو",
    "en": "Root: ن - ج - و",
    "alt": [],
    "cat": "root"
  },
  "swy": {
    "ro": "swy",
    "ur": "سوي",
    "en": "Root: س - و - ي",
    "alt": [],
    "cat": "root"
  },
  "kyf": {
    "ro": "kyf",
    "ur": "كيف",
    "en": "Root: ك - ي - ف",
    "alt": [],
    "cat": "root"
  },
  "hrm": {
    "ro": "hrm",
    "ur": "حرم",
    "en": "Root: ح - ر - م",
    "alt": [],
    "cat": "root"
  },
  "zwj": {
    "ro": "zwj",
    "ur": "زوج",
    "en": "Root: ز - و - ج",
    "alt": [],
    "cat": "root"
  },
  "eqb": {
    "ro": "eqb",
    "ur": "عقب",
    "en": "Root: ع - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "erd": {
    "ro": "erd",
    "ur": "عرض",
    "en": "Root: ع - ر - ض",
    "alt": [],
    "cat": "root"
  },
  "wjh": {
    "ro": "wjh",
    "ur": "وجه",
    "en": "Face / Countenance / Direction",
    "alt": [],
    "cat": "root"
  },
  "mutawajjah hona": {
    "ro": "mutawajjah hona",
    "ur": "وجه",
    "en": "Face / Countenance / Direction",
    "alt": [],
    "cat": "root"
  },
  "why": {
    "ro": "why",
    "ur": "وحي",
    "en": "Root: و - ح - ي",
    "alt": [],
    "cat": "root"
  },
  "swb": {
    "ro": "swb",
    "ur": "صوب",
    "en": "Root: ص - و - ب",
    "alt": [],
    "cat": "root"
  },
  "blg": {
    "ro": "blg",
    "ur": "بلغ",
    "en": "Root: ب - ل - غ",
    "alt": [],
    "cat": "root"
  },
  "qll": {
    "ro": "qll",
    "ur": "قلل",
    "en": "Root: ق - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "alm": {
    "ro": "alm",
    "ur": "الم",
    "en": "Root: ا - ل - م",
    "alt": [],
    "cat": "root"
  },
  "klm": {
    "ro": "klm",
    "ur": "كلم",
    "en": "Root: ك - ل - م",
    "alt": [],
    "cat": "root"
  },
  "$kr": {
    "ro": "$kr",
    "ur": "شكر",
    "en": "Gratitude / Thankfulness",
    "alt": [],
    "cat": "root"
  },
  "shukr karna": {
    "ro": "shukr karna",
    "ur": "شكر",
    "en": "Gratitude / Thankfulness",
    "alt": [],
    "cat": "root"
  },
  "ahsan manna": {
    "ro": "ahsan manna",
    "ur": "شكر",
    "en": "Gratitude / Thankfulness",
    "alt": [],
    "cat": "root"
  },
  "drr": {
    "ro": "drr",
    "ur": "ضرر",
    "en": "Harm / Adversity / Damage",
    "alt": [],
    "cat": "root"
  },
  "nuqsaan": {
    "ro": "nuqsaan",
    "ur": "ضرر",
    "en": "Harm / Adversity / Damage",
    "alt": [],
    "cat": "root"
  },
  "nuqsan pohanchana": {
    "ro": "nuqsan pohanchana",
    "ur": "ضرر",
    "en": "Harm / Adversity / Damage",
    "alt": [],
    "cat": "root"
  },
  "bas": {
    "ro": "bas",
    "ur": "باس",
    "en": "Root: ب - ا - س",
    "alt": [],
    "cat": "root"
  },
  "rdw": {
    "ro": "rdw",
    "ur": "رضو",
    "en": "Root: ر - ض - و",
    "alt": [],
    "cat": "root"
  },
  "byt": {
    "ro": "byt",
    "ur": "بيت",
    "en": "House / Shelter / Night",
    "alt": [],
    "cat": "root"
  },
  "ghar": {
    "ro": "ghar",
    "ur": "بيت",
    "en": "House / Shelter / Night",
    "alt": [],
    "cat": "root"
  },
  "bayt": {
    "ro": "bayt",
    "ur": "بيت",
    "en": "House / Shelter / Night",
    "alt": [],
    "cat": "root"
  },
  "raat guzarna": {
    "ro": "raat guzarna",
    "ur": "بيت",
    "en": "House / Shelter / Night",
    "alt": [],
    "cat": "root"
  },
  "rjl": {
    "ro": "rjl",
    "ur": "رجل",
    "en": "Root: ر - ج - ل",
    "alt": [],
    "cat": "root"
  },
  "gny": {
    "ro": "gny",
    "ur": "غني",
    "en": "Self-Sufficiency / Wealth",
    "alt": [],
    "cat": "root"
  },
  "be-niyazi": {
    "ro": "be-niyazi",
    "ur": "غني",
    "en": "Self-Sufficiency / Wealth",
    "alt": [],
    "cat": "root"
  },
  "maaldari": {
    "ro": "maaldari",
    "ur": "غني",
    "en": "Self-Sufficiency / Wealth",
    "alt": [],
    "cat": "root"
  },
  "ghani": {
    "ro": "ghani",
    "ur": "غني",
    "en": "Self-Sufficiency / Wealth",
    "alt": [],
    "cat": "root"
  },
  "frq": {
    "ro": "frq",
    "ur": "فرق",
    "en": "Division / Separation / Criterion",
    "alt": [],
    "cat": "root"
  },
  "juda karna": {
    "ro": "juda karna",
    "ur": "فرق",
    "en": "Division / Separation / Criterion",
    "alt": [],
    "cat": "root"
  },
  "farq karna": {
    "ro": "farq karna",
    "ur": "فرق",
    "en": "Division / Separation / Criterion",
    "alt": [],
    "cat": "root"
  },
  "furqan": {
    "ro": "furqan",
    "ur": "فرق",
    "en": "Division / Separation / Criterion",
    "alt": [],
    "cat": "root"
  },
  "ymn": {
    "ro": "ymn",
    "ur": "يمن",
    "en": "Root: ي - م - ن",
    "alt": [],
    "cat": "root"
  },
  "mte": {
    "ro": "mte",
    "ur": "متع",
    "en": "Root: م - ت - ع",
    "alt": [],
    "cat": "root"
  },
  "erf": {
    "ro": "erf",
    "ur": "عرف",
    "en": "Root: ع - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "elw": {
    "ro": "elw",
    "ur": "علو",
    "en": "Root: ع - ل - و",
    "alt": [],
    "cat": "root"
  },
  "wkl": {
    "ro": "wkl",
    "ur": "وكل",
    "en": "Root: و - ك - ل",
    "alt": [],
    "cat": "root"
  },
  "skn": {
    "ro": "skn",
    "ur": "سكن",
    "en": "Root: س - ك - ن",
    "alt": [],
    "cat": "root"
  },
  "znn": {
    "ro": "znn",
    "ur": "ظنن",
    "en": "Assumption / Thought / Conjecture",
    "alt": [],
    "cat": "root"
  },
  "gumaan karna": {
    "ro": "gumaan karna",
    "ur": "ظنن",
    "en": "Assumption / Thought / Conjecture",
    "alt": [],
    "cat": "root"
  },
  "khayal": {
    "ro": "khayal",
    "ur": "ظنن",
    "en": "Assumption / Thought / Conjecture",
    "alt": [],
    "cat": "root"
  },
  "whd": {
    "ro": "whd",
    "ur": "وحد",
    "en": "Root: و - ح - د",
    "alt": [],
    "cat": "root"
  },
  "hlk": {
    "ro": "hlk",
    "ur": "هلك",
    "en": "Root: ه - ل - ك",
    "alt": [],
    "cat": "root"
  },
  "bev": {
    "ro": "bev",
    "ur": "بعث",
    "en": "Root: ب - ع - ث",
    "alt": [],
    "cat": "root"
  },
  "ksb": {
    "ro": "ksb",
    "ur": "كسب",
    "en": "Root: ك - س - ب",
    "alt": [],
    "cat": "root"
  },
  "wfy": {
    "ro": "wfy",
    "ur": "وفي",
    "en": "Root: و - ف - ي",
    "alt": [],
    "cat": "root"
  },
  "jrm": {
    "ro": "jrm",
    "ur": "جرم",
    "en": "Root: ج - ر - م",
    "alt": [],
    "cat": "root"
  },
  "xsr": {
    "ro": "xsr",
    "ur": "خسر",
    "en": "Loss / Destruction / Ruin",
    "alt": [],
    "cat": "root"
  },
  "khusara": {
    "ro": "khusara",
    "ur": "خسر",
    "en": "Loss / Destruction / Ruin",
    "alt": [],
    "cat": "root"
  },
  "barbaadi": {
    "ro": "barbaadi",
    "ur": "خسر",
    "en": "Loss / Destruction / Ruin",
    "alt": [],
    "cat": "root"
  },
  "eyn": {
    "ro": "eyn",
    "ur": "عين",
    "en": "Eye / Spring of water",
    "alt": [],
    "cat": "root"
  },
  "chashma": {
    "ro": "chashma",
    "ur": "عين",
    "en": "Eye / Spring of water",
    "alt": [],
    "cat": "root"
  },
  "jry": {
    "ro": "jry",
    "ur": "جري",
    "en": "Root: ج - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "hml": {
    "ro": "hml",
    "ur": "حمل",
    "en": "Root: ح - م - ل",
    "alt": [],
    "cat": "root"
  },
  "hmd": {
    "ro": "hmd",
    "ur": "حمد",
    "en": "Root: ح - م - د",
    "alt": [],
    "cat": "root"
  },
  "mwh": {
    "ro": "mwh",
    "ur": "موه",
    "en": "Root: م - و - ه",
    "alt": [],
    "cat": "root"
  },
  "tlw": {
    "ro": "tlw",
    "ur": "تلو",
    "en": "Root: ت - ل - و",
    "alt": [],
    "cat": "root"
  },
  "shr": {
    "ro": "shr",
    "ur": "سحر",
    "en": "Root: س - ح - ر",
    "alt": [],
    "cat": "root"
  },
  "qdy": {
    "ro": "qdy",
    "ur": "قضي",
    "en": "Root: ق - ض - ي",
    "alt": [],
    "cat": "root"
  },
  "ewd": {
    "ro": "ewd",
    "ur": "عود",
    "en": "Returning / Repeating",
    "alt": [],
    "cat": "root"
  },
  "dohrana": {
    "ro": "dohrana",
    "ur": "عود",
    "en": "Returning / Repeating",
    "alt": [],
    "cat": "root"
  },
  "*wq": {
    "ro": "*wq",
    "ur": "ذوق",
    "en": "Root: ذ - و - ق",
    "alt": [],
    "cat": "root"
  },
  "zyd": {
    "ro": "zyd",
    "ur": "زيد",
    "en": "Root: ز - ي - د",
    "alt": [],
    "cat": "root"
  },
  "mss": {
    "ro": "mss",
    "ur": "مسس",
    "en": "Root: م - س - س",
    "alt": [],
    "cat": "root"
  },
  "gyb": {
    "ro": "gyb",
    "ur": "غيب",
    "en": "Root: غ - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "ftn": {
    "ro": "ftn",
    "ur": "فتن",
    "en": "Root: ف - ت - ن",
    "alt": [],
    "cat": "root"
  },
  "fry": {
    "ro": "fry",
    "ur": "فري",
    "en": "Root: ف - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "zkw": {
    "ro": "zkw",
    "ur": "زكو",
    "en": "Purification / Charity / Growth",
    "alt": [],
    "cat": "root"
  },
  "paaki": {
    "ro": "paaki",
    "ur": "زكو",
    "en": "Purification / Charity / Growth",
    "alt": [],
    "cat": "root"
  },
  "zakat dena": {
    "ro": "zakat dena",
    "ur": "زكو",
    "en": "Purification / Charity / Growth",
    "alt": [],
    "cat": "root"
  },
  "barhna": {
    "ro": "barhna",
    "ur": "زكو",
    "en": "Purification / Charity / Growth",
    "alt": [],
    "cat": "root"
  },
  "nsw": {
    "ro": "nsw",
    "ur": "نسو",
    "en": "Root: ن - س - و",
    "alt": [],
    "cat": "root"
  },
  "zhr": {
    "ro": "zhr",
    "ur": "ظهر",
    "en": "Root: ظ - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "rdd": {
    "ro": "rdd",
    "ur": "ردد",
    "en": "Root: ر - د - د",
    "alt": [],
    "cat": "root"
  },
  "drb": {
    "ro": "drb",
    "ur": "ضرب",
    "en": "Root: ض - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "edd": {
    "ro": "edd",
    "ur": "عدد",
    "en": "Root: ع - د - د",
    "alt": [],
    "cat": "root"
  },
  "qry": {
    "ro": "qry",
    "ur": "قري",
    "en": "Root: ق - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "rwh": {
    "ro": "rwh",
    "ur": "روح",
    "en": "Root: ر - و - ح",
    "alt": [],
    "cat": "root"
  },
  "*hb": {
    "ro": "*hb",
    "ur": "ذهب",
    "en": "Root: ذ - ه - ب",
    "alt": [],
    "cat": "root"
  },
  "nhy": {
    "ro": "nhy",
    "ur": "نهي",
    "en": "Root: ن - ه - ي",
    "alt": [],
    "cat": "root"
  },
  "ajl": {
    "ro": "ajl",
    "ur": "اجل",
    "en": "Root: ا - ج - ل",
    "alt": [],
    "cat": "root"
  },
  "dwr": {
    "ro": "dwr",
    "ur": "دور",
    "en": "Root: د - و - ر",
    "alt": [],
    "cat": "root"
  },
  "fsq": {
    "ro": "fsq",
    "ur": "فسق",
    "en": "Root: ف - س - ق",
    "alt": [],
    "cat": "root"
  },
  "ndw": {
    "ro": "ndw",
    "ur": "ندو",
    "en": "Root: ن - د - و",
    "alt": [],
    "cat": "root"
  },
  "xbr": {
    "ro": "xbr",
    "ur": "خبر",
    "en": "Root: خ - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "def": {
    "ro": "def",
    "ur": "ضعف",
    "en": "Root: ض - ع - ف",
    "alt": [],
    "cat": "root"
  },
  "tht": {
    "ro": "tht",
    "ur": "تحت",
    "en": "Root: ت - ح - ت",
    "alt": [],
    "cat": "root"
  },
  "hll": {
    "ro": "hll",
    "ur": "حلل",
    "en": "Root: ح - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "fsd": {
    "ro": "fsd",
    "ur": "فسد",
    "en": "Root: ف - س - د",
    "alt": [],
    "cat": "root"
  },
  "tyb": {
    "ro": "tyb",
    "ur": "طيب",
    "en": "Root: ط - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "nfe": {
    "ro": "nfe",
    "ur": "نفع",
    "en": "Benefit / Profit / Advantage",
    "alt": [],
    "cat": "root"
  },
  "nafa": {
    "ro": "nafa",
    "ur": "نفع",
    "en": "Benefit / Profit / Advantage",
    "alt": [],
    "cat": "root"
  },
  "faida": {
    "ro": "faida",
    "ur": "نفع",
    "en": "Benefit / Profit / Advantage",
    "alt": [],
    "cat": "root"
  },
  "eql": {
    "ro": "eql",
    "ur": "عقل",
    "en": "Root: ع - ق - ل",
    "alt": [],
    "cat": "root"
  },
  "swe": {
    "ro": "swe",
    "ur": "سوع",
    "en": "Root: س - و - ع",
    "alt": [],
    "cat": "root"
  },
  "tem": {
    "ro": "tem",
    "ur": "طعم",
    "en": "Root: ط - ع - م",
    "alt": [],
    "cat": "root"
  },
  "x$y": {
    "ro": "x$y",
    "ur": "خشي",
    "en": "Root: خ - ش - ي",
    "alt": [],
    "cat": "root"
  },
  "avm": {
    "ro": "avm",
    "ur": "اثم",
    "en": "Root: ا - ث - م",
    "alt": [],
    "cat": "root"
  },
  "qdm": {
    "ro": "qdm",
    "ur": "قدم",
    "en": "Root: ق - د - م",
    "alt": [],
    "cat": "root"
  },
  "ejl": {
    "ro": "ejl",
    "ur": "عجل",
    "en": "Root: ع - ج - ل",
    "alt": [],
    "cat": "root"
  },
  "krm": {
    "ro": "krm",
    "ur": "كرم",
    "en": "Root: ك - ر - م",
    "alt": [],
    "cat": "root"
  },
  "ehd": {
    "ro": "ehd",
    "ur": "عهد",
    "en": "Root: ع - ه - د",
    "alt": [],
    "cat": "root"
  },
  "zyn": {
    "ro": "zyn",
    "ur": "زين",
    "en": "Root: ز - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "sdr": {
    "ro": "sdr",
    "ur": "صدر",
    "en": "Chest / Breast / Source",
    "alt": [],
    "cat": "root"
  },
  "aaghaz": {
    "ro": "aaghaz",
    "ur": "صدر",
    "en": "Chest / Breast / Source",
    "alt": [],
    "cat": "root"
  },
  "srt": {
    "ro": "srt",
    "ur": "صرط",
    "en": "Root: ص - ر - ط",
    "alt": [],
    "cat": "root"
  },
  "nsy": {
    "ro": "nsy",
    "ur": "نسي",
    "en": "Root: ن - س - ي",
    "alt": [],
    "cat": "root"
  },
  "w*r": {
    "ro": "w*r",
    "ur": "وذر",
    "en": "Root: و - ذ - ر",
    "alt": [],
    "cat": "root"
  },
  "bdl": {
    "ro": "bdl",
    "ur": "بدل",
    "en": "Root: ب - د - ل",
    "alt": [],
    "cat": "root"
  },
  "srr": {
    "ro": "srr",
    "ur": "سرر",
    "en": "Root: س - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "ysr": {
    "ro": "ysr",
    "ur": "يسر",
    "en": "Root: ي - س - ر",
    "alt": [],
    "cat": "root"
  },
  "hfz": {
    "ro": "hfz",
    "ur": "حفظ",
    "en": "Root: ح - ف - ظ",
    "alt": [],
    "cat": "root"
  },
  "dbr": {
    "ro": "dbr",
    "ur": "دبر",
    "en": "Root: د - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "trk": {
    "ro": "trk",
    "ur": "ترك",
    "en": "Root: ت - ر - ك",
    "alt": [],
    "cat": "root"
  },
  "fwq": {
    "ro": "fwq",
    "ur": "فوق",
    "en": "Root: ف - و - ق",
    "alt": [],
    "cat": "root"
  },
  "jwb": {
    "ro": "jwb",
    "ur": "جوب",
    "en": "To answer / Respond",
    "alt": [],
    "cat": "root"
  },
  "jawab dena": {
    "ro": "jawab dena",
    "ur": "جوب",
    "en": "To answer / Respond",
    "alt": [],
    "cat": "root"
  },
  "qubool karna": {
    "ro": "qubool karna",
    "ur": "جوب",
    "en": "To answer / Respond",
    "alt": [],
    "cat": "root"
  },
  "h$r": {
    "ro": "h$r",
    "ur": "حشر",
    "en": "Root: ح - ش - ر",
    "alt": [],
    "cat": "root"
  },
  "fsl": {
    "ro": "fsl",
    "ur": "فصل",
    "en": "Root: ف - ص - ل",
    "alt": [],
    "cat": "root"
  },
  "mkr": {
    "ro": "mkr",
    "ur": "مكر",
    "en": "Root: م - ك - ر",
    "alt": [],
    "cat": "root"
  },
  "hzn": {
    "ro": "hzn",
    "ur": "حزن",
    "en": "Grief / Sorrow / Sadness",
    "alt": [],
    "cat": "root"
  },
  "udaasi": {
    "ro": "udaasi",
    "ur": "حزن",
    "en": "Grief / Sorrow / Sadness",
    "alt": [],
    "cat": "root"
  },
  "ranjoor hona": {
    "ro": "ranjoor hona",
    "ur": "حزن",
    "en": "Grief / Sorrow / Sadness",
    "alt": [],
    "cat": "root"
  },
  "bhr": {
    "ro": "bhr",
    "ur": "بحر",
    "en": "Root: ب - ح - ر",
    "alt": [],
    "cat": "root"
  },
  "qwy": {
    "ro": "qwy",
    "ur": "قوي",
    "en": "Strength / Might / Firmness",
    "alt": [],
    "cat": "root"
  },
  "taqat": {
    "ro": "taqat",
    "ur": "قوي",
    "en": "Strength / Might / Firmness",
    "alt": [],
    "cat": "root"
  },
  "qawi hona": {
    "ro": "qawi hona",
    "ur": "قوي",
    "en": "Strength / Might / Firmness",
    "alt": [],
    "cat": "root"
  },
  "zor": {
    "ro": "zor",
    "ur": "قوي",
    "en": "Strength / Might / Firmness",
    "alt": [],
    "cat": "root"
  },
  "sxr": {
    "ro": "sxr",
    "ur": "سخر",
    "en": "Root: س - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "sdd": {
    "ro": "sdd",
    "ur": "صدد",
    "en": "Root: ص - د - د",
    "alt": [],
    "cat": "root"
  },
  "len": {
    "ro": "len",
    "ur": "لعن",
    "en": "Root: ل - ع - ن",
    "alt": [],
    "cat": "root"
  },
  "twf": {
    "ro": "twf",
    "ur": "طوف",
    "en": "Root: ط - و - ف",
    "alt": [],
    "cat": "root"
  },
  "krh": {
    "ro": "krh",
    "ur": "كره",
    "en": "Root: ك - ر - ه",
    "alt": [],
    "cat": "root"
  },
  "jhd": {
    "ro": "jhd",
    "ur": "جهد",
    "en": "Root: ج - ه - د",
    "alt": [],
    "cat": "root"
  },
  "jbl": {
    "ro": "jbl",
    "ur": "جبل",
    "en": "Root: ج - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "flh": {
    "ro": "flh",
    "ur": "فلح",
    "en": "Root: ف - ل - ح",
    "alt": [],
    "cat": "root"
  },
  "$er": {
    "ro": "$er",
    "ur": "شعر",
    "en": "Root: ش - ع - ر",
    "alt": [],
    "cat": "root"
  },
  "mla": {
    "ro": "mla",
    "ur": "ملا",
    "en": "Root: م - ل - ا",
    "alt": [],
    "cat": "root"
  },
  "tgy": {
    "ro": "tgy",
    "ur": "طغي",
    "en": "Root: ط - غ - ي",
    "alt": [],
    "cat": "root"
  },
  "$rb": {
    "ro": "$rb",
    "ur": "شرب",
    "en": "Root: ش - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "*nb": {
    "ro": "*nb",
    "ur": "ذنب",
    "en": "Root: ذ - ن - ب",
    "alt": [],
    "cat": "root"
  },
  "slt": {
    "ro": "slt",
    "ur": "سلط",
    "en": "Root: س - ل - ط",
    "alt": [],
    "cat": "root"
  },
  "qrr": {
    "ro": "qrr",
    "ur": "قرر",
    "en": "Steadiness / Settlement / Coolness",
    "alt": [],
    "cat": "root"
  },
  "qarar": {
    "ro": "qarar",
    "ur": "قرر",
    "en": "Steadiness / Settlement / Coolness",
    "alt": [],
    "cat": "root"
  },
  "thhehrna": {
    "ro": "thhehrna",
    "ur": "قرر",
    "en": "Steadiness / Settlement / Coolness",
    "alt": [],
    "cat": "root"
  },
  "thandak": {
    "ro": "thandak",
    "ur": "قرر",
    "en": "Steadiness / Settlement / Coolness",
    "alt": [],
    "cat": "root"
  },
  "blw": {
    "ro": "blw",
    "ur": "بلو",
    "en": "Root: ب - ل - و",
    "alt": [],
    "cat": "root"
  },
  "fth": {
    "ro": "fth",
    "ur": "فتح",
    "en": "Root: ف - ت - ح",
    "alt": [],
    "cat": "root"
  },
  "hwy": {
    "ro": "hwy",
    "ur": "هوي",
    "en": "Root: ه - و - ي",
    "alt": [],
    "cat": "root"
  },
  "mra": {
    "ro": "mra",
    "ur": "مرا",
    "en": "Root: م - ر - ا",
    "alt": [],
    "cat": "root"
  },
  "*rr": {
    "ro": "*rr",
    "ur": "ذرر",
    "en": "Root: ذ - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "sbq": {
    "ro": "sbq",
    "ur": "سبق",
    "en": "Root: س - ب - ق",
    "alt": [],
    "cat": "root"
  },
  "alw": {
    "ro": "alw",
    "ur": "الو",
    "en": "Root: ا - ل - و",
    "alt": [],
    "cat": "root"
  },
  "nkr": {
    "ro": "nkr",
    "ur": "نكر",
    "en": "Root: ن - ك - ر",
    "alt": [],
    "cat": "root"
  },
  "ryb": {
    "ro": "ryb",
    "ur": "ريب",
    "en": "Root: ر - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "qte": {
    "ro": "qte",
    "ur": "قطع",
    "en": "Root: ق - ط - ع",
    "alt": [],
    "cat": "root"
  },
  "btl": {
    "ro": "btl",
    "ur": "بطل",
    "en": "Root: ب - ط - ل",
    "alt": [],
    "cat": "root"
  },
  "hdv": {
    "ro": "hdv",
    "ur": "حدث",
    "en": "Root: ح - د - ث",
    "alt": [],
    "cat": "root"
  },
  "any": {
    "ro": "any",
    "ur": "اني",
    "en": "Root: ا - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "awy": {
    "ro": "awy",
    "ur": "اوي",
    "en": "Root: ا - و - ي",
    "alt": [],
    "cat": "root"
  },
  "qrn": {
    "ro": "qrn",
    "ur": "قرن",
    "en": "Root: ق - ر - ن",
    "alt": [],
    "cat": "root"
  },
  "hyn": {
    "ro": "hyn",
    "ur": "حين",
    "en": "Root: ح - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "efw": {
    "ro": "efw",
    "ur": "عفو",
    "en": "Root: ع - ف - و",
    "alt": [],
    "cat": "root"
  },
  "gfl": {
    "ro": "gfl",
    "ur": "غفل",
    "en": "Root: غ - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "mrr": {
    "ro": "mrr",
    "ur": "مرر",
    "en": "Root: م - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "wrv": {
    "ro": "wrv",
    "ur": "ورث",
    "en": "Root: و - ر - ث",
    "alt": [],
    "cat": "root"
  },
  "kyd": {
    "ro": "kyd",
    "ur": "كيد",
    "en": "Root: ك - ي - د",
    "alt": [],
    "cat": "root"
  },
  "hza": {
    "ro": "hza",
    "ur": "هزا",
    "en": "Root: ه - ز - ا",
    "alt": [],
    "cat": "root"
  },
  "wvq": {
    "ro": "wvq",
    "ur": "وثق",
    "en": "Root: و - ث - ق",
    "alt": [],
    "cat": "root"
  },
  "jnh": {
    "ro": "jnh",
    "ur": "جنح",
    "en": "Root: ج - ن - ح",
    "alt": [],
    "cat": "root"
  },
  "xfy": {
    "ro": "xfy",
    "ur": "خفي",
    "en": "Root: خ - ف - ي",
    "alt": [],
    "cat": "root"
  },
  "emy": {
    "ro": "emy",
    "ur": "عمي",
    "en": "Root: ع - م - ي",
    "alt": [],
    "cat": "root"
  },
  "zll": {
    "ro": "zll",
    "ur": "ظلل",
    "en": "Root: ظ - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "hjj": {
    "ro": "hjj",
    "ur": "حجج",
    "en": "Pilgrimage / Contention",
    "alt": [],
    "cat": "root"
  },
  "hajj karna": {
    "ro": "hajj karna",
    "ur": "حجج",
    "en": "Pilgrimage / Contention",
    "alt": [],
    "cat": "root"
  },
  "dalael dena": {
    "ro": "dalael dena",
    "ur": "حجج",
    "en": "Pilgrimage / Contention",
    "alt": [],
    "cat": "root"
  },
  "kfy": {
    "ro": "kfy",
    "ur": "كفي",
    "en": "Root: ك - ف - ي",
    "alt": [],
    "cat": "root"
  },
  "$ms": {
    "ro": "$ms",
    "ur": "شمس",
    "en": "Root: ش - م - س",
    "alt": [],
    "cat": "root"
  },
  "er$": {
    "ro": "er$",
    "ur": "عرش",
    "en": "Root: ع - ر - ش",
    "alt": [],
    "cat": "root"
  },
  "jnb": {
    "ro": "jnb",
    "ur": "جنب",
    "en": "Root: ج - ن - ب",
    "alt": [],
    "cat": "root"
  },
  "qsm": {
    "ro": "qsm",
    "ur": "قسم",
    "en": "Root: ق - س - م",
    "alt": [],
    "cat": "root"
  },
  "mdd": {
    "ro": "mdd",
    "ur": "مدد",
    "en": "Root: م - د - د",
    "alt": [],
    "cat": "root"
  },
  "brr": {
    "ro": "brr",
    "ur": "برر",
    "en": "Root: ب - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "esy": {
    "ro": "esy",
    "ur": "عصي",
    "en": "Root: ع - ص - ي",
    "alt": [],
    "cat": "root"
  },
  "wry": {
    "ro": "wry",
    "ur": "وري",
    "en": "Root: و - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "wse": {
    "ro": "wse",
    "ur": "وسع",
    "en": "Root: و - س - ع",
    "alt": [],
    "cat": "root"
  },
  "wsy": {
    "ro": "wsy",
    "ur": "وصي",
    "en": "Root: و - ص - ي",
    "alt": [],
    "cat": "root"
  },
  "vlv": {
    "ro": "vlv",
    "ur": "ثلث",
    "en": "Root: ث - ل - ث",
    "alt": [],
    "cat": "root"
  },
  "nsb": {
    "ro": "nsb",
    "ur": "نصب",
    "en": "Root: ن - ص - ب",
    "alt": [],
    "cat": "root"
  },
  "brk": {
    "ro": "brk",
    "ur": "برك",
    "en": "Root: ب - ر - ك",
    "alt": [],
    "cat": "root"
  },
  "thr": {
    "ro": "thr",
    "ur": "طهر",
    "en": "Root: ط - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "bdw": {
    "ro": "bdw",
    "ur": "بدو",
    "en": "Root: ب - د - و",
    "alt": [],
    "cat": "root"
  },
  "hyv": {
    "ro": "hyv",
    "ur": "حيث",
    "en": "Root: ح - ي - ث",
    "alt": [],
    "cat": "root"
  },
  "$fe": {
    "ro": "$fe",
    "ur": "شفع",
    "en": "Root: ش - ف - ع",
    "alt": [],
    "cat": "root"
  },
  "bra": {
    "ro": "bra",
    "ur": "برا",
    "en": "Root: ب - ر - ا",
    "alt": [],
    "cat": "root"
  },
  "xls": {
    "ro": "xls",
    "ur": "خلص",
    "en": "Root: خ - ل - ص",
    "alt": [],
    "cat": "root"
  },
  "qed": {
    "ro": "qed",
    "ur": "قعد",
    "en": "Root: ق - ع - د",
    "alt": [],
    "cat": "root"
  },
  "$rr": {
    "ro": "$rr",
    "ur": "شرر",
    "en": "Root: ش - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "hjr": {
    "ro": "hjr",
    "ur": "هجر",
    "en": "Root: ه - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "glb": {
    "ro": "glb",
    "ur": "غلب",
    "en": "Root: غ - ل - ب",
    "alt": [],
    "cat": "root"
  },
  "lbv": {
    "ro": "lbv",
    "ur": "لبث",
    "en": "Root: ل - ب - ث",
    "alt": [],
    "cat": "root"
  },
  "sey": {
    "ro": "sey",
    "ur": "سعي",
    "en": "Root: س - ع - ي",
    "alt": [],
    "cat": "root"
  },
  "srf": {
    "ro": "srf",
    "ur": "صرف",
    "en": "Root: ص - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "qss": {
    "ro": "qss",
    "ur": "قصص",
    "en": "Root: ق - ص - ص",
    "alt": [],
    "cat": "root"
  },
  "anv": {
    "ro": "anv",
    "ur": "انث",
    "en": "Root: ا - ن - ث",
    "alt": [],
    "cat": "root"
  },
  "afk": {
    "ro": "afk",
    "ur": "افك",
    "en": "Root: ا - ف - ك",
    "alt": [],
    "cat": "root"
  },
  "g$w": {
    "ro": "g$w",
    "ur": "غشو",
    "en": "Root: غ - ش - و",
    "alt": [],
    "cat": "root"
  },
  "vny": {
    "ro": "vny",
    "ur": "ثني",
    "en": "Root: ث - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "rfe": {
    "ro": "rfe",
    "ur": "رفع",
    "en": "Root: ر - ف - ع",
    "alt": [],
    "cat": "root"
  },
  "wdd": {
    "ro": "wdd",
    "ur": "ودد",
    "en": "Root: و - د - د",
    "alt": [],
    "cat": "root"
  },
  "syr": {
    "ro": "syr",
    "ur": "صير",
    "en": "Root: ص - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "jdl": {
    "ro": "jdl",
    "ur": "جدل",
    "en": "Root: ج - د - ل",
    "alt": [],
    "cat": "root"
  },
  "jnd": {
    "ro": "jnd",
    "ur": "جند",
    "en": "Root: ج - ن - د",
    "alt": [],
    "cat": "root"
  },
  "tyr": {
    "ro": "tyr",
    "ur": "طير",
    "en": "Root: ط - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "fwz": {
    "ro": "fwz",
    "ur": "فوز",
    "en": "Root: ف - و - ز",
    "alt": [],
    "cat": "root"
  },
  "dry": {
    "ro": "dry",
    "ur": "دري",
    "en": "Root: د - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "yqn": {
    "ro": "yqn",
    "ur": "يقن",
    "en": "Certainty / Conviction",
    "alt": [],
    "cat": "root"
  },
  "pukhta aitbaar": {
    "ro": "pukhta aitbaar",
    "ur": "يقن",
    "en": "Certainty / Conviction",
    "alt": [],
    "cat": "root"
  },
  "xlw": {
    "ro": "xlw",
    "ur": "خلو",
    "en": "Root: خ - ل - و",
    "alt": [],
    "cat": "root"
  },
  "hwt": {
    "ro": "hwt",
    "ur": "حوط",
    "en": "Root: ح - و - ط",
    "alt": [],
    "cat": "root"
  },
  "sbe": {
    "ro": "sbe",
    "ur": "سبع",
    "en": "Root: س - ب - ع",
    "alt": [],
    "cat": "root"
  },
  "edl": {
    "ro": "edl",
    "ur": "عدل",
    "en": "Justice / Fairness / Balance",
    "alt": [],
    "cat": "root"
  },
  "insaaf": {
    "ro": "insaaf",
    "ur": "عدل",
    "en": "Justice / Fairness / Balance",
    "alt": [],
    "cat": "root"
  },
  "barabari": {
    "ro": "barabari",
    "ur": "عدل",
    "en": "Justice / Fairness / Balance",
    "alt": [],
    "cat": "root"
  },
  "$qq": {
    "ro": "$qq",
    "ur": "شقق",
    "en": "Root: ش - ق - ق",
    "alt": [],
    "cat": "root"
  },
  "abd": {
    "ro": "abd",
    "ur": "ابد",
    "en": "Root: ا - ب - د",
    "alt": [],
    "cat": "root"
  },
  "vwb": {
    "ro": "vwb",
    "ur": "ثوب",
    "en": "Root: ث - و - ب",
    "alt": [],
    "cat": "root"
  },
  "rjw": {
    "ro": "rjw",
    "ur": "رجو",
    "en": "Root: ر - ج - و",
    "alt": [],
    "cat": "root"
  },
  "vql": {
    "ro": "vql",
    "ur": "ثقل",
    "en": "Root: ث - ق - ل",
    "alt": [],
    "cat": "root"
  },
  "n$a": {
    "ro": "n$a",
    "ur": "نشا",
    "en": "Root: ن - ش - ا",
    "alt": [],
    "cat": "root"
  },
  "$jr": {
    "ro": "$jr",
    "ur": "شجر",
    "en": "Root: ش - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "mnn": {
    "ro": "mnn",
    "ur": "منن",
    "en": "Root: م - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "bwb": {
    "ro": "bwb",
    "ur": "بوب",
    "en": "Root: ب - و - ب",
    "alt": [],
    "cat": "root"
  },
  "e$r": {
    "ro": "e$r",
    "ur": "عشر",
    "en": "Root: ع - ش - ر",
    "alt": [],
    "cat": "root"
  },
  "ejb": {
    "ro": "ejb",
    "ur": "عجب",
    "en": "Root: ع - ج - ب",
    "alt": [],
    "cat": "root"
  },
  "msk": {
    "ro": "msk",
    "ur": "مسك",
    "en": "Root: م - س - ك",
    "alt": [],
    "cat": "root"
  },
  "grr": {
    "ro": "grr",
    "ur": "غرر",
    "en": "Root: غ - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "wzr": {
    "ro": "wzr",
    "ur": "وزر",
    "en": "Root: و - ز - ر",
    "alt": [],
    "cat": "root"
  },
  "qmr": {
    "ro": "qmr",
    "ur": "قمر",
    "en": "Root: ق - م - ر",
    "alt": [],
    "cat": "root"
  },
  "nbt": {
    "ro": "nbt",
    "ur": "نبت",
    "en": "Root: ن - ب - ت",
    "alt": [],
    "cat": "root"
  },
  "xzy": {
    "ro": "xzy",
    "ur": "خزي",
    "en": "Root: خ - ز - ي",
    "alt": [],
    "cat": "root"
  },
  "hwn": {
    "ro": "hwn",
    "ur": "هون",
    "en": "Root: ه - و - ن",
    "alt": [],
    "cat": "root"
  },
  "jhm": {
    "ro": "jhm",
    "ur": "جحم",
    "en": "Root: ج - ح - م",
    "alt": [],
    "cat": "root"
  },
  "wde": {
    "ro": "wde",
    "ur": "وضع",
    "en": "Root: و - ض - ع",
    "alt": [],
    "cat": "root"
  },
  "ejz": {
    "ro": "ejz",
    "ur": "عجز",
    "en": "Root: ع - ج - ز",
    "alt": [],
    "cat": "root"
  },
  "$ry": {
    "ro": "$ry",
    "ur": "شري",
    "en": "Root: ش - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "hwl": {
    "ro": "hwl",
    "ur": "حول",
    "en": "Root: ح - و - ل",
    "alt": [],
    "cat": "root"
  },
  "sqy": {
    "ro": "sqy",
    "ur": "سقي",
    "en": "Root: س - ق - ي",
    "alt": [],
    "cat": "root"
  },
  "wez": {
    "ro": "wez",
    "ur": "وعظ",
    "en": "Root: و - ع - ظ",
    "alt": [],
    "cat": "root"
  },
  "hdr": {
    "ro": "hdr",
    "ur": "حضر",
    "en": "Root: ح - ض - ر",
    "alt": [],
    "cat": "root"
  },
  "flk": {
    "ro": "flk",
    "ur": "فلك",
    "en": "Root: ف - ل - ك",
    "alt": [],
    "cat": "root"
  },
  "btn": {
    "ro": "btn",
    "ur": "بطن",
    "en": "Root: ب - ط - ن",
    "alt": [],
    "cat": "root"
  },
  "hdd": {
    "ro": "hdd",
    "ur": "حدد",
    "en": "Root: ح - د - د",
    "alt": [],
    "cat": "root"
  },
  "bst": {
    "ro": "bst",
    "ur": "بسط",
    "en": "Root: ب - س - ط",
    "alt": [],
    "cat": "root"
  },
  "qst": {
    "ro": "qst",
    "ur": "قسط",
    "en": "Root: ق - س - ط",
    "alt": [],
    "cat": "root"
  },
  "whb": {
    "ro": "whb",
    "ur": "وهب",
    "en": "Root: و - ه - ب",
    "alt": [],
    "cat": "root"
  },
  "lsn": {
    "ro": "lsn",
    "ur": "لسن",
    "en": "Root: ل - س - ن",
    "alt": [],
    "cat": "root"
  },
  "sly": {
    "ro": "sly",
    "ur": "صلي",
    "en": "Root: ص - ل - ي",
    "alt": [],
    "cat": "root"
  },
  "gdb": {
    "ro": "gdb",
    "ur": "غضب",
    "en": "Root: غ - ض - ب",
    "alt": [],
    "cat": "root"
  },
  "mrd": {
    "ro": "mrd",
    "ur": "مرض",
    "en": "Sickness / Disease / Malice",
    "alt": [],
    "cat": "root"
  },
  "kwd": {
    "ro": "kwd",
    "ur": "كود",
    "en": "Root: ك - و - د",
    "alt": [],
    "cat": "root"
  },
  "vmr": {
    "ro": "vmr",
    "ur": "ثمر",
    "en": "Root: ث - م - ر",
    "alt": [],
    "cat": "root"
  },
  "fjr": {
    "ro": "fjr",
    "ur": "فجر",
    "en": "Root: ف - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "*ll": {
    "ro": "*ll",
    "ur": "ذلل",
    "en": "Root: ذ - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "jhl": {
    "ro": "jhl",
    "ur": "جهل",
    "en": "Root: ج - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "emr": {
    "ro": "emr",
    "ur": "عمر",
    "en": "Root: ع - م - ر",
    "alt": [],
    "cat": "root"
  },
  "fh$": {
    "ro": "fh$",
    "ur": "فحش",
    "en": "Root: ف - ح - ش",
    "alt": [],
    "cat": "root"
  },
  "rqb": {
    "ro": "rqb",
    "ur": "رقب",
    "en": "Root: ر - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "a*y": {
    "ro": "a*y",
    "ur": "اذي",
    "en": "Root: ا - ذ - ي",
    "alt": [],
    "cat": "root"
  },
  "wqe": {
    "ro": "wqe",
    "ur": "وقع",
    "en": "Root: و - ق - ع",
    "alt": [],
    "cat": "root"
  },
  "m$y": {
    "ro": "m$y",
    "ur": "مشي",
    "en": "Root: م - ش - ي",
    "alt": [],
    "cat": "root"
  },
  "lbs": {
    "ro": "lbs",
    "ur": "لبس",
    "en": "Root: ل - ب - س",
    "alt": [],
    "cat": "root"
  },
  "grq": {
    "ro": "grq",
    "ur": "غرق",
    "en": "Root: غ - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "ytm": {
    "ro": "ytm",
    "ur": "يتم",
    "en": "Root: ي - ت - م",
    "alt": [],
    "cat": "root"
  },
  "sre": {
    "ro": "sre",
    "ur": "سرع",
    "en": "Root: س - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "nkh": {
    "ro": "nkh",
    "ur": "نكح",
    "en": "Root: ن - ك - ح",
    "alt": [],
    "cat": "root"
  },
  "tlq": {
    "ro": "tlq",
    "ur": "طلق",
    "en": "Root: ط - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "wzn": {
    "ro": "wzn",
    "ur": "وزن",
    "en": "Root: و - ز - ن",
    "alt": [],
    "cat": "root"
  },
  "rbe": {
    "ro": "rbe",
    "ur": "ربع",
    "en": "Root: ر - ب - ع",
    "alt": [],
    "cat": "root"
  },
  "xta": {
    "ro": "xta",
    "ur": "خطا",
    "en": "Root: خ - ط - ا",
    "alt": [],
    "cat": "root"
  },
  "alf": {
    "ro": "alf",
    "ur": "الف",
    "en": "Root: ا - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "tmm": {
    "ro": "tmm",
    "ur": "تمم",
    "en": "Root: ت - م - م",
    "alt": [],
    "cat": "root"
  },
  "gwy": {
    "ro": "gwy",
    "ur": "غوي",
    "en": "Root: غ - و - ي",
    "alt": [],
    "cat": "root"
  },
  "trb": {
    "ro": "trb",
    "ur": "ترب",
    "en": "Root: ت - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "frh": {
    "ro": "frh",
    "ur": "فرح",
    "en": "Joy / Delight / Exultation",
    "alt": [],
    "cat": "root"
  },
  "shadmani": {
    "ro": "shadmani",
    "ur": "فرح",
    "en": "Joy / Delight / Exultation",
    "alt": [],
    "cat": "root"
  },
  "itrana": {
    "ro": "itrana",
    "ur": "فرح",
    "en": "Joy / Delight / Exultation",
    "alt": [],
    "cat": "root"
  },
  "erb": {
    "ro": "erb",
    "ur": "عرب",
    "en": "Root: ع - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "h*r": {
    "ro": "h*r",
    "ur": "حذر",
    "en": "Root: ح - ذ - ر",
    "alt": [],
    "cat": "root"
  },
  "ktm": {
    "ro": "ktm",
    "ur": "كتم",
    "en": "Root: ك - ت - م",
    "alt": [],
    "cat": "root"
  },
  "hwd": {
    "ro": "hwd",
    "ur": "هود",
    "en": "Root: ه - و - د",
    "alt": [],
    "cat": "root"
  },
  "mny": {
    "ro": "mny",
    "ur": "مني",
    "en": "Root: م - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "$hr": {
    "ro": "$hr",
    "ur": "شهر",
    "en": "Root: ش - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "hlm": {
    "ro": "hlm",
    "ur": "حلم",
    "en": "Root: ح - ل - م",
    "alt": [],
    "cat": "root"
  },
  "bqy": {
    "ro": "bqy",
    "ur": "بقي",
    "en": "Root: ب - ق - ي",
    "alt": [],
    "cat": "root"
  },
  "snn": {
    "ro": "snn",
    "ur": "سنن",
    "en": "Root: س - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "fty": {
    "ro": "fty",
    "ur": "فتي",
    "en": "Root: ف - ت - ي",
    "alt": [],
    "cat": "root"
  },
  "avr": {
    "ro": "avr",
    "ur": "اثر",
    "en": "Root: ا - ث - ر",
    "alt": [],
    "cat": "root"
  },
  "hmm": {
    "ro": "hmm",
    "ur": "حمم",
    "en": "Root: ح - م - م",
    "alt": [],
    "cat": "root"
  },
  "n$r": {
    "ro": "n$r",
    "ur": "نشر",
    "en": "Root: ن - ش - ر",
    "alt": [],
    "cat": "root"
  },
  "snw": {
    "ro": "snw",
    "ur": "سنو",
    "en": "Root: س - ن - و",
    "alt": [],
    "cat": "root"
  },
  "mry": {
    "ro": "mry",
    "ur": "مري",
    "en": "Root: م - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "drj": {
    "ro": "drj",
    "ur": "درج",
    "en": "Root: د - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "rbw": {
    "ro": "rbw",
    "ur": "ربو",
    "en": "Root: ر - ب - و",
    "alt": [],
    "cat": "root"
  },
  "nxl": {
    "ro": "nxl",
    "ur": "نخل",
    "en": "Root: ن - خ - ل",
    "alt": [],
    "cat": "root"
  },
  "nze": {
    "ro": "nze",
    "ur": "نزع",
    "en": "Root: ن - ز - ع",
    "alt": [],
    "cat": "root"
  },
  "nfx": {
    "ro": "nfx",
    "ur": "نفخ",
    "en": "Root: ن - ف - خ",
    "alt": [],
    "cat": "root"
  },
  "fqh": {
    "ro": "fqh",
    "ur": "فقه",
    "en": "Root: ف - ق - ه",
    "alt": [],
    "cat": "root"
  },
  "sne": {
    "ro": "sne",
    "ur": "صنع",
    "en": "Root: ص - ن - ع",
    "alt": [],
    "cat": "root"
  },
  "hzb": {
    "ro": "hzb",
    "ur": "حزب",
    "en": "Root: ح - ز - ب",
    "alt": [],
    "cat": "root"
  },
  "leb": {
    "ro": "leb",
    "ur": "لعب",
    "en": "Root: ل - ع - ب",
    "alt": [],
    "cat": "root"
  },
  "ftr": {
    "ro": "ftr",
    "ur": "فطر",
    "en": "Root: ف - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "k$f": {
    "ro": "k$f",
    "ur": "كشف",
    "en": "Root: ك - ش - ف",
    "alt": [],
    "cat": "root"
  },
  "vmn": {
    "ro": "vmn",
    "ur": "ثمن",
    "en": "Root: ث - م - ن",
    "alt": [],
    "cat": "root"
  },
  "grb": {
    "ro": "grb",
    "ur": "غرب",
    "en": "Root: غ - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "bld": {
    "ro": "bld",
    "ur": "بلد",
    "en": "Root: ب - ل - د",
    "alt": [],
    "cat": "root"
  },
  "r$d": {
    "ro": "r$d",
    "ur": "رشد",
    "en": "Root: ر - ش - د",
    "alt": [],
    "cat": "root"
  },
  "swr": {
    "ro": "swr",
    "ur": "صور",
    "en": "Root: ص - و - ر",
    "alt": [],
    "cat": "root"
  },
  "tle": {
    "ro": "tle",
    "ur": "طلع",
    "en": "Root: ط - ل - ع",
    "alt": [],
    "cat": "root"
  },
  "ser": {
    "ro": "ser",
    "ur": "سعر",
    "en": "Root: س - ع - ر",
    "alt": [],
    "cat": "root"
  },
  "fkh": {
    "ro": "fkh",
    "ur": "فكه",
    "en": "Root: ف - ك - ه",
    "alt": [],
    "cat": "root"
  },
  "frd": {
    "ro": "frd",
    "ur": "فرض",
    "en": "Root: ف - ر - ض",
    "alt": [],
    "cat": "root"
  },
  "mll": {
    "ro": "mll",
    "ur": "ملل",
    "en": "Root: م - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "dbb": {
    "ro": "dbb",
    "ur": "دبب",
    "en": "Root: د - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "ras": {
    "ro": "ras",
    "ur": "راس",
    "en": "Root: ر - ا - س",
    "alt": [],
    "cat": "root"
  },
  "xsm": {
    "ro": "xsm",
    "ur": "خصم",
    "en": "Root: خ - ص - م",
    "alt": [],
    "cat": "root"
  },
  "fkr": {
    "ro": "fkr",
    "ur": "فكر",
    "en": "Root: ف - ك - ر",
    "alt": [],
    "cat": "root"
  },
  "vbt": {
    "ro": "vbt",
    "ur": "ثبت",
    "en": "Root: ث - ب - ت",
    "alt": [],
    "cat": "root"
  },
  "ldn": {
    "ro": "ldn",
    "ur": "لدن",
    "en": "Root: ل - د - ن",
    "alt": [],
    "cat": "root"
  },
  "nfr": {
    "ro": "nfr",
    "ur": "نفر",
    "en": "Root: ن - ف - ر",
    "alt": [],
    "cat": "root"
  },
  "mkn": {
    "ro": "mkn",
    "ur": "مكن",
    "en": "Root: م - ك - ن",
    "alt": [],
    "cat": "root"
  },
  "nwb": {
    "ro": "nwb",
    "ur": "نوب",
    "en": "Root: ن - و - ب",
    "alt": [],
    "cat": "root"
  },
  "x$e": {
    "ro": "x$e",
    "ur": "خشع",
    "en": "Root: خ - ش - ع",
    "alt": [],
    "cat": "root"
  },
  "bwa": {
    "ro": "bwa",
    "ur": "بوا",
    "en": "Root: ب - و - ا",
    "alt": [],
    "cat": "root"
  },
  "ew*": {
    "ro": "ew*",
    "ur": "عوذ",
    "en": "Root: ع - و - ذ",
    "alt": [],
    "cat": "root"
  },
  "xff": {
    "ro": "xff",
    "ur": "خفف",
    "en": "Root: خ - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "mne": {
    "ro": "mne",
    "ur": "منع",
    "en": "Root: م - ن - ع",
    "alt": [],
    "cat": "root"
  },
  "$rq": {
    "ro": "$rq",
    "ur": "شرق",
    "en": "Root: ش - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "sfw": {
    "ro": "sfw",
    "ur": "صفو",
    "en": "Root: ص - ف - و",
    "alt": [],
    "cat": "root"
  },
  "rbs": {
    "ro": "rbs",
    "ur": "ربص",
    "en": "Root: ر - ب - ص",
    "alt": [],
    "cat": "root"
  },
  "nqm": {
    "ro": "nqm",
    "ur": "نقم",
    "en": "Root: ن - ق - م",
    "alt": [],
    "cat": "root"
  },
  "awb": {
    "ro": "awb",
    "ur": "اوب",
    "en": "Root: ا - و - ب",
    "alt": [],
    "cat": "root"
  },
  "zem": {
    "ro": "zem",
    "ur": "زعم",
    "en": "Root: ز - ع - م",
    "alt": [],
    "cat": "root"
  },
  "swq": {
    "ro": "swq",
    "ur": "سوق",
    "en": "Root: س - و - ق",
    "alt": [],
    "cat": "root"
  },
  "mdn": {
    "ro": "mdn",
    "ur": "مدن",
    "en": "Root: م - د - ن",
    "alt": [],
    "cat": "root"
  },
  "jhr": {
    "ro": "jhr",
    "ur": "جهر",
    "en": "Root: ج - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "eln": {
    "ro": "eln",
    "ur": "علن",
    "en": "Root: ع - ل - ن",
    "alt": [],
    "cat": "root"
  },
  "lbb": {
    "ro": "lbb",
    "ur": "لبب",
    "en": "Root: ل - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "xwn": {
    "ro": "xwn",
    "ur": "خون",
    "en": "Root: خ - و - ن",
    "alt": [],
    "cat": "root"
  },
  "mhd": {
    "ro": "mhd",
    "ur": "مهد",
    "en": "Root: م - ه - د",
    "alt": [],
    "cat": "root"
  },
  "hbt": {
    "ro": "hbt",
    "ur": "حبط",
    "en": "Root: ح - ب - ط",
    "alt": [],
    "cat": "root"
  },
  "xbv": {
    "ro": "xbv",
    "ur": "خبث",
    "en": "Root: خ - ب - ث",
    "alt": [],
    "cat": "root"
  },
  "gdw": {
    "ro": "gdw",
    "ur": "غدو",
    "en": "Root: غ - د - و",
    "alt": [],
    "cat": "root"
  },
  "gll": {
    "ro": "gll",
    "ur": "غلل",
    "en": "Root: غ - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "etd": {
    "ro": "etd",
    "ur": "عتد",
    "en": "Root: ع - ت - د",
    "alt": [],
    "cat": "root"
  },
  "str": {
    "ro": "str",
    "ur": "سطر",
    "en": "Root: س - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "lhw": {
    "ro": "lhw",
    "ur": "لهو",
    "en": "Root: ل - ه - و",
    "alt": [],
    "cat": "root"
  },
  "fad": {
    "ro": "fad",
    "ur": "فاد",
    "en": "Root: ف - ا - د",
    "alt": [],
    "cat": "root"
  },
  "kyl": {
    "ro": "kyl",
    "ur": "كيل",
    "en": "Root: ك - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "smm": {
    "ro": "smm",
    "ur": "صمم",
    "en": "Root: ص - م - م",
    "alt": [],
    "cat": "root"
  },
  "swm": {
    "ro": "swm",
    "ur": "سوم",
    "en": "Fasting / Abstaining",
    "alt": [],
    "cat": "root"
  },
  "hrr": {
    "ro": "hrr",
    "ur": "حرر",
    "en": "Root: ح - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "kff": {
    "ro": "kff",
    "ur": "كفف",
    "en": "Root: ك - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "rkb": {
    "ro": "rkb",
    "ur": "ركب",
    "en": "Root: ر - ك - ب",
    "alt": [],
    "cat": "root"
  },
  "bye": {
    "ro": "bye",
    "ur": "بيع",
    "en": "Root: ب - ي - ع",
    "alt": [],
    "cat": "root"
  },
  "hrj": {
    "ro": "hrj",
    "ur": "حرج",
    "en": "Root: ح - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "mtr": {
    "ro": "mtr",
    "ur": "مطر",
    "en": "Root: م - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "$kk": {
    "ro": "$kk",
    "ur": "شكك",
    "en": "Root: ش - ك - ك",
    "alt": [],
    "cat": "root"
  },
  "bda": {
    "ro": "bda",
    "ur": "بدا",
    "en": "Beginning / Origin / Creating",
    "alt": [],
    "cat": "root"
  },
  "shuru karna": {
    "ro": "shuru karna",
    "ur": "بدا",
    "en": "Beginning / Origin / Creating",
    "alt": [],
    "cat": "root"
  },
  "ibtida karna": {
    "ro": "ibtida karna",
    "ur": "بدا",
    "en": "Beginning / Origin / Creating",
    "alt": [],
    "cat": "root"
  },
  "hrv": {
    "ro": "hrv",
    "ur": "حرث",
    "en": "Root: ح - ر - ث",
    "alt": [],
    "cat": "root"
  },
  "roza rakhna": {
    "ro": "roza rakhna",
    "ur": "صوم",
    "en": "Fasting / Abstaining",
    "alt": [],
    "cat": "root"
  },
  "baaz rehna": {
    "ro": "baaz rehna",
    "ur": "صوم",
    "en": "Fasting / Abstaining",
    "alt": [],
    "cat": "root"
  },
  "fqr": {
    "ro": "fqr",
    "ur": "فقر",
    "en": "Poverty / Neediness",
    "alt": [],
    "cat": "root"
  },
  "faqr": {
    "ro": "faqr",
    "ur": "فقر",
    "en": "Poverty / Neediness",
    "alt": [],
    "cat": "root"
  },
  "mohtaji": {
    "ro": "mohtaji",
    "ur": "فقر",
    "en": "Poverty / Neediness",
    "alt": [],
    "cat": "root"
  },
  "ghurbat": {
    "ro": "ghurbat",
    "ur": "فقر",
    "en": "Poverty / Neediness",
    "alt": [],
    "cat": "root"
  },
  "wlj": {
    "ro": "wlj",
    "ur": "ولج",
    "en": "Root: و - ل - ج",
    "alt": [],
    "cat": "root"
  },
  "rjm": {
    "ro": "rjm",
    "ur": "رجم",
    "en": "Root: ر - ج - م",
    "alt": [],
    "cat": "root"
  },
  "e$w": {
    "ro": "e$w",
    "ur": "عشو",
    "en": "Root: ع - ش - و",
    "alt": [],
    "cat": "root"
  },
  "vwy": {
    "ro": "vwy",
    "ur": "ثوي",
    "en": "Root: ث - و - ي",
    "alt": [],
    "cat": "root"
  },
  "lwm": {
    "ro": "lwm",
    "ur": "لوم",
    "en": "Root: ل - و - م",
    "alt": [],
    "cat": "root"
  },
  "wsf": {
    "ro": "wsf",
    "ur": "وصف",
    "en": "Root: و - ص - ف",
    "alt": [],
    "cat": "root"
  },
  "zre": {
    "ro": "zre",
    "ur": "زرع",
    "en": "Root: ز - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "rsw": {
    "ro": "rsw",
    "ur": "رسو",
    "en": "Root: ر - س - و",
    "alt": [],
    "cat": "root"
  },
  "etw": {
    "ro": "etw",
    "ur": "عطو",
    "en": "Root: ع - ط - و",
    "alt": [],
    "cat": "root"
  },
  "sff": {
    "ro": "sff",
    "ur": "صفف",
    "en": "Root: ص - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "aby": {
    "ro": "aby",
    "ur": "ابي",
    "en": "Root: ا - ب - ي",
    "alt": [],
    "cat": "root"
  },
  "rke": {
    "ro": "rke",
    "ur": "ركع",
    "en": "Root: ر - ك - ع",
    "alt": [],
    "cat": "root"
  },
  "fdy": {
    "ro": "fdy",
    "ur": "فدي",
    "en": "Root: ف - د - ي",
    "alt": [],
    "cat": "root"
  },
  "qnt": {
    "ro": "qnt",
    "ur": "قنت",
    "en": "Root: ق - ن - ت",
    "alt": [],
    "cat": "root"
  },
  "raf": {
    "ro": "raf",
    "ur": "راف",
    "en": "Root: ر - ا - ف",
    "alt": [],
    "cat": "root"
  },
  "wqt": {
    "ro": "wqt",
    "ur": "وقت",
    "en": "Root: و - ق - ت",
    "alt": [],
    "cat": "root"
  },
  "qrd": {
    "ro": "qrd",
    "ur": "قرض",
    "en": "Root: ق - ر - ض",
    "alt": [],
    "cat": "root"
  },
  "xll": {
    "ro": "xll",
    "ur": "خلل",
    "en": "Root: خ - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "tmn": {
    "ro": "tmn",
    "ur": "طمن",
    "en": "Root: ط - م - ن",
    "alt": [],
    "cat": "root"
  },
  "sgr": {
    "ro": "sgr",
    "ur": "صغر",
    "en": "Root: ص - غ - ر",
    "alt": [],
    "cat": "root"
  },
  "$hw": {
    "ro": "$hw",
    "ur": "شهو",
    "en": "Root: ش - ه - و",
    "alt": [],
    "cat": "root"
  },
  "glm": {
    "ro": "glm",
    "ur": "غلم",
    "en": "Root: غ - ل - م",
    "alt": [],
    "cat": "root"
  },
  "hwr": {
    "ro": "hwr",
    "ur": "حور",
    "en": "Root: ح - و - ر",
    "alt": [],
    "cat": "root"
  },
  "esm": {
    "ro": "esm",
    "ur": "عصم",
    "en": "Root: ع - ص - م",
    "alt": [],
    "cat": "root"
  },
  "fwh": {
    "ro": "fwh",
    "ur": "فوه",
    "en": "Root: ف - و - ه",
    "alt": [],
    "cat": "root"
  },
  "glz": {
    "ro": "glz",
    "ur": "غلظ",
    "en": "Root: غ - ل - ظ",
    "alt": [],
    "cat": "root"
  },
  "jwr": {
    "ro": "jwr",
    "ur": "جور",
    "en": "Root: ج - و - ر",
    "alt": [],
    "cat": "root"
  },
  "jld": {
    "ro": "jld",
    "ur": "جلد",
    "en": "Root: ج - ل - د",
    "alt": [],
    "cat": "root"
  },
  "hlf": {
    "ro": "hlf",
    "ur": "حلف",
    "en": "Root: ح - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "yas": {
    "ro": "yas",
    "ur": "ياس",
    "en": "Root: ي - ا - س",
    "alt": [],
    "cat": "root"
  },
  "bgt": {
    "ro": "bgt",
    "ur": "بغت",
    "en": "Root: ب - غ - ت",
    "alt": [],
    "cat": "root"
  },
  "xzn": {
    "ro": "xzn",
    "ur": "خزن",
    "en": "Root: خ - ز - ن",
    "alt": [],
    "cat": "root"
  },
  "njm": {
    "ro": "njm",
    "ur": "نجم",
    "en": "Root: ن - ج - م",
    "alt": [],
    "cat": "root"
  },
  "dyq": {
    "ro": "dyq",
    "ur": "ضيق",
    "en": "Root: ض - ي - ق",
    "alt": [],
    "cat": "root"
  },
  "nsh": {
    "ro": "nsh",
    "ur": "نصح",
    "en": "Root: ن - ص - ح",
    "alt": [],
    "cat": "root"
  },
  "syh": {
    "ro": "syh",
    "ur": "صيح",
    "en": "Root: ص - ي - ح",
    "alt": [],
    "cat": "root"
  },
  "$bh": {
    "ro": "$bh",
    "ur": "شبه",
    "en": "Root: ش - ب - ه",
    "alt": [],
    "cat": "root"
  },
  "wsl": {
    "ro": "wsl",
    "ur": "وصل",
    "en": "Root: و - ص - ل",
    "alt": [],
    "cat": "root"
  },
  "rhb": {
    "ro": "rhb",
    "ur": "رهب",
    "en": "Root: ر - ه - ب",
    "alt": [],
    "cat": "root"
  },
  "esw": {
    "ro": "esw",
    "ur": "عصو",
    "en": "Root: ع - ص - و",
    "alt": [],
    "cat": "root"
  },
  "bkr": {
    "ro": "bkr",
    "ur": "بكر",
    "en": "Root: ب - ك - ر",
    "alt": [],
    "cat": "root"
  },
  "tme": {
    "ro": "tme",
    "ur": "طمع",
    "en": "Root: ط - م - ع",
    "alt": [],
    "cat": "root"
  },
  "nb*": {
    "ro": "nb*",
    "ur": "نبذ",
    "en": "Root: ن - ب - ذ",
    "alt": [],
    "cat": "root"
  },
  "nyl": {
    "ro": "nyl",
    "ur": "نيل",
    "en": "Root: ن - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "hnf": {
    "ro": "hnf",
    "ur": "حنف",
    "en": "Root: ح - ن - ف",
    "alt": [],
    "cat": "root"
  },
  "hsr": {
    "ro": "hsr",
    "ur": "حسر",
    "en": "Root: ح - س - ر",
    "alt": [],
    "cat": "root"
  },
  "lhm": {
    "ro": "lhm",
    "ur": "لحم",
    "en": "Root: ل - ح - م",
    "alt": [],
    "cat": "root"
  },
  "sfr": {
    "ro": "sfr",
    "ur": "سفر",
    "en": "Root: س - ف - ر",
    "alt": [],
    "cat": "root"
  },
  "esr": {
    "ro": "esr",
    "ur": "عسر",
    "en": "Root: ع - س - ر",
    "alt": [],
    "cat": "root"
  },
  "byd": {
    "ro": "byd",
    "ur": "بيض",
    "en": "Root: ب - ي - ض",
    "alt": [],
    "cat": "root"
  },
  "xtb": {
    "ro": "xtb",
    "ur": "خطب",
    "en": "Root: خ - ط - ب",
    "alt": [],
    "cat": "root"
  },
  "knn": {
    "ro": "knn",
    "ur": "كنن",
    "en": "Root: ك - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "tyn": {
    "ro": "tyn",
    "ur": "طين",
    "en": "Root: ط - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "jby": {
    "ro": "jby",
    "ur": "جبي",
    "en": "Root: ج - ب - ي",
    "alt": [],
    "cat": "root"
  },
  "bxl": {
    "ro": "bxl",
    "ur": "بخل",
    "en": "Root: ب - خ - ل",
    "alt": [],
    "cat": "root"
  },
  "drk": {
    "ro": "drk",
    "ur": "درك",
    "en": "Root: د - ر - ك",
    "alt": [],
    "cat": "root"
  },
  "wdy": {
    "ro": "wdy",
    "ur": "ودي",
    "en": "Root: و - د - ي",
    "alt": [],
    "cat": "root"
  },
  "xwd": {
    "ro": "xwd",
    "ur": "خوض",
    "en": "Root: خ - و - ض",
    "alt": [],
    "cat": "root"
  },
  "$ye": {
    "ro": "$ye",
    "ur": "شيع",
    "en": "Root: ش - ي - ع",
    "alt": [],
    "cat": "root"
  },
  "$ml": {
    "ro": "$ml",
    "ur": "شمل",
    "en": "Root: ش - م - ل",
    "alt": [],
    "cat": "root"
  },
  "xrr": {
    "ro": "xrr",
    "ur": "خرر",
    "en": "Root: خ - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "e*r": {
    "ro": "e*r",
    "ur": "عذر",
    "en": "Root: ع - ذ - ر",
    "alt": [],
    "cat": "root"
  },
  "$qw": {
    "ro": "$qw",
    "ur": "شقو",
    "en": "Root: ش - ق - و",
    "alt": [],
    "cat": "root"
  },
  "sjn": {
    "ro": "sjn",
    "ur": "سجن",
    "en": "Root: س - ج - ن",
    "alt": [],
    "cat": "root"
  },
  "slk": {
    "ro": "slk",
    "ur": "سلك",
    "en": "Root: س - ل - ك",
    "alt": [],
    "cat": "root"
  },
  "ntf": {
    "ro": "ntf",
    "ur": "نطف",
    "en": "Root: ن - ط - ف",
    "alt": [],
    "cat": "root"
  },
  "ntq": {
    "ro": "ntq",
    "ur": "نطق",
    "en": "Root: ن - ط - ق",
    "alt": [],
    "cat": "root"
  },
  "ewn": {
    "ro": "ewn",
    "ur": "عون",
    "en": "Root: ع - و - ن",
    "alt": [],
    "cat": "root"
  },
  "sfh": {
    "ro": "sfh",
    "ur": "سفه",
    "en": "Root: س - ف - ه",
    "alt": [],
    "cat": "root"
  },
  "wqd": {
    "ro": "wqd",
    "ur": "وقد",
    "en": "Root: و - ق - د",
    "alt": [],
    "cat": "root"
  },
  "seq": {
    "ro": "seq",
    "ur": "صعق",
    "en": "Root: ص - ع - ق",
    "alt": [],
    "cat": "root"
  },
  "gmm": {
    "ro": "gmm",
    "ur": "غمم",
    "en": "Root: غ - م - م",
    "alt": [],
    "cat": "root"
  },
  "twr": {
    "ro": "twr",
    "ur": "طور",
    "en": "Root: ط - و - ر",
    "alt": [],
    "cat": "root"
  },
  "ayd": {
    "ro": "ayd",
    "ur": "ايد",
    "en": "Root: ا - ي - د",
    "alt": [],
    "cat": "root"
  },
  "sbb": {
    "ro": "sbb",
    "ur": "سبب",
    "en": "Root: س - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "lgw": {
    "ro": "lgw",
    "ur": "لغو",
    "en": "Root: ل - غ - و",
    "alt": [],
    "cat": "root"
  },
  "rde": {
    "ro": "rde",
    "ur": "رضع",
    "en": "Root: ر - ض - ع",
    "alt": [],
    "cat": "root"
  },
  "fay": {
    "ro": "fay",
    "ur": "فاي",
    "en": "Root: ف - ا - ي",
    "alt": [],
    "cat": "root"
  },
  "enb": {
    "ro": "enb",
    "ur": "عنب",
    "en": "Root: ع - ن - ب",
    "alt": [],
    "cat": "root"
  },
  "ymm": {
    "ro": "ymm",
    "ur": "يمم",
    "en": "Root: ي - م - م",
    "alt": [],
    "cat": "root"
  },
  "hrb": {
    "ro": "hrb",
    "ur": "حرب",
    "en": "Root: ح - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "gyz": {
    "ro": "gyz",
    "ur": "غيظ",
    "en": "Root: غ - ي - ظ",
    "alt": [],
    "cat": "root"
  },
  "trf": {
    "ro": "trf",
    "ur": "طرف",
    "en": "Root: ط - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "zbr": {
    "ro": "zbr",
    "ur": "زبر",
    "en": "Root: ز - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "qsr": {
    "ro": "qsr",
    "ur": "قصر",
    "en": "Root: ق - ص - ر",
    "alt": [],
    "cat": "root"
  },
  "trq": {
    "ro": "trq",
    "ur": "طرق",
    "en": "Root: ط - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "jml": {
    "ro": "jml",
    "ur": "جمل",
    "en": "Root: ج - م - ل",
    "alt": [],
    "cat": "root"
  },
  "wrd": {
    "ro": "wrd",
    "ur": "ورد",
    "en": "Root: و - ر - د",
    "alt": [],
    "cat": "root"
  },
  "wka": {
    "ro": "wka",
    "ur": "وكا",
    "en": "Root: و - ك - ا",
    "alt": [],
    "cat": "root"
  },
  "hsy": {
    "ro": "hsy",
    "ur": "حصي",
    "en": "Root: ح - ص - ي",
    "alt": [],
    "cat": "root"
  },
  "frr": {
    "ro": "frr",
    "ur": "فرر",
    "en": "Root: ف - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "$fq": {
    "ro": "$fq",
    "ur": "شفق",
    "en": "Root: ش - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "dmw": {
    "ro": "dmw",
    "ur": "دمو",
    "en": "Root: د - م - و",
    "alt": [],
    "cat": "root"
  },
  "qds": {
    "ro": "qds",
    "ur": "قدس",
    "en": "Root: ق - د - س",
    "alt": [],
    "cat": "root"
  },
  "rjz": {
    "ro": "rjz",
    "ur": "رجز",
    "en": "Root: ر - ج - ز",
    "alt": [],
    "cat": "root"
  },
  "rey": {
    "ro": "rey",
    "ur": "رعي",
    "en": "Root: ر - ع - ي",
    "alt": [],
    "cat": "root"
  },
  "dye": {
    "ro": "dye",
    "ur": "ضيع",
    "en": "Root: ض - ي - ع",
    "alt": [],
    "cat": "root"
  },
  "nqs": {
    "ro": "nqs",
    "ur": "نقص",
    "en": "Root: ن - ق - ص",
    "alt": [],
    "cat": "root"
  },
  "swd": {
    "ro": "swd",
    "ur": "سود",
    "en": "Root: س - و - د",
    "alt": [],
    "cat": "root"
  },
  "zyl": {
    "ro": "zyl",
    "ur": "زيل",
    "en": "Root: ز - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "ezl": {
    "ro": "ezl",
    "ur": "عزل",
    "en": "Root: ع - ز - ل",
    "alt": [],
    "cat": "root"
  },
  "dfe": {
    "ro": "dfe",
    "ur": "دفع",
    "en": "Root: د - ف - ع",
    "alt": [],
    "cat": "root"
  },
  "may": {
    "ro": "may",
    "ur": "ماي",
    "en": "Root: م - ا - ي",
    "alt": [],
    "cat": "root"
  },
  "kfl": {
    "ro": "kfl",
    "ur": "كفل",
    "en": "Root: ك - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "mlw": {
    "ro": "mlw",
    "ur": "ملو",
    "en": "Root: م - ل - و",
    "alt": [],
    "cat": "root"
  },
  "twl": {
    "ro": "twl",
    "ur": "طول",
    "en": "Root: ط - و - ل",
    "alt": [],
    "cat": "root"
  },
  "sfl": {
    "ro": "sfl",
    "ur": "سفل",
    "en": "Root: س - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "jbr": {
    "ro": "jbr",
    "ur": "جبر",
    "en": "Root: ج - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "rjs": {
    "ro": "rjs",
    "ur": "رجس",
    "en": "Root: ر - ج - س",
    "alt": [],
    "cat": "root"
  },
  "hyq": {
    "ro": "hyq",
    "ur": "حيق",
    "en": "Root: ح - ي - ق",
    "alt": [],
    "cat": "root"
  },
  "qhr": {
    "ro": "qhr",
    "ur": "قهر",
    "en": "Root: ق - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "dmr": {
    "ro": "dmr",
    "ur": "دمر",
    "en": "Root: د - م - ر",
    "alt": [],
    "cat": "root"
  },
  "bt$": {
    "ro": "bt$",
    "ur": "بطش",
    "en": "Root: ب - ط - ش",
    "alt": [],
    "cat": "root"
  },
  "asl": {
    "ro": "asl",
    "ur": "اصل",
    "en": "Root: ا - ص - ل",
    "alt": [],
    "cat": "root"
  },
  "dhk": {
    "ro": "dhk",
    "ur": "ضحك",
    "en": "Root: ض - ح - ك",
    "alt": [],
    "cat": "root"
  },
  "rhq": {
    "ro": "rhq",
    "ur": "رهق",
    "en": "Root: ر - ه - ق",
    "alt": [],
    "cat": "root"
  },
  "zlf": {
    "ro": "zlf",
    "ur": "زلف",
    "en": "Root: ز - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "jdd": {
    "ro": "jdd",
    "ur": "جدد",
    "en": "Root: ج - د - د",
    "alt": [],
    "cat": "root"
  },
  "tjr": {
    "ro": "tjr",
    "ur": "تجر",
    "en": "Root: ت - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "nqd": {
    "ro": "nqd",
    "ur": "نقض",
    "en": "Root: ن - ق - ض",
    "alt": [],
    "cat": "root"
  },
  "*bh": {
    "ro": "*bh",
    "ur": "ذبح",
    "en": "Root: ذ - ب - ح",
    "alt": [],
    "cat": "root"
  },
  "sbt": {
    "ro": "sbt",
    "ur": "سبت",
    "en": "Root: س - ب - ت",
    "alt": [],
    "cat": "root"
  },
  "bqr": {
    "ro": "bqr",
    "ur": "بقر",
    "en": "Root: ب - ق - ر",
    "alt": [],
    "cat": "root"
  },
  "lwn": {
    "ro": "lwn",
    "ur": "لون",
    "en": "Root: ل - و - ن",
    "alt": [],
    "cat": "root"
  },
  "ekf": {
    "ro": "ekf",
    "ur": "عكف",
    "en": "Root: ع - ك - ف",
    "alt": [],
    "cat": "root"
  },
  "bvv": {
    "ro": "bvv",
    "ur": "بثث",
    "en": "Root: ب - ث - ث",
    "alt": [],
    "cat": "root"
  },
  "fyd": {
    "ro": "fyd",
    "ur": "فيض",
    "en": "Root: ف - ي - ض",
    "alt": [],
    "cat": "root"
  },
  "qbd": {
    "ro": "qbd",
    "ur": "قبض",
    "en": "Root: ق - ب - ض",
    "alt": [],
    "cat": "root"
  },
  "brz": {
    "ro": "brz",
    "ur": "برز",
    "en": "Root: ب - ر - ز",
    "alt": [],
    "cat": "root"
  },
  "nwm": {
    "ro": "nwm",
    "ur": "نوم",
    "en": "Root: ن - و - م",
    "alt": [],
    "cat": "root"
  },
  "ewm": {
    "ro": "ewm",
    "ur": "عوم",
    "en": "Root: ع - و - م",
    "alt": [],
    "cat": "root"
  },
  "hrq": {
    "ro": "hrq",
    "ur": "حرق",
    "en": "Root: ح - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "zyg": {
    "ro": "zyg",
    "ur": "زيغ",
    "en": "Root: ز - ي - غ",
    "alt": [],
    "cat": "root"
  },
  "ebr": {
    "ro": "ebr",
    "ur": "عبر",
    "en": "Root: ع - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "fdd": {
    "ro": "fdd",
    "ur": "فضض",
    "en": "Root: ف - ض - ض",
    "alt": [],
    "cat": "root"
  },
  "xyl": {
    "ro": "xyl",
    "ur": "خيل",
    "en": "Root: خ - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "dwm": {
    "ro": "dwm",
    "ur": "دوم",
    "en": "Root: د - و - م",
    "alt": [],
    "cat": "root"
  },
  "ewj": {
    "ro": "ewj",
    "ur": "عوج",
    "en": "Root: ع - و - ج",
    "alt": [],
    "cat": "root"
  },
  "whn": {
    "ro": "whn",
    "ur": "وهن",
    "en": "Root: و - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "sed": {
    "ro": "sed",
    "ur": "صعد",
    "en": "Root: ص - ع - د",
    "alt": [],
    "cat": "root"
  },
  "gnm": {
    "ro": "gnm",
    "ur": "غنم",
    "en": "Root: غ - ن - م",
    "alt": [],
    "cat": "root"
  },
  "rmy": {
    "ro": "rmy",
    "ur": "رمي",
    "en": "Root: ر - م - ي",
    "alt": [],
    "cat": "root"
  },
  "srq": {
    "ro": "srq",
    "ur": "سرق",
    "en": "Root: س - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "wqr": {
    "ro": "wqr",
    "ur": "وقر",
    "en": "Root: و - ق - ر",
    "alt": [],
    "cat": "root"
  },
  "hly": {
    "ro": "hly",
    "ur": "حلي",
    "en": "Root: ح - ل - ي",
    "alt": [],
    "cat": "root"
  },
  "enq": {
    "ro": "enq",
    "ur": "عنق",
    "en": "Root: ع - ن - ق",
    "alt": [],
    "cat": "root"
  },
  "knz": {
    "ro": "knz",
    "ur": "كنز",
    "en": "Root: ك - ن - ز",
    "alt": [],
    "cat": "root"
  },
  "erj": {
    "ro": "erj",
    "ur": "عرج",
    "en": "Root: ع - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "zny": {
    "ro": "zny",
    "ur": "زني",
    "en": "Root: ز - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "q*f": {
    "ro": "q*f",
    "ur": "قذف",
    "en": "Root: ق - ذ - ف",
    "alt": [],
    "cat": "root"
  },
  "shf": {
    "ro": "shf",
    "ur": "صحف",
    "en": "Root: ص - ح - ف",
    "alt": [],
    "cat": "root"
  },
  "frj": {
    "ro": "frj",
    "ur": "فرج",
    "en": "Root: ف - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "xtm": {
    "ro": "xtm",
    "ur": "ختم",
    "en": "Root: خ - ت - م",
    "alt": [],
    "cat": "root"
  },
  "brhn": {
    "ro": "brhn",
    "ur": "برهن",
    "en": "Root: ب - ر - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "rgb": {
    "ro": "rgb",
    "ur": "رغب",
    "en": "Root: ر - غ - ب",
    "alt": [],
    "cat": "root"
  },
  "klf": {
    "ro": "klf",
    "ur": "كلف",
    "en": "Root: ك - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "bht": {
    "ro": "bht",
    "ur": "بهت",
    "en": "Root: ب - ه - ت",
    "alt": [],
    "cat": "root"
  },
  "wbl": {
    "ro": "wbl",
    "ur": "وبل",
    "en": "Root: و - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "slf": {
    "ro": "slf",
    "ur": "سلف",
    "en": "Root: س - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "eqr": {
    "ro": "eqr",
    "ur": "عقر",
    "en": "Root: ع - ق - ر",
    "alt": [],
    "cat": "root"
  },
  "xms": {
    "ro": "xms",
    "ur": "خمس",
    "en": "Root: خ - م - س",
    "alt": [],
    "cat": "root"
  },
  "xwl": {
    "ro": "xwl",
    "ur": "خول",
    "en": "Root: خ - و - ل",
    "alt": [],
    "cat": "root"
  },
  "slb": {
    "ro": "slb",
    "ur": "صلب",
    "en": "Root: ص - ل - ب",
    "alt": [],
    "cat": "root"
  },
  "frt": {
    "ro": "frt",
    "ur": "فرط",
    "en": "Root: ف - ر - ط",
    "alt": [],
    "cat": "root"
  },
  "dre": {
    "ro": "dre",
    "ur": "ضرع",
    "en": "Root: ض - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "sqt": {
    "ro": "sqt",
    "ur": "سقط",
    "en": "Root: س - ق - ط",
    "alt": [],
    "cat": "root"
  },
  "xdr": {
    "ro": "xdr",
    "ur": "خضر",
    "en": "Root: خ - ض - ر",
    "alt": [],
    "cat": "root"
  },
  "ltf": {
    "ro": "ltf",
    "ur": "لطف",
    "en": "Root: ل - ط - ف",
    "alt": [],
    "cat": "root"
  },
  "ey$": {
    "ro": "ey$",
    "ur": "عيش",
    "en": "Root: ع - ي - ش",
    "alt": [],
    "cat": "root"
  },
  "hjb": {
    "ro": "hjb",
    "ur": "حجب",
    "en": "Root: ح - ج - ب",
    "alt": [],
    "cat": "root"
  },
  "stt": {
    "ro": "stt",
    "ur": "ستت",
    "en": "Root: س - ت - ت",
    "alt": [],
    "cat": "root"
  },
  "rjf": {
    "ro": "rjf",
    "ur": "رجف",
    "en": "Root: ر - ج - ف",
    "alt": [],
    "cat": "root"
  },
  "gbr": {
    "ro": "gbr",
    "ur": "غبر",
    "en": "Root: غ - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "qbr": {
    "ro": "qbr",
    "ur": "قبر",
    "en": "Root: ق - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "sry": {
    "ro": "sry",
    "ur": "سري",
    "en": "Root: س - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "xsf": {
    "ro": "xsf",
    "ur": "خسف",
    "en": "Root: خ - س - ف",
    "alt": [],
    "cat": "root"
  },
  "swt": {
    "ro": "swt",
    "ur": "صوت",
    "en": "Root: ص - و - ت",
    "alt": [],
    "cat": "root"
  },
  "emh": {
    "ro": "emh",
    "ur": "عمه",
    "en": "Root: ع - م - ه",
    "alt": [],
    "cat": "root"
  },
  "xtf": {
    "ro": "xtf",
    "ur": "خطف",
    "en": "Root: خ - ط - ف",
    "alt": [],
    "cat": "root"
  },
  "qsw": {
    "ro": "qsw",
    "ur": "قسو",
    "en": "Root: ق - س - و",
    "alt": [],
    "cat": "root"
  },
  "nsk": {
    "ro": "nsk",
    "ur": "نسك",
    "en": "Root: ن - س - ك",
    "alt": [],
    "cat": "root"
  },
  "xmr": {
    "ro": "xmr",
    "ur": "خمر",
    "en": "Root: خ - م - ر",
    "alt": [],
    "cat": "root"
  },
  "fya": {
    "ro": "fya",
    "ur": "فيا",
    "en": "Root: ف - ي - ا",
    "alt": [],
    "cat": "root"
  },
  "bel": {
    "ro": "bel",
    "ur": "بعل",
    "en": "Root: ب - ع - ل",
    "alt": [],
    "cat": "root"
  },
  "srh": {
    "ro": "srh",
    "ur": "سرح",
    "en": "Root: س - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "eqd": {
    "ro": "eqd",
    "ur": "عقد",
    "en": "Root: ع - ق - د",
    "alt": [],
    "cat": "root"
  },
  "nsf": {
    "ro": "nsf",
    "ur": "نصف",
    "en": "Root: ن - ص - ف",
    "alt": [],
    "cat": "root"
  },
  "grf": {
    "ro": "grf",
    "ur": "غرف",
    "en": "Root: غ - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "bxs": {
    "ro": "bxs",
    "ur": "بخس",
    "en": "Root: ب - خ - س",
    "alt": [],
    "cat": "root"
  },
  "hbl": {
    "ro": "hbl",
    "ur": "حبل",
    "en": "Root: ح - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "hzz": {
    "ro": "hzz",
    "ur": "حظظ",
    "en": "Root: ح - ظ - ظ",
    "alt": [],
    "cat": "root"
  },
  "skr": {
    "ro": "skr",
    "ur": "سكر",
    "en": "Root: س - ك - ر",
    "alt": [],
    "cat": "root"
  },
  "brj": {
    "ro": "brj",
    "ur": "برج",
    "en": "Root: ب - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "emd": {
    "ro": "emd",
    "ur": "عمد",
    "en": "Root: ع - م - د",
    "alt": [],
    "cat": "root"
  },
  "elq": {
    "ro": "elq",
    "ur": "علق",
    "en": "Root: ع - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "asw": {
    "ro": "asw",
    "ur": "اسو",
    "en": "Root: ا - س - و",
    "alt": [],
    "cat": "root"
  },
  "ndm": {
    "ro": "ndm",
    "ur": "ندم",
    "en": "Root: ن - د - م",
    "alt": [],
    "cat": "root"
  },
  "zyt": {
    "ro": "zyt",
    "ur": "زيت",
    "en": "Root: ز - ي - ت",
    "alt": [],
    "cat": "root"
  },
  "nwq": {
    "ro": "nwq",
    "ur": "نوق",
    "en": "Root: ن - و - ق",
    "alt": [],
    "cat": "root"
  },
  "dhw": {
    "ro": "dhw",
    "ur": "ضحو",
    "en": "Root: ض - ح - و",
    "alt": [],
    "cat": "root"
  },
  "nkv": {
    "ro": "nkv",
    "ur": "نكث",
    "en": "Root: ن - ك - ث",
    "alt": [],
    "cat": "root"
  },
  "dkk": {
    "ro": "dkk",
    "ur": "دكك",
    "en": "Root: د - ك - ك",
    "alt": [],
    "cat": "root"
  },
  "bky": {
    "ro": "bky",
    "ur": "بكي",
    "en": "Crying / Weeping",
    "alt": [],
    "cat": "root"
  },
  "aansu bahana": {
    "ro": "aansu bahana",
    "ur": "بكي",
    "en": "Crying / Weeping",
    "alt": [],
    "cat": "root"
  },
  "esf": {
    "ro": "esf",
    "ur": "عصف",
    "en": "Root: ع - ص - ف",
    "alt": [],
    "cat": "root"
  },
  "mwj": {
    "ro": "mwj",
    "ur": "موج",
    "en": "Root: م - و - ج",
    "alt": [],
    "cat": "root"
  },
  "bde": {
    "ro": "bde",
    "ur": "بضع",
    "en": "Root: ب - ض - ع",
    "alt": [],
    "cat": "root"
  },
  "wey": {
    "ro": "wey",
    "ur": "وعي",
    "en": "Root: و - ع - ي",
    "alt": [],
    "cat": "root"
  },
  "mkv": {
    "ro": "mkv",
    "ur": "مكث",
    "en": "Root: م - ك - ث",
    "alt": [],
    "cat": "root"
  },
  "tse": {
    "ro": "tse",
    "ur": "تسع",
    "en": "Root: ت - س - ع",
    "alt": [],
    "cat": "root"
  },
  "dwa": {
    "ro": "dwa",
    "ur": "ضوا",
    "en": "Root: ض - و - ا",
    "alt": [],
    "cat": "root"
  },
  "bkm": {
    "ro": "bkm",
    "ur": "بكم",
    "en": "Root: ب - ك - م",
    "alt": [],
    "cat": "root"
  },
  "brq": {
    "ro": "brq",
    "ur": "برق",
    "en": "Root: ب - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "fr$": {
    "ro": "fr$",
    "ur": "فرش",
    "en": "Root: ف - ر - ش",
    "alt": [],
    "cat": "root"
  },
  "ndd": {
    "ro": "ndd",
    "ur": "ندد",
    "en": "Root: ن - د - د",
    "alt": [],
    "cat": "root"
  },
  "hrf": {
    "ro": "hrf",
    "ur": "حرف",
    "en": "Root: ح - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "krr": {
    "ro": "krr",
    "ur": "كرر",
    "en": "Root: ك - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "ady": {
    "ro": "ady",
    "ur": "ادي",
    "en": "Root: ا - د - ي",
    "alt": [],
    "cat": "root"
  },
  "vqf": {
    "ro": "vqf",
    "ur": "ثقف",
    "en": "Root: ث - ق - ف",
    "alt": [],
    "cat": "root"
  },
  "zlzl": {
    "ro": "zlzl",
    "ur": "زلزل",
    "en": "Root: ز - ل - ز - ل",
    "alt": [],
    "cat": "root"
  },
  "xlt": {
    "ro": "xlt",
    "ur": "خلط",
    "en": "Root: خ - ل - ط",
    "alt": [],
    "cat": "root"
  },
  "frg": {
    "ro": "frg",
    "ur": "فرغ",
    "en": "Root: ف - ر - غ",
    "alt": [],
    "cat": "root"
  },
  "hmr": {
    "ro": "hmr",
    "ur": "حمر",
    "en": "Root: ح - م - ر",
    "alt": [],
    "cat": "root"
  },
  "dab": {
    "ro": "dab",
    "ur": "داب",
    "en": "Root: د - ا - ب",
    "alt": [],
    "cat": "root"
  },
  "hss": {
    "ro": "hss",
    "ur": "حسس",
    "en": "Root: ح - س - س",
    "alt": [],
    "cat": "root"
  },
  "drs": {
    "ro": "drs",
    "ur": "درس",
    "en": "Root: د - ر - س",
    "alt": [],
    "cat": "root"
  },
  "kzm": {
    "ro": "kzm",
    "ur": "كظم",
    "en": "Root: ك - ظ - م",
    "alt": [],
    "cat": "root"
  },
  "lhq": {
    "ro": "lhq",
    "ur": "لحق",
    "en": "Root: ل - ح - ق",
    "alt": [],
    "cat": "root"
  },
  "mqt": {
    "ro": "mqt",
    "ur": "مقت",
    "en": "Root: م - ق - ت",
    "alt": [],
    "cat": "root"
  },
  "myl": {
    "ro": "myl",
    "ur": "ميل",
    "en": "Root: م - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "fxr": {
    "ro": "fxr",
    "ur": "فخر",
    "en": "Root: ف - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "syd": {
    "ro": "syd",
    "ur": "صيد",
    "en": "Root: ص - ي - د",
    "alt": [],
    "cat": "root"
  },
  "rdy": {
    "ro": "rdy",
    "ur": "ردي",
    "en": "Root: ر - د - ي",
    "alt": [],
    "cat": "root"
  },
  "klb": {
    "ro": "klb",
    "ur": "كلب",
    "en": "Root: ك - ل - ب",
    "alt": [],
    "cat": "root"
  },
  "hbr": {
    "ro": "hbr",
    "ur": "حبر",
    "en": "Root: ح - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "qsd": {
    "ro": "qsd",
    "ur": "قصد",
    "en": "Root: ق - ص - د",
    "alt": [],
    "cat": "root"
  },
  "hmy": {
    "ro": "hmy",
    "ur": "حمي",
    "en": "Root: ح - م - ي",
    "alt": [],
    "cat": "root"
  },
  "*ra": {
    "ro": "*ra",
    "ur": "ذرا",
    "en": "Root: ذ - ر - ا",
    "alt": [],
    "cat": "root"
  },
  "hsd": {
    "ro": "hsd",
    "ur": "حصد",
    "en": "Root: ح - ص - د",
    "alt": [],
    "cat": "root"
  },
  "tbr": {
    "ro": "tbr",
    "ur": "تبر",
    "en": "Root: ت - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "lwh": {
    "ro": "lwh",
    "ur": "لوح",
    "en": "Root: ل - و - ح",
    "alt": [],
    "cat": "root"
  },
  "lhd": {
    "ro": "lhd",
    "ur": "لحد",
    "en": "Root: ل - ح - د",
    "alt": [],
    "cat": "root"
  },
  "nzg": {
    "ro": "nzg",
    "ur": "نزغ",
    "en": "Root: ن - ز - غ",
    "alt": [],
    "cat": "root"
  },
  "rsd": {
    "ro": "rsd",
    "ur": "رصد",
    "en": "Root: ر - ص - د",
    "alt": [],
    "cat": "root"
  },
  "$fy": {
    "ro": "$fy",
    "ur": "شفي",
    "en": "Healing / Cure / Recovery",
    "alt": [],
    "cat": "root"
  },
  "shifa dena": {
    "ro": "shifa dena",
    "ur": "شفي",
    "en": "Healing / Cure / Recovery",
    "alt": [],
    "cat": "root"
  },
  "tandurusti": {
    "ro": "tandurusti",
    "ur": "شفي",
    "en": "Healing / Cure / Recovery",
    "alt": [],
    "cat": "root"
  },
  "wta": {
    "ro": "wta",
    "ur": "وطا",
    "en": "Root: و - ط - ا",
    "alt": [],
    "cat": "root"
  },
  "grm": {
    "ro": "grm",
    "ur": "غرم",
    "en": "Root: غ - ر - م",
    "alt": [],
    "cat": "root"
  },
  "dyf": {
    "ro": "dyf",
    "ur": "ضيف",
    "en": "Root: ض - ي - ف",
    "alt": [],
    "cat": "root"
  },
  "qms": {
    "ro": "qms",
    "ur": "قمص",
    "en": "Root: ق - م - ص",
    "alt": [],
    "cat": "root"
  },
  "khf": {
    "ro": "khf",
    "ur": "كهف",
    "en": "Cave / Shelter",
    "alt": [],
    "cat": "root"
  },
  "ghaar": {
    "ro": "ghaar",
    "ur": "كهف",
    "en": "Cave / Shelter",
    "alt": [],
    "cat": "root"
  },
  "kahf": {
    "ro": "kahf",
    "ur": "كهف",
    "en": "Cave / Shelter",
    "alt": [],
    "cat": "root"
  },
  "zwr": {
    "ro": "zwr",
    "ur": "زور",
    "en": "Root: ز - و - ر",
    "alt": [],
    "cat": "root"
  },
  "mhl": {
    "ro": "mhl",
    "ur": "مهل",
    "en": "Root: م - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "fze": {
    "ro": "fze",
    "ur": "فزع",
    "en": "Root: ف - ز - ع",
    "alt": [],
    "cat": "root"
  },
  "lala": {
    "ro": "lala",
    "ur": "لالا",
    "en": "Root: ل - ا - ل - ا",
    "alt": [],
    "cat": "root"
  },
  "mrj": {
    "ro": "mrj",
    "ur": "مرج",
    "en": "Root: م - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "htm": {
    "ro": "htm",
    "ur": "حطم",
    "en": "Root: ح - ط - م",
    "alt": [],
    "cat": "root"
  },
  "zjr": {
    "ro": "zjr",
    "ur": "زجر",
    "en": "Root: ز - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "kas": {
    "ro": "kas",
    "ur": "كاس",
    "en": "Root: ك - ا - س",
    "alt": [],
    "cat": "root"
  },
  "xde": {
    "ro": "xde",
    "ur": "خدع",
    "en": "Root: خ - د - ع",
    "alt": [],
    "cat": "root"
  },
  "evw": {
    "ro": "evw",
    "ur": "عثو",
    "en": "Root: ع - ث - و",
    "alt": [],
    "cat": "root"
  },
  "msr": {
    "ro": "msr",
    "ur": "مصر",
    "en": "Root: م - ص - ر",
    "alt": [],
    "cat": "root"
  },
  "nkl": {
    "ro": "nkl",
    "ur": "نكل",
    "en": "Root: ن - ك - ل",
    "alt": [],
    "cat": "root"
  },
  "vwr": {
    "ro": "vwr",
    "ur": "ثور",
    "en": "Root: ث - و - ر",
    "alt": [],
    "cat": "root"
  },
  "dra": {
    "ro": "dra",
    "ur": "درا",
    "en": "Root: د - ر - ا",
    "alt": [],
    "cat": "root"
  },
  "qfw": {
    "ro": "qfw",
    "ur": "قفو",
    "en": "Root: ق - ف - و",
    "alt": [],
    "cat": "root"
  },
  "hrs": {
    "ro": "hrs",
    "ur": "حرص",
    "en": "Root: ح - ر - ص",
    "alt": [],
    "cat": "root"
  },
  "wst": {
    "ro": "wst",
    "ur": "وسط",
    "en": "Root: و - س - ط",
    "alt": [],
    "cat": "root"
  },
  "$tr": {
    "ro": "$tr",
    "ur": "شطر",
    "en": "Root: ش - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "jwe": {
    "ro": "jwe",
    "ur": "جوع",
    "en": "Root: ج - و - ع",
    "alt": [],
    "cat": "root"
  },
  "xtw": {
    "ro": "xtw",
    "ur": "خطو",
    "en": "Root: خ - ط - و",
    "alt": [],
    "cat": "root"
  },
  "xnzr": {
    "ro": "xnzr",
    "ur": "خنزر",
    "en": "Root: خ - ن - ز - ر",
    "alt": [],
    "cat": "root"
  },
  "kml": {
    "ro": "kml",
    "ur": "كمل",
    "en": "Root: ك - م - ل",
    "alt": [],
    "cat": "root"
  },
  "ent": {
    "ro": "ent",
    "ur": "عنت",
    "en": "Root: ع - ن - ت",
    "alt": [],
    "cat": "root"
  },
  "ksw": {
    "ro": "ksw",
    "ur": "كسو",
    "en": "Root: ك - س - و",
    "alt": [],
    "cat": "root"
  },
  "qtr": {
    "ro": "qtr",
    "ur": "قتر",
    "en": "Root: ق - ت - ر",
    "alt": [],
    "cat": "root"
  },
  "jwz": {
    "ro": "jwz",
    "ur": "جوز",
    "en": "Root: ج - و - ز",
    "alt": [],
    "cat": "root"
  },
  "xwy": {
    "ro": "xwy",
    "ur": "خوي",
    "en": "Root: خ - و - ي",
    "alt": [],
    "cat": "root"
  },
  "n$z": {
    "ro": "n$z",
    "ur": "نشز",
    "en": "Root: ن - ش - ز",
    "alt": [],
    "cat": "root"
  },
  "snbl": {
    "ro": "snbl",
    "ur": "سنبل",
    "en": "Root: س - ن - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "lwy": {
    "ro": "lwy",
    "ur": "لوي",
    "en": "Root: ل - و - ي",
    "alt": [],
    "cat": "root"
  },
  "nq*": {
    "ro": "nq*",
    "ur": "نقذ",
    "en": "Root: ن - ق - ذ",
    "alt": [],
    "cat": "root"
  },
  "bgd": {
    "ro": "bgd",
    "ur": "بغض",
    "en": "Root: ب - غ - ض",
    "alt": [],
    "cat": "root"
  },
  "xyb": {
    "ro": "xyb",
    "ur": "خيب",
    "en": "Root: خ - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "reb": {
    "ro": "reb",
    "ur": "رعب",
    "en": "Root: ر - ع - ب",
    "alt": [],
    "cat": "root"
  },
  "fwt": {
    "ro": "fwt",
    "ur": "فوت",
    "en": "Root: ف - و - ت",
    "alt": [],
    "cat": "root"
  },
  "lyn": {
    "ro": "lyn",
    "ur": "لين",
    "en": "Root: ل - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "rbt": {
    "ro": "rbt",
    "ur": "ربط",
    "en": "Root: ر - ب - ط",
    "alt": [],
    "cat": "root"
  },
  "sds": {
    "ro": "sds",
    "ur": "سدس",
    "en": "Root: س - د - س",
    "alt": [],
    "cat": "root"
  },
  "emm": {
    "ro": "emm",
    "ur": "عمم",
    "en": "Root: ع - م - م",
    "alt": [],
    "cat": "root"
  },
  "lms": {
    "ro": "lms",
    "ur": "لمس",
    "en": "Root: ل - م - س",
    "alt": [],
    "cat": "root"
  },
  "tms": {
    "ro": "tms",
    "ur": "طمس",
    "en": "Root: ط - م - س",
    "alt": [],
    "cat": "root"
  },
  "rfq": {
    "ro": "rfq",
    "ur": "رفق",
    "en": "Root: ر - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "bimari": {
    "ro": "bimari",
    "ur": "مرد",
    "en": "Sickness / Disease / Malice",
    "alt": [],
    "cat": "root"
  },
  "maraz": {
    "ro": "maraz",
    "ur": "مرد",
    "en": "Sickness / Disease / Malice",
    "alt": [],
    "cat": "root"
  },
  "kharabi": {
    "ro": "kharabi",
    "ur": "مرد",
    "en": "Sickness / Disease / Malice",
    "alt": [],
    "cat": "root"
  },
  "hys": {
    "ro": "hys",
    "ur": "حيص",
    "en": "Root: ح - ي - ص",
    "alt": [],
    "cat": "root"
  },
  "$hh": {
    "ro": "$hh",
    "ur": "شحح",
    "en": "Root: ش - ح - ح",
    "alt": [],
    "cat": "root"
  },
  "$re": {
    "ro": "$re",
    "ur": "شرع",
    "en": "Root: ش - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "myd": {
    "ro": "myd",
    "ur": "ميد",
    "en": "Root: م - ي - د",
    "alt": [],
    "cat": "root"
  },
  "bls": {
    "ro": "bls",
    "ur": "بلس",
    "en": "Root: ب - ل - س",
    "alt": [],
    "cat": "root"
  },
  "sdf": {
    "ro": "sdf",
    "ur": "صدف",
    "en": "Root: ص - د - ف",
    "alt": [],
    "cat": "root"
  },
  "trd": {
    "ro": "trd",
    "ur": "طرد",
    "en": "Root: ط - ر - د",
    "alt": [],
    "cat": "root"
  },
  "snm": {
    "ro": "snm",
    "ur": "صنم",
    "en": "Root: ص - ن - م",
    "alt": [],
    "cat": "root"
  },
  "kwkb": {
    "ro": "kwkb",
    "ur": "كوكب",
    "en": "Root: ك - و - ك - ب",
    "alt": [],
    "cat": "root"
  },
  "qrf": {
    "ro": "qrf",
    "ur": "قرف",
    "en": "Root: ق - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "xrs": {
    "ro": "xrs",
    "ur": "خرص",
    "en": "Root: خ - ر - ص",
    "alt": [],
    "cat": "root"
  },
  "$rh": {
    "ro": "$rh",
    "ur": "شرح",
    "en": "Root: ش - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "wsws": {
    "ro": "wsws",
    "ur": "وسوس",
    "en": "Root: و - س - و - س",
    "alt": [],
    "cat": "root"
  },
  "jvm": {
    "ro": "jvm",
    "ur": "جثم",
    "en": "Root: ج - ث - م",
    "alt": [],
    "cat": "root"
  },
  "jlw": {
    "ro": "jlw",
    "ur": "جلو",
    "en": "Root: ج - ل - و",
    "alt": [],
    "cat": "root"
  },
  "asf": {
    "ro": "asf",
    "ur": "اسف",
    "en": "Root: ا - س - ف",
    "alt": [],
    "cat": "root"
  },
  "wjl": {
    "ro": "wjl",
    "ur": "وجل",
    "en": "Root: و - ج - ل",
    "alt": [],
    "cat": "root"
  },
  "gwv": {
    "ro": "gwv",
    "ur": "غوث",
    "en": "Root: غ - و - ث",
    "alt": [],
    "cat": "root"
  },
  "mdy": {
    "ro": "mdy",
    "ur": "مضي",
    "en": "Root: م - ض - ي",
    "alt": [],
    "cat": "root"
  },
  "*mm": {
    "ro": "*mm",
    "ur": "ذمم",
    "en": "Root: ذ - م - م",
    "alt": [],
    "cat": "root"
  },
  "zhq": {
    "ro": "zhq",
    "ur": "زهق",
    "en": "Root: ز - ه - ق",
    "alt": [],
    "cat": "root"
  },
  "lzm": {
    "ro": "lzm",
    "ur": "لزم",
    "en": "Root: ل - ز - م",
    "alt": [],
    "cat": "root"
  },
  "*re": {
    "ro": "*re",
    "ur": "ذرع",
    "en": "Root: ذ - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "esb": {
    "ro": "esb",
    "ur": "عصب",
    "en": "Root: ع - ص - ب",
    "alt": [],
    "cat": "root"
  },
  "qdd": {
    "ro": "qdd",
    "ur": "قدد",
    "en": "Root: ق - د - د",
    "alt": [],
    "cat": "root"
  },
  "qre": {
    "ro": "qre",
    "ur": "قرع",
    "en": "Root: ق - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "srx": {
    "ro": "srx",
    "ur": "صرخ",
    "en": "Root: ص - ر - خ",
    "alt": [],
    "cat": "root"
  },
  "bwr": {
    "ro": "bwr",
    "ur": "بور",
    "en": "Root: ب - و - ر",
    "alt": [],
    "cat": "root"
  },
  "$hb": {
    "ro": "$hb",
    "ur": "شهب",
    "en": "Root: ش - ه - ب",
    "alt": [],
    "cat": "root"
  },
  "sde": {
    "ro": "sde",
    "ur": "صدع",
    "en": "Root: ص - د - ع",
    "alt": [],
    "cat": "root"
  },
  "etb": {
    "ro": "etb",
    "ur": "عتب",
    "en": "Root: ع - ت - ب",
    "alt": [],
    "cat": "root"
  },
  "nfd": {
    "ro": "nfd",
    "ur": "نفد",
    "en": "Root: ن - ف - د",
    "alt": [],
    "cat": "root"
  },
  "ksf": {
    "ro": "ksf",
    "ur": "كسف",
    "en": "Root: ك - س - ف",
    "alt": [],
    "cat": "root"
  },
  "vbr": {
    "ro": "vbr",
    "ur": "ثبر",
    "en": "Root: ث - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "ark": {
    "ro": "ark",
    "ur": "ارك",
    "en": "Root: ا - ر - ك",
    "alt": [],
    "cat": "root"
  },
  "twy": {
    "ro": "twy",
    "ur": "طوي",
    "en": "Root: ط - و - ي",
    "alt": [],
    "cat": "root"
  },
  "$tt": {
    "ro": "$tt",
    "ur": "شتت",
    "en": "Root: ش - ت - ت",
    "alt": [],
    "cat": "root"
  },
  "brd": {
    "ro": "brd",
    "ur": "برد",
    "en": "Root: ب - ر - د",
    "alt": [],
    "cat": "root"
  },
  "dhn": {
    "ro": "dhn",
    "ur": "دهن",
    "en": "Root: د - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "wze": {
    "ro": "wze",
    "ur": "وزع",
    "en": "Root: و - ز - ع",
    "alt": [],
    "cat": "root"
  },
  "fwj": {
    "ro": "fwj",
    "ur": "فوج",
    "en": "Root: ف - و - ج",
    "alt": [],
    "cat": "root"
  },
  "xsa": {
    "ro": "xsa",
    "ur": "خسا",
    "en": "Root: خ - س - ا",
    "alt": [],
    "cat": "root"
  },
  "xss": {
    "ro": "xss",
    "ur": "خصص",
    "en": "Root: خ - ص - ص",
    "alt": [],
    "cat": "root"
  },
  "nsx": {
    "ro": "nsx",
    "ur": "نسخ",
    "en": "Root: ن - س - خ",
    "alt": [],
    "cat": "root"
  },
  "hat": {
    "ro": "hat",
    "ur": "هات",
    "en": "Root: ه - ا - ت",
    "alt": [],
    "cat": "root"
  },
  "twq": {
    "ro": "twq",
    "ur": "طوق",
    "en": "Root: ط - و - ق",
    "alt": [],
    "cat": "root"
  },
  "dlw": {
    "ro": "dlw",
    "ur": "دلو",
    "en": "Root: د - ل - و",
    "alt": [],
    "cat": "root"
  },
  "nsl": {
    "ro": "nsl",
    "ur": "نسل",
    "en": "Root: ن - س - ل",
    "alt": [],
    "cat": "root"
  },
  "hyd": {
    "ro": "hyd",
    "ur": "حيض",
    "en": "Root: ح - ي - ض",
    "alt": [],
    "cat": "root"
  },
  "$wr": {
    "ro": "$wr",
    "ur": "شور",
    "en": "Root: ش - و - ر",
    "alt": [],
    "cat": "root"
  },
  "eff": {
    "ro": "eff",
    "ur": "عفف",
    "en": "Root: ع - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "qntr": {
    "ro": "qntr",
    "ur": "قنطر",
    "en": "Root: ق - ن - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "amd": {
    "ro": "amd",
    "ur": "امد",
    "en": "Root: ا - م - د",
    "alt": [],
    "cat": "root"
  },
  "qlm": {
    "ro": "qlm",
    "ur": "قلم",
    "en": "Root: ق - ل - م",
    "alt": [],
    "cat": "root"
  },
  "hya": {
    "ro": "hya",
    "ur": "هيا",
    "en": "Root: ه - ي - ا",
    "alt": [],
    "cat": "root"
  },
  "nml": {
    "ro": "nml",
    "ur": "نمل",
    "en": "Root: ن - م - ل",
    "alt": [],
    "cat": "root"
  },
  "f$l": {
    "ro": "f$l",
    "ur": "فشل",
    "en": "Root: ف - ش - ل",
    "alt": [],
    "cat": "root"
  },
  "fwr": {
    "ro": "fwr",
    "ur": "فور",
    "en": "Root: ف - و - ر",
    "alt": [],
    "cat": "root"
  },
  "sxt": {
    "ro": "sxt",
    "ur": "سخط",
    "en": "Root: س - خ - ط",
    "alt": [],
    "cat": "root"
  },
  "myz": {
    "ro": "myz",
    "ur": "ميز",
    "en": "Root: م - ي - ز",
    "alt": [],
    "cat": "root"
  },
  "hna": {
    "ro": "hna",
    "ur": "هنا",
    "en": "Root: ه - ن - ا",
    "alt": [],
    "cat": "root"
  },
  "wfq": {
    "ro": "wfq",
    "ur": "وفق",
    "en": "Root: و - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "gsl": {
    "ro": "gsl",
    "ur": "غسل",
    "en": "Root: غ - س - ل",
    "alt": [],
    "cat": "root"
  },
  "msh": {
    "ro": "msh",
    "ur": "مسح",
    "en": "Root: م - س - ح",
    "alt": [],
    "cat": "root"
  },
  "nqr": {
    "ro": "nqr",
    "ur": "نقر",
    "en": "Root: ن - ق - ر",
    "alt": [],
    "cat": "root"
  },
  "qld": {
    "ro": "qld",
    "ur": "قلد",
    "en": "Root: ق - ل - د",
    "alt": [],
    "cat": "root"
  },
  "jrh": {
    "ro": "jrh",
    "ur": "جرح",
    "en": "Root: ج - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "keb": {
    "ro": "keb",
    "ur": "كعب",
    "en": "Root: ك - ع - ب",
    "alt": [],
    "cat": "root"
  },
  "sht": {
    "ro": "sht",
    "ur": "سحت",
    "en": "Root: س - ح - ت",
    "alt": [],
    "cat": "root"
  },
  "wqf": {
    "ro": "wqf",
    "ur": "وقف",
    "en": "Root: و - ق - ف",
    "alt": [],
    "cat": "root"
  },
  "wrq": {
    "ro": "wrq",
    "ur": "ورق",
    "en": "Root: و - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "ybs": {
    "ro": "ybs",
    "ur": "يبس",
    "en": "Root: ي - ب - س",
    "alt": [],
    "cat": "root"
  },
  "krb": {
    "ro": "krb",
    "ur": "كرب",
    "en": "Root: ك - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "afl": {
    "ro": "afl",
    "ur": "افل",
    "en": "Root: ا - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "gmr": {
    "ro": "gmr",
    "ur": "غمر",
    "en": "Root: غ - م - ر",
    "alt": [],
    "cat": "root"
  },
  "flq": {
    "ro": "flq",
    "ur": "فلق",
    "en": "Daybreak / Cleaving",
    "alt": [],
    "cat": "root"
  },
  "subah ka nikalna": {
    "ro": "subah ka nikalna",
    "ur": "فلق",
    "en": "Daybreak / Cleaving",
    "alt": [],
    "cat": "root"
  },
  "phadna": {
    "ro": "phadna",
    "ur": "فلق",
    "en": "Daybreak / Cleaving",
    "alt": [],
    "cat": "root"
  },
  "xrq": {
    "ro": "xrq",
    "ur": "خرق",
    "en": "Root: خ - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "zxrf": {
    "ro": "zxrf",
    "ur": "زخرف",
    "en": "Root: ز - خ - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "lmm": {
    "ro": "lmm",
    "ur": "لمم",
    "en": "Root: ل - م - م",
    "alt": [],
    "cat": "root"
  },
  "dhr": {
    "ro": "dhr",
    "ur": "دحر",
    "en": "Root: د - ح - ر",
    "alt": [],
    "cat": "root"
  },
  "tlb": {
    "ro": "tlb",
    "ur": "طلب",
    "en": "Root: ط - ل - ب",
    "alt": [],
    "cat": "root"
  },
  "nht": {
    "ro": "nht",
    "ur": "نحت",
    "en": "Root: ن - ح - ت",
    "alt": [],
    "cat": "root"
  },
  "jsd": {
    "ro": "jsd",
    "ur": "جسد",
    "en": "Root: ج - س - د",
    "alt": [],
    "cat": "root"
  },
  "nfl": {
    "ro": "nfl",
    "ur": "نفل",
    "en": "Root: ن - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "gwr": {
    "ro": "gwr",
    "ur": "غور",
    "en": "Root: غ - و - ر",
    "alt": [],
    "cat": "root"
  },
  "lmz": {
    "ro": "lmz",
    "ur": "لمز",
    "en": "Root: ل - م - ز",
    "alt": [],
    "cat": "root"
  },
  "jdr": {
    "ro": "jdr",
    "ur": "جدر",
    "en": "Root: ج - د - ر",
    "alt": [],
    "cat": "root"
  },
  "$an": {
    "ro": "$an",
    "ur": "شان",
    "en": "Root: ش - ا - ن",
    "alt": [],
    "cat": "root"
  },
  "r*l": {
    "ro": "r*l",
    "ur": "رذل",
    "en": "Root: ر - ذ - ل",
    "alt": [],
    "cat": "root"
  },
  "$yx": {
    "ro": "$yx",
    "ur": "شيخ",
    "en": "Root: ش - ي - خ",
    "alt": [],
    "cat": "root"
  },
  "mjd": {
    "ro": "mjd",
    "ur": "مجد",
    "en": "Root: م - ج - د",
    "alt": [],
    "cat": "root"
  },
  "rkn": {
    "ro": "rkn",
    "ur": "ركن",
    "en": "Root: ر - ك - ن",
    "alt": [],
    "cat": "root"
  },
  "sjl": {
    "ro": "sjl",
    "ur": "سجل",
    "en": "Root: س - ج - ل",
    "alt": [],
    "cat": "root"
  },
  "tbb": {
    "ro": "tbb",
    "ur": "تبب",
    "en": "Root: ت - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "swl": {
    "ro": "swl",
    "ur": "سول",
    "en": "Root: س - و - ل",
    "alt": [],
    "cat": "root"
  },
  "smn": {
    "ro": "smn",
    "ur": "سمن",
    "en": "Root: س - م - ن",
    "alt": [],
    "cat": "root"
  },
  "gyv": {
    "ro": "gyv",
    "ur": "غيث",
    "en": "Root: غ - ي - ث",
    "alt": [],
    "cat": "root"
  },
  "bwl": {
    "ro": "bwl",
    "ur": "بول",
    "en": "Root: ب - و - ل",
    "alt": [],
    "cat": "root"
  },
  "jhz": {
    "ro": "jhz",
    "ur": "جهز",
    "en": "Root: ج - ه - ز",
    "alt": [],
    "cat": "root"
  },
  "rhl": {
    "ro": "rhl",
    "ur": "رحل",
    "en": "Root: ر - ح - ل",
    "alt": [],
    "cat": "root"
  },
  "srb": {
    "ro": "srb",
    "ur": "سرب",
    "en": "Root: س - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "syl": {
    "ro": "syl",
    "ur": "سيل",
    "en": "Root: س - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "zwl": {
    "ro": "zwl",
    "ur": "زول",
    "en": "Root: ز - و - ل",
    "alt": [],
    "cat": "root"
  },
  "slsl": {
    "ro": "slsl",
    "ur": "صلصل",
    "en": "Root: ص - ل - ص - ل",
    "alt": [],
    "cat": "root"
  },
  "hma": {
    "ro": "hma",
    "ur": "حما",
    "en": "Root: ح - م - ا",
    "alt": [],
    "cat": "root"
  },
  "xfd": {
    "ro": "xfd",
    "ur": "خفض",
    "en": "Root: خ - ف - ض",
    "alt": [],
    "cat": "root"
  },
  "sqf": {
    "ro": "sqf",
    "ur": "سقف",
    "en": "Root: س - ق - ف",
    "alt": [],
    "cat": "root"
  },
  "dxr": {
    "ro": "dxr",
    "ur": "دخر",
    "en": "Root: د - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "ejm": {
    "ro": "ejm",
    "ur": "عجم",
    "en": "Root: ع - ج - م",
    "alt": [],
    "cat": "root"
  },
  "gsq": {
    "ro": "gsq",
    "ur": "غسق",
    "en": "Root: غ - س - ق",
    "alt": [],
    "cat": "root"
  },
  "rqy": {
    "ro": "rqy",
    "ur": "رقي",
    "en": "Root: ر - ق - ي",
    "alt": [],
    "cat": "root"
  },
  "dhd": {
    "ro": "dhd",
    "ur": "دحض",
    "en": "Root: د - ح - ض",
    "alt": [],
    "cat": "root"
  },
  "sfn": {
    "ro": "sfn",
    "ur": "سفن",
    "en": "Root: س - ف - ن",
    "alt": [],
    "cat": "root"
  },
  "smr": {
    "ro": "smr",
    "ur": "سمر",
    "en": "Root: س - م - ر",
    "alt": [],
    "cat": "root"
  },
  "tfl": {
    "ro": "tfl",
    "ur": "طفل",
    "en": "Root: ط - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "eqm": {
    "ro": "eqm",
    "ur": "عقم",
    "en": "Root: ع - ق - م",
    "alt": [],
    "cat": "root"
  },
  "ljj": {
    "ro": "ljj",
    "ur": "لجج",
    "en": "Root: ل - ج - ج",
    "alt": [],
    "cat": "root"
  },
  "gdd": {
    "ro": "gdd",
    "ur": "غضض",
    "en": "Root: غ - ض - ض",
    "alt": [],
    "cat": "root"
  },
  "ewr": {
    "ro": "ewr",
    "ur": "عور",
    "en": "Root: ع - و - ر",
    "alt": [],
    "cat": "root"
  },
  "rtl": {
    "ro": "rtl",
    "ur": "رتل",
    "en": "Root: ر - ت - ل",
    "alt": [],
    "cat": "root"
  },
  "srj": {
    "ro": "srj",
    "ur": "سرج",
    "en": "Root: س - ر - ج",
    "alt": [],
    "cat": "root"
  },
  "mhn": {
    "ro": "mhn",
    "ur": "مهن",
    "en": "Root: م - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "mzq": {
    "ro": "mzq",
    "ur": "مزق",
    "en": "Root: م - ز - ق",
    "alt": [],
    "cat": "root"
  },
  "nej": {
    "ro": "nej",
    "ur": "نعج",
    "en": "Root: ن - ع - ج",
    "alt": [],
    "cat": "root"
  },
  "kwb": {
    "ro": "kwb",
    "ur": "كوب",
    "en": "Root: ك - و - ب",
    "alt": [],
    "cat": "root"
  },
  "tbq": {
    "ro": "tbq",
    "ur": "طبق",
    "en": "Root: ط - ب - ق",
    "alt": [],
    "cat": "root"
  },
  "rgd": {
    "ro": "rgd",
    "ur": "رغد",
    "en": "Root: ر - غ - د",
    "alt": [],
    "cat": "root"
  },
  "sba": {
    "ro": "sba",
    "ur": "صبا",
    "en": "Root: ص - ب - ا",
    "alt": [],
    "cat": "root"
  },
  "sbg": {
    "ro": "sbg",
    "ur": "صبغ",
    "en": "Root: ص - ب - غ",
    "alt": [],
    "cat": "root"
  },
  "lfw": {
    "ro": "lfw",
    "ur": "لفو",
    "en": "Root: ل - ف - و",
    "alt": [],
    "cat": "root"
  },
  "xyt": {
    "ro": "xyt",
    "ur": "خيط",
    "en": "Root: خ - ي - ط",
    "alt": [],
    "cat": "root"
  },
  "hlq": {
    "ro": "hlq",
    "ur": "حلق",
    "en": "Root: ح - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "hzm": {
    "ro": "hzm",
    "ur": "هزم",
    "en": "Root: ه - ز - م",
    "alt": [],
    "cat": "root"
  },
  "erw": {
    "ro": "erw",
    "ur": "عرو",
    "en": "Root: ع - ر - و",
    "alt": [],
    "cat": "root"
  },
  "jza": {
    "ro": "jza",
    "ur": "جزا",
    "en": "Root: ج - ز - ا",
    "alt": [],
    "cat": "root"
  },
  "sam": {
    "ro": "sam",
    "ur": "سام",
    "en": "Root: س - ا - م",
    "alt": [],
    "cat": "root"
  },
  "rhn": {
    "ro": "rhn",
    "ur": "رهن",
    "en": "Root: ر - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "kbt": {
    "ro": "kbt",
    "ur": "كبت",
    "en": "Root: ك - ب - ت",
    "alt": [],
    "cat": "root"
  },
  "qrh": {
    "ro": "qrh",
    "ur": "قرح",
    "en": "Root: ق - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "dje": {
    "ro": "dje",
    "ur": "ضجع",
    "en": "Root: ض - ج - ع",
    "alt": [],
    "cat": "root"
  },
  "x*l": {
    "ro": "x*l",
    "ur": "خذل",
    "en": "Root: خ - ذ - ل",
    "alt": [],
    "cat": "root"
  },
  "ftl": {
    "ro": "ftl",
    "ur": "فتل",
    "en": "Root: ف - ت - ل",
    "alt": [],
    "cat": "root"
  },
  "hrd": {
    "ro": "hrd",
    "ur": "حرض",
    "en": "Root: ح - ر - ض",
    "alt": [],
    "cat": "root"
  },
  "nkf": {
    "ro": "nkf",
    "ur": "نكف",
    "en": "Root: ن - ك - ف",
    "alt": [],
    "cat": "root"
  },
  "bhm": {
    "ro": "bhm",
    "ur": "بهم",
    "en": "Root: ب - ه - م",
    "alt": [],
    "cat": "root"
  },
  "$na": {
    "ro": "$na",
    "ur": "شنا",
    "en": "Root: ش - ن - ا",
    "alt": [],
    "cat": "root"
  },
  "nqb": {
    "ro": "nqb",
    "ur": "نقب",
    "en": "Root: ن - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "ezr": {
    "ro": "ezr",
    "ur": "عزر",
    "en": "Root: ع - ز - ر",
    "alt": [],
    "cat": "root"
  },
  "anf": {
    "ro": "anf",
    "ur": "انف",
    "en": "Root: ا - ن - ف",
    "alt": [],
    "cat": "root"
  },
  "tfa": {
    "ro": "tfa",
    "ur": "طفا",
    "en": "Root: ط - ف - ا",
    "alt": [],
    "cat": "root"
  },
  "nay": {
    "ro": "nay",
    "ur": "ناي",
    "en": "Root: ن - ا - ي",
    "alt": [],
    "cat": "root"
  },
  "rmn": {
    "ro": "rmn",
    "ur": "رمن",
    "en": "Root: ر - م - ن",
    "alt": [],
    "cat": "root"
  },
  "abl": {
    "ro": "abl",
    "ur": "ابل",
    "en": "Root: ا - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "tfq": {
    "ro": "tfq",
    "ur": "طفق",
    "en": "Root: ط - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "lqf": {
    "ro": "lqf",
    "ur": "لقف",
    "en": "Root: ل - ق - ف",
    "alt": [],
    "cat": "root"
  },
  "slx": {
    "ro": "slx",
    "ur": "سلخ",
    "en": "Root: س - ل - خ",
    "alt": [],
    "cat": "root"
  },
  "mtn": {
    "ro": "mtn",
    "ur": "متن",
    "en": "Root: م - ت - ن",
    "alt": [],
    "cat": "root"
  },
  "hfw": {
    "ro": "hfw",
    "ur": "حفو",
    "en": "Root: ح - ف - و",
    "alt": [],
    "cat": "root"
  },
  "rdf": {
    "ro": "rdf",
    "ur": "ردف",
    "en": "Root: ر - د - ف",
    "alt": [],
    "cat": "root"
  },
  "rkm": {
    "ro": "rkm",
    "ur": "ركم",
    "en": "Root: ر - ك - م",
    "alt": [],
    "cat": "root"
  },
  "lja": {
    "ro": "lja",
    "ur": "لجا",
    "en": "Root: ل - ج - ا",
    "alt": [],
    "cat": "root"
  },
  "ass": {
    "ro": "ass",
    "ur": "اسس",
    "en": "Root: ا - س - س",
    "alt": [],
    "cat": "root"
  },
  "zma": {
    "ro": "zma",
    "ur": "ظما",
    "en": "Root: ظ - م - ا",
    "alt": [],
    "cat": "root"
  },
  "lft": {
    "ro": "lft",
    "ur": "لفت",
    "en": "Root: ل - ف - ت",
    "alt": [],
    "cat": "root"
  },
  "xbt": {
    "ro": "xbt",
    "ur": "خبت",
    "en": "Root: خ - ب - ت",
    "alt": [],
    "cat": "root"
  },
  "wjs": {
    "ro": "wjs",
    "ur": "وجس",
    "en": "Root: و - ج - س",
    "alt": [],
    "cat": "root"
  },
  "rht": {
    "ro": "rht",
    "ur": "رهط",
    "en": "Root: ر - ه - ط",
    "alt": [],
    "cat": "root"
  },
  "zfr": {
    "ro": "zfr",
    "ur": "زفر",
    "en": "Root: ز - ف - ر",
    "alt": [],
    "cat": "root"
  },
  "*ab": {
    "ro": "*ab",
    "ur": "ذاب",
    "en": "Root: ذ - ا - ب",
    "alt": [],
    "cat": "root"
  },
  "sbw": {
    "ro": "sbw",
    "ur": "صبو",
    "en": "Root: ص - ب - و",
    "alt": [],
    "cat": "root"
  },
  "dgv": {
    "ro": "dgv",
    "ur": "ضغث",
    "en": "Root: ض - غ - ث",
    "alt": [],
    "cat": "root"
  },
  "hwj": {
    "ro": "hwj",
    "ur": "حوج",
    "en": "Root: ح - و - ج",
    "alt": [],
    "cat": "root"
  },
  "eyr": {
    "ro": "eyr",
    "ur": "عير",
    "en": "Root: ع - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "fqd": {
    "ro": "fqd",
    "ur": "فقد",
    "en": "Root: ف - ق - د",
    "alt": [],
    "cat": "root"
  },
  "brh": {
    "ro": "brh",
    "ur": "برح",
    "en": "Root: ب - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "$kw": {
    "ro": "$kw",
    "ur": "شكو",
    "en": "Root: ش - ك - و",
    "alt": [],
    "cat": "root"
  },
  "zjw": {
    "ro": "zjw",
    "ur": "زجو",
    "en": "Root: ز - ج - و",
    "alt": [],
    "cat": "root"
  },
  "zbd": {
    "ro": "zbd",
    "ur": "زبد",
    "en": "Root: ز - ب - د",
    "alt": [],
    "cat": "root"
  },
  "mhw": {
    "ro": "mhw",
    "ur": "محو",
    "en": "Root: م - ح - و",
    "alt": [],
    "cat": "root"
  },
  "swg": {
    "ro": "swg",
    "ur": "سوغ",
    "en": "Root: س - و - غ",
    "alt": [],
    "cat": "root"
  },
  "hte": {
    "ro": "hte",
    "ur": "هطع",
    "en": "Root: ه - ط - ع",
    "alt": [],
    "cat": "root"
  },
  "srbl": {
    "ro": "srbl",
    "ur": "سربل",
    "en": "Root: س - ر - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "jar": {
    "ro": "jar",
    "ur": "جار",
    "en": "Root: ج - ا - ر",
    "alt": [],
    "cat": "root"
  },
  "aff": {
    "ro": "aff",
    "ur": "افف",
    "en": "Root: ا - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "b*r": {
    "ro": "b*r",
    "ur": "بذر",
    "en": "Root: ب - ذ - ر",
    "alt": [],
    "cat": "root"
  },
  "mrh": {
    "ro": "mrh",
    "ur": "مرح",
    "en": "Root: م - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "fzz": {
    "ro": "fzz",
    "ur": "فزز",
    "en": "Root: ف - ز - ز",
    "alt": [],
    "cat": "root"
  },
  "lff": {
    "ro": "lff",
    "ur": "لفف",
    "en": "Root: ل - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "*qn": {
    "ro": "*qn",
    "ur": "ذقن",
    "en": "Root: ذ - ق - ن",
    "alt": [],
    "cat": "root"
  },
  "xft": {
    "ro": "xft",
    "ur": "خفت",
    "en": "Root: خ - ف - ت",
    "alt": [],
    "cat": "root"
  },
  "rqm": {
    "ro": "rqm",
    "ur": "رقم",
    "en": "Root: ر - ق - م",
    "alt": [],
    "cat": "root"
  },
  "wsd": {
    "ro": "wsd",
    "ur": "وصد",
    "en": "Root: و - ص - د",
    "alt": [],
    "cat": "root"
  },
  "*rw": {
    "ro": "*rw",
    "ur": "ذرو",
    "en": "Root: ذ - ر - و",
    "alt": [],
    "cat": "root"
  },
  "$yb": {
    "ro": "$yb",
    "ur": "شيب",
    "en": "Root: ش - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "j*e": {
    "ro": "j*e",
    "ur": "جذع",
    "en": "Root: ج - ذ - ع",
    "alt": [],
    "cat": "root"
  },
  "jvw": {
    "ro": "jvw",
    "ur": "جثو",
    "en": "Root: ج - ث - و",
    "alt": [],
    "cat": "root"
  },
  "qbs": {
    "ro": "qbs",
    "ur": "قبس",
    "en": "Root: ق - ب - س",
    "alt": [],
    "cat": "root"
  },
  "ery": {
    "ro": "ery",
    "ur": "عري",
    "en": "Root: ع - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "rkd": {
    "ro": "rkd",
    "ur": "ركض",
    "en": "Root: ر - ك - ض",
    "alt": [],
    "cat": "root"
  },
  "fjj": {
    "ro": "fjj",
    "ur": "فجج",
    "en": "Root: ف - ج - ج",
    "alt": [],
    "cat": "root"
  },
  "nks": {
    "ro": "nks",
    "ur": "نكس",
    "en": "Root: ن - ك - س",
    "alt": [],
    "cat": "root"
  },
  "mdg": {
    "ro": "mdg",
    "ur": "مضغ",
    "en": "Root: م - ض - غ",
    "alt": [],
    "cat": "root"
  },
  "bhj": {
    "ro": "bhj",
    "ur": "بهج",
    "en": "Root: ب - ه - ج",
    "alt": [],
    "cat": "root"
  },
  "wvn": {
    "ro": "wvn",
    "ur": "وثن",
    "en": "Root: و - ث - ن",
    "alt": [],
    "cat": "root"
  },
  "sll": {
    "ro": "sll",
    "ur": "سلل",
    "en": "Root: س - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "wtr": {
    "ro": "wtr",
    "ur": "وتر",
    "en": "Root: و - ت - ر",
    "alt": [],
    "cat": "root"
  },
  "hmz": {
    "ro": "hmz",
    "ur": "همز",
    "en": "Root: ه - م - ز",
    "alt": [],
    "cat": "root"
  },
  "jyb": {
    "ro": "jyb",
    "ur": "جيب",
    "en": "Root: ج - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "nvr": {
    "ro": "nvr",
    "ur": "نثر",
    "en": "Root: ن - ث - ر",
    "alt": [],
    "cat": "root"
  },
  "ajj": {
    "ro": "ajj",
    "ur": "اجج",
    "en": "Root: ا - ج - ج",
    "alt": [],
    "cat": "root"
  },
  "$hn": {
    "ro": "$hn",
    "ur": "شحن",
    "en": "Root: ش - ح - ن",
    "alt": [],
    "cat": "root"
  },
  "hdq": {
    "ro": "hdq",
    "ur": "حدق",
    "en": "Root: ح - د - ق",
    "alt": [],
    "cat": "root"
  },
  "jdv": {
    "ro": "jdv",
    "ur": "جدث",
    "en": "Root: ج - د - ث",
    "alt": [],
    "cat": "root"
  },
  "l**": {
    "ro": "l**",
    "ur": "لذذ",
    "en": "Root: ل - ذ - ذ",
    "alt": [],
    "cat": "root"
  },
  "zqm": {
    "ro": "zqm",
    "ur": "زقم",
    "en": "Root: ز - ق - م",
    "alt": [],
    "cat": "root"
  },
  "rwg": {
    "ro": "rwg",
    "ur": "روغ",
    "en": "Root: ر - و - غ",
    "alt": [],
    "cat": "root"
  },
  "wtd": {
    "ro": "wtd",
    "ur": "وتد",
    "en": "Root: و - ت - د",
    "alt": [],
    "cat": "root"
  },
  "kwr": {
    "ro": "kwr",
    "ur": "كور",
    "en": "Root: ك - و - ر",
    "alt": [],
    "cat": "root"
  },
  "azf": {
    "ro": "azf",
    "ur": "ازف",
    "en": "Root: ا - ز - ف",
    "alt": [],
    "cat": "root"
  },
  "sjr": {
    "ro": "sjr",
    "ur": "سجر",
    "en": "Root: س - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "srsr": {
    "ro": "srsr",
    "ur": "صرصر",
    "en": "Root: ص - ر - ص - ر",
    "alt": [],
    "cat": "root"
  },
  "nhs": {
    "ro": "nhs",
    "ur": "نحس",
    "en": "Root: ن - ح - س",
    "alt": [],
    "cat": "root"
  },
  "afq": {
    "ro": "afq",
    "ur": "افق",
    "en": "Root: ا - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "mwr": {
    "ro": "mwr",
    "ur": "مور",
    "en": "Root: م - و - ر",
    "alt": [],
    "cat": "root"
  },
  "dee": {
    "ro": "dee",
    "ur": "دعع",
    "en": "Root: د - ع - ع",
    "alt": [],
    "cat": "root"
  },
  "nf*": {
    "ro": "nf*",
    "ur": "نفذ",
    "en": "Root: ن - ف - ذ",
    "alt": [],
    "cat": "root"
  },
  "$am": {
    "ro": "$am",
    "ur": "شام",
    "en": "Root: ش - ا - م",
    "alt": [],
    "cat": "root"
  },
  "vll": {
    "ro": "vll",
    "ur": "ثلل",
    "en": "Root: ث - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "fsh": {
    "ro": "fsh",
    "ur": "فسح",
    "en": "Root: ف - س - ح",
    "alt": [],
    "cat": "root"
  },
  "srm": {
    "ro": "srm",
    "ur": "صرم",
    "en": "Root: ص - ر - م",
    "alt": [],
    "cat": "root"
  },
  "ebs": {
    "ro": "ebs",
    "ur": "عبس",
    "en": "Root: ع - ب - س",
    "alt": [],
    "cat": "root"
  },
  "ndr": {
    "ro": "ndr",
    "ur": "نضر",
    "en": "Root: ن - ض - ر",
    "alt": [],
    "cat": "root"
  },
  "mzj": {
    "ro": "mzj",
    "ur": "مزج",
    "en": "Root: م - ز - ج",
    "alt": [],
    "cat": "root"
  },
  "lhb": {
    "ro": "lhb",
    "ur": "لهب",
    "en": "Root: ل - ه - ب",
    "alt": [],
    "cat": "root"
  },
  "red": {
    "ro": "red",
    "ur": "رعد",
    "en": "Root: ر - ع - د",
    "alt": [],
    "cat": "root"
  },
  "sfk": {
    "ro": "sfk",
    "ur": "سفك",
    "en": "Root: س - ف - ك",
    "alt": [],
    "cat": "root"
  },
  "htt": {
    "ro": "htt",
    "ur": "حطط",
    "en": "Root: ح - ط - ط",
    "alt": [],
    "cat": "root"
  },
  "glf": {
    "ro": "glf",
    "ur": "غلف",
    "en": "Root: غ - ل - ف",
    "alt": [],
    "cat": "root"
  },
  "zhzh": {
    "ro": "zhzh",
    "ur": "زحزح",
    "en": "Root: ز - ح - ز - ح",
    "alt": [],
    "cat": "root"
  },
  "xrb": {
    "ro": "xrb",
    "ur": "خرب",
    "en": "Root: خ - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "jnf": {
    "ro": "jnf",
    "ur": "جنف",
    "en": "Root: ج - ن - ف",
    "alt": [],
    "cat": "root"
  },
  "rfv": {
    "ro": "rfv",
    "ur": "رفث",
    "en": "Root: ر - ف - ث",
    "alt": [],
    "cat": "root"
  },
  "zwd": {
    "ro": "zwd",
    "ur": "زود",
    "en": "Root: ز - و - د",
    "alt": [],
    "cat": "root"
  },
  "ldd": {
    "ro": "ldd",
    "ur": "لدد",
    "en": "Root: ل - د - د",
    "alt": [],
    "cat": "root"
  },
  "amw": {
    "ro": "amw",
    "ur": "امو",
    "en": "Root: ا - م - و",
    "alt": [],
    "cat": "root"
  },
  "jsm": {
    "ro": "jsm",
    "ur": "جسم",
    "en": "Root: ج - س - م",
    "alt": [],
    "cat": "root"
  },
  "krs": {
    "ro": "krs",
    "ur": "كرس",
    "en": "Root: ك - ر - س",
    "alt": [],
    "cat": "root"
  },
  "mhq": {
    "ro": "mhq",
    "ur": "محق",
    "en": "Root: م - ح - ق",
    "alt": [],
    "cat": "root"
  },
  "rsx": {
    "ro": "rsx",
    "ur": "رسخ",
    "en": "Root: ر - س - خ",
    "alt": [],
    "cat": "root"
  },
  "khl": {
    "ro": "khl",
    "ur": "كهل",
    "en": "Root: ك - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "kmh": {
    "ro": "kmh",
    "ur": "كمه",
    "en": "Root: ك - م - ه",
    "alt": [],
    "cat": "root"
  },
  "brs": {
    "ro": "brs",
    "ur": "برص",
    "en": "Root: ب - ر - ص",
    "alt": [],
    "cat": "root"
  },
  "$fw": {
    "ro": "$fw",
    "ur": "شفو",
    "en": "Root: ش - ف - و",
    "alt": [],
    "cat": "root"
  },
  "hfr": {
    "ro": "hfr",
    "ur": "حفر",
    "en": "Root: ح - ف - ر",
    "alt": [],
    "cat": "root"
  },
  "xbl": {
    "ro": "xbl",
    "ur": "خبل",
    "en": "Root: خ - ب - ل",
    "alt": [],
    "cat": "root"
  },
  "dwl": {
    "ro": "dwl",
    "ur": "دول",
    "en": "Root: د - و - ل",
    "alt": [],
    "cat": "root"
  },
  "mhs": {
    "ro": "mhs",
    "ur": "محص",
    "en": "Root: م - ح - ص",
    "alt": [],
    "cat": "root"
  },
  "kyn": {
    "ro": "kyn",
    "ur": "كين",
    "en": "Root: ك - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "nes": {
    "ro": "nes",
    "ur": "نعس",
    "en": "Root: ن - ع - س",
    "alt": [],
    "cat": "root"
  },
  "nhl": {
    "ro": "nhl",
    "ur": "نحل",
    "en": "Root: ن - ح - ل",
    "alt": [],
    "cat": "root"
  },
  "xdn": {
    "ro": "xdn",
    "ur": "خدن",
    "en": "Root: خ - د - ن",
    "alt": [],
    "cat": "root"
  },
  "gwt": {
    "ro": "gwt",
    "ur": "غوط",
    "en": "Root: غ - و - ط",
    "alt": [],
    "cat": "root"
  },
  "ten": {
    "ro": "ten",
    "ur": "طعن",
    "en": "Root: ط - ع - ن",
    "alt": [],
    "cat": "root"
  },
  "$yd": {
    "ro": "$yd",
    "ur": "شيد",
    "en": "Root: ش - ي - د",
    "alt": [],
    "cat": "root"
  },
  "qwt": {
    "ro": "qwt",
    "ur": "قوت",
    "en": "Root: ق - و - ت",
    "alt": [],
    "cat": "root"
  },
  "rks": {
    "ro": "rks",
    "ur": "ركس",
    "en": "Root: ر - ك - س",
    "alt": [],
    "cat": "root"
  },
  "hw*": {
    "ro": "hw*",
    "ur": "حوذ",
    "en": "Root: ح - و - ذ",
    "alt": [],
    "cat": "root"
  },
  "ksl": {
    "ro": "ksl",
    "ur": "كسل",
    "en": "Root: ك - س - ل",
    "alt": [],
    "cat": "root"
  },
  "glw": {
    "ro": "glw",
    "ur": "غلو",
    "en": "Root: غ - ل - و",
    "alt": [],
    "cat": "root"
  },
  "grw": {
    "ro": "grw",
    "ur": "غرو",
    "en": "Root: غ - ر - و",
    "alt": [],
    "cat": "root"
  },
  "hmn": {
    "ro": "hmn",
    "ur": "همن",
    "en": "Root: ه - م - ن",
    "alt": [],
    "cat": "root"
  },
  "dme": {
    "ro": "dme",
    "ur": "دمع",
    "en": "Root: د - م - ع",
    "alt": [],
    "cat": "root"
  },
  "hbs": {
    "ro": "hbs",
    "ur": "حبس",
    "en": "Root: ح - ب - س",
    "alt": [],
    "cat": "root"
  },
  "evr": {
    "ro": "evr",
    "ur": "عثر",
    "en": "Root: ع - ث - ر",
    "alt": [],
    "cat": "root"
  },
  "qrts": {
    "ro": "qrts",
    "ur": "قرطس",
    "en": "Root: ق - ر - ط - س",
    "alt": [],
    "cat": "root"
  },
  "rtb": {
    "ro": "rtb",
    "ur": "رطب",
    "en": "Root: ر - ط - ب",
    "alt": [],
    "cat": "root"
  },
  "bsl": {
    "ro": "bsl",
    "ur": "بسل",
    "en": "Root: ب - س - ل",
    "alt": [],
    "cat": "root"
  },
  "bzg": {
    "ro": "bzg",
    "ur": "بزغ",
    "en": "Root: ب - ز - غ",
    "alt": [],
    "cat": "root"
  },
  "qdw": {
    "ro": "qdw",
    "ur": "قدو",
    "en": "Root: ق - د - و",
    "alt": [],
    "cat": "root"
  },
  "sgw": {
    "ro": "sgw",
    "ur": "صغو",
    "en": "Root: ص - غ - و",
    "alt": [],
    "cat": "root"
  },
  "mlq": {
    "ro": "mlq",
    "ur": "ملق",
    "en": "Root: م - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "qyl": {
    "ro": "qyl",
    "ur": "قيل",
    "en": "Root: ق - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "veb": {
    "ro": "veb",
    "ur": "ثعب",
    "en": "Root: ث - ع - ب",
    "alt": [],
    "cat": "root"
  },
  "jrd": {
    "ro": "jrd",
    "ur": "جرد",
    "en": "Root: ج - ر - د",
    "alt": [],
    "cat": "root"
  },
  "xwr": {
    "ro": "xwr",
    "ur": "خور",
    "en": "Root: خ - و - ر",
    "alt": [],
    "cat": "root"
  },
  "lhv": {
    "ro": "lhv",
    "ur": "لهث",
    "en": "Root: ل - ه - ث",
    "alt": [],
    "cat": "root"
  },
  "nst": {
    "ro": "nst",
    "ur": "نصت",
    "en": "Root: ن - ص - ت",
    "alt": [],
    "cat": "root"
  },
  "bnn": {
    "ro": "bnn",
    "ur": "بنن",
    "en": "Root: ب - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "sdy": {
    "ro": "sdy",
    "ur": "صدي",
    "en": "Root: ص - د - ي",
    "alt": [],
    "cat": "root"
  },
  "btr": {
    "ro": "btr",
    "ur": "بطر",
    "en": "Root: ب - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "vxn": {
    "ro": "vxn",
    "ur": "ثخن",
    "en": "Root: ث - خ - ن",
    "alt": [],
    "cat": "root"
  },
  "all": {
    "ro": "all",
    "ur": "الل",
    "en": "Root: ا - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "eyl": {
    "ro": "eyl",
    "ur": "عيل",
    "en": "Root: ع - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "nsa": {
    "ro": "nsa",
    "ur": "نسا",
    "en": "Root: ن - س - ا",
    "alt": [],
    "cat": "root"
  },
  "awh": {
    "ro": "awh",
    "ur": "اوه",
    "en": "Root: ا - و - ه",
    "alt": [],
    "cat": "root"
  },
  "ezb": {
    "ro": "ezb",
    "ur": "عزب",
    "en": "Root: ع - ز - ب",
    "alt": [],
    "cat": "root"
  },
  "bdn": {
    "ro": "bdn",
    "ur": "بدن",
    "en": "Root: ب - د - ن",
    "alt": [],
    "cat": "root"
  },
  "gyd": {
    "ro": "gyd",
    "ur": "غيض",
    "en": "Root: غ - ي - ض",
    "alt": [],
    "cat": "root"
  },
  "hre": {
    "ro": "hre",
    "ur": "هرع",
    "en": "Root: ه - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "rfd": {
    "ro": "rfd",
    "ur": "رفد",
    "en": "Root: ر - ف - د",
    "alt": [],
    "cat": "root"
  },
  "$hq": {
    "ro": "$hq",
    "ur": "شهق",
    "en": "Root: ش - ه - ق",
    "alt": [],
    "cat": "root"
  },
  "j**": {
    "ro": "j**",
    "ur": "جذذ",
    "en": "Root: ج - ذ - ذ",
    "alt": [],
    "cat": "root"
  },
  "jbb": {
    "ro": "jbb",
    "ur": "جبب",
    "en": "Root: ج - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "lqt": {
    "ro": "lqt",
    "ur": "لقط",
    "en": "Root: ل - ق - ط",
    "alt": [],
    "cat": "root"
  },
  "hw$": {
    "ro": "hw$",
    "ur": "حوش",
    "en": "Root: ح - و - ش",
    "alt": [],
    "cat": "root"
  },
  "ejf": {
    "ro": "ejf",
    "ur": "عجف",
    "en": "Root: ع - ج - ف",
    "alt": [],
    "cat": "root"
  },
  "ber": {
    "ro": "ber",
    "ur": "بعر",
    "en": "Resurrection / Dispatching",
    "alt": [],
    "cat": "root"
  },
  "maboos karna": {
    "ro": "maboos karna",
    "ur": "بعر",
    "en": "Resurrection / Dispatching",
    "alt": [],
    "cat": "root"
  },
  "uthana": {
    "ro": "uthana",
    "ur": "بعر",
    "en": "Resurrection / Dispatching",
    "alt": [],
    "cat": "root"
  },
  "jze": {
    "ro": "jze",
    "ur": "جزع",
    "en": "Root: ج - ز - ع",
    "alt": [],
    "cat": "root"
  },
  "$xs": {
    "ro": "$xs",
    "ur": "شخص",
    "en": "Root: ش - خ - ص",
    "alt": [],
    "cat": "root"
  },
  "qne": {
    "ro": "qne",
    "ur": "قنع",
    "en": "Root: ق - ن - ع",
    "alt": [],
    "cat": "root"
  },
  "sfd": {
    "ro": "sfd",
    "ur": "صفد",
    "en": "Root: ص - ف - د",
    "alt": [],
    "cat": "root"
  },
  "aml": {
    "ro": "aml",
    "ur": "امل",
    "en": "Root: ا - م - ل",
    "alt": [],
    "cat": "root"
  },
  "wsm": {
    "ro": "wsm",
    "ur": "وسم",
    "en": "Root: و - س - م",
    "alt": [],
    "cat": "root"
  },
  "trw": {
    "ro": "trw",
    "ur": "طرو",
    "en": "Root: ط - ر - و",
    "alt": [],
    "cat": "root"
  },
  "mxr": {
    "ro": "mxr",
    "ur": "مخر",
    "en": "Root: م - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "wsb": {
    "ro": "wsb",
    "ur": "وصب",
    "en": "Root: و - ص - ب",
    "alt": [],
    "cat": "root"
  },
  "lbn": {
    "ro": "lbn",
    "ur": "لبن",
    "en": "Root: ل - ب - ن",
    "alt": [],
    "cat": "root"
  },
  "lmh": {
    "ro": "lmh",
    "ur": "لمح",
    "en": "Root: ل - م - ح",
    "alt": [],
    "cat": "root"
  },
  "avv": {
    "ro": "avv",
    "ur": "اثث",
    "en": "Root: ا - ث - ث",
    "alt": [],
    "cat": "root"
  },
  "hzr": {
    "ro": "hzr",
    "ur": "حظر",
    "en": "Root: ح - ظ - ر",
    "alt": [],
    "cat": "root"
  },
  "klw": {
    "ro": "klw",
    "ur": "كلو",
    "en": "Root: ك - ل - و",
    "alt": [],
    "cat": "root"
  },
  "qsts": {
    "ro": "qsts",
    "ur": "قسطس",
    "en": "Root: ق - س - ط - س",
    "alt": [],
    "cat": "root"
  },
  "rft": {
    "ro": "rft",
    "ur": "رفت",
    "en": "Root: ر - ف - ت",
    "alt": [],
    "cat": "root"
  },
  "jlb": {
    "ro": "jlb",
    "ur": "جلب",
    "en": "Root: ج - ل - ب",
    "alt": [],
    "cat": "root"
  },
  "$kl": {
    "ro": "$kl",
    "ur": "شكل",
    "en": "Root: ش - ك - ل",
    "alt": [],
    "cat": "root"
  },
  "nbe": {
    "ro": "nbe",
    "ur": "نبع",
    "en": "Root: ن - ب - ع",
    "alt": [],
    "cat": "root"
  },
  "bxe": {
    "ro": "bxe",
    "ur": "بخع",
    "en": "Root: ب - خ - ع",
    "alt": [],
    "cat": "root"
  },
  "jrz": {
    "ro": "jrz",
    "ur": "جرز",
    "en": "Root: ج - ر - ز",
    "alt": [],
    "cat": "root"
  },
  "rqd": {
    "ro": "rqd",
    "ur": "رقد",
    "en": "Root: ر - ق - د",
    "alt": [],
    "cat": "root"
  },
  "$wy": {
    "ro": "$wy",
    "ur": "شوي",
    "en": "Root: ش - و - ي",
    "alt": [],
    "cat": "root"
  },
  "hff": {
    "ro": "hff",
    "ur": "حفف",
    "en": "Root: ح - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "zlq": {
    "ro": "zlq",
    "ur": "زلق",
    "en": "Root: ز - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "h$m": {
    "ro": "h$m",
    "ur": "هشم",
    "en": "Root: ه - ش - م",
    "alt": [],
    "cat": "root"
  },
  "gdr": {
    "ro": "gdr",
    "ur": "غدر",
    "en": "Root: غ - د - ر",
    "alt": [],
    "cat": "root"
  },
  "wbq": {
    "ro": "wbq",
    "ur": "وبق",
    "en": "Root: و - ب - ق",
    "alt": [],
    "cat": "root"
  },
  "hqb": {
    "ro": "hqb",
    "ur": "حقب",
    "en": "Root: ح - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "gtw": {
    "ro": "gtw",
    "ur": "غطو",
    "en": "Root: غ - ط - و",
    "alt": [],
    "cat": "root"
  },
  "jny": {
    "ro": "jny",
    "ur": "جني",
    "en": "Root: ج - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "azz": {
    "ro": "azz",
    "ur": "ازز",
    "en": "Root: ا - ز - ز",
    "alt": [],
    "cat": "root"
  },
  "arb": {
    "ro": "arb",
    "ur": "ارب",
    "en": "Root: ا - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "dmm": {
    "ro": "dmm",
    "ur": "ضمم",
    "en": "Root: ض - م - م",
    "alt": [],
    "cat": "root"
  },
  "azr": {
    "ro": "azr",
    "ur": "ازر",
    "en": "Root: ا - ز - ر",
    "alt": [],
    "cat": "root"
  },
  "qwe": {
    "ro": "qwe",
    "ur": "قوع",
    "en": "Root: ق - و - ع",
    "alt": [],
    "cat": "root"
  },
  "hdm": {
    "ro": "hdm",
    "ur": "هضم",
    "en": "Root: ه - ض - م",
    "alt": [],
    "cat": "root"
  },
  "xmd": {
    "ro": "xmd",
    "ur": "خمد",
    "en": "Root: خ - م - د",
    "alt": [],
    "cat": "root"
  },
  "xrdl": {
    "ro": "xrdl",
    "ur": "خردل",
    "en": "Root: خ - ر - د - ل",
    "alt": [],
    "cat": "root"
  },
  "nf$": {
    "ro": "nf$",
    "ur": "نفش",
    "en": "Root: ن - ف - ش",
    "alt": [],
    "cat": "root"
  },
  "gws": {
    "ro": "gws",
    "ur": "غوص",
    "en": "Root: غ - و - ص",
    "alt": [],
    "cat": "root"
  },
  "etq": {
    "ro": "etq",
    "ur": "عتق",
    "en": "Root: ع - ت - ق",
    "alt": [],
    "cat": "root"
  },
  "shq": {
    "ro": "shq",
    "ur": "سحق",
    "en": "Root: س - ح - ق",
    "alt": [],
    "cat": "root"
  },
  "err": {
    "ro": "err",
    "ur": "عرر",
    "en": "Root: ع - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "etl": {
    "ro": "etl",
    "ur": "عطل",
    "en": "Root: ع - ط - ل",
    "alt": [],
    "cat": "root"
  },
  "*bb": {
    "ro": "*bb",
    "ur": "ذبب",
    "en": "Root: ذ - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "gvw": {
    "ro": "gvw",
    "ur": "غثو",
    "en": "Root: غ - ث - و",
    "alt": [],
    "cat": "root"
  },
  "nkb": {
    "ro": "nkb",
    "ur": "نكب",
    "en": "Root: ن - ك - ب",
    "alt": [],
    "cat": "root"
  },
  "ebv": {
    "ro": "ebv",
    "ur": "عبث",
    "en": "Root: ع - ب - ث",
    "alt": [],
    "cat": "root"
  },
  "zjj": {
    "ro": "zjj",
    "ur": "زجج",
    "en": "Root: ز - ج - ج",
    "alt": [],
    "cat": "root"
  },
  "wdq": {
    "ro": "wdq",
    "ur": "ودق",
    "en": "Root: و - د - ق",
    "alt": [],
    "cat": "root"
  },
  "hbw": {
    "ro": "hbw",
    "ur": "هبو",
    "en": "Root: ه - ب - و",
    "alt": [],
    "cat": "root"
  },
  "rss": {
    "ro": "rss",
    "ur": "رسس",
    "en": "Root: ر - س - س",
    "alt": [],
    "cat": "root"
  },
  "mlh": {
    "ro": "mlh",
    "ur": "ملح",
    "en": "Root: م - ل - ح",
    "alt": [],
    "cat": "root"
  },
  "qly": {
    "ro": "qly",
    "ur": "قلي",
    "en": "Root: ق - ل - ي",
    "alt": [],
    "cat": "root"
  },
  "hym": {
    "ro": "hym",
    "ur": "هيم",
    "en": "Root: ه - ي - م",
    "alt": [],
    "cat": "root"
  },
  "hjz": {
    "ro": "hjz",
    "ur": "حجز",
    "en": "Root: ح - ج - ز",
    "alt": [],
    "cat": "root"
  },
  "kbb": {
    "ro": "kbb",
    "ur": "كبب",
    "en": "Root: ك - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "$ta": {
    "ro": "$ta",
    "ur": "شطا",
    "en": "Root: ش - ط - ا",
    "alt": [],
    "cat": "root"
  },
  "srmd": {
    "ro": "srmd",
    "ur": "سرمد",
    "en": "Root: س - ر - م - د",
    "alt": [],
    "cat": "root"
  },
  "enkb": {
    "ro": "enkb",
    "ur": "عنكب",
    "en": "Root: ع - ن - ك - ب",
    "alt": [],
    "cat": "root"
  },
  "xdd": {
    "ro": "xdd",
    "ur": "خدد",
    "en": "Root: خ - د - د",
    "alt": [],
    "cat": "root"
  },
  "hnjr": {
    "ro": "hnjr",
    "ur": "حنجر",
    "en": "Root: ح - ن - ج - ر",
    "alt": [],
    "cat": "root"
  },
  "lgb": {
    "ro": "lgb",
    "ur": "لغب",
    "en": "Root: ل - غ - ب",
    "alt": [],
    "cat": "root"
  },
  "$gl": {
    "ro": "$gl",
    "ur": "شغل",
    "en": "Root: ش - غ - ل",
    "alt": [],
    "cat": "root"
  },
  "rmm": {
    "ro": "rmm",
    "ur": "رمم",
    "en": "Root: ر - م - م",
    "alt": [],
    "cat": "root"
  },
  "vqb": {
    "ro": "vqb",
    "ur": "ثقب",
    "en": "Root: ث - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "nzf": {
    "ro": "nzf",
    "ur": "نزف",
    "en": "Root: ن - ز - ف",
    "alt": [],
    "cat": "root"
  },
  "sqm": {
    "ro": "sqm",
    "ur": "سقم",
    "en": "Root: س - ق - م",
    "alt": [],
    "cat": "root"
  },
  "hnv": {
    "ro": "hnv",
    "ur": "حنث",
    "en": "Root: ح - ن - ث",
    "alt": [],
    "cat": "root"
  },
  "qhm": {
    "ro": "qhm",
    "ur": "قحم",
    "en": "Root: ق - ح - م",
    "alt": [],
    "cat": "root"
  },
  "hyj": {
    "ro": "hyj",
    "ur": "هيج",
    "en": "Root: ه - ي - ج",
    "alt": [],
    "cat": "root"
  },
  "zmr": {
    "ro": "zmr",
    "ur": "زمر",
    "en": "Root: ز - م - ر",
    "alt": [],
    "cat": "root"
  },
  "dxn": {
    "ro": "dxn",
    "ur": "دخن",
    "en": "Root: د - خ - ن",
    "alt": [],
    "cat": "root"
  },
  "qyd": {
    "ro": "qyd",
    "ur": "قيض",
    "en": "Root: ق - ي - ض",
    "alt": [],
    "cat": "root"
  },
  "kmm": {
    "ro": "kmm",
    "ur": "كمم",
    "en": "Root: ك - م - م",
    "alt": [],
    "cat": "root"
  },
  "brm": {
    "ro": "brm",
    "ur": "برم",
    "en": "Root: ب - ر - م",
    "alt": [],
    "cat": "root"
  },
  "gly": {
    "ro": "gly",
    "ur": "غلي",
    "en": "Root: غ - ل - ي",
    "alt": [],
    "cat": "root"
  },
  "eyy": {
    "ro": "eyy",
    "ur": "عيي",
    "en": "Root: ع - ي - ي",
    "alt": [],
    "cat": "root"
  },
  "dgn": {
    "ro": "dgn",
    "ur": "ضغن",
    "en": "Root: ض - غ - ن",
    "alt": [],
    "cat": "root"
  },
  "$eb": {
    "ro": "$eb",
    "ur": "شعب",
    "en": "Root: ش - ع - ب",
    "alt": [],
    "cat": "root"
  },
  "shw": {
    "ro": "shw",
    "ur": "سهو",
    "en": "Root: س - ه - و",
    "alt": [],
    "cat": "root"
  },
  "khn": {
    "ro": "khn",
    "ur": "كهن",
    "en": "Root: ك - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "a$r": {
    "ro": "a$r",
    "ur": "اشر",
    "en": "Root: ا - ش - ر",
    "alt": [],
    "cat": "root"
  },
  "jll": {
    "ro": "jll",
    "ur": "جلل",
    "en": "Root: ج - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "tmv": {
    "ro": "tmv",
    "ur": "طمث",
    "en": "Root: ط - م - ث",
    "alt": [],
    "cat": "root"
  },
  "rjj": {
    "ro": "rjj",
    "ur": "رجج",
    "en": "Root: ر - ج - ج",
    "alt": [],
    "cat": "root"
  },
  "bss": {
    "ro": "bss",
    "ur": "بسس",
    "en": "Root: ب - س - س",
    "alt": [],
    "cat": "root"
  },
  "wjf": {
    "ro": "wjf",
    "ur": "وجف",
    "en": "Root: و - ج - ف",
    "alt": [],
    "cat": "root"
  },
  "qtf": {
    "ro": "qtf",
    "ur": "قطف",
    "en": "Root: ق - ط - ف",
    "alt": [],
    "cat": "root"
  },
  "ehn": {
    "ro": "ehn",
    "ur": "عهن",
    "en": "Root: ع - ه - ن",
    "alt": [],
    "cat": "root"
  },
  "htb": {
    "ro": "htb",
    "ur": "حطب",
    "en": "Root: ح - ط - ب",
    "alt": [],
    "cat": "root"
  },
  "lbd": {
    "ro": "lbd",
    "ur": "لبد",
    "en": "Root: ل - ب - د",
    "alt": [],
    "cat": "root"
  },
  "n$t": {
    "ro": "n$t",
    "ur": "نشط",
    "en": "Root: ن - ش - ط",
    "alt": [],
    "cat": "root"
  },
  "xns": {
    "ro": "xns",
    "ur": "خنس",
    "en": "Root: خ - ن - س",
    "alt": [],
    "cat": "root"
  },
  "bevr": {
    "ro": "bevr",
    "ur": "بعثر",
    "en": "Root: ب - ع - ث - ر",
    "alt": [],
    "cat": "root"
  },
  "kdh": {
    "ro": "kdh",
    "ur": "كدح",
    "en": "Root: ك - د - ح",
    "alt": [],
    "cat": "root"
  },
  "wsq": {
    "ro": "wsq",
    "ur": "وسق",
    "en": "Root: و - س - ق",
    "alt": [],
    "cat": "root"
  },
  "fkk": {
    "ro": "fkk",
    "ur": "فكك",
    "en": "Root: ف - ك - ك",
    "alt": [],
    "cat": "root"
  },
  "rbh": {
    "ro": "rbh",
    "ur": "ربح",
    "en": "Root: ر - ب - ح",
    "alt": [],
    "cat": "root"
  },
  "bql": {
    "ro": "bql",
    "ur": "بقل",
    "en": "Root: ب - ق - ل",
    "alt": [],
    "cat": "root"
  },
  "qva": {
    "ro": "qva",
    "ur": "قثا",
    "en": "Root: ق - ث - ا",
    "alt": [],
    "cat": "root"
  },
  "fwm": {
    "ro": "fwm",
    "ur": "فوم",
    "en": "Root: ف - و - م",
    "alt": [],
    "cat": "root"
  },
  "eds": {
    "ro": "eds",
    "ur": "عدس",
    "en": "Root: ع - د - س",
    "alt": [],
    "cat": "root"
  },
  "fqe": {
    "ro": "fqe",
    "ur": "فقع",
    "en": "Root: ف - ق - ع",
    "alt": [],
    "cat": "root"
  },
  "w$y": {
    "ro": "w$y",
    "ur": "وشي",
    "en": "Root: و - ش - ي",
    "alt": [],
    "cat": "root"
  },
  "neq": {
    "ro": "neq",
    "ur": "نعق",
    "en": "Root: ن - ع - ق",
    "alt": [],
    "cat": "root"
  },
  "wsn": {
    "ro": "wsn",
    "ur": "وسن",
    "en": "Root: و - س - ن",
    "alt": [],
    "cat": "root"
  },
  "awd": {
    "ro": "awd",
    "ur": "اود",
    "en": "Root: ا - و - د",
    "alt": [],
    "cat": "root"
  },
  "fsm": {
    "ro": "fsm",
    "ur": "فصم",
    "en": "Root: ف - ص - م",
    "alt": [],
    "cat": "root"
  },
  "snh": {
    "ro": "snh",
    "ur": "سنه",
    "en": "Root: س - ن - ه",
    "alt": [],
    "cat": "root"
  },
  "sld": {
    "ro": "sld",
    "ur": "صلد",
    "en": "Root: ص - ل - د",
    "alt": [],
    "cat": "root"
  },
  "tll": {
    "ro": "tll",
    "ur": "طلل",
    "en": "Root: ط - ل - ل",
    "alt": [],
    "cat": "root"
  },
  "gmd": {
    "ro": "gmd",
    "ur": "غمض",
    "en": "Root: غ - م - ض",
    "alt": [],
    "cat": "root"
  },
  "lhf": {
    "ro": "lhf",
    "ur": "لحف",
    "en": "Root: ل - ح - ف",
    "alt": [],
    "cat": "root"
  },
  "rmz": {
    "ro": "rmz",
    "ur": "رمز",
    "en": "Root: ر - م - ز",
    "alt": [],
    "cat": "root"
  },
  "*xr": {
    "ro": "*xr",
    "ur": "ذخر",
    "en": "Root: ذ - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "bhl": {
    "ro": "bhl",
    "ur": "بهل",
    "en": "Root: ب - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "dnr": {
    "ro": "dnr",
    "ur": "دنر",
    "en": "Root: د - ن - ر",
    "alt": [],
    "cat": "root"
  },
  "gzw": {
    "ro": "gzw",
    "ur": "غزو",
    "en": "Root: غ - ز - و",
    "alt": [],
    "cat": "root"
  },
  "hwb": {
    "ro": "hwb",
    "ur": "حوب",
    "en": "Root: ح - و - ب",
    "alt": [],
    "cat": "root"
  },
  "ewl": {
    "ro": "ewl",
    "ur": "عول",
    "en": "Root: ع - و - ل",
    "alt": [],
    "cat": "root"
  },
  "bdr": {
    "ro": "bdr",
    "ur": "بدر",
    "en": "Root: ب - د - ر",
    "alt": [],
    "cat": "root"
  },
  "fdw": {
    "ro": "fdw",
    "ur": "فضو",
    "en": "Root: ف - ض - و",
    "alt": [],
    "cat": "root"
  },
  "jbt": {
    "ro": "jbt",
    "ur": "جبت",
    "en": "Root: ج - ب - ت",
    "alt": [],
    "cat": "root"
  },
  "ndj": {
    "ro": "ndj",
    "ur": "نضج",
    "en": "Root: ن - ض - ج",
    "alt": [],
    "cat": "root"
  },
  "vby": {
    "ro": "vby",
    "ur": "ثبي",
    "en": "Root: ث - ب - ي",
    "alt": [],
    "cat": "root"
  },
  "bta": {
    "ro": "bta",
    "ur": "بطا",
    "en": "Root: ب - ط - ا",
    "alt": [],
    "cat": "root"
  },
  "*ye": {
    "ro": "*ye",
    "ur": "ذيع",
    "en": "Root: ذ - ي - ع",
    "alt": [],
    "cat": "root"
  },
  "rgm": {
    "ro": "rgm",
    "ur": "رغم",
    "en": "Root: ر - غ - م",
    "alt": [],
    "cat": "root"
  },
  "btk": {
    "ro": "btk",
    "ur": "بتك",
    "en": "Root: ب - ت - ك",
    "alt": [],
    "cat": "root"
  },
  "*b*b": {
    "ro": "*b*b",
    "ur": "ذبذب",
    "en": "Root: ذ - ب - ذ - ب",
    "alt": [],
    "cat": "root"
  },
  "xnq": {
    "ro": "xnq",
    "ur": "خنق",
    "en": "Root: خ - ن - ق",
    "alt": [],
    "cat": "root"
  },
  "wq*": {
    "ro": "wq*",
    "ur": "وقذ",
    "en": "Root: و - ق - ذ",
    "alt": [],
    "cat": "root"
  },
  "nth": {
    "ro": "nth",
    "ur": "نطح",
    "en": "Root: ن - ط - ح",
    "alt": [],
    "cat": "root"
  },
  "*kw": {
    "ro": "*kw",
    "ur": "ذكو",
    "en": "Root: ذ - ك - و",
    "alt": [],
    "cat": "root"
  },
  "tyh": {
    "ro": "tyh",
    "ur": "تيه",
    "en": "Root: ت - ي - ه",
    "alt": [],
    "cat": "root"
  },
  "bhv": {
    "ro": "bhv",
    "ur": "بحث",
    "en": "Root: ب - ح - ث",
    "alt": [],
    "cat": "root"
  },
  "nfy": {
    "ro": "nfy",
    "ur": "نفي",
    "en": "Root: ن - ف - ي",
    "alt": [],
    "cat": "root"
  },
  "nhj": {
    "ro": "nhj",
    "ur": "نهج",
    "en": "Root: ن - ه - ج",
    "alt": [],
    "cat": "root"
  },
  "rmh": {
    "ro": "rmh",
    "ur": "رمح",
    "en": "Root: ر - م - ح",
    "alt": [],
    "cat": "root"
  },
  "syb": {
    "ro": "syb",
    "ur": "سيب",
    "en": "Root: س - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "hyr": {
    "ro": "hyr",
    "ur": "حير",
    "en": "Root: ح - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "nwy": {
    "ro": "nwy",
    "ur": "نوي",
    "en": "Root: ن - و - ي",
    "alt": [],
    "cat": "root"
  },
  "qnw": {
    "ro": "qnw",
    "ur": "قنو",
    "en": "Root: ق - ن - و",
    "alt": [],
    "cat": "root"
  },
  "yne": {
    "ro": "yne",
    "ur": "ينع",
    "en": "Root: ي - ن - ع",
    "alt": [],
    "cat": "root"
  },
  "dan": {
    "ro": "dan",
    "ur": "ضان",
    "en": "Root: ض - ا - ن",
    "alt": [],
    "cat": "root"
  },
  "mez": {
    "ro": "mez",
    "ur": "معز",
    "en": "Root: م - ع - ز",
    "alt": [],
    "cat": "root"
  },
  "$hm": {
    "ro": "$hm",
    "ur": "شحم",
    "en": "Root: ش - ح - م",
    "alt": [],
    "cat": "root"
  },
  "*am": {
    "ro": "*am",
    "ur": "ذام",
    "en": "Root: ذ - ا - م",
    "alt": [],
    "cat": "root"
  },
  "ry$": {
    "ro": "ry$",
    "ur": "ريش",
    "en": "Root: ر - ي - ش",
    "alt": [],
    "cat": "root"
  },
  "hvv": {
    "ro": "hvv",
    "ur": "حثث",
    "en": "Root: ح - ث - ث",
    "alt": [],
    "cat": "root"
  },
  "nkd": {
    "ro": "nkd",
    "ur": "نكد",
    "en": "Root: ن - ك - د",
    "alt": [],
    "cat": "root"
  },
  "shl": {
    "ro": "shl",
    "ur": "سهل",
    "en": "Root: س - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "qml": {
    "ro": "qml",
    "ur": "قمل",
    "en": "Root: ق - م - ل",
    "alt": [],
    "cat": "root"
  },
  "dfde": {
    "ro": "dfde",
    "ur": "ضفدع",
    "en": "Root: ض - ف - د - ع",
    "alt": [],
    "cat": "root"
  },
  "jrr": {
    "ro": "jrr",
    "ur": "جرر",
    "en": "Root: ج - ر - ر",
    "alt": [],
    "cat": "root"
  },
  "$mt": {
    "ro": "$mt",
    "ur": "شمت",
    "en": "Root: ش - م - ت",
    "alt": [],
    "cat": "root"
  },
  "skt": {
    "ro": "skt",
    "ur": "سكت",
    "en": "Root: س - ك - ت",
    "alt": [],
    "cat": "root"
  },
  "bjs": {
    "ro": "bjs",
    "ur": "بجس",
    "en": "Root: ب - ج - س",
    "alt": [],
    "cat": "root"
  },
  "smt": {
    "ro": "smt",
    "ur": "صمت",
    "en": "Root: ص - م - ت",
    "alt": [],
    "cat": "root"
  },
  "$wk": {
    "ro": "$wk",
    "ur": "شوك",
    "en": "Root: ش - و - ك",
    "alt": [],
    "cat": "root"
  },
  "zhf": {
    "ro": "zhf",
    "ur": "زحف",
    "en": "Root: ز - ح - ف",
    "alt": [],
    "cat": "root"
  },
  "hwz": {
    "ro": "hwz",
    "ur": "حوز",
    "en": "Root: ح - و - ز",
    "alt": [],
    "cat": "root"
  },
  "mkw": {
    "ro": "mkw",
    "ur": "مكو",
    "en": "Root: م - ك - و",
    "alt": [],
    "cat": "root"
  },
  "$rd": {
    "ro": "$rd",
    "ur": "شرد",
    "en": "Root: ش - ر - د",
    "alt": [],
    "cat": "root"
  },
  "ksd": {
    "ro": "ksd",
    "ur": "كسد",
    "en": "Root: ك - س - د",
    "alt": [],
    "cat": "root"
  },
  "wtn": {
    "ro": "wtn",
    "ur": "وطن",
    "en": "Root: و - ط - ن",
    "alt": [],
    "cat": "root"
  },
  "njs": {
    "ro": "njs",
    "ur": "نجس",
    "en": "Root: ن - ج - س",
    "alt": [],
    "cat": "root"
  },
  "dha": {
    "ro": "dha",
    "ur": "ضها",
    "en": "Root: ض - ه - ا",
    "alt": [],
    "cat": "root"
  },
  "kwy": {
    "ro": "kwy",
    "ur": "كوي",
    "en": "Root: ك - و - ي",
    "alt": [],
    "cat": "root"
  },
  "jbh": {
    "ro": "jbh",
    "ur": "جبه",
    "en": "Root: ج - ب - ه",
    "alt": [],
    "cat": "root"
  },
  "jmh": {
    "ro": "jmh",
    "ur": "جمح",
    "en": "Root: ج - م - ح",
    "alt": [],
    "cat": "root"
  },
  "jrf": {
    "ro": "jrf",
    "ur": "جرف",
    "en": "Root: ج - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "zry": {
    "ro": "zry",
    "ur": "زري",
    "en": "Root: ز - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "ble": {
    "ro": "ble",
    "ur": "بلع",
    "en": "Root: ب - ل - ع",
    "alt": [],
    "cat": "root"
  },
  "qle": {
    "ro": "qle",
    "ur": "قلع",
    "en": "Root: ق - ل - ع",
    "alt": [],
    "cat": "root"
  },
  "hn*": {
    "ro": "hn*",
    "ur": "حنذ",
    "en": "Root: ح - ن - ذ",
    "alt": [],
    "cat": "root"
  },
  "rwe": {
    "ro": "rwe",
    "ur": "روع",
    "en": "Root: ر - و - ع",
    "alt": [],
    "cat": "root"
  },
  "trh": {
    "ro": "trh",
    "ur": "طرح",
    "en": "Root: ط - ر - ح",
    "alt": [],
    "cat": "root"
  },
  "rte": {
    "ro": "rte",
    "ur": "رتع",
    "en": "Root: ر - ت - ع",
    "alt": [],
    "cat": "root"
  },
  "drhm": {
    "ro": "drhm",
    "ur": "درهم",
    "en": "Root: د - ر - ه - م",
    "alt": [],
    "cat": "root"
  },
  "zhd": {
    "ro": "zhd",
    "ur": "زهد",
    "en": "Root: ز - ه - د",
    "alt": [],
    "cat": "root"
  },
  "glq": {
    "ro": "glq",
    "ur": "غلق",
    "en": "Root: غ - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "hyt": {
    "ro": "hyt",
    "ur": "هيت",
    "en": "Root: ه - ي - ت",
    "alt": [],
    "cat": "root"
  },
  "$gf": {
    "ro": "$gf",
    "ur": "شغف",
    "en": "Root: ش - غ - ف",
    "alt": [],
    "cat": "root"
  },
  "xbz": {
    "ro": "xbz",
    "ur": "خبز",
    "en": "Root: خ - ب - ز",
    "alt": [],
    "cat": "root"
  },
  "hshs": {
    "ro": "hshs",
    "ur": "حصحص",
    "en": "Root: ح - ص - ح - ص",
    "alt": [],
    "cat": "root"
  },
  "myr": {
    "ro": "myr",
    "ur": "مير",
    "en": "Root: م - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "fta": {
    "ro": "fta",
    "ur": "فتا",
    "en": "Root: ف - ت - ا",
    "alt": [],
    "cat": "root"
  },
  "vrb": {
    "ro": "vrb",
    "ur": "ثرب",
    "en": "Root: ث - ر - ب",
    "alt": [],
    "cat": "root"
  },
  "fnd": {
    "ro": "fnd",
    "ur": "فند",
    "en": "Root: ف - ن - د",
    "alt": [],
    "cat": "root"
  },
  "jfa": {
    "ro": "jfa",
    "ur": "جفا",
    "en": "Root: ج - ف - ا",
    "alt": [],
    "cat": "root"
  },
  "jre": {
    "ro": "jre",
    "ur": "جرع",
    "en": "Root: ج - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "rmd": {
    "ro": "rmd",
    "ur": "رمد",
    "en": "Root: ر - م - د",
    "alt": [],
    "cat": "root"
  },
  "fre": {
    "ro": "fre",
    "ur": "فرع",
    "en": "Root: ف - ر - ع",
    "alt": [],
    "cat": "root"
  },
  "jvv": {
    "ro": "jvv",
    "ur": "جثث",
    "en": "Root: ج - ث - ث",
    "alt": [],
    "cat": "root"
  },
  "lqh": {
    "ro": "lqh",
    "ur": "لقح",
    "en": "Root: ل - ق - ح",
    "alt": [],
    "cat": "root"
  },
  "fdh": {
    "ro": "fdh",
    "ur": "فضح",
    "en": "Root: ف - ض - ح",
    "alt": [],
    "cat": "root"
  },
  "dfa": {
    "ro": "dfa",
    "ur": "دفا",
    "en": "Root: د - ف - ا",
    "alt": [],
    "cat": "root"
  },
  "bgl": {
    "ro": "bgl",
    "ur": "بغل",
    "en": "Root: ب - غ - ل",
    "alt": [],
    "cat": "root"
  },
  "dss": {
    "ro": "dss",
    "ur": "دسس",
    "en": "Root: د - س - س",
    "alt": [],
    "cat": "root"
  },
  "frv": {
    "ro": "frv",
    "ur": "فرث",
    "en": "Root: ف - ر - ث",
    "alt": [],
    "cat": "root"
  },
  "hfd": {
    "ro": "hfd",
    "ur": "حفد",
    "en": "Root: ح - ف - د",
    "alt": [],
    "cat": "root"
  },
  "jww": {
    "ro": "jww",
    "ur": "جوو",
    "en": "Root: ج - و - و",
    "alt": [],
    "cat": "root"
  },
  "zen": {
    "ro": "zen",
    "ur": "ظعن",
    "en": "Root: ظ - ع - ن",
    "alt": [],
    "cat": "root"
  },
  "swf": {
    "ro": "swf",
    "ur": "صوف",
    "en": "Root: ص - و - ف",
    "alt": [],
    "cat": "root"
  },
  "wbr": {
    "ro": "wbr",
    "ur": "وبر",
    "en": "Root: و - ب - ر",
    "alt": [],
    "cat": "root"
  },
  "wkd": {
    "ro": "wkd",
    "ur": "وكد",
    "en": "Root: و - ك - د",
    "alt": [],
    "cat": "root"
  },
  "gzl": {
    "ro": "gzl",
    "ur": "غزل",
    "en": "Root: غ - ز - ل",
    "alt": [],
    "cat": "root"
  },
  "jws": {
    "ro": "jws",
    "ur": "جوس",
    "en": "Root: ج - و - س",
    "alt": [],
    "cat": "root"
  },
  "ngd": {
    "ro": "ngd",
    "ur": "نغض",
    "en": "Root: ن - غ - ض",
    "alt": [],
    "cat": "root"
  },
  "hnk": {
    "ro": "hnk",
    "ur": "حنك",
    "en": "Root: ح - ن - ك",
    "alt": [],
    "cat": "root"
  },
  "wfr": {
    "ro": "wfr",
    "ur": "وفر",
    "en": "Root: و - ف - ر",
    "alt": [],
    "cat": "root"
  },
  "qsf": {
    "ro": "qsf",
    "ur": "قصف",
    "en": "Root: ق - ص - ف",
    "alt": [],
    "cat": "root"
  },
  "dlk": {
    "ro": "dlk",
    "ur": "دلك",
    "en": "Root: د - ل - ك",
    "alt": [],
    "cat": "root"
  },
  "hjd": {
    "ro": "hjd",
    "ur": "هجد",
    "en": "Root: ه - ج - د",
    "alt": [],
    "cat": "root"
  },
  "xbw": {
    "ro": "xbw",
    "ur": "خبو",
    "en": "Root: خ - ب - و",
    "alt": [],
    "cat": "root"
  },
  "fjw": {
    "ro": "fjw",
    "ur": "فجو",
    "en": "Root: ف - ج - و",
    "alt": [],
    "cat": "root"
  },
  "yqz": {
    "ro": "yqz",
    "ur": "يقظ",
    "en": "Root: ي - ق - ظ",
    "alt": [],
    "cat": "root"
  },
  "srdq": {
    "ro": "srdq",
    "ur": "سردق",
    "en": "Root: س - ر - د - ق",
    "alt": [],
    "cat": "root"
  },
  "wal": {
    "ro": "wal",
    "ur": "وال",
    "en": "Root: و - ا - ل",
    "alt": [],
    "cat": "root"
  },
  "eyb": {
    "ro": "eyb",
    "ur": "عيب",
    "en": "Root: ع - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "gsb": {
    "ro": "gsb",
    "ur": "غصب",
    "en": "Root: غ - ص - ب",
    "alt": [],
    "cat": "root"
  },
  "rdm": {
    "ro": "rdm",
    "ur": "ردم",
    "en": "Root: ر - د - م",
    "alt": [],
    "cat": "root"
  },
  "$el": {
    "ro": "$el",
    "ur": "شعل",
    "en": "Root: ش - ع - ل",
    "alt": [],
    "cat": "root"
  },
  "hnn": {
    "ro": "hnn",
    "ur": "حنن",
    "en": "Root: ح - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "mxd": {
    "ro": "mxd",
    "ur": "مخض",
    "en": "Root: م - خ - ض",
    "alt": [],
    "cat": "root"
  },
  "ddd": {
    "ro": "ddd",
    "ur": "ضدد",
    "en": "Root: ض - د - د",
    "alt": [],
    "cat": "root"
  },
  "wfd": {
    "ro": "wfd",
    "ur": "وفد",
    "en": "Root: و - ف - د",
    "alt": [],
    "cat": "root"
  },
  "add": {
    "ro": "add",
    "ur": "ادد",
    "en": "Root: ا - د - د",
    "alt": [],
    "cat": "root"
  },
  "rkz": {
    "ro": "rkz",
    "ur": "ركز",
    "en": "Root: ر - ك - ز",
    "alt": [],
    "cat": "root"
  },
  "vry": {
    "ro": "vry",
    "ur": "ثري",
    "en": "Root: ث - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "xle": {
    "ro": "xle",
    "ur": "خلع",
    "en": "Root: خ - ل - ع",
    "alt": [],
    "cat": "root"
  },
  "nel": {
    "ro": "nel",
    "ur": "نعل",
    "en": "Root: ن - ع - ل",
    "alt": [],
    "cat": "root"
  },
  "h$$": {
    "ro": "h$$",
    "ur": "هشش",
    "en": "Root: ه - ش - ش",
    "alt": [],
    "cat": "root"
  },
  "wny": {
    "ro": "wny",
    "ur": "وني",
    "en": "Root: و - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "lhy": {
    "ro": "lhy",
    "ur": "لحي",
    "en": "Root: ل - ح - ي",
    "alt": [],
    "cat": "root"
  },
  "zrq": {
    "ro": "zrq",
    "ur": "زرق",
    "en": "Root: ز - ر - ق",
    "alt": [],
    "cat": "root"
  },
  "sfsf": {
    "ro": "sfsf",
    "ur": "صفصف",
    "en": "Root: ص - ف - ص - ف",
    "alt": [],
    "cat": "root"
  },
  "amt": {
    "ro": "amt",
    "ur": "امت",
    "en": "Root: ا - م - ت",
    "alt": [],
    "cat": "root"
  },
  "hms": {
    "ro": "hms",
    "ur": "همس",
    "en": "Root: ه - م - س",
    "alt": [],
    "cat": "root"
  },
  "enw": {
    "ro": "enw",
    "ur": "عنو",
    "en": "Root: ع - ن - و",
    "alt": [],
    "cat": "root"
  },
  "dnk": {
    "ro": "dnk",
    "ur": "ضنك",
    "en": "Root: ض - ن - ك",
    "alt": [],
    "cat": "root"
  },
  "dmg": {
    "ro": "dmg",
    "ur": "دمغ",
    "en": "Root: د - م - غ",
    "alt": [],
    "cat": "root"
  },
  "rtq": {
    "ro": "rtq",
    "ur": "رتق",
    "en": "Root: ر - ت - ق",
    "alt": [],
    "cat": "root"
  },
  "ftq": {
    "ro": "ftq",
    "ur": "فتق",
    "en": "Root: ف - ت - ق",
    "alt": [],
    "cat": "root"
  },
  "kla": {
    "ro": "kla",
    "ur": "كلا",
    "en": "Root: ك - ل - ا",
    "alt": [],
    "cat": "root"
  },
  "nfh": {
    "ro": "nfh",
    "ur": "نفح",
    "en": "Root: ن - ف - ح",
    "alt": [],
    "cat": "root"
  },
  "fhm": {
    "ro": "fhm",
    "ur": "فهم",
    "en": "Root: ف - ه - م",
    "alt": [],
    "cat": "root"
  },
  "nwn": {
    "ro": "nwn",
    "ur": "نون",
    "en": "Root: ن - و - ن",
    "alt": [],
    "cat": "root"
  },
  "hdb": {
    "ro": "hdb",
    "ur": "حدب",
    "en": "Root: ح - د - ب",
    "alt": [],
    "cat": "root"
  },
  "*hl": {
    "ro": "*hl",
    "ur": "ذهل",
    "en": "Root: ذ - ه - ل",
    "alt": [],
    "cat": "root"
  },
  "etf": {
    "ro": "etf",
    "ur": "عطف",
    "en": "Root: ع - ط - ف",
    "alt": [],
    "cat": "root"
  },
  "mjs": {
    "ro": "mjs",
    "ur": "مجس",
    "en": "Root: م - ج - س",
    "alt": [],
    "cat": "root"
  },
  "qme": {
    "ro": "qme",
    "ur": "قمع",
    "en": "Root: ق - م - ع",
    "alt": [],
    "cat": "root"
  },
  "emq": {
    "ro": "emq",
    "ur": "عمق",
    "en": "Root: ع - م - ق",
    "alt": [],
    "cat": "root"
  },
  "tfv": {
    "ro": "tfv",
    "ur": "تفث",
    "en": "Root: ت - ف - ث",
    "alt": [],
    "cat": "root"
  },
  "wjb": {
    "ro": "wjb",
    "ur": "وجب",
    "en": "Root: و - ج - ب",
    "alt": [],
    "cat": "root"
  },
  "bar": {
    "ro": "bar",
    "ur": "بار",
    "en": "Root: ب - ا - ر",
    "alt": [],
    "cat": "root"
  },
  "stw": {
    "ro": "stw",
    "ur": "سطو",
    "en": "Root: س - ط - و",
    "alt": [],
    "cat": "root"
  },
  "lfh": {
    "ro": "lfh",
    "ur": "لفح",
    "en": "Root: ل - ف - ح",
    "alt": [],
    "cat": "root"
  },
  "klh": {
    "ro": "klh",
    "ur": "كلح",
    "en": "Root: ك - ل - ح",
    "alt": [],
    "cat": "root"
  },
  "aym": {
    "ro": "aym",
    "ur": "ايم",
    "en": "Root: ا - ي - م",
    "alt": [],
    "cat": "root"
  },
  "*en": {
    "ro": "*en",
    "ur": "ذعن",
    "en": "Root: ذ - ع - ن",
    "alt": [],
    "cat": "root"
  },
  "hyf": {
    "ro": "hyf",
    "ur": "حيف",
    "en": "Root: ح - ي - ف",
    "alt": [],
    "cat": "root"
  },
  "lw*": {
    "ro": "lw*",
    "ur": "لوذ",
    "en": "Root: ل - و - ذ",
    "alt": [],
    "cat": "root"
  },
  "fln": {
    "ro": "fln",
    "ur": "فلن",
    "en": "Root: ف - ل - ن",
    "alt": [],
    "cat": "root"
  },
  "fsr": {
    "ro": "fsr",
    "ur": "فسر",
    "en": "Root: ف - س - ر",
    "alt": [],
    "cat": "root"
  },
  "eba": {
    "ro": "eba",
    "ur": "عبا",
    "en": "Root: ع - ب - ا",
    "alt": [],
    "cat": "root"
  },
  "dyr": {
    "ro": "dyr",
    "ur": "ضير",
    "en": "Root: ض - ي - ر",
    "alt": [],
    "cat": "root"
  },
  "$r*m": {
    "ro": "$r*m",
    "ur": "شرذم",
    "en": "Root: ش - ر - ذ - م",
    "alt": [],
    "cat": "root"
  },
  "twd": {
    "ro": "twd",
    "ur": "طود",
    "en": "Root: ط - و - د",
    "alt": [],
    "cat": "root"
  },
  "kbkb": {
    "ro": "kbkb",
    "ur": "كبكب",
    "en": "Root: ك - ب - ك - ب",
    "alt": [],
    "cat": "root"
  },
  "rye": {
    "ro": "rye",
    "ur": "ريع",
    "en": "Root: ر - ي - ع",
    "alt": [],
    "cat": "root"
  },
  "bsm": {
    "ro": "bsm",
    "ur": "بسم",
    "en": "Root: ب - س - م",
    "alt": [],
    "cat": "root"
  },
  "hdhd": {
    "ro": "hdhd",
    "ur": "هدهد",
    "en": "Root: ه - د - ه - د",
    "alt": [],
    "cat": "root"
  },
  "xba": {
    "ro": "xba",
    "ur": "خبا",
    "en": "Root: خ - ب - ا",
    "alt": [],
    "cat": "root"
  },
  "efr": {
    "ro": "efr",
    "ur": "عفر",
    "en": "Root: ع - ف - ر",
    "alt": [],
    "cat": "root"
  },
  "jmd": {
    "ro": "jmd",
    "ur": "جمد",
    "en": "Root: ج - م - د",
    "alt": [],
    "cat": "root"
  },
  "tqn": {
    "ro": "tqn",
    "ur": "تقن",
    "en": "Root: ت - ق - ن",
    "alt": [],
    "cat": "root"
  },
  "wkz": {
    "ro": "wkz",
    "ur": "وكز",
    "en": "Root: و - ك - ز",
    "alt": [],
    "cat": "root"
  },
  "*wd": {
    "ro": "*wd",
    "ur": "ذود",
    "en": "Root: ذ - و - د",
    "alt": [],
    "cat": "root"
  },
  "j*w": {
    "ro": "j*w",
    "ur": "جذو",
    "en": "Root: ج - ذ - و",
    "alt": [],
    "cat": "root"
  },
  "bqe": {
    "ro": "bqe",
    "ur": "بقع",
    "en": "Root: ب - ق - ع",
    "alt": [],
    "cat": "root"
  },
  "rda": {
    "ro": "rda",
    "ur": "ردا",
    "en": "Root: ر - د - ا",
    "alt": [],
    "cat": "root"
  },
  "qbh": {
    "ro": "qbh",
    "ur": "قبح",
    "en": "Root: ق - ب - ح",
    "alt": [],
    "cat": "root"
  },
  "nwa": {
    "ro": "nwa",
    "ur": "نوا",
    "en": "Root: ن - و - ا",
    "alt": [],
    "cat": "root"
  },
  "xtt": {
    "ro": "xtt",
    "ur": "خطط",
    "en": "Root: خ - ط - ط",
    "alt": [],
    "cat": "root"
  },
  "msw": {
    "ro": "msw",
    "ur": "مسو",
    "en": "Root: م - س - و",
    "alt": [],
    "cat": "root"
  },
  "xtr": {
    "ro": "xtr",
    "ur": "ختر",
    "en": "Root: خ - ت - ر",
    "alt": [],
    "cat": "root"
  },
  "jfw": {
    "ro": "jfw",
    "ur": "جفو",
    "en": "Root: ج - ف - و",
    "alt": [],
    "cat": "root"
  },
  "jwf": {
    "ro": "jwf",
    "ur": "جوف",
    "en": "Root: ج - و - ف",
    "alt": [],
    "cat": "root"
  },
  "ewq": {
    "ro": "ewq",
    "ur": "عوق",
    "en": "Root: ع - و - ق",
    "alt": [],
    "cat": "root"
  },
  "slq": {
    "ro": "slq",
    "ur": "سلق",
    "en": "Root: س - ل - ق",
    "alt": [],
    "cat": "root"
  },
  "nhb": {
    "ro": "nhb",
    "ur": "نحب",
    "en": "Root: ن - ح - ب",
    "alt": [],
    "cat": "root"
  },
  "sys": {
    "ro": "sys",
    "ur": "صيص",
    "en": "Root: ص - ي - ص",
    "alt": [],
    "cat": "root"
  },
  "srd": {
    "ro": "srd",
    "ur": "سرد",
    "en": "Root: س - ر - د",
    "alt": [],
    "cat": "root"
  },
  "jfn": {
    "ro": "jfn",
    "ur": "جفن",
    "en": "Root: ج - ف - ن",
    "alt": [],
    "cat": "root"
  },
  "erm": {
    "ro": "erm",
    "ur": "عرم",
    "en": "Root: ع - ر - م",
    "alt": [],
    "cat": "root"
  },
  "xmt": {
    "ro": "xmt",
    "ur": "خمط",
    "en": "Root: خ - م - ط",
    "alt": [],
    "cat": "root"
  },
  "avl": {
    "ro": "avl",
    "ur": "اثل",
    "en": "Root: ا - ث - ل",
    "alt": [],
    "cat": "root"
  },
  "nw$": {
    "ro": "nw$",
    "ur": "نوش",
    "en": "Root: ن - و - ش",
    "alt": [],
    "cat": "root"
  },
  "qtmr": {
    "ro": "qtmr",
    "ur": "قطمر",
    "en": "Root: ق - ط - م - ر",
    "alt": [],
    "cat": "root"
  },
  "qmh": {
    "ro": "qmh",
    "ur": "قمح",
    "en": "Root: ق - م - ح",
    "alt": [],
    "cat": "root"
  },
  "erjn": {
    "ro": "erjn",
    "ur": "عرجن",
    "en": "Root: ع - ر - ج - ن",
    "alt": [],
    "cat": "root"
  },
  "msx": {
    "ro": "msx",
    "ur": "مسخ",
    "en": "Root: م - س - خ",
    "alt": [],
    "cat": "root"
  },
  "lzb": {
    "ro": "lzb",
    "ur": "لزب",
    "en": "Root: ل - ز - ب",
    "alt": [],
    "cat": "root"
  },
  "gwl": {
    "ro": "gwl",
    "ur": "غول",
    "en": "Root: غ - و - ل",
    "alt": [],
    "cat": "root"
  },
  "$wb": {
    "ro": "$wb",
    "ur": "شوب",
    "en": "Root: ش - و - ب",
    "alt": [],
    "cat": "root"
  },
  "zff": {
    "ro": "zff",
    "ur": "زفف",
    "en": "Root: ز - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "jbn": {
    "ro": "jbn",
    "ur": "جبن",
    "en": "Root: ج - ب - ن",
    "alt": [],
    "cat": "root"
  },
  "abq": {
    "ro": "abq",
    "ur": "ابق",
    "en": "Root: ا - ب - ق",
    "alt": [],
    "cat": "root"
  },
  "shm": {
    "ro": "shm",
    "ur": "سهم",
    "en": "Root: س - ه - م",
    "alt": [],
    "cat": "root"
  },
  "lqm": {
    "ro": "lqm",
    "ur": "لقم",
    "en": "Root: ل - ق - م",
    "alt": [],
    "cat": "root"
  },
  "swh": {
    "ro": "swh",
    "ur": "سوح",
    "en": "Root: س - و - ح",
    "alt": [],
    "cat": "root"
  },
  "lwt": {
    "ro": "lwt",
    "ur": "لوت",
    "en": "Root: ل - و - ت",
    "alt": [],
    "cat": "root"
  },
  "qtt": {
    "ro": "qtt",
    "ur": "قطط",
    "en": "Root: ق - ط - ط",
    "alt": [],
    "cat": "root"
  },
  "jwd": {
    "ro": "jwd",
    "ur": "جود",
    "en": "Root: ج - و - د",
    "alt": [],
    "cat": "root"
  },
  "rxw": {
    "ro": "rxw",
    "ur": "رخو",
    "en": "Root: ر - خ - و",
    "alt": [],
    "cat": "root"
  },
  "q$er": {
    "ro": "q$er",
    "ur": "قشعر",
    "en": "Root: ق - ش - ع - ر",
    "alt": [],
    "cat": "root"
  },
  "$ks": {
    "ro": "$ks",
    "ur": "شكس",
    "en": "Root: ش - ك - س",
    "alt": [],
    "cat": "root"
  },
  "$mz": {
    "ro": "$mz",
    "ur": "شمز",
    "en": "Root: ش - م - ز",
    "alt": [],
    "cat": "root"
  },
  "fwd": {
    "ro": "fwd",
    "ur": "فوض",
    "en": "Root: ف - و - ض",
    "alt": [],
    "cat": "root"
  },
  "rhw": {
    "ro": "rhw",
    "ur": "رهو",
    "en": "Root: ر - ه - و",
    "alt": [],
    "cat": "root"
  },
  "hqf": {
    "ro": "hqf",
    "ur": "حقف",
    "en": "Root: ح - ق - ف",
    "alt": [],
    "cat": "root"
  },
  "tes": {
    "ro": "tes",
    "ur": "تعس",
    "en": "Root: ت - ع - س",
    "alt": [],
    "cat": "root"
  },
  "asn": {
    "ro": "asn",
    "ur": "اسن",
    "en": "Root: ا - س - ن",
    "alt": [],
    "cat": "root"
  },
  "esl": {
    "ro": "esl",
    "ur": "عسل",
    "en": "Root: ع - س - ل",
    "alt": [],
    "cat": "root"
  },
  "mey": {
    "ro": "mey",
    "ur": "معي",
    "en": "Root: م - ع - ي",
    "alt": [],
    "cat": "root"
  },
  "$rt": {
    "ro": "$rt",
    "ur": "شرط",
    "en": "Root: ش - ر - ط",
    "alt": [],
    "cat": "root"
  },
  "qfl": {
    "ro": "qfl",
    "ur": "قفل",
    "en": "Root: ق - ف - ل",
    "alt": [],
    "cat": "root"
  },
  "lhn": {
    "ro": "lhn",
    "ur": "لحن",
    "en": "Root: ل - ح - ن",
    "alt": [],
    "cat": "root"
  },
  "nbz": {
    "ro": "nbz",
    "ur": "نبز",
    "en": "Root: ن - ب - ز",
    "alt": [],
    "cat": "root"
  },
  "lqb": {
    "ro": "lqb",
    "ur": "لقب",
    "en": "Root: ل - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "jss": {
    "ro": "jss",
    "ur": "جسس",
    "en": "Root: ج - س - س",
    "alt": [],
    "cat": "root"
  },
  "lyt": {
    "ro": "lyt",
    "ur": "ليت",
    "en": "Root: ل - ي - ت",
    "alt": [],
    "cat": "root"
  },
  "bsq": {
    "ro": "bsq",
    "ur": "بسق",
    "en": "Root: ب - س - ق",
    "alt": [],
    "cat": "root"
  },
  "lfz": {
    "ro": "lfz",
    "ur": "لفظ",
    "en": "Root: ل - ف - ظ",
    "alt": [],
    "cat": "root"
  },
  "hbk": {
    "ro": "hbk",
    "ur": "حبك",
    "en": "Root: ح - ب - ك",
    "alt": [],
    "cat": "root"
  },
  "hje": {
    "ro": "hje",
    "ur": "هجع",
    "en": "Root: ه - ج - ع",
    "alt": [],
    "cat": "root"
  },
  "skk": {
    "ro": "skk",
    "ur": "صكك",
    "en": "Root: ص - ك - ك",
    "alt": [],
    "cat": "root"
  },
  "rqq": {
    "ro": "rqq",
    "ur": "رقق",
    "en": "Root: ر - ق - ق",
    "alt": [],
    "cat": "root"
  },
  "alt": {
    "ro": "alt",
    "ur": "الت",
    "en": "Root: ا - ل - ت",
    "alt": [],
    "cat": "root"
  },
  "qwb": {
    "ro": "qwb",
    "ur": "قوب",
    "en": "Root: ق - و - ب",
    "alt": [],
    "cat": "root"
  },
  "qws": {
    "ro": "qws",
    "ur": "قوس",
    "en": "Root: ق - و - س",
    "alt": [],
    "cat": "root"
  },
  "dyz": {
    "ro": "dyz",
    "ur": "ضيز",
    "en": "Root: ض - ي - ز",
    "alt": [],
    "cat": "root"
  },
  "kdy": {
    "ro": "kdy",
    "ur": "كدي",
    "en": "Root: ك - د - ي",
    "alt": [],
    "cat": "root"
  },
  "qny": {
    "ro": "qny",
    "ur": "قني",
    "en": "Root: ق - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "smd": {
    "ro": "smd",
    "ur": "سمد",
    "en": "Root: س - م - د",
    "alt": [],
    "cat": "root"
  },
  "dsr": {
    "ro": "dsr",
    "ur": "دسر",
    "en": "Root: د - س - ر",
    "alt": [],
    "cat": "root"
  },
  "qer": {
    "ro": "qer",
    "ur": "قعر",
    "en": "Root: ق - ع - ر",
    "alt": [],
    "cat": "root"
  },
  "dhy": {
    "ro": "dhy",
    "ur": "دهي",
    "en": "Root: د - ه - ي",
    "alt": [],
    "cat": "root"
  },
  "anm": {
    "ro": "anm",
    "ur": "انم",
    "en": "Root: ا - ن - م",
    "alt": [],
    "cat": "root"
  },
  "fny": {
    "ro": "fny",
    "ur": "فني",
    "en": "Root: ف - ن - ي",
    "alt": [],
    "cat": "root"
  },
  "$wz": {
    "ro": "$wz",
    "ur": "شوظ",
    "en": "Root: ش - و - ظ",
    "alt": [],
    "cat": "root"
  },
  "fnn": {
    "ro": "fnn",
    "ur": "فنن",
    "en": "Root: ف - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "dhm": {
    "ro": "dhm",
    "ur": "دهم",
    "en": "Root: د - ه - م",
    "alt": [],
    "cat": "root"
  },
  "ndx": {
    "ro": "ndx",
    "ur": "نضخ",
    "en": "Root: ن - ض - خ",
    "alt": [],
    "cat": "root"
  },
  "xym": {
    "ro": "xym",
    "ur": "خيم",
    "en": "Root: خ - ي - م",
    "alt": [],
    "cat": "root"
  },
  "rfrf": {
    "ro": "rfrf",
    "ur": "رفرف",
    "en": "Root: ر - ف - ر - ف",
    "alt": [],
    "cat": "root"
  },
  "ebqr": {
    "ro": "ebqr",
    "ur": "عبقر",
    "en": "Root: ع - ب - ق - ر",
    "alt": [],
    "cat": "root"
  },
  "wdn": {
    "ro": "wdn",
    "ur": "وضن",
    "en": "Root: و - ض - ن",
    "alt": [],
    "cat": "root"
  },
  "tlh": {
    "ro": "tlh",
    "ur": "طلح",
    "en": "Root: ط - ل - ح",
    "alt": [],
    "cat": "root"
  },
  "skb": {
    "ro": "skb",
    "ur": "سكب",
    "en": "Root: س - ك - ب",
    "alt": [],
    "cat": "root"
  },
  "mzn": {
    "ro": "mzn",
    "ur": "مزن",
    "en": "Root: م - ز - ن",
    "alt": [],
    "cat": "root"
  },
  "jls": {
    "ro": "jls",
    "ur": "جلس",
    "en": "Root: ج - ل - س",
    "alt": [],
    "cat": "root"
  },
  "x$b": {
    "ro": "x$b",
    "ur": "خشب",
    "en": "Root: خ - ش - ب",
    "alt": [],
    "cat": "root"
  },
  "snd": {
    "ro": "snd",
    "ur": "سند",
    "en": "Root: س - ن - د",
    "alt": [],
    "cat": "root"
  },
  "gbn": {
    "ro": "gbn",
    "ur": "غبن",
    "en": "Root: غ - ب - ن",
    "alt": [],
    "cat": "root"
  },
  "vyb": {
    "ro": "vyb",
    "ur": "ثيب",
    "en": "Root: ث - ي - ب",
    "alt": [],
    "cat": "root"
  },
  "nmm": {
    "ro": "nmm",
    "ur": "نمم",
    "en": "Root: ن - م - م",
    "alt": [],
    "cat": "root"
  },
  "znm": {
    "ro": "znm",
    "ur": "زنم",
    "en": "Root: ز - ن - م",
    "alt": [],
    "cat": "root"
  },
  "xrtm": {
    "ro": "xrtm",
    "ur": "خرطم",
    "en": "Root: خ - ر - ط - م",
    "alt": [],
    "cat": "root"
  },
  "hsm": {
    "ro": "hsm",
    "ur": "حسم",
    "en": "Root: ح - س - م",
    "alt": [],
    "cat": "root"
  },
  "hle": {
    "ro": "hle",
    "ur": "هلع",
    "en": "Root: ه - ل - ع",
    "alt": [],
    "cat": "root"
  },
  "ezw": {
    "ro": "ezw",
    "ur": "عزو",
    "en": "Root: ع - ز - و",
    "alt": [],
    "cat": "root"
  },
  "hry": {
    "ro": "hry",
    "ur": "حري",
    "en": "Root: ح - ر - ي",
    "alt": [],
    "cat": "root"
  },
  "gdq": {
    "ro": "gdq",
    "ur": "غدق",
    "en": "Root: غ - د - ق",
    "alt": [],
    "cat": "root"
  },
  "zml": {
    "ro": "zml",
    "ur": "زمل",
    "en": "Root: ز - م - ل",
    "alt": [],
    "cat": "root"
  },
  "gss": {
    "ro": "gss",
    "ur": "غصص",
    "en": "Root: غ - ص - ص",
    "alt": [],
    "cat": "root"
  },
  "kvb": {
    "ro": "kvb",
    "ur": "كثب",
    "en": "Root: ك - ث - ب",
    "alt": [],
    "cat": "root"
  },
  "hyl": {
    "ro": "hyl",
    "ur": "هيل",
    "en": "Root: ه - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "dvr": {
    "ro": "dvr",
    "ur": "دثر",
    "en": "Root: د - ث - ر",
    "alt": [],
    "cat": "root"
  },
  "hrk": {
    "ro": "hrk",
    "ur": "حرك",
    "en": "Root: ح - ر - ك",
    "alt": [],
    "cat": "root"
  },
  "mtw": {
    "ro": "mtw",
    "ur": "مطو",
    "en": "Root: م - ط - و",
    "alt": [],
    "cat": "root"
  },
  "m$j": {
    "ro": "m$j",
    "ur": "مشج",
    "en": "Root: م - ش - ج",
    "alt": [],
    "cat": "root"
  },
  "qmtr": {
    "ro": "qmtr",
    "ur": "قمطر",
    "en": "Root: ق - م - ط - ر",
    "alt": [],
    "cat": "root"
  },
  "zmhr": {
    "ro": "zmhr",
    "ur": "زمهر",
    "en": "Root: ز - م - ه - ر",
    "alt": [],
    "cat": "root"
  },
  "kft": {
    "ro": "kft",
    "ur": "كفت",
    "en": "Root: ك - ف - ت",
    "alt": [],
    "cat": "root"
  },
  "$mx": {
    "ro": "$mx",
    "ur": "شمخ",
    "en": "Root: ش - م - خ",
    "alt": [],
    "cat": "root"
  },
  "whj": {
    "ro": "whj",
    "ur": "وهج",
    "en": "Root: و - ه - ج",
    "alt": [],
    "cat": "root"
  },
  "vjj": {
    "ro": "vjj",
    "ur": "ثجج",
    "en": "Root: ث - ج - ج",
    "alt": [],
    "cat": "root"
  },
  "dhq": {
    "ro": "dhq",
    "ur": "دهق",
    "en": "Root: د - ه - ق",
    "alt": [],
    "cat": "root"
  },
  "nxr": {
    "ro": "nxr",
    "ur": "نخر",
    "en": "Root: ن - خ - ر",
    "alt": [],
    "cat": "root"
  },
  "smk": {
    "ro": "smk",
    "ur": "سمك",
    "en": "Root: س - م - ك",
    "alt": [],
    "cat": "root"
  },
  "gt$": {
    "ro": "gt$",
    "ur": "غطش",
    "en": "Root: غ - ط - ش",
    "alt": [],
    "cat": "root"
  },
  "qdb": {
    "ro": "qdb",
    "ur": "قضب",
    "en": "Root: ق - ض - ب",
    "alt": [],
    "cat": "root"
  },
  "abb": {
    "ro": "abb",
    "ur": "ابب",
    "en": "Root: ا - ب - ب",
    "alt": [],
    "cat": "root"
  },
  "sxx": {
    "ro": "sxx",
    "ur": "صخخ",
    "en": "Root: ص - خ - خ",
    "alt": [],
    "cat": "root"
  },
  "kdr": {
    "ro": "kdr",
    "ur": "كدر",
    "en": "Root: ك - د - ر",
    "alt": [],
    "cat": "root"
  },
  "wh$": {
    "ro": "wh$",
    "ur": "وحش",
    "en": "Root: و - ح - ش",
    "alt": [],
    "cat": "root"
  },
  "wad": {
    "ro": "wad",
    "ur": "واد",
    "en": "Root: و - ا - د",
    "alt": [],
    "cat": "root"
  },
  "k$t": {
    "ro": "k$t",
    "ur": "كشط",
    "en": "Root: ك - ش - ط",
    "alt": [],
    "cat": "root"
  },
  "kns": {
    "ro": "kns",
    "ur": "كنس",
    "en": "Root: ك - ن - س",
    "alt": [],
    "cat": "root"
  },
  "eses": {
    "ro": "eses",
    "ur": "عسعس",
    "en": "Root: ع - س - ع - س",
    "alt": [],
    "cat": "root"
  },
  "dnn": {
    "ro": "dnn",
    "ur": "ضنن",
    "en": "Root: ض - ن - ن",
    "alt": [],
    "cat": "root"
  },
  "tff": {
    "ro": "tff",
    "ur": "طفف",
    "en": "Root: ط - ف - ف",
    "alt": [],
    "cat": "root"
  },
  "ryn": {
    "ro": "ryn",
    "ur": "رين",
    "en": "Root: ر - ي - ن",
    "alt": [],
    "cat": "root"
  },
  "gmz": {
    "ro": "gmz",
    "ur": "غمز",
    "en": "Root: غ - م - ز",
    "alt": [],
    "cat": "root"
  },
  "dfq": {
    "ro": "dfq",
    "ur": "دفق",
    "en": "Root: د - ف - ق",
    "alt": [],
    "cat": "root"
  },
  "hzl": {
    "ro": "hzl",
    "ur": "هزل",
    "en": "Root: ه - ز - ل",
    "alt": [],
    "cat": "root"
  },
  "sth": {
    "ro": "sth",
    "ur": "سطح",
    "en": "Root: س - ط - ح",
    "alt": [],
    "cat": "root"
  },
  "jmm": {
    "ro": "jmm",
    "ur": "جمم",
    "en": "Root: ج - م - م",
    "alt": [],
    "cat": "root"
  },
  "kbd": {
    "ro": "kbd",
    "ur": "كبد",
    "en": "Root: ك - ب - د",
    "alt": [],
    "cat": "root"
  },
  "$fh": {
    "ro": "$fh",
    "ur": "شفه",
    "en": "Root: ش - ف - ه",
    "alt": [],
    "cat": "root"
  },
  "njd": {
    "ro": "njd",
    "ur": "نجد",
    "en": "Root: ن - ج - د",
    "alt": [],
    "cat": "root"
  },
  "sgb": {
    "ro": "sgb",
    "ur": "سغب",
    "en": "Root: س - غ - ب",
    "alt": [],
    "cat": "root"
  },
  "thw": {
    "ro": "thw",
    "ur": "طحو",
    "en": "Root: ط - ح - و",
    "alt": [],
    "cat": "root"
  },
  "dsw": {
    "ro": "dsw",
    "ur": "دسو",
    "en": "Root: د - س - و",
    "alt": [],
    "cat": "root"
  },
  "dmdm": {
    "ro": "dmdm",
    "ur": "دمدم",
    "en": "Root: د - م - د - م",
    "alt": [],
    "cat": "root"
  },
  "lzy": {
    "ro": "lzy",
    "ur": "لظي",
    "en": "Root: ل - ظ - ي",
    "alt": [],
    "cat": "root"
  },
  "sjw": {
    "ro": "sjw",
    "ur": "سجو",
    "en": "Root: س - ج - و",
    "alt": [],
    "cat": "root"
  },
  "sfe": {
    "ro": "sfe",
    "ur": "سفع",
    "en": "Root: س - ف - ع",
    "alt": [],
    "cat": "root"
  },
  "zbn": {
    "ro": "zbn",
    "ur": "زبن",
    "en": "Root: ز - ب - ن",
    "alt": [],
    "cat": "root"
  },
  "dbh": {
    "ro": "dbh",
    "ur": "ضبح",
    "en": "Root: ض - ب - ح",
    "alt": [],
    "cat": "root"
  },
  "qdh": {
    "ro": "qdh",
    "ur": "قدح",
    "en": "Root: ق - د - ح",
    "alt": [],
    "cat": "root"
  },
  "nqe": {
    "ro": "nqe",
    "ur": "نقع",
    "en": "Root: ن - ق - ع",
    "alt": [],
    "cat": "root"
  },
  "knd": {
    "ro": "knd",
    "ur": "كند",
    "en": "Root: ك - ن - د",
    "alt": [],
    "cat": "root"
  },
  "hsl": {
    "ro": "hsl",
    "ur": "حصل",
    "en": "Root: ح - ص - ل",
    "alt": [],
    "cat": "root"
  },
  "fyl": {
    "ro": "fyl",
    "ur": "فيل",
    "en": "Root: ف - ي - ل",
    "alt": [],
    "cat": "root"
  },
  "$tw": {
    "ro": "$tw",
    "ur": "شتو",
    "en": "Root: ش - ت - و",
    "alt": [],
    "cat": "root"
  },
  "syf": {
    "ro": "syf",
    "ur": "صيف",
    "en": "Root: ص - ي - ف",
    "alt": [],
    "cat": "root"
  },
  "men": {
    "ro": "men",
    "ur": "معن",
    "en": "Root: م - ع - ن",
    "alt": [],
    "cat": "root"
  },
  "jyd": {
    "ro": "jyd",
    "ur": "جيد",
    "en": "Root: ج - ي - د",
    "alt": [],
    "cat": "root"
  },
  "msd": {
    "ro": "msd",
    "ur": "مسد",
    "en": "Root: م - س - د",
    "alt": [],
    "cat": "root"
  },
  "kfa": {
    "ro": "kfa",
    "ur": "كفا",
    "en": "Root: ك - ف - ا",
    "alt": [],
    "cat": "root"
  },
  "wqb": {
    "ro": "wqb",
    "ur": "وقب",
    "en": "Root: و - ق - ب",
    "alt": [],
    "cat": "root"
  },
  "nfv": {
    "ro": "nfv",
    "ur": "نفث",
    "en": "Root: ن - ف - ث",
    "alt": [],
    "cat": "root"
  },
  "jo": {
    "ro": "jo",
    "ur": "ما",
    "en": "What / That which / Not",
    "alt": [],
    "cat": "word"
  },
  "nahi": {
    "ro": "nahi",
    "ur": "ما",
    "en": "In/With what / that which / not",
    "alt": [],
    "cat": "word"
  },
  "na": {
    "ro": "na",
    "ur": "نہ",
    "en": "No / not",
    "alt": ["nah", "naa"],
    "cat": "word"
  },
  "mein se": {
    "ro": "mein se",
    "ur": "من",
    "en": "For from / of",
    "alt": [],
    "cat": "word"
  },
  "lafz-e-quran": {
    "ro": "lafz-e-quran",
    "ur": "الذین",
    "en": "Sacred Quranic term",
    "alt": [],
    "cat": "word"
  },
  "siwae": {
    "ro": "siwae",
    "ur": "الا",
    "en": "Except / Only",
    "alt": [],
    "cat": "word"
  },
  "beshak": {
    "ro": "beshak",
    "ur": "ان",
    "en": "For indeed / already",
    "alt": [],
    "cat": "word"
  },
  "ooper": {
    "ro": "ooper",
    "ur": "علي",
    "en": "Upon / On",
    "alt": [],
    "cat": "word"
  },
  "hua": {
    "ro": "hua",
    "ur": "كان",
    "en": "He was / Used to be",
    "alt": [],
    "cat": "word"
  },
  "usne farmaya": {
    "ro": "usne farmaya",
    "ur": "قال",
    "en": "He said",
    "alt": [],
    "cat": "word"
  },
  "ke liye wo sab log": {
    "ro": "ke liye wo sab log",
    "ur": "لهم",
    "en": "For they / them",
    "alt": [],
    "cat": "word"
  },
  "saath jo": {
    "ro": "saath jo",
    "ur": "بما",
    "en": "In/With what / that which / not",
    "alt": [],
    "cat": "word"
  },
  "uske baad": {
    "ro": "uske baad",
    "ur": "ثم",
    "en": "Then / Thereafter",
    "alt": [],
    "cat": "word"
  },
  "wo sab log": {
    "ro": "wo sab log",
    "ur": "هم",
    "en": "They / Them",
    "alt": [],
    "cat": "word"
  },
  "wo the": {
    "ro": "wo the",
    "ur": "كانوا",
    "en": "They were",
    "alt": [],
    "cat": "word"
  },
  "ke liye tum sab": {
    "ro": "ke liye tum sab",
    "ur": "لكم",
    "en": "For you (plural)",
    "alt": [],
    "cat": "word"
  },
  "wo imaan laye": {
    "ro": "wo imaan laye",
    "ur": "امنوا",
    "en": "They believed",
    "alt": [],
    "cat": "word"
  },
  "kaash": {
    "ro": "kaash",
    "ur": "لو",
    "en": "So if / would that",
    "alt": [],
    "cat": "word"
  },
  "unhone kaha": {
    "ro": "unhone kaha",
    "ur": "قالوا",
    "en": "They said",
    "alt": [],
    "cat": "word"
  },
  "jabke": {
    "ro": "jabke",
    "ur": "اذ",
    "en": "When / Remember when",
    "alt": [],
    "cat": "word"
  },
  "yaad karo jab": {
    "ro": "yaad karo jab",
    "ur": "اذ",
    "en": "When / Remember when",
    "alt": [],
    "cat": "word"
  },
  "wo": {
    "ro": "wo",
    "ur": "ذلك",
    "en": "That (feminine)",
    "alt": [],
    "cat": "word"
  },
  "yeh": {
    "ro": "yeh",
    "ur": "هذا",
    "en": "This (masculine)",
    "alt": [],
    "cat": "word"
  },
  "unhone kufr kiya": {
    "ro": "unhone kufr kiya",
    "ur": "كفروا",
    "en": "They disbelieved",
    "alt": [],
    "cat": "word"
  },
  "ke liye tehqeeq": {
    "ro": "ke liye tehqeeq",
    "ur": "لقد",
    "en": "For indeed / already",
    "alt": [],
    "cat": "word"
  },
  "baabat": {
    "ro": "baabat",
    "ur": "عن",
    "en": "From / Concerning",
    "alt": [],
    "cat": "word"
  },
  "to nahi": {
    "ro": "to nahi",
    "ur": "فلا",
    "en": "So no / not",
    "alt": [],
    "cat": "word"
  },
  "tehqeeq": {
    "ro": "tehqeeq",
    "ur": "قد",
    "en": "Indeed / Already",
    "alt": [],
    "cat": "word"
  },
  "saath allah ta'ala": {
    "ro": "saath allah ta'ala",
    "ur": "بالله",
    "en": "In/With allah (the one true god)",
    "alt": [],
    "cat": "word"
  },
  "har ek": {
    "ro": "har ek",
    "ur": "كل",
    "en": "Every / All",
    "alt": [],
    "cat": "word"
  },
  "sab": {
    "ro": "sab",
    "ur": "كل",
    "en": "In/With every / all",
    "alt": [],
    "cat": "word"
  },
  "yahan tak ke": {
    "ro": "yahan tak ke",
    "ur": "حتي",
    "en": "Until",
    "alt": [],
    "cat": "word"
  },
  "tum sab": {
    "ro": "tum sab",
    "ur": "انتم",
    "en": "You (plural)",
    "alt": [],
    "cat": "word"
  },
  "paas": {
    "ro": "paas",
    "ur": "عند",
    "en": "Near / With / In presence of",
    "alt": [],
    "cat": "word"
  },
  "nazdeek": {
    "ro": "nazdeek",
    "ur": "عند",
    "en": "Near / With / In presence of",
    "alt": [],
    "cat": "word"
  },
  "log": {
    "ro": "log",
    "ur": "الناس",
    "en": "Mankind / The People",
    "alt": [],
    "cat": "word"
  },
  "insaan": {
    "ro": "insaan",
    "ur": "الناس",
    "en": "Mankind / The People",
    "alt": [],
    "cat": "word"
  },
  "siwa": {
    "ro": "siwa",
    "ur": "دون",
    "en": "Besides / Below",
    "alt": [],
    "cat": "word"
  },
  "chhod kar": {
    "ro": "chhod kar",
    "ur": "دون",
    "en": "Besides / Below",
    "alt": [],
    "cat": "word"
  },
  "azaab": {
    "ro": "azaab",
    "ur": "عذاب",
    "en": "The a punishment / torment",
    "alt": [],
    "cat": "word"
  },
  "asmani farman": {
    "ro": "asmani farman",
    "ur": "الكتب",
    "en": "The Book / Scripture",
    "alt": [],
    "cat": "word"
  },
  "usne banaya": {
    "ro": "usne banaya",
    "ur": "جعل",
    "en": "He made / appointed",
    "alt": [],
    "cat": "word"
  },
  "wo aaya": {
    "ro": "wo aaya",
    "ur": "جاء",
    "en": "He came",
    "alt": [],
    "cat": "word"
  },
  "to jo": {
    "ro": "to jo",
    "ur": "فما",
    "en": "So what / that which / not",
    "alt": [],
    "cat": "word"
  },
  "to beshak": {
    "ro": "to beshak",
    "ur": "فان",
    "en": "So indeed / truly",
    "alt": [],
    "cat": "word"
  },
  "usne paida farmaya": {
    "ro": "usne paida farmaya",
    "ur": "خلق",
    "en": "He created",
    "alt": [],
    "cat": "word"
  },
  "hargiz nahi": {
    "ro": "hargiz nahi",
    "ur": "لن",
    "en": "Never / Will not",
    "alt": [],
    "cat": "word"
  },
  "usne naazil kiya": {
    "ro": "usne naazil kiya",
    "ur": "انزل",
    "en": "He sent down",
    "alt": [],
    "cat": "word"
  },
  "ke liye jo": {
    "ro": "ke liye jo",
    "ur": "لما",
    "en": "For what / that which / not",
    "alt": [],
    "cat": "word"
  },
  "balke": {
    "ro": "balke",
    "ur": "بل",
    "en": "Rather / Nay",
    "alt": [],
    "cat": "word"
  },
  "unhone amal kiye": {
    "ro": "unhone amal kiye",
    "ur": "عملوا",
    "en": "They did deeds",
    "alt": [],
    "cat": "word"
  },
  "to jab": {
    "ro": "to jab",
    "ur": "فاذا",
    "en": "So when",
    "alt": [],
    "cat": "word"
  },
  "bakhshne wala": {
    "ro": "bakhshne wala",
    "ur": "غفور",
    "en": "The oft-forgiving",
    "alt": [],
    "cat": "word"
  },
  "tum jaante ho": {
    "ro": "tum jaante ho",
    "ur": "تعلمون",
    "en": "You know",
    "alt": [],
    "cat": "word"
  },
  "qayamat ka din": {
    "ro": "qayamat ka din",
    "ur": "القیمه",
    "en": "The Resurrection",
    "alt": [],
    "cat": "word"
  },
  "dozakh": {
    "ro": "dozakh",
    "ur": "النار",
    "en": "The Fire / Hell",
    "alt": [],
    "cat": "word"
  },
  "ke liye se": {
    "ro": "ke liye se",
    "ur": "لمن",
    "en": "For from / of",
    "alt": [],
    "cat": "word"
  },
  "to tehqeeq": {
    "ro": "to tehqeeq",
    "ur": "فقد",
    "en": "So indeed / already",
    "alt": [],
    "cat": "word"
  },
  "allah se daro": {
    "ro": "allah se daro",
    "ur": "اتقوا",
    "en": "Fear Allah / Be mindful",
    "alt": [],
    "cat": "word"
  },
  "taqwa ikhtiyar karo": {
    "ro": "taqwa ikhtiyar karo",
    "ur": "اتقوا",
    "en": "So fear allah / be mindful",
    "alt": [],
    "cat": "word"
  },
  "to wo sab log": {
    "ro": "to wo sab log",
    "ur": "فهم",
    "en": "So they / them",
    "alt": [],
    "cat": "word"
  },
  "yeh log": {
    "ro": "yeh log",
    "ur": "هؤلاء",
    "en": "These",
    "alt": [],
    "cat": "word"
  },
  "ke liye qawm": {
    "ro": "ke liye qawm",
    "ur": "لقوم",
    "en": "For people / tribe",
    "alt": [],
    "cat": "word"
  },
  "saath har ek": {
    "ro": "saath har ek",
    "ur": "بكل",
    "en": "In/With every / all",
    "alt": [],
    "cat": "word"
  },
  "saath aayaat": {
    "ro": "saath aayaat",
    "ur": "بایت",
    "en": "In/With verses / signs",
    "alt": [],
    "cat": "word"
  },
  "nishaniyan": {
    "ro": "nishaniyan",
    "ur": "بایت",
    "en": "In/With verses / signs",
    "alt": [],
    "cat": "word"
  },
  "apni jaano par": {
    "ro": "apni jaano par",
    "ur": "انفسهم",
    "en": "Themselves",
    "alt": [],
    "cat": "word"
  },
  "unhone zulm kiya": {
    "ro": "unhone zulm kiya",
    "ur": "ظلموا",
    "en": "They wronged / transgressed",
    "alt": [],
    "cat": "word"
  },
  "unke dil": {
    "ro": "unke dil",
    "ur": "قلوبهم",
    "en": "Their hearts",
    "alt": [],
    "cat": "word"
  },
  "saath wo sab log": {
    "ro": "saath wo sab log",
    "ur": "بهم",
    "en": "In/With they / them",
    "alt": [],
    "cat": "word"
  },
  "wo imaan laya": {
    "ro": "wo imaan laya",
    "ur": "امن",
    "en": "He believed",
    "alt": [],
    "cat": "word"
  },
  "bohot raham wala": {
    "ro": "bohot raham wala",
    "ur": "الرحیم",
    "en": "The Especially Merciful",
    "alt": [],
    "cat": "word"
  },
  "ke liye aayaat": {
    "ro": "ke liye aayaat",
    "ur": "لایت",
    "en": "For verses / signs",
    "alt": [],
    "cat": "word"
  },
  "unke paas aaya": {
    "ro": "unke paas aaya",
    "ur": "جاءهم",
    "en": "There came to them",
    "alt": [],
    "cat": "word"
  },
  "to se": {
    "ro": "to se",
    "ur": "فمن",
    "en": "So from / of",
    "alt": [],
    "cat": "word"
  },
  "aayaat": {
    "ro": "aayaat",
    "ur": "الایت",
    "en": "The verses / signs",
    "alt": [],
    "cat": "word"
  },
  "to usne farmaya": {
    "ro": "to usne farmaya",
    "ur": "فقال",
    "en": "So he said",
    "alt": [],
    "cat": "word"
  },
  "ghar wale": {
    "ro": "ghar wale",
    "ur": "اهل",
    "en": "People of / Family",
    "alt": [],
    "cat": "word"
  },
  "ahle": {
    "ro": "ahle",
    "ur": "اهل",
    "en": "People of / Family",
    "alt": [],
    "cat": "word"
  },
  "saath tum sab": {
    "ro": "saath tum sab",
    "ur": "بكم",
    "en": "In/With you (plural)",
    "alt": [],
    "cat": "word"
  },
  "to hargiz nahi": {
    "ro": "to hargiz nahi",
    "ur": "فلن",
    "en": "So never / will not",
    "alt": [],
    "cat": "word"
  },
  "saath aakhirat": {
    "ro": "saath aakhirat",
    "ur": "بالاخره",
    "en": "In/With the hereafter",
    "alt": [],
    "cat": "word"
  },
  "nihayat meharban": {
    "ro": "nihayat meharban",
    "ur": "الرحمن",
    "en": "The Most Gracious",
    "alt": [],
    "cat": "word"
  },
  "unhone taqwa apnaya": {
    "ro": "unhone taqwa apnaya",
    "ur": "اتقوا",
    "en": "They feared Allah / Were pious",
    "alt": [],
    "cat": "word"
  },
  "baaz": {
    "ro": "baaz",
    "ur": "بعض",
    "en": "Some / Part",
    "alt": [],
    "cat": "word"
  },
  "kuch": {
    "ro": "kuch",
    "ur": "بعض",
    "en": "Some / Part",
    "alt": [],
    "cat": "word"
  },
  "to unhone kaha": {
    "ro": "to unhone kaha",
    "ur": "فقالوا",
    "en": "So they said",
    "alt": [],
    "cat": "word"
  },
  "usne jaana": {
    "ro": "usne jaana",
    "ur": "علم",
    "en": "He knew",
    "alt": [],
    "cat": "word"
  },
  "jaise": {
    "ro": "jaise",
    "ur": "مثل",
    "en": "Like / Equal to",
    "alt": [],
    "cat": "word"
  },
  "sawaab": {
    "ro": "sawaab",
    "ur": "اجر",
    "en": "A reward",
    "alt": [],
    "cat": "word"
  },
  "ke liye har ek": {
    "ro": "ke liye har ek",
    "ur": "لكل",
    "en": "For every / all",
    "alt": [],
    "cat": "word"
  },
  "saath beshak": {
    "ro": "saath beshak",
    "ur": "بان",
    "en": "In/With indeed / truly",
    "alt": [],
    "cat": "word"
  },
  "saath bura": {
    "ro": "saath bura",
    "ur": "بشر",
    "en": "In/With worse / evil",
    "alt": [],
    "cat": "word"
  },
  "to agar": {
    "ro": "to agar",
    "ur": "فلو",
    "en": "So if / would that",
    "alt": [],
    "cat": "word"
  },
  "saath yeh": {
    "ro": "saath yeh",
    "ur": "بهذا",
    "en": "In/With this (masculine)",
    "alt": [],
    "cat": "word"
  },
  "to allah se daro": {
    "ro": "to allah se daro",
    "ur": "فاتقوا",
    "en": "So fear allah / be mindful",
    "alt": [],
    "cat": "word"
  },
  "saath azaab": {
    "ro": "saath azaab",
    "ur": "بعذاب",
    "en": "In/With a punishment / torment",
    "alt": [],
    "cat": "word"
  },
  "to main": {
    "ro": "to main",
    "ur": "فانا",
    "en": "So i",
    "alt": [],
    "cat": "word"
  }
};

  // Build fast O(1) multi-way lookup indexes
  const ROMAN_INDEX = new Map();
  const ENGLISH_INDEX = new Map();
  const ENGLISH_PHRASE_INDEX = new Map();
  const URDU_INDEX = new Map();
  const ARABIC_INDEX = new Map();

  const ENGLISH_STOP_WORDS = new Set([
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'through',
    'who', 'whom', 'whose', 'which', 'what', 'where', 'when', 'why', 'how',
    'all', 'are', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did',
    'not', 'but', 'out', 'one', 'any', 'its', 'our', 'him', 'her', 'his',
    'two', 'may', 'can', 'will', 'shall', 'upon', 'over', 'under', 'them',
    'their', 'about', 'each', 'every', 'such', 'more', 'most', 'other', 'some',
    'been', 'being', 'make', 'made', 'call', 'called', 'name', 'named',
    'verse', 'verses', 'chapter', 'quran', 'islam', 'root', 'word', 'term',
    'they', 'you', 'your', 'yours', 'me', 'my', 'mine', 'we', 'us',
    'there', 'then', 'than', 'so', 'as', 'at', 'by', 'in', 'on', 'of', 'to', 'is', 'it'
  ]);

  // Pass 1: Index all primary keys and script entries
  for (const [key, entry] of Object.entries(LEXICON)) {
    ROMAN_INDEX.set(key, entry);
    ROMAN_INDEX.set(key.replace(/[-_]/g, ''), entry);
    ROMAN_INDEX.set(key.replace(/[-_]/g, ' '), entry);

    // Index English keywords and multi-word concepts
    if (entry.en) {
      const enRaw = entry.en.toLowerCase();
      // Multi-word phrase index (e.g. "straight path", "day of judgment", "the throne verse")
      const phrases = enRaw.split('/').map(p => p.trim().replace(/[^a-z0-9\s-]/g, ''));
      for (const phrase of phrases) {
        if (phrase && !ENGLISH_STOP_WORDS.has(phrase)) {
          if (!ENGLISH_PHRASE_INDEX.has(phrase) || entry.cat === 'islamic') {
            ENGLISH_PHRASE_INDEX.set(phrase, entry);
          }
          const noThe = phrase.replace(/^the\s+/, '');
          if (noThe && noThe !== phrase && !ENGLISH_STOP_WORDS.has(noThe)) {
            if (!ENGLISH_PHRASE_INDEX.has(noThe) || entry.cat === 'islamic') {
              ENGLISH_PHRASE_INDEX.set(noThe, entry);
            }
          }
        }
      }

      // Content word index: STRICTLY exclude grammatical stop words, prioritize canonical Islamic entries
      const enTokens = enRaw.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length > 2);
      for (const t of enTokens) {
        if (ENGLISH_STOP_WORDS.has(t)) continue;
        if (!ENGLISH_INDEX.has(t)) {
          ENGLISH_INDEX.set(t, []);
        }
        if (entry.cat === 'islamic' || entry.cat === 'conversational') {
          ENGLISH_INDEX.get(t).unshift(entry);
        } else {
          ENGLISH_INDEX.get(t).push(entry);
        }
      }
    }

    // Index Urdu Nastaleeq script
    if (entry.ur) {
      const urClean = entry.ur.trim();
      URDU_INDEX.set(urClean, entry);
    }

    // Index Arabic script
    if (entry.ar) {
      const arClean = entry.ar.trim();
      ARABIC_INDEX.set(arClean, entry);
    }
  }

  // Pass 2: Index alternate Roman Urdu spellings ONLY if slot not occupied by a primary key
  for (const [key, entry] of Object.entries(LEXICON)) {
    if (Array.isArray(entry.alt)) {
      for (const alt of entry.alt) {
        const aClean = alt.toLowerCase().trim();
        if (aClean) {
          if (!ROMAN_INDEX.has(aClean)) ROMAN_INDEX.set(aClean, entry);
          const noDash = aClean.replace(/[-_]/g, '');
          if (!ROMAN_INDEX.has(noDash)) ROMAN_INDEX.set(noDash, entry);
          const withSpace = aClean.replace(/[-_]/g, ' ');
          if (!ROMAN_INDEX.has(withSpace)) ROMAN_INDEX.set(withSpace, entry);
        }
      }
    }
  }

  // --- 2. ORTHOGRAPHY NORMALIZER ---
  function normalizeArabicUrdu(str) {
    if (!str) return '';
    return String(str)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // Diacritics
      .replace(/\u0640/g, '') // Tatweel
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627') // Alif variants -> ا
      .replace(/[\u06CC\u0649\u0626]/g, '\u064A') // Yeh variants -> ي
      .replace(/\u06A9/g, '\u0643') // Urdu Keheh -> Arabic Kaf
      .replace(/[\u06C1\u06C2\u0629]/g, '\u0647') // Urdu Goal Heh / Teh Marbuta -> ه
      .replace(/\u0624/g, '\u0648') // Waw with Hamza -> و
      .replace(/[۔،؛؟!.?,()[\]"':\-–—]/g, ' ') // Punctuation & Stops -> whitespace
      .replace(/[\s\u200c\u00a0]+/g, ' ')
      .trim()
      .toLowerCase();
  }

  // --- 2.1 UNIVERSAL CORPUS VERSE INDEX (6,236 Ayat Grounded Phrase Engine) ---
  const CorpusVerseIndex = {
    corpus: null,
    cache: new Map(),

    init() {
      if (this.corpus) return;
      let bundle = null;
      if (typeof window !== 'undefined') {
        bundle = window.QURAN_AYAT_SEARCH_DATA || window.QURAN_AYAT_SEARCH_BUNDLE;
      } else if (typeof global !== 'undefined') {
        bundle = global.QURAN_AYAT_SEARCH_DATA || global.QURAN_AYAT_SEARCH_BUNDLE;
      }
      if (!bundle && typeof require !== 'undefined') {
        try {
          bundle = require('../data/quran_ayat_search_bundle.json');
        } catch (e) {}
      }
      if (Array.isArray(bundle)) {
        this.corpus = bundle.map(r => ({
          sId: r[0],
          aNum: r[1],
          imanNorm: normalizeArabicUrdu(r[6] || ''),
          irfanNorm: normalizeArabicUrdu(r[8] || ''),
          arNorm: normalizeArabicUrdu(r[7] || r[4] || '')
        }));
      }
    },

    queryPhrase(urduPhrase) {
      this.init();
      if (!this.corpus || !urduPhrase) return null;
      const n = normalizeArabicUrdu(urduPhrase);
      if (!n || n.length < 2) return null;
      if (this.cache.has(n)) return this.cache.get(n);

      let count = 0;
      const surahs = [];
      for (let i = 0; i < this.corpus.length; i++) {
        const d = this.corpus[i];
        if (d.imanNorm.includes(n) || d.irfanNorm.includes(n)) {
          count++;
          if (surahs.length < 6) surahs.push(`${d.sId}:${d.aNum}`);
        }
      }
      const res = { count, surahs, phrase: urduPhrase };
      if (this.cache.size > 500) this.cache.clear();
      this.cache.set(n, res);
      return res;
    }
  };

  // Distinct language markers
  const ROMAN_URDU_MARKERS = new Set([
    'ka', 'ki', 'ke', 'ko', 'se', 'mein', 'me', 'par', 'pe', 'ne', 'tak',
    'hai', 'hain', 'tha', 'thi', 'hoga', 'hogi', 'honge', 'raha', 'rahi', 'rahe',
    'kya', 'kyun', 'kyu', 'kaise', 'kese', 'kahan', 'kaha', 'kab', 'kon', 'kaun', 'kitna', 'kitni', 'kitne',
    'aur', 'bhi', 'toh', 'to', 'ya', 'magar', 'lekin', 'agar', 'jab', 'tab', 'phir', 'ab',
    'hum', 'tum', 'aap', 'woh', 'wo', 'yeh', 'ye', 'mera', 'meri', 'mere', 'tera', 'teri', 'tere', 'apna', 'apni', 'apne',
    'karo', 'karna', 'karein', 'kiya', 'karta', 'karti', 'karte', 'kaho', 'kehna', 'kaha', 'bolo', 'bolna', 'suno', 'sunna', 'dekho', 'dekhna',
    'sabr', 'namaz', 'roza', 'tauba', 'walidain', 'maa', 'baap', 'khuda', 'gunah', 'sawab',
    'jannat', 'jahannam', 'dozakh', 'rehmat', 'shaitan', 'farishta', 'aakhirat', 'qayamat',
    'duniya', 'rizq', 'dua', 'zikr', 'shukr', 'adab', 'akhlaq', 'zalim', 'zulm', 'shirk', 'kufr',
    'munafiq', 'taqwa', 'barzakh', 'qabar', 'mout', 'maut', 'deen', 'iman', 'islam', 'allah', 'rasool', 'nabi'
  ]);

  const ENGLISH_MARKERS = new Set([
    'the', 'is', 'are', 'am', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did',
    'in', 'on', 'at', 'to', 'for', 'from', 'by', 'with', 'about', 'against', 'between', 'into', 'through',
    'and', 'or', 'but', 'if', 'because', 'as', 'until', 'while', 'of',
    'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'where', 'when', 'why', 'how',
    'patience', 'prayer', 'fasting', 'parents', 'mercy', 'forgiveness', 'paradise', 'hell',
    'prophet', 'angels', 'guidance', 'righteous', 'believers', 'disbelievers', 'command', 'manners',
    'verse', 'verses', 'chapter', 'god', 'lord', 'faith', 'religion', 'charity', 'pilgrimage', 'death'
  ]);

  // --- 3. CONTEXTUAL PHONETIC DIGRAPH TRANSLITERATOR ---
  function phoneticTransliterateWord(rawWord) {
    if (!rawWord) return '';
    let w = rawWord.toLowerCase().trim();

    // Multi-character digraph and vowel mappings
    const DIGRAPHS = [
      ['kh', 'خ'],
      ['gh', 'غ'],
      ['sh', 'ش'],
      ['ch', 'چ'],
      ['ph', 'پھ'],
      ['th', 'تھ'],
      ['dh', 'دھ'],
      ['jh', 'جھ'],
      ['bh', 'بھ'],
      ['rh', 'ڑھ'],
      ['zh', 'ژ'],
      ['aa', 'ا'],
      ['ee', 'ی'],
      ['oo', 'و'],
      ['ai', 'ے'],
      ['au', 'او']
    ];

    // Single consonant fallback
    const SINGLE_CONSONANTS = {
      'b': 'ب',
      'p': 'پ',
      't': 'ت',
      'j': 'ج',
      'c': 'ک',
      'd': 'د',
      'r': 'ر',
      'z': 'ز',
      's': 'س',
      'f': 'ف',
      'q': 'ق',
      'k': 'ک',
      'g': 'گ',
      'l': 'ل',
      'm': 'م',
      'n': 'ن',
      'w': 'و',
      'v': 'و',
      'h': 'ہ',
      'y': 'ی',
      'x': 'کس'
    };

    let out = '';
    let i = 0;

    // Check initial vowel
    if (w.startsWith('aa')) {
      out += 'آ';
      i = 2;
    } else if (w.startsWith('a')) {
      out += 'ا';
      i = 1;
    } else if (w.startsWith('i')) {
      out += 'اِ';
      i = 1;
    } else if (w.startsWith('u')) {
      out += 'اُ';
      i = 1;
    } else if (w.startsWith('o')) {
      out += 'او';
      i = 1;
    } else if (w.startsWith('e')) {
      out += 'اے';
      i = 1;
    }

    while (i < w.length) {
      let matched = false;

      // Check digraphs first
      for (const [digraph, urChar] of DIGRAPHS) {
        if (w.startsWith(digraph, i)) {
          out += urChar;
          i += digraph.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      const ch = w[i];
      const isTerminal = (i === w.length - 1);

      // Terminal heuristics
      if (isTerminal) {
        if (ch === 'a') {
          out += 'ہ';
          i++;
          continue;
        } else if (ch === 'i') {
          out += 'ی';
          i++;
          continue;
        } else if (ch === 'e') {
          out += 'ے';
          i++;
          continue;
        } else if (ch === 'o') {
          out += 'و';
          i++;
          continue;
        } else if (ch === 'n' && out.length > 0) {
          // Terminal noon after vowel -> noon ghunna
          const prev = out[out.length - 1];
          if (prev === 'ا' || prev === 'ی' || prev === 'ے' || prev === 'و') {
            out += 'ں';
            i++;
            continue;
          }
        }
      }

      // Medial vowels
      if (ch === 'a') {
        out += 'ا';
      } else if (ch === 'i') {
        out += 'ی';
      } else if (ch === 'u') {
        out += 'و';
      } else if (ch === 'e') {
        out += 'ے';
      } else if (ch === 'o') {
        out += 'و';
      } else if (SINGLE_CONSONANTS[ch]) {
        out += SINGLE_CONSONANTS[ch];
      } else {
        out += ch;
      }
      i++;
    }

    return out;
  }

  // ============================================================================
  // 100% QURANIC GROUNDED TARJUMA PHRASE & VOCABULARY GRAPH (Kanzul Iman Corpus)
  // Extracted across all 6,236 Ayat. Every phrase exists verbatim with real counts.
  // ============================================================================
  const QURANIC_TARJUMA_PHRASES = [
    {
      urdu: "ہم نے تمہیں نہ بھیجا",
      count: 5,
      surahs: ["21:107", "25:56", "17:105", "34:28", "4:80"],
      roman: ["hamne tumhe na bheja", "humne tumhe na bheja", "ham ne tumhe na bheja", "hum ne tumhe na bheja", "hamne tumhein na bheja", "humne tumhein na bheja"],
      en: ["we did not send you", "we have not sent you"],
      priority: 100
    },
    {
      urdu: "ہم نے تم کو نہ بھیجا",
      count: 4,
      surahs: ["21:107", "34:28", "17:54", "42:48"],
      roman: ["hamne tum ko na bheja", "humne tum ko na bheja", "ham ne tum ko na bheja", "hum ne tum ko na bheja"],
      en: ["we did not send you", "we have not sent you"],
      priority: 95
    },
    // Kanzul Irfan Core Distinct Phrasings
    {
      urdu: "سب تعریفیں اللہ کے لئے ہیں",
      count: 5,
      surahs: ["1:1", "6:1", "18:1", "34:1", "35:1"],
      roman: ["sab tareefen allah ke liye hain", "sab tareefen allah ke liye", "sub tareefen", "sab tareefein"],
      en: ["all praise is for allah", "all praises belong to allah"],
      priority: 95
    },
    {
      urdu: "تمام جہان والوں کا پالنے والا",
      count: 42,
      surahs: ["1:1", "2:131", "5:28", "6:71"],
      roman: ["tamam jahan walon ka palne wala", "palne wala", "jahan walon ka rab"],
      en: ["lord of all the worlds", "sustainer of all realms"],
      priority: 95
    },
    // Women / Wives / Marriage / Family
    {
      urdu: "تمہاری عورتیں",
      count: 3,
      surahs: ["2:223", "3:61", "9:24"],
      roman: ["tumhari auratein", "tumhari auraten", "tumhari auratain", "tumari aurtein", "tmhari auraten", "tumhari aurtein", "tumhari aurton", "tumari auraten", "tmhari aurtein", "tumhari biwi"],
      en: ["your women", "your wives"],
      priority: 100
    },
    {
      urdu: "اپنی عورتوں",
      count: 4,
      surahs: ["2:187", "2:226", "2:240", "24:6"],
      roman: ["apni aurton", "apni auratein", "apni aurten", "apni auratain", "apni biwi"],
      en: ["their wives", "your wives", "their women"],
      priority: 95
    },
    {
      urdu: "تمہاری عورتوں",
      count: 3,
      surahs: ["4:15", "16:72", "65:4"],
      roman: ["tumhari aurton", "tumhari aurtoon", "tumari aurton"],
      en: ["your women", "your wives"],
      priority: 92
    },
    {
      urdu: "مسلمان عورتیں",
      count: 5,
      surahs: ["9:71", "33:35", "48:25", "60:10", "60:12"],
      roman: ["musalman auratein", "muslim auratein", "muslim women", "musalman aurten", "believing women"],
      en: ["muslim women", "believing women"],
      priority: 90
    },
    {
      urdu: "مسلمان عورتوں",
      count: 7,
      surahs: ["9:72", "24:12", "24:31", "33:49", "33:73"],
      roman: ["musalman aurton", "muslim aurton", "musalman auraton"],
      en: ["muslim women", "believing women"],
      priority: 88
    },
    {
      urdu: "عورتوں کو",
      count: 30,
      surahs: ["2:187", "2:229", "2:231", "2:232", "2:236"],
      roman: ["aurton ko", "auraton ko", "auratein ko"],
      en: ["to the women", "women"],
      priority: 85
    },
    {
      urdu: "عورتوں کے",
      count: 15,
      surahs: ["2:187", "2:197", "2:226", "2:232", "2:235"],
      roman: ["aurton ke", "auraton ke"],
      en: ["of women", "women's"],
      priority: 84
    },
    {
      urdu: "عورتوں سے",
      count: 9,
      surahs: ["2:221", "2:222", "3:39", "3:42", "5:6"],
      roman: ["aurton se", "auraton se"],
      en: ["from women"],
      priority: 82
    },
    {
      urdu: "پارسا عورتیں",
      count: 2,
      surahs: ["5:5", "5:5"],
      roman: ["parsa auratein", "paarsa aurten", "chaste women"],
      en: ["chaste women"],
      priority: 80
    },

    // Tilth / Surah 2:223
    {
      urdu: "تمہاری عورتیں تمہارے لیے کھیتیاں ہیں",
      count: 1,
      surahs: ["2:223"],
      roman: ["tumhari auratein tumhare liye khetian hain", "tumhari auratein kheti", "khetiyan hain"],
      en: ["your women are tilth for you", "your wives are a tilth for you"],
      priority: 110
    },
    {
      urdu: "اپنی کھیتی میں",
      count: 1,
      surahs: ["2:223"],
      roman: ["apni kheti mein", "apni kheti me"],
      en: ["into your tilth", "in your tilth"],
      priority: 85
    },

    // Parents / Family
    {
      urdu: "ماں باپ",
      count: 24,
      surahs: ["2:83", "2:180", "2:215", "2:233", "4:36"],
      roman: ["maa baap", "ma bap", "maan baap", "walidain", "parents", "walidayn"],
      en: ["parents", "father and mother", "mother and father"],
      priority: 95
    },
    {
      urdu: "ماں باپ کے",
      count: 5,
      surahs: ["4:7", "4:33", "17:23", "29:8", "46:15"],
      roman: ["maa baap ke", "walidain ke"],
      en: ["parents'"],
      priority: 85
    },
    {
      urdu: "اپنے ماں باپ",
      count: 3,
      surahs: ["4:36", "17:23", "31:14"],
      roman: ["apne maa baap", "apne parents"],
      en: ["one's parents", "their parents"],
      priority: 85
    },
    {
      urdu: "اس کی ماں",
      count: 4,
      surahs: ["4:11", "20:40", "28:10", "28:13"],
      roman: ["us ki maa", "uski maa"],
      en: ["his mother"],
      priority: 80
    },

    // Prayer / Namaz / Salah
    {
      urdu: "نماز قائم رکھو",
      count: 13,
      surahs: ["2:43", "2:83", "2:110", "4:77", "4:103", "10:87", "22:78", "24:56", "30:31", "31:17", "73:20"],
      roman: ["namaz qaim rakho", "namaz qaim", "namaz parho", "establish prayer", "namaz"],
      en: ["establish prayer", "keep up prayer", "prayer"],
      priority: 95
    },
    {
      urdu: "نماز قائم رکھیں",
      count: 8,
      surahs: ["2:3", "8:3", "9:5", "9:11", "9:18", "9:71", "14:31", "35:29"],
      roman: ["namaz qaim rakhein", "namaz parhein"],
      en: ["establish prayer"],
      priority: 90
    },
    {
      urdu: "صبر اور نماز",
      count: 2,
      surahs: ["2:45", "2:153"],
      roman: ["sabr aur namaz", "sabr o namaz", "patience and prayer"],
      en: ["patience and prayer"],
      priority: 90
    },
    {
      urdu: "نماز برپا رکھو",
      count: 2,
      surahs: ["6:72", "20:14"],
      roman: ["namaz barpa rakho"],
      en: ["establish prayer"],
      priority: 85
    },

    // Fasting / Roza
    {
      urdu: "روزے",
      count: 14,
      surahs: ["2:183", "2:184", "2:185", "2:187", "2:196", "4:92", "5:89", "58:4"],
      roman: ["roze", "roza", "fasting", "fasts"],
      en: ["fasting", "fasts", "fast"],
      priority: 95
    },
    {
      urdu: "روزہ",
      count: 3,
      surahs: ["2:184", "19:26", "66:5"],
      roman: ["roza", "fast"],
      en: ["fast", "fasting"],
      priority: 90
    },
    {
      urdu: "روزوں کی راتوں",
      count: 1,
      surahs: ["2:187"],
      roman: ["rozon ki raton", "roze ki raat"],
      en: ["nights of the fast"],
      priority: 80
    },

    // Charity / Zakat / Infaq
    {
      urdu: "زکوٰۃ دو",
      count: 14,
      surahs: ["2:43", "2:83", "2:110", "4:77", "22:78", "24:56", "73:20"],
      roman: ["zakat do", "zakaat do", "pay zakat", "zakat"],
      en: ["pay zakah", "give alms", "zakah"],
      priority: 95
    },
    {
      urdu: "زکوٰۃ دیتے",
      count: 10,
      surahs: ["5:55", "7:156", "9:18", "9:71", "23:4", "27:3"],
      roman: ["zakat dete", "zakaat dete"],
      en: ["give zakah"],
      priority: 90
    },
    {
      urdu: "اللہ کی راہ میں",
      count: 72,
      surahs: ["2:154", "2:190", "2:195", "2:218", "2:244", "2:246"],
      roman: ["allah ki rah mein", "allah ki raah me", "fi sabilillah", "in the way of allah"],
      en: ["in the way of allah", "for the cause of allah"],
      priority: 95
    },

    // Patience / Piety / Tawakkul
    {
      urdu: "صبر کرو",
      count: 19,
      surahs: ["3:186", "3:200", "7:128", "8:46", "11:115", "16:127"],
      roman: ["sabr karo", "sabr", "be patient", "patience"],
      en: ["be patient", "have patience", "patience"],
      priority: 95
    },
    {
      urdu: "صبر کرنے والے",
      count: 11,
      surahs: ["2:153", "2:155", "2:177", "2:249", "3:17", "3:146", "8:46"],
      roman: ["sabr karne wale", "sabir", "patient ones"],
      en: ["the patient ones"],
      priority: 90
    },
    {
      urdu: "اللہ سے ڈرو",
      count: 41,
      surahs: ["2:278", "2:282", "3:50", "3:102", "3:130", "5:96", "5:100"],
      roman: ["allah se daro", "fear allah", "taqwa"],
      en: ["fear allah", "be mindful of allah"],
      priority: 95
    },
    {
      urdu: "اللہ پر بھروسہ",
      count: 17,
      surahs: ["3:122", "3:159", "3:160", "5:11", "5:23", "8:61", "9:51"],
      roman: ["allah par bharosa", "tawakkul", "trust in allah"],
      en: ["trust in allah"],
      priority: 90
    },

    // Faith / Guidance / Good Deeds
    {
      urdu: "ایمان لائے",
      count: 141,
      surahs: ["2:8", "2:13", "2:14", "2:25", "2:62"],
      roman: ["iman laye", "eeman laye", "believed", "iman", "eeman"],
      en: ["believed", "those who believe", "faith"],
      priority: 95
    },
    {
      urdu: "ایمان والو",
      count: 89,
      surahs: ["2:104", "2:153", "2:172", "2:178", "2:183"],
      roman: ["iman walo", "eeman walo", "o believers"],
      en: ["o you who have believed", "o believers"],
      priority: 92
    },
    {
      urdu: "سیدھا راستہ",
      count: 3,
      surahs: ["1:5", "3:51", "6:153"],
      roman: ["seedha rasta", "sidha rasta", "sirat e mustaqeem", "straight path"],
      en: ["the straight path", "straight path"],
      priority: 95
    },
    {
      urdu: "نیک کام",
      count: 10,
      surahs: ["2:62", "5:93", "18:2", "18:30"],
      roman: ["nek kaam", "neki", "good deeds", "righteous deeds"],
      en: ["good deeds", "righteous deeds"],
      priority: 90
    },
    {
      urdu: "توبہ قبول",
      count: 19,
      surahs: ["2:37", "2:54", "2:128", "2:160"],
      roman: ["tauba qabool", "tawbah accepted", "tauba", "tawbah"],
      en: ["accept repentance", "repentance"],
      priority: 90
    },
    {
      urdu: "بخشنے والا مہربان",
      count: 69,
      surahs: ["2:173", "2:182", "2:192", "2:199"],
      roman: ["bakhshne wala meharban", "forgiving merciful", "ghafoor ur raheem"],
      en: ["oft-forgiving most merciful", "forgiving"],
      priority: 95
    },

    // Afterlife / Paradise / Hellfire
    {
      urdu: "جنت کے باغ",
      count: 5,
      surahs: ["18:107", "22:14", "22:23", "31:8"],
      roman: ["jannat ke baagh", "gardens of paradise", "jannat"],
      en: ["gardens of paradise", "paradise"],
      priority: 92
    },
    {
      urdu: "جنتوں میں",
      count: 38,
      surahs: ["3:136", "3:195", "4:13", "4:57"],
      roman: ["jannaton mein", "in gardens"],
      en: ["in gardens"],
      priority: 90
    },
    {
      urdu: "جہنم کی آگ",
      count: 8,
      surahs: ["9:35", "9:63", "9:68", "9:81"],
      roman: ["jahannam ki aag", "hellfire", "jahannam"],
      en: ["fire of hell", "hell"],
      priority: 92
    },
    {
      urdu: "جہنم میں",
      count: 52,
      surahs: ["2:206", "3:12", "3:197", "4:55"],
      roman: ["jahannam mein", "in hell"],
      en: ["in hell"],
      priority: 90
    },
    {
      urdu: "قیامت کے دن",
      count: 49,
      surahs: ["2:85", "2:113", "2:174", "3:55"],
      roman: ["qayamat ke din", "qiyamat", "day of judgment", "day of resurrection"],
      en: ["day of resurrection", "day of judgment"],
      priority: 95
    },
    {
      urdu: "دردناک عذاب",
      count: 71,
      surahs: ["2:10", "2:104", "2:174", "2:178"],
      roman: ["dardnak azab", "painful punishment", "azab"],
      en: ["painful punishment", "punishment"],
      priority: 90
    },

    // Prophets
    {
      urdu: "موسیٰ",
      count: 136,
      surahs: ["2:51", "2:53", "2:54", "2:55"],
      roman: ["musa", "moses"],
      en: ["moses"],
      priority: 95
    },
    {
      urdu: "ابراہیم",
      count: 69,
      surahs: ["2:124", "2:125", "2:126", "2:127"],
      roman: ["ibrahim", "abraham"],
      en: ["abraham"],
      priority: 95
    },
    {
      urdu: "عیسیٰ",
      count: 25,
      surahs: ["2:87", "2:136", "2:253", "3:45"],
      roman: ["isa", "jesus"],
      en: ["jesus"],
      priority: 95
    },
    {
      urdu: "مریم",
      count: 34,
      surahs: ["2:87", "2:253", "3:36", "3:37"],
      roman: ["maryam", "mary"],
      en: ["mary"],
      priority: 92
    },
    {
      urdu: "نوح",
      count: 43,
      surahs: ["3:33", "4:163", "6:84", "7:59"],
      roman: ["nooh", "nuh", "noah"],
      en: ["noah"],
      priority: 90
    },
    {
      urdu: "یوسف",
      count: 27,
      surahs: ["6:84", "12:4", "12:7", "12:8"],
      roman: ["yousuf", "yusuf", "joseph"],
      en: ["joseph"],
      priority: 90
    },
    {
      urdu: "آدم",
      count: 25,
      surahs: ["2:31", "2:33", "2:34", "2:35"],
      roman: ["adam"],
      en: ["adam"],
      priority: 90
    },
    {
      urdu: "محمد",
      count: 4,
      surahs: ["3:144", "33:40", "47:2", "48:29"],
      roman: ["muhammad", "mohammed", "prophet muhammad"],
      en: ["muhammad"],
      priority: 95
    }
  ];

  // Helper function: Consonant Skeleton for Roman Urdu Typo Tolerance
  function getConsonantSkeleton(str) {
    if (!str) return '';
    return str.toLowerCase().replace(/[^a-z]/g, '').replace(/[aeiouy]/g, '');
  }

  // Pre-index Quranic phrases by Roman variations, English keywords, Urdu phrases, and consonant skeletons
  const QURANIC_PHRASE_SKELETON_MAP = new Map();
  const QURANIC_EXACT_MAP = new Map();

  for (const item of QURANIC_TARJUMA_PHRASES) {
    QURANIC_EXACT_MAP.set(item.urdu, item);
    QURANIC_EXACT_MAP.set(item.urdu.replace(/[\s،۔]+/g, ' '), item);

    if (Array.isArray(item.roman)) {
      for (const r of item.roman) {
        const cleanR = r.toLowerCase().trim();
        QURANIC_EXACT_MAP.set(cleanR, item);
        const skel = getConsonantSkeleton(cleanR);
        if (skel) {
          if (!QURANIC_PHRASE_SKELETON_MAP.has(skel)) {
            QURANIC_PHRASE_SKELETON_MAP.set(skel, []);
          }
          QURANIC_PHRASE_SKELETON_MAP.get(skel).push(item);
        }
      }
    }

    if (Array.isArray(item.en)) {
      for (const e of item.en) {
        const cleanE = e.toLowerCase().trim();
        QURANIC_EXACT_MAP.set(cleanE, item);
        const skel = getConsonantSkeleton(cleanE);
        if (skel) {
          if (!QURANIC_PHRASE_SKELETON_MAP.has(skel)) {
            QURANIC_PHRASE_SKELETON_MAP.set(skel, []);
          }
          QURANIC_PHRASE_SKELETON_MAP.get(skel).push(item);
        }
      }
    }
  }

  // --- 4. MASTER ROMAN URDU TRANSLATOR API ---
  const RomanUrduTranslator = {
    lexiconCount: 2718,

    /**
     * Detects input script/language: 'roman_urdu' | 'english' | 'urdu' | 'arabic'
     */
    detectLanguage(text) {
      if (!text || !text.trim()) return 'roman_urdu';
      const clean = text.trim();

      // Check for Arabic/Urdu unicode characters
      if (/[\u0600-\u06FF]/.test(clean)) {
        // Check if query is mixed script (contains both Arabic/Urdu script and Latin letters)
        if (/[a-zA-Z]/.test(clean)) {
          return 'mixed_urdu';
        }
        // Distinct Urdu characters: ٹ ڈ ڑ ں ے ھ چ پ گ ژ
        if (/[ٹڈڑںےھچپگژ]/.test(clean)) {
          return 'urdu';
        }
        // Common Urdu function words in native script
        const urduWords = ['کا', 'کی', 'کے', 'کو', 'سے', 'میں', 'پر', 'ہے', 'ہیں', 'تھا', 'تھی', 'تھے', 'اور', 'نہ', 'ہو', 'کیا', 'کون', 'والا', 'والے', 'والی', 'تجھ', 'مجھ', 'ہم', 'تم', 'آپ', 'کرو', 'کرو۔', 'ہے۔'];
        const tokens = clean.split(/\s+/);
        if (tokens.some(t => urduWords.includes(t))) {
          return 'urdu';
        }
        // Arabic markers: Teh Marbuta ة, Quranic diacritics, prefixed definite article ال, Arabic particles, or exact Arabic index match
        if (/[\u064B-\u065F\u0670\u0629]/.test(clean) || /(^|\s)ال[\u0600-\u06FF]{2,}/.test(clean) || /(^|\s)(في|من|على|إلى|هذا|الذي|الذين|قال|يا|ما)(\s|$)/.test(clean) || ARABIC_INDEX.has(clean)) {
          return 'arabic';
        }
        if (URDU_INDEX.has(clean) && !ARABIC_INDEX.has(clean)) {
          return 'urdu';
        }
        return 'urdu';
      }

      // Latin / English keyboard text
      const cleanNorm = clean.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').trim();
      const words = cleanNorm.split(/\s+/).filter(w => w.length > 0);
      if (words.length === 0) return 'roman_urdu';

      // Check if full phrase is a known English phrase
      if (ENGLISH_PHRASE_INDEX.has(cleanNorm) || ENGLISH_PHRASE_INDEX.has(cleanNorm.replace(/^the\s+/, ''))) {
        return 'english';
      }

      let romanScore = 0;
      let englishScore = 0;

      for (const w of words) {
        if (ROMAN_URDU_MARKERS.has(w)) romanScore += 2.5;
        if (ENGLISH_MARKERS.has(w) || ENGLISH_STOP_WORDS.has(w)) englishScore += 2.0;
        if (ROMAN_INDEX.has(w)) romanScore += 1.0;
        if (ENGLISH_INDEX.has(w)) englishScore += 1.2;
        // Morphological English suffixes: -ness, -ment, -tion, -sion, -ing, -ed, -ous, -ful, -less, -able, -ible
        if (/(ness|ments?|tions?|sions?|ings?|ed|ous|ful|less|ables?|ibles?)$/i.test(w)) {
          englishScore += 2.0;
        }
      }

      if (romanScore > englishScore) return 'roman_urdu';
      if (englishScore > romanScore) return 'english';

      // Disambiguation for single word or tie
      if (words.length === 1) {
        const single = words[0];
        if (ROMAN_URDU_MARKERS.has(single)) return 'roman_urdu';
        if (ENGLISH_MARKERS.has(single) || ENGLISH_STOP_WORDS.has(single)) return 'english';
        if (/(ness|ments?|tions?|sions?|ings?|ed|ous|ful|less|ables?|ibles?)$/i.test(single)) return 'english';
        if (ENGLISH_INDEX.has(single) && !ROMAN_INDEX.has(single)) return 'english';
        if (ROMAN_INDEX.has(single) && !ENGLISH_INDEX.has(single)) return 'roman_urdu';
        // Check characteristic Roman Urdu digraphs
        if (/(kh|gh|sh|ch|dh|jh|bh|aa|ee|oo)/.test(single)) return 'roman_urdu';
      }

      return 'roman_urdu';
    },

    /**
     * Looks up single word in curated lexicon
     */
    lookup(word) {
      if (!word) return null;
      const clean = word.toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
      return ROMAN_INDEX.get(clean) || null;
    },

    /**
     * Transliterates a single Roman Urdu word to authentic Urdu Nastaleeq
     */
    transliterateWord(word) {
      if (!word) return { urdu: '', english: '', arabic: '', confidence: 0, source: 'none' };
      const clean = word.toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
      const entry = ROMAN_INDEX.get(clean);
      if (entry) {
        return {
          urdu: entry.ur,
          english: entry.en,
          arabic: entry.ar || entry.ur,
          confidence: 1.0,
          source: 'lexicon'
        };
      }
      return {
        urdu: phoneticTransliterateWord(clean),
        english: '',
        arabic: '',
        confidence: 0.75,
        source: 'phonetic'
      };
    },

    /**
     * Transliterates a full Roman Urdu phrase/sentence into Urdu script
     */
    transliteratePhrase(phrase) {
      if (!phrase) return '';
      const rawTrim = phrase.trim();

      // If purely Latin/English keyboard characters, check exact & skeleton dictionaries
      if (!/[\u0600-\u06FF]/.test(rawTrim)) {
        const cleanNorm = rawTrim.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ');
        // 1. Direct Quranic phrase match
        if (QURANIC_EXACT_MAP.has(cleanNorm)) {
          return QURANIC_EXACT_MAP.get(cleanNorm).urdu;
        }
        // 2. Consonant skeleton match for multi-word phrases (typo tolerance)
        const skel = getConsonantSkeleton(cleanNorm);
        if (skel && QURANIC_PHRASE_SKELETON_MAP.has(skel)) {
          return QURANIC_PHRASE_SKELETON_MAP.get(skel)[0].urdu;
        }
      }

      // 3. Token-by-token transliteration (supporting pure Roman Urdu, pure Urdu, and mixed-script)
      const tokens = rawTrim.split(/(\s+)/);
      return tokens.map(tok => {
        if (!tok || /^\s+$/.test(tok)) {
          return tok;
        }
        // If token is already in Arabic/Urdu script, preserve it as-is!
        if (/[\u0600-\u06FF]/.test(tok)) {
          return tok;
        }
        // If token has Latin letters, transliterate using lexicon / phonetic rules
        if (/[a-zA-Z]/.test(tok)) {
          const res = this.transliterateWord(tok);
          return res && res.urdu ? res.urdu : tok;
        }
        return tok;
      }).join('');
    },

    /**
     * Generates live smart transliteration chips & badges for the search bar UI
     */
    getSmartPills(query) {
      if (!query || !query.trim()) return null;
      const raw = query.trim();
      const lang = this.detectLanguage(raw);

      const pills = [];
      const cleanNorm = raw.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').trim().replace(/\s+/g, ' ');

      // Language identification badge
      if (lang === 'mixed_urdu') {
        pills.push({ type: 'lang', label: '🌐 Mixed Roman / Urdu', text: 'mixed_urdu' });
      } else if (lang === 'roman_urdu') {
        pills.push({ type: 'lang', label: '🌐 Roman Urdu', text: 'roman_urdu' });
      } else if (lang === 'english') {
        pills.push({ type: 'lang', label: '🔤 English', text: 'english' });
      } else if (lang === 'urdu') {
        pills.push({ type: 'lang', label: '📖 Urdu Translation', text: 'urdu' });
      } else {
        pills.push({ type: 'lang', label: '📖 Arabic', text: 'arabic' });
      }

      let primaryUrduScript = '';
      const matchedVariants = [];
      const seenUrdu = new Set();

      // Check lexical entry for single words or English phrases
      let lexicalEntry = null;
      if (lang === 'roman_urdu') {
        lexicalEntry = this.lookup(raw);
        if (!lexicalEntry && !raw.includes(' ')) {
          lexicalEntry = this.lookup(cleanNorm);
        }
      } else if (lang === 'english') {
        const noThe = cleanNorm.replace(/^the\s+/, '').trim();
        lexicalEntry = ENGLISH_PHRASE_INDEX.get(cleanNorm) || ENGLISH_PHRASE_INDEX.get(noThe);
        if (!lexicalEntry) {
          const tokens = cleanNorm.split(/\s+/);
          for (const t of tokens) {
            if (ENGLISH_STOP_WORDS.has(t)) continue;
            if (ENGLISH_INDEX.has(t)) {
              lexicalEntry = ENGLISH_INDEX.get(t)[0];
              break;
            }
          }
        }
      }

      // Compute primary Urdu transliteration
      let candidateUrdu = '';
      if (lang === 'urdu') {
        candidateUrdu = raw;
      } else if (lang === 'mixed_urdu') {
        candidateUrdu = this.transliteratePhrase(raw);
      } else if (lang === 'english' && lexicalEntry && lexicalEntry.ur) {
        candidateUrdu = lexicalEntry.ur;
      } else if (lexicalEntry && lexicalEntry.ur && !raw.includes(' ')) {
        candidateUrdu = lexicalEntry.ur;
      } else {
        candidateUrdu = this.transliteratePhrase(raw);
      }
      primaryUrduScript = candidateUrdu;

      // 1. Verify candidateUrdu directly against all 6,236 Ayat
      const exactMatch = CorpusVerseIndex.queryPhrase(candidateUrdu);
      if (exactMatch && exactMatch.count > 0) {
        seenUrdu.add(candidateUrdu);
        matchedVariants.push(candidateUrdu);
        pills.push({
          type: 'urdu',
          label: `✍️ ${candidateUrdu} (${exactMatch.count} ${exactMatch.count === 1 ? 'Ayat' : 'Ayat'})`,
          text: candidateUrdu,
          value: candidateUrdu,
          count: exactMatch.count,
          surahs: exactMatch.surahs
        });
      } else if (candidateUrdu && candidateUrdu.trim()) {
        seenUrdu.add(candidateUrdu);
        pills.push({
          type: 'urdu',
          label: `✍️ ${candidateUrdu}`,
          text: candidateUrdu,
          value: candidateUrdu
        });
      }

      // 2. Discover authentic Quranic sub-phrases or parallel variants sharing words
      const words = candidateUrdu.split(/\s+/).filter(w => w.length > 0);
      if (words.length >= 3) {
        for (let len = words.length - 1; len >= 2; len--) {
          for (let i = 0; i <= words.length - len; i++) {
            if (pills.length >= 5) break;
            const sub = words.slice(i, i + len).join(' ');
            if (seenUrdu.has(sub)) continue;
            const subRes = CorpusVerseIndex.queryPhrase(sub);
            if (subRes && subRes.count > 0 && subRes.count <= 250) {
              seenUrdu.add(sub);
              matchedVariants.push(sub);
              pills.push({
                type: 'urdu',
                label: `✍️ ${sub} (${subRes.count} ${subRes.count === 1 ? 'Ayat' : 'Ayat'})`,
                text: sub,
                value: sub,
                count: subRes.count,
                surahs: subRes.surahs
              });
            }
          }
          if (pills.length >= 4) break;
        }
      }

      // Check Quranic parallel phrasings for established patterns (e.g. 'تمہیں' <-> 'تم کو')
      if (candidateUrdu.includes('تمہیں')) {
        const altVariant = candidateUrdu.replace(/تمہیں/g, 'تم کو');
        if (!seenUrdu.has(altVariant)) {
          const altRes = CorpusVerseIndex.queryPhrase(altVariant);
          if (altRes && altRes.count > 0) {
            seenUrdu.add(altVariant);
            matchedVariants.push(altVariant);
            pills.push({
              type: 'urdu',
              label: `✍️ ${altVariant} (${altRes.count} ${altRes.count === 1 ? 'Ayat' : 'Ayat'})`,
              text: altVariant,
              value: altVariant,
              count: altRes.count,
              surahs: altRes.surahs
            });
          }
        }
      } else if (candidateUrdu.includes('تم کو')) {
        const altVariant = candidateUrdu.replace(/تم کو/g, 'تمہیں');
        if (!seenUrdu.has(altVariant)) {
          const altRes = CorpusVerseIndex.queryPhrase(altVariant);
          if (altRes && altRes.count > 0) {
            seenUrdu.add(altVariant);
            matchedVariants.push(altVariant);
            pills.push({
              type: 'urdu',
              label: `✍️ ${altVariant} (${altRes.count} ${altRes.count === 1 ? 'Ayat' : 'Ayat'})`,
              text: altVariant,
              value: altVariant,
              count: altRes.count,
              surahs: altRes.surahs
            });
          }
        }
      }

      // 3. For English queries or lexical entries with alts, query corpus for alts too
      if (lexicalEntry) {
        if (lexicalEntry.ur && !seenUrdu.has(lexicalEntry.ur)) {
          const enRes = CorpusVerseIndex.queryPhrase(lexicalEntry.ur);
          if (enRes && enRes.count > 0) {
            seenUrdu.add(lexicalEntry.ur);
            matchedVariants.push(lexicalEntry.ur);
            pills.push({
              type: 'urdu',
              label: `✍️ ${lexicalEntry.ur} (${enRes.count} ${enRes.count === 1 ? 'Ayat' : 'Ayat'})`,
              text: lexicalEntry.ur,
              value: lexicalEntry.ur,
              count: enRes.count,
              surahs: enRes.surahs
            });
          }
        }
        const alts = Array.isArray(lexicalEntry.alt) ? lexicalEntry.alt : [];
        for (const alt of alts) {
          const altUr = this.transliteratePhrase(alt);
          if (altUr && !seenUrdu.has(altUr)) {
            const altRes = CorpusVerseIndex.queryPhrase(altUr);
            if (altRes && altRes.count > 0) {
              seenUrdu.add(altUr);
              matchedVariants.push(altUr);
              pills.push({
                type: 'urdu',
                label: `✍️ ${altUr} (${altRes.count} ${altRes.count === 1 ? 'Ayat' : 'Ayat'})`,
                text: altUr,
                value: altUr,
                count: altRes.count,
                surahs: altRes.surahs
              });
            }
          }
        }
      }

      // Sort urdu pills:
      // 1. Exact full-query transliteration phrase match ALWAYS first
      // 2. Then by token length descending (more specific to user's intent first)
      // 3. Then by Ayat frequency count descending
      const langBadge = pills[0];
      const urduPills = pills.slice(1).sort((a, b) => {
        const aIsExact = (a.value === candidateUrdu || a.text === candidateUrdu);
        const bIsExact = (b.value === candidateUrdu || b.text === candidateUrdu);
        if (aIsExact && !bIsExact) return -1;
        if (!aIsExact && bIsExact) return 1;
        const aWords = (a.value || a.text || '').split(/\s+/).length;
        const bWords = (b.value || b.text || '').split(/\s+/).length;
        if (aWords !== bWords) return bWords - aWords;
        return (b.count || 0) - (a.count || 0);
      });
      const finalPills = langBadge ? [langBadge, ...urduPills] : urduPills;

      return {
        detectedLang: (lang === 'mixed_urdu') ? 'Mixed Roman / Urdu' : ((lang === 'roman_urdu') ? 'Roman Urdu' : (lang === 'english' ? 'English' : 'Urdu')),
        langCode: lang,
        urduScript: primaryUrduScript,
        pills: finalPills,
        variants: matchedVariants
      };
    },

    expandSearchQuery(query) {
      if (!query || !query.trim()) return [];
      const raw = query.trim();
      const lang = this.detectLanguage(raw);
      const expanded = new Map();
      const cleanNorm = raw.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').trim().replace(/\s+/g, ' ');

      const addToken = (tok, weight) => {
        if (!tok) return;
        const clean = tok.trim();
        if (clean.length >= 2) {
          const curr = expanded.get(clean) || 0;
          if (weight > curr) {
            expanded.set(clean, weight);
          }
        }
      };

      const rawTokens = raw.split(/\s+/);
      for (const t of rawTokens) {
        addToken(t.toLowerCase(), 1.0);
      }

      const transliterated = this.transliteratePhrase(raw);
      if (transliterated) {
        addToken(transliterated, 1.0);
        for (const ut of transliterated.split(/\s+/)) {
          addToken(ut, 1.0);
        }
      }

      // Expand canonical Islamic terms and morphological alternates (e.g. roza -> روزے)
      const entry = this.lookup(raw) || this.lookup(cleanNorm);
      if (entry) {
        if (entry.ur) {
          addToken(entry.ur, 1.0);
          for (const ut of entry.ur.split(/\s+/)) addToken(ut, 1.0);
        }
        if (Array.isArray(entry.alt)) {
          for (const a of entry.alt) {
            const transliteratedAlt = this.transliteratePhrase(a);
            if (transliteratedAlt) {
              addToken(transliteratedAlt, 0.95);
              for (const ut of transliteratedAlt.split(/\s+/)) addToken(ut, 0.95);
            }
            const aEntry = this.lookup(a);
            if (aEntry && aEntry.ur) {
              addToken(aEntry.ur, 0.95);
              for (const ut of aEntry.ur.split(/\s+/)) addToken(ut, 0.95);
            }
          }
        }
      }

      const smartData = this.getSmartPills(raw);
      if (smartData && Array.isArray(smartData.variants)) {
        const transWords = transliterated ? transliterated.split(/\s+/) : [];
        for (const v of smartData.variants.slice(0, 4)) {
          const vWords = v.split(/\s+/);
          const overlap = vWords.filter(w => transWords.includes(w)).length;
          if (transWords.length === 0 || (overlap / Math.max(vWords.length, transWords.length)) >= 0.5) {
            addToken(v, 1.0);
            for (const ut of vWords) {
              addToken(ut, 0.95);
            }
          }
        }
      }

      return Array.from(expanded.entries()).map(([term, weight]) => ({ term, weight }));
    }
  };
  // Expose global RomanUrduTranslator namespace
  global.RomanUrduTranslator = RomanUrduTranslator;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = RomanUrduTranslator;
  }

})(typeof window !== 'undefined' ? window : global);
