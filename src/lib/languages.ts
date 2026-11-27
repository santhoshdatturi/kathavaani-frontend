export const SUPPORTED_LANGUAGE_CODES = [
  "te",
  "hi",
  "ta",
  "kn",
  "ml",
  "bn",
  "mr",
  "gu",
  "pa",
  "or",
  "as",
  "ur",
  "en",
] as const;

export type SupportedLanguageCode = (typeof SUPPORTED_LANGUAGE_CODES)[number];

export interface LanguageMetadata {
  code: SupportedLanguageCode;
  englishName: string;
  nativeName: string;
  speechLocale: string;
}

export const LANGUAGE_BY_CODE: Readonly<Record<SupportedLanguageCode, LanguageMetadata>> = {
  te: { code: "te", englishName: "Telugu", nativeName: "తెలుగు", speechLocale: "te-IN" },
  hi: { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", speechLocale: "hi-IN" },
  ta: { code: "ta", englishName: "Tamil", nativeName: "தமிழ்", speechLocale: "ta-IN" },
  kn: { code: "kn", englishName: "Kannada", nativeName: "ಕನ್ನಡ", speechLocale: "kn-IN" },
  ml: { code: "ml", englishName: "Malayalam", nativeName: "മലയാളം", speechLocale: "ml-IN" },
  bn: { code: "bn", englishName: "Bengali", nativeName: "বাংলা", speechLocale: "bn-IN" },
  mr: { code: "mr", englishName: "Marathi", nativeName: "मराठी", speechLocale: "mr-IN" },
  gu: { code: "gu", englishName: "Gujarati", nativeName: "ગુજરાતી", speechLocale: "gu-IN" },
  pa: { code: "pa", englishName: "Punjabi", nativeName: "ਪੰਜਾਬੀ", speechLocale: "pa-IN" },
  or: { code: "or", englishName: "Odia", nativeName: "ଓଡ଼ିଆ", speechLocale: "or-IN" },
  as: { code: "as", englishName: "Assamese", nativeName: "অসমীয়া", speechLocale: "as-IN" },
  ur: { code: "ur", englishName: "Urdu", nativeName: "اردو", speechLocale: "ur-IN" },
  en: { code: "en", englishName: "English", nativeName: "English", speechLocale: "en-IN" },
};

export const SUPPORTED_LANGUAGES: ReadonlyArray<LanguageMetadata> = SUPPORTED_LANGUAGE_CODES.map(
  (code) => LANGUAGE_BY_CODE[code],
);

export interface OnboardingCopy {
  welcomeTitle: string;
  welcomeSubtitle: string;
  naturalSpeechNote: string;
  chooseLanguageLabel: string;
  consentTitle: string;
  consentDescription: string;
  continueButton: string;
}

const DEFAULT_ENGLISH_COPY: OnboardingCopy = {
  welcomeTitle: "Choose your reply language",
  welcomeSubtitle:
    "Khatha Vaani will read back confirmations and balances in the language you pick.",
  naturalSpeechNote:
    "Automatic recognition stays enabled for all 13 languages — speak naturally, even mixing English words like rupees or add.",
  chooseLanguageLabel: "Preferred response language",
  consentTitle: "Save voice recordings with transactions",
  consentDescription:
    "Keep the original audio attached to each saved entry so you can verify amounts later.",
  continueButton: "Save & Continue",
};

const LOCALIZED_COPY: Partial<Record<SupportedLanguageCode, OnboardingCopy>> = {
  en: DEFAULT_ENGLISH_COPY,
  te: {
    welcomeTitle: "మీ సమాధాన భాషను ఎంచుకోండి",
    welcomeSubtitle: "ఖాతా వాణి మీరు ఎంచుకున్న భాషలో నిర్ధారణలు మరియు బ్యాలెన్స్‌లను వినిపిస్తుంది.",
    naturalSpeechNote:
      "అన్ని 13 భాషలకు ఆటోమేటిక్ గుర్తింపు ఎల్లప్పుడూ ఆన్‌లో ఉంటుంది — ఇంగ్లీష్ పదాలతో కలిపి సహజంగా మాట్లాడవచ్చు.",
    chooseLanguageLabel: "మీకు ఇష్టమైన సమాధాన భాష",
    consentTitle: "లావాదేవీలతో వాయిస్ రికార్డింగ్‌లను సేవ్ చేయండి",
    consentDescription: "తర్వాత సరిచూసుకోవడానికి ప్రతి సేవ్ చేసిన ఎంట్రీకి అసలు ఆడియోను జతచేసి ఉంచండి.",
    continueButton: "సేవ్ చేసి కొనసాగండి",
  },
  hi: {
    welcomeTitle: "अपनी जवाब की भाषा चुनें",
    welcomeSubtitle: "खाता वाणी आपकी चुनी हुई भाषा में पुष्टि और बकाया राशि पढ़कर सुनाएगी।",
    naturalSpeechNote:
      "सभी 13 भाषाओं की ऑटोमैटिक पहचान चालू रहती है — आप अंग्रेज़ी शब्दों के साथ मिलाकर स्वाभाविक रूप से बोल सकते हैं।",
    chooseLanguageLabel: "पसंदीदा जवाब की भाषा",
    consentTitle: "लेन-देन के साथ वॉइस रिकॉर्डिंग सेव करें",
    consentDescription: "बाद में जांचने के लिए हर सेव की गई एंट्री के साथ मूल ऑडियो सुरक्षित रखें।",
    continueButton: "सेव करें और आगे बढ़ें",
  },
  ta: {
    welcomeTitle: "உங்கள் பதில் மொழியைத் தேர்ந்தெடுக்கவும்",
    welcomeSubtitle: "நீங்கள் தேர்ந்தெடுக்கும் மொழியில் கதா வாணி உறுதிப்படுத்தல்களையும் இருப்பையும் படிக்கும்.",
    naturalSpeechNote:
      "அனைத்து 13 மொழிகளுக்கும் தானியங்கி பேச்சு அங்கீகாரம் இயக்கத்தில் உள்ளது — ஆங்கிலச் சொற்களுடன் கலந்து இயல்பாகப் பேசலாம்.",
    chooseLanguageLabel: "விருப்பமான பதில் மொழி",
    consentTitle: "பரிவர்த்தனைகளுடன் குரல் பதிவுகளைச் சேமிக்கவும்",
    consentDescription: "பின்னர் சரிபார்க்க ஒவ்வொரு பதிவிலும் அசல் ஆடியோவை இணைத்து வைக்கவும்.",
    continueButton: "சேமித்து தொடரவும்",
  },
  kn: {
    welcomeTitle: "ನಿಮ್ಮ ಉತ್ತರ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    welcomeSubtitle: "ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ಖಾತಾ ವಾಣಿ ದೃಢೀಕರಣ ಮತ್ತು ಬಾಕಿಯನ್ನು ಓದಿ ಹೇಳುತ್ತದೆ.",
    naturalSpeechNote:
      "ಎಲ್ಲಾ 13 ಭಾಷೆಗಳಿಗೆ ಸ್ವಯಂಚಾಲಿತ ಗುರುತಿಸುವಿಕೆ ಸಕ್ರಿಯವಾಗಿರುತ್ತದೆ — ಇಂಗ್ಲಿಷ್ ಪದಗಳನ್ನು ಬೆರೆಸಿ ಸಹಜವಾಗಿ ಮಾತನಾಡಬಹುದು.",
    chooseLanguageLabel: "ಆದ್ಯತೆಯ ಉತ್ತರ ಭಾಷೆ",
    consentTitle: "ವಹಿವಾಟುಗಳೊಂದಿಗೆ ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ",
    consentDescription: "ನಂತರ ಪರಿಶೀಲಿಸಲು ಪ್ರತಿ ಉಳಿಸಿದ ನಮೂದಿನೊಂದಿಗೆ ಮೂಲ ಆಡಿಯೊವನ್ನು ಇರಿಸಿ.",
    continueButton: "ಉಳಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ",
  },
};

export function getOnboardingCopy(code: SupportedLanguageCode): OnboardingCopy {
  return LOCALIZED_COPY[code] ?? DEFAULT_ENGLISH_COPY;
}
