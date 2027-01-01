export type ContentLanguageId = "urdu" | "hindi" | "hinglish" | "english" | "arabic";

export type ContentCategoryId =
  | "all"
  | "motivational"
  | "shayari"
  | "islamic"
  | "sabr"
  | "success"
  | "dua";

export interface ShayariPackSlide {
  main: string;
  sub?: string;
}

export interface ShayariPack {
  id: string;
  language: ContentLanguageId;
  category: Exclude<ContentCategoryId, "all">;
  title: string;
  credit: string;
  slides: ShayariPackSlide[];
}

export const CONTENT_LANGUAGES: Array<{
  id: ContentLanguageId;
  label: string;
  native: string;
  dir: "rtl" | "ltr";
  fontHint: string;
  placeholder: string;
}> = [
  {
    id: "urdu",
    label: "Urdu",
    native: "اردو",
    dir: "rtl",
    fontHint: '"Noto Nastaliq Urdu", "Amiri", serif',
    placeholder:
      "ہر لائن ایک نیا سلائیڈ بنے گی...\nخودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے | Khudi ko kar buland itna...\nخدا بندے سے خود پوچھے بتا تیری رضا کیا ہے | Khuda bande se khud pooche...",
  },
  {
    id: "hindi",
    label: "Hindi",
    native: "हिन्दी",
    dir: "ltr",
    fontHint: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
    placeholder:
      "हर लाइन एक नया स्लाइड बनेगी...\nवक़्त चाहे जितना कठिन हो, हौसला मत हारो\nसब्र का फल हमेशा मीठा और खूबसूरत होता है",
  },
  {
    id: "hinglish",
    label: "Hinglish",
    native: "Roman Urdu / Hindi",
    dir: "ltr",
    fontHint: '"Plus Jakarta Sans", system-ui, sans-serif',
    placeholder:
      "Har line ek naya slide banegi...\nWaqt chahe kitna bhi mushkil ho, hausla mat haro\nJo log sabr karte hain, unka naseeb chamak uthta hai",
  },
  {
    id: "english",
    label: "English",
    native: "English",
    dir: "ltr",
    fontHint: '"Cormorant Garamond", Georgia, serif',
    placeholder:
      "Each line becomes a new video slide...\nEvery storm eventually runs out of rain\nStay patient, stay humble, keep moving forward",
  },
  {
    id: "arabic",
    label: "Arabic",
    native: "العربية",
    dir: "rtl",
    fontHint: '"Amiri", "Traditional Arabic", serif',
    placeholder:
      "كل سطر يصبح شريحة جديدة...\nلَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا | Gham na kar, Allah hamare saath hai\nوَبَشِّرِ الصَّابِرِينَ | Aur sabr karne walon ko khushkhabri suna do",
  },
];

export const CONTENT_CATEGORIES: Array<{
  id: ContentCategoryId;
  label: string;
}> = [
  { id: "all", label: "All" },
  { id: "motivational", label: "Motivational" },
  { id: "shayari", label: "Shayari" },
  { id: "islamic", label: "Islamic" },
  { id: "sabr", label: "Sabr & Life" },
  { id: "success", label: "Success" },
  { id: "dua", label: "Dua" },
];

export const SHAYARI_PACKS: ShayariPack[] = [
  // ======================== URDU (اردو) ========================
  {
    id: "ur-mot-1",
    language: "urdu",
    category: "motivational",
    title: "خودی اور بلند حوصلہ",
    credit: "Urdu Motivation",
    slides: [
      {
        main: "منزل انہی کو ملتی ہے جن کے سپنوں میں جان ہوتی ہے",
        sub: "Manzil unhi ko milti hai jinke sapnon mein jaan hoti hai",
      },
      {
        main: "پنکھوں سے کچھ نہیں ہوتا، حوصلوں سے اڑان ہوتی ہے",
        sub: "Pankhon se kuch nahi hota, hauslon se udaan hoti hai",
      },
      {
        main: "گر کر سنبھلنے والا کبھی ہارا نہیں کرتا",
        sub: "Gir kar sambhalne wala kabhi haara nahi karta",
      },
      {
        main: "بس خود پر یقین رکھ، تیرا وقت ضرور آئے گا",
        sub: "Bas khud par yaqeen rakh, tera waqt zaroor aayega",
      },
    ],
  },
  {
    id: "ur-shy-1",
    language: "urdu",
    category: "shayari",
    title: "خاموشی اور احساس",
    credit: "Urdu Shayari",
    slides: [
      {
        main: "کچھ لوگ بہت خاص ہوتے ہیں دل کے قریب",
        sub: "Kuch log bahut khaas hote hain dil ke qareeb",
      },
      {
        main: "لفظوں کی ضرورت نہیں ہوتی، خاموشی سب کہہ دیتی ہے",
        sub: "Lafzon ki zaroorat nahi hoti, khamoshi sab keh deti hai",
      },
      {
        main: "جو دل سے دعا دے، وہی سب سے بڑا اپنا ہوتا ہے",
        sub: "Jo dil se dua de, wahi sabse bada apna hota hai",
      },
      {
        main: "اللہ ہر ٹوٹے دل کا سب سے بہترین سہارا ہے",
        sub: "Allah har toote dil ka sabse behtareen sahara hai",
      },
    ],
  },
  {
    id: "ur-isl-1",
    language: "urdu",
    category: "islamic",
    title: "اللہ کی رحمت",
    credit: "Islamic Reminder",
    slides: [
      {
        main: "جب ہر دروازہ بند ہو جائے، تو اپنے رب کو پکارو",
        sub: "Jab har darwaza band ho jaye, to apne Rab ko pukaro",
      },
      {
        main: "وہ تنہائی میں بہتے ہوئے ہر آنسو کو دیکھتا ہے",
        sub: "Woh tanhai mein behte hue har aansu ko dekhta hai",
      },
      {
        main: "جو چیز تمہارے حق میں بہتر ہے، وہ ضرور ملے گی",
        sub: "Jo cheez tumhare haq mein behtar hai, woh zaroor milegi",
      },
      {
        main: "بس توکل رکھو، اللہ بہترین فیصلہ کرنے والا ہے",
        sub: "Bas tawakkul rakho, Allah behtareen faisla karne wala hai",
      },
    ],
  },
  {
    id: "ur-sabr-1",
    language: "urdu",
    category: "sabr",
    title: "صبر کی خوبصورتی",
    credit: "Sabr & Peace",
    slides: [
      {
        main: "صبر کوئی کمزوری نہیں، یہ ایمان کی طاقت ہے",
        sub: "Sabr koi kamzori nahi, yeh emaan ki taaqat hai",
      },
      {
        main: "آج کا درد کل کی کامیابی کا زینہ بنے گا",
        sub: "Aaj ka dard kal ki kamyabi ka zeena banega",
      },
      {
        main: "مشکل کے بعد آسانی اللہ کا سچا وعدہ ہے",
        sub: "Mushkil ke baad aasani Allah ka sacha waada hai",
      },
    ],
  },
  {
    id: "ur-suc-1",
    language: "urdu",
    category: "success",
    title: "کامیابی کا سفر",
    credit: "Success Quotes",
    slides: [
      {
        main: "محنت اتنی خاموشی سے کرو کہ کامیابی شور مچا دے",
        sub: "Mehnat itni khamoshi se karo ke kamyabi shor macha de",
      },
      {
        main: "ہر صبح ایک نیا موقع ہے اپنی کہانی لکھنے کا",
        sub: "Har subah ek naya mauqa hai apni kahani likhne ka",
      },
      {
        main: "جو لوگ وقت کی قدر کرتے ہیں، وقت ان کا نام بناتا ہے",
        sub: "Jo log waqt ki qadr karte hain, waqt unka naam banata hai",
      },
    ],
  },
  {
    id: "ur-dua-1",
    language: "urdu",
    category: "dua",
    title: "دل سے دعا",
    credit: "Khulus Dua",
    slides: [
      {
        main: "یا اللہ، ہمارے دلوں کو سکون اور ہدایت عطا فرما",
        sub: "Ya Allah, hamare dilon ko sukoon aur hidayat ata farma",
      },
      {
        main: "ہماری مشکلات آسان اور رزق میں برکت عطا فرما",
        sub: "Hamari mushkilat aasaan aur rizq mein barkat ata farma",
      },
      {
        main: "آمین یا رب العالمین",
        sub: "Ameen Ya Rabbul Alameen",
      },
    ],
  },

  // ======================== HINDI (हिन्दी) ========================
  {
    id: "hi-mot-1",
    language: "hindi",
    category: "motivational",
    title: "हौसला और नई शुरुआत",
    credit: "Hindi Motivation",
    slides: [
      {
        main: "वक़्त चाहे कितना भी कठिन हो, अपना हौसला मत हारो",
        sub: "Hard times build unstoppable strength",
      },
      {
        main: "अंधेरा कितना भी गहरा हो, सुबह ज़रूर आती है",
        sub: "No matter how dark the night, dawn always arrives",
      },
      {
        main: "जो खुद पर भरोसा रखते हैं, रास्ते खुद बन जाते हैं",
        sub: "When you believe in yourself, paths appear",
      },
      {
        main: "आज की मेहनत ही कल की सबसे बड़ी ताक़त बनेगी",
        sub: "Today's effort becomes tomorrow's greatest power",
      },
    ],
  },
  {
    id: "hi-shy-1",
    language: "hindi",
    category: "shayari",
    title: "दिल की बात और सुकून",
    credit: "Hindi Shayari",
    slides: [
      {
        main: "ख़ामोशी में भी बड़ी गहराई होती है",
        sub: "Even silence carries deep meaning",
      },
      {
        main: "हर मुस्कान के पीछे एक सब्र भरी कहानी होती है",
        sub: "Behind every smile lives a story of patience",
      },
      {
        main: "सच्चे लोग हमेशा दिल से दुआ बनकर साथ रहते हैं",
        sub: "True souls stay with you as silent prayers",
      },
      {
        main: "ज़िंदगी वहीं खूबसूरत है जहाँ दिल में सुकून हो",
        sub: "Life is truly beautiful where the heart finds peace",
      },
    ],
  },
  {
    id: "hi-isl-1",
    language: "hindi",
    category: "islamic",
    title: "सब्र और यक़ीन",
    credit: "Islamic Hindi",
    slides: [
      {
        main: "जब कोई रास्ता नज़र न आए, तो दुआ का दरवाज़ा खुला है",
        sub: "When every road closes, the door of dua stays open",
      },
      {
        main: "अल्लाह हर उस दिल को सुनता है जो चुपचाप रोता है",
        sub: "Allah hears every heart that cries in silence",
      },
      {
        main: "मुश्किल के बाद आसानी ज़रूर आती है, बस यक़ीन रखो",
        sub: "Ease always follows hardship, keep your faith",
      },
    ],
  },
  {
    id: "hi-suc-1",
    language: "hindi",
    category: "success",
    title: "कामयाबी का मंत्र",
    credit: "Success Hindi",
    slides: [
      {
        main: "छोटे-छोटे क़दम ही बड़ी मंज़िल तक पहुँचाते हैं",
        sub: "Small consistent steps lead to huge destinations",
      },
      {
        main: "दूसरों से नहीं, अपने कल से बेहतर बनो",
        sub: "Compete with yesterday's version of yourself",
      },
      {
        main: "मेहनत और दुआ का साथ कभी ख़ाली नहीं जाता",
        sub: "Hard work paired with prayer never goes empty",
      },
    ],
  },
  {
    id: "hi-sabr-1",
    language: "hindi",
    category: "sabr",
    title: "सबर और ज़िंदगी",
    credit: "Life Wisdom",
    slides: [
      {
        main: "हर किसी को अपनी लड़ाई खुद लड़नी पड़ती है",
        sub: "Every soul walks through its own quiet test",
      },
      {
        main: "टूटकर भी जो मुस्कुरा दे, वही सबसे मज़बूत है",
        sub: "The one who smiles after breaking is the strongest",
      },
      {
        main: "वक़्त सब बदल देता है, बस अच्छे इंसान बने रहो",
        sub: "Time changes everything; stay kind and steady",
      },
    ],
  },
  {
    id: "hi-dua-1",
    language: "hindi",
    category: "dua",
    title: "ख़ूबसूरत दुआ",
    credit: "Daily Dua",
    slides: [
      {
        main: "ऐ मालिक, हमारे दिलों को सुकून और रहमत से भर दे",
        sub: "O Lord, fill our hearts with peace and mercy",
      },
      {
        main: "हमें सही रास्ता दिखा और हर बला से महफ़ूज़ रख",
        sub: "Guide us straight and protect us from all harm",
      },
      {
        main: "आमीन!",
        sub: "Ameen!",
      },
    ],
  },

  // ======================== HINGLISH / ROMAN ========================
  {
    id: "hg-mot-1",
    language: "hinglish",
    category: "motivational",
    title: "Kamyabi Aur Hausla",
    credit: "Hinglish Motivation",
    slides: [
      {
        main: "Koi bhi raat itni lambi nahi hoti ke subah na ho",
        sub: "Every dark phase eventually ends",
      },
      {
        main: "Log kya kahenge, yeh sochna chhod do",
        sub: "Stop worrying about outside noise",
      },
      {
        main: "Apne sapnon ke liye khud ladna seekho",
        sub: "Stand up and work for your own dreams",
      },
      {
        main: "Ek din tumhari mehnat sabko jawaab degi",
        sub: "One day your results will speak for you",
      },
    ],
  },
  {
    id: "hg-shy-1",
    language: "hinglish",
    category: "shayari",
    title: "Sukoon & Shayari",
    credit: "Roman Shayari",
    slides: [
      {
        main: "Duniya ki bheed mein bhi dil ko bas sukoon chahiye",
        sub: "In a loud world, the heart only seeks peace",
      },
      {
        main: "Jo rishte bina shart nibhaaye jayein, wahi anmol hote hain",
        sub: "Unconditional bonds are the rarest treasure",
      },
      {
        main: "Kuch baatein sirf sajdon mein hi kahi jaati hain",
        sub: "Some stories are only told in prayer",
      },
    ],
  },
  {
    id: "hg-isl-1",
    language: "hinglish",
    category: "islamic",
    title: "Tawakkul Ka Magic",
    credit: "Islamic Reminder",
    slides: [
      {
        main: "Agar Allah tumhare saath hai to darr kaisa?",
        sub: "If Allah is with you, who can stand against you?",
      },
      {
        main: "Jo chhoot gaya woh behtar ke liye tha",
        sub: "What left you made room for something better",
      },
      {
        main: "Bas sabr karo aur dua maangna mat chhodo",
        sub: "Stay patient and never stop making dua",
      },
    ],
  },
  {
    id: "hg-sabr-1",
    language: "hinglish",
    category: "sabr",
    title: "Waqt Aur Sabr",
    credit: "Life Lines",
    slides: [
      {
        main: "Aaj bura waqt hai to kya hua, kal tera din hoga",
        sub: "Tough days are temporary",
      },
      {
        main: "Har cheez apne sahi waqt par hi milti hai",
        sub: "Everything arrives at its written time",
      },
      {
        main: "Dil saaf rakho, naseeb khud saath dega",
        sub: "Keep a pure heart and trust the journey",
      },
    ],
  },
  {
    id: "hg-suc-1",
    language: "hinglish",
    category: "success",
    title: "Focus & Grind",
    credit: "Hustle Quotes",
    slides: [
      {
        main: "Rojana 1% behtar bano, saal bhar mein zindagi badal jayegi",
        sub: "Small daily progress creates huge change",
      },
      {
        main: "Bahane mat banao, shuruaat aaj se hi karo",
        sub: "Drop excuses and begin today",
      },
      {
        main: "Discipline aur dua milkar har manzil aasaan kar dete hain",
        sub: "Discipline plus faith makes every goal possible",
      },
    ],
  },
  {
    id: "hg-dua-1",
    language: "hinglish",
    category: "dua",
    title: "Subah Ki Dua",
    credit: "Morning Dua",
    slides: [
      {
        main: "Ya Allah, aaj ke din ko khair aur barkat wala bana de",
        sub: "O Allah, bless this day with goodness",
      },
      {
        main: "Mere maa-baap ko sehat aur lambi umar ata farma",
        sub: "Grant health and long life to my parents",
      },
      {
        main: "Ameen Summa Ameen",
        sub: "May it be accepted",
      },
    ],
  },

  // ======================== ENGLISH ========================
  {
    id: "en-mot-1",
    language: "english",
    category: "motivational",
    title: "Quiet Unstoppable Strength",
    credit: "Daily Motivation",
    slides: [
      {
        main: "Every storm eventually runs out of rain",
        sub: "Hold on a little longer",
      },
      {
        main: "Your quiet discipline will build your loudest victory",
        sub: "Stay consistent when nobody is watching",
      },
      {
        main: "Do not shrink yourself to fit smaller rooms",
        sub: "Grow into the purpose written for you",
      },
      {
        main: "One brave step today can rewrite your whole year",
        sub: "Begin before you feel completely ready",
      },
    ],
  },
  {
    id: "en-shy-1",
    language: "english",
    category: "shayari",
    title: "Poetic Reflection",
    credit: "Midnight Poetry",
    slides: [
      {
        main: "Some hearts speak softly yet heal the deepest wounds",
        sub: "Kindness leaves an eternal echo",
      },
      {
        main: "Even broken moonlight still illuminates the sea",
        sub: "Beauty survives every heavy season",
      },
      {
        main: "Peace arrives the moment you stop forcing what is not yours",
        sub: "Let grace guide what stays",
      },
    ],
  },
  {
    id: "en-isl-1",
    language: "english",
    category: "islamic",
    title: "Tawakkul & Mercy",
    credit: "Islamic Reflection",
    slides: [
      {
        main: "What is written for you will never miss you",
        sub: "Trust the timing of the Almighty",
      },
      {
        main: "Allah listens closely to the prayers you whisper in silence",
        sub: "Not a single tear goes unnoticed",
      },
      {
        main: "Gratitude turns ordinary days into blessings",
        sub: "Say Alhamdulillah in every season",
      },
    ],
  },
  {
    id: "en-sabr-1",
    language: "english",
    category: "sabr",
    title: "Patience Is Power",
    credit: "Life Reminder",
    slides: [
      {
        main: "Patience is not waiting; it is trusting while you work",
        sub: "Keep a calm heart in the waiting room",
      },
      {
        main: "Delayed blessings are often protected blessings",
        sub: "Better days are being prepared for you",
      },
      {
        main: "Heal quietly, forgive gently, rise strongly",
        sub: "Protect your peace above all",
      },
    ],
  },
  {
    id: "en-suc-1",
    language: "english",
    category: "success",
    title: "Build Your Legacy",
    credit: "Success Mindset",
    slides: [
      {
        main: "Work in silence and let your character shine",
        sub: "Focus beats distraction every time",
      },
      {
        main: "Failure is just a lesson disguised as a setback",
        sub: "Keep showing up until it clicks",
      },
      {
        main: "Stay humble at the peak and brave in the valley",
        sub: "True success starts inside",
      },
    ],
  },
  {
    id: "en-dua-1",
    language: "english",
    category: "dua",
    title: "Heartfelt Prayer",
    credit: "Daily Prayer",
    slides: [
      {
        main: "O Lord, grant my heart light, clarity, and deep peace",
        sub: "Remove anxiety and replace it with trust",
      },
      {
        main: "Open doors of goodness that no one can close",
        sub: "Bless every step of our journey",
      },
      {
        main: "Ameen.",
        sub: "So be it.",
      },
    ],
  },

  // ======================== ARABIC (العربية) ========================
  {
    id: "ar-isl-1",
    language: "arabic",
    category: "islamic",
    title: "السكينة والتوكل",
    credit: "حكم إسلامية",
    slides: [
      {
        main: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا",
        sub: "Gham na kar, beshak Allah hamare saath hai",
      },
      {
        main: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
        sub: "Aur jo Allah par bharosa kare, Woh uske liye kaafi hai",
      },
      {
        main: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
        sub: "Beshak har mushkil ke saath aasani hai",
      },
    ],
  },
  {
    id: "ar-mot-1",
    language: "arabic",
    category: "motivational",
    title: "الأمل والعزيمة",
    credit: "كلمات ملهمة",
    slides: [
      {
        main: "كُلُّ صَبَاحٍ هُوَ فُرْصَةٌ جَدِيدَةٌ لِلنَّجَاحِ",
        sub: "Har subah kamyabi ka ek naya mauqa hai",
      },
      {
        main: "مَنْ سَارَ عَلَى الدَّرْبِ وَصَلَ",
        sub: "Jo raaste par chalta rahe, woh manzil tak zaroor pahunchta hai",
      },
      {
        main: "اِبْدَأْ بِخُطْوَةٍ وَاثِقَةٍ وَلَا تَتَرَاجَعْ",
        sub: "Yaqeen ke saath qadam badhao aur peeche mat hato",
      },
    ],
  },
  {
    id: "ar-shy-1",
    language: "arabic",
    category: "shayari",
    title: "حكمة وجمال",
    credit: "أقوال عربية",
    slides: [
      {
        main: "اَلْقَلْبُ الصَّادِقُ نُورٌ لَا يَنْطَفِئُ",
        sub: "Sacha dil ek aisi roshni hai jo kabhi nahi bujhti",
      },
      {
        main: "اَلصَّبْرُ مِفْتَاحُ الْفَرَجِ",
        sub: "Sabr har khushi aur aasani ki chaabi hai",
      },
      {
        main: "اِبْتَسِمْ فَالْحَيَاةُ أَجْمَلُ بِالذِّكْرِ",
        sub: "Muskurao, kyunki zindagi Allah ke zikr se khoobsurat hai",
      },
    ],
  },
  {
    id: "ar-dua-1",
    language: "arabic",
    category: "dua",
    title: "دعاء القلوب",
    credit: "دعاء مبارك",
    slides: [
      {
        main: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",
        sub: "Ae mere Rab, mera seena khol de aur mera kaam aasaan kar de",
      },
      {
        main: "اللَّهُمَّ طَمْئِنْ قُلُوبَنَا بِذِكْرِكَ",
        sub: "Ya Allah, hamare dilon ko apne zikr se sukoon de",
      },
      {
        main: "آمِينَ يَا رَبَّ الْعَالَمِينَ",
        sub: "Ameen Ya Rabbul Alameen",
      },
    ],
  },
];

export function parseCustomScriptToSlides(
  rawText: string
): Array<{ main: string; sub: string }> {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.map((line) => {
    const parts = line.split("|");
    const main = (parts[0] || "").trim();
    const sub = parts.slice(1).join("|").trim();
    return { main, sub };
  });
}

export function slidesToScriptText(slides: ShayariPackSlide[]): string {
  return slides
    .map((s) => (s.sub ? `${s.main} | ${s.sub}` : s.main))
    .join("\n");
}
