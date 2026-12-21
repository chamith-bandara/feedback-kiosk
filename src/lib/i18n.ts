import type { Lang, Rating, Resolution, ServiceType } from "./types";

export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "si", label: "සිංහල" },
  { code: "ta", label: "தமிழ்" },
];

export interface Dict {
  title: string;
  subtitle: string;
  serviceQ: string;
  services: Record<ServiceType, string>;
  ratingTitle: string;
  ratingLabels: Record<Rating, string>;
  resolvedQ: string;
  resolutions: Record<Resolution, string>;
  contactLabel: string;
  contactPlaceholder: string;
  contactHint: string;
  contactInvalid: string;
  commentLabel: string;
  commentPlaceholder: string;
  submit: string;
  submitting: string;
  incomplete: string;
  thanks: string;
  thanksSub: string;
  resetting: string;
  kb: { space: string; backspace: string; clear: string; done: string };
}

export const dict: Record<Lang, Dict> = {
  en: {
    title: "Customer Feedback",
    subtitle: "Your opinion helps us serve you better",
    serviceQ: "Which service did you receive?",
    services: {
      connection: "New Electricity Connection",
      fault: "Fault / Power Failure Repair",
      meter: "Meter Issue",
      billing: "Billing / Payment",
      other: "Other",
    },
    ratingTitle: "How was your experience today?",
    ratingLabels: {
      5: "Very Satisfied",
      4: "Satisfied",
      3: "Neutral",
      2: "Unsatisfied",
      1: "Very Unsatisfied",
    },
    resolvedQ: "Was your issue resolved?",
    resolutions: { yes: "Yes", partly: "Partly", no: "No" },
    contactLabel: "Account number / Mobile number",
    contactPlaceholder: "XXXXXXXXXX",
    contactHint: "Enter a 10-digit account number or mobile number",
    contactInvalid: "Please enter exactly 10 digits",
    commentLabel: "Comments (optional)",
    commentPlaceholder: "Tap here to write a short comment...",
    submit: "Submit Feedback",
    submitting: "Submitting...",
    incomplete: "Please answer all questions above to submit",
    thanks: "Thank You!",
    thanksSub: "Your feedback has been received.",
    resetting: "Next customer in",
    kb: { space: "Space", backspace: "Backspace", clear: "Clear", done: "Done" },
  },
  si: {
    title: "පාරිභෝගික ප්‍රතිපෝෂණය",
    subtitle: "ඔබේ අදහස් අපට වඩා හොඳින් සේවය කිරීමට උපකාරී වේ",
    serviceQ: "ඔබට ලැබුණු සේවාව කුමක්ද?",
    services: {
      connection: "නව විදුලි සම්බන්ධතාවය",
      fault: "දෝෂ / විදුලි විසන්ධි අලුත්වැඩියාව",
      meter: "මීටර් ගැටලුව",
      billing: "බිල්පත් / ගෙවීම්",
      other: "වෙනත්",
    },
    ratingTitle: "අද ඔබේ අත්දැකීම කෙසේද?",
    ratingLabels: {
      5: "ඉතා සතුටුයි",
      4: "සතුටුයි",
      3: "මධ්‍යස්ථයි",
      2: "අසතුටුයි",
      1: "ඉතා අසතුටුයි",
    },
    resolvedQ: "ඔබේ ගැටලුව විසඳුනාද?",
    resolutions: { yes: "ඔව්", partly: "අර්ධ වශයෙන්", no: "නැත" },
    contactLabel: "ගිණුම් අංකය / ජංගම දුරකථන අංකය",
    contactPlaceholder: "XXXXXXXXXX",
    contactHint: "ඉලක්කම් 10ක ගිණුම් අංකයක් හෝ ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න",
    contactInvalid: "කරුණාකර ඉලක්කම් 10ක් හරියටම ඇතුළත් කරන්න",
    commentLabel: "අදහස් (විකල්ප)",
    commentPlaceholder: "කෙටි අදහසක් ලියන්න...",
    submit: "ප්‍රතිපෝෂණය යවන්න",
    submitting: "යවමින්...",
    incomplete: "යැවීමට ඉහත සියලු ප්‍රශ්නවලට පිළිතුරු දෙන්න",
    thanks: "ස්තූතියි!",
    thanksSub: "ඔබේ ප්‍රතිපෝෂණය ලැබුණා.",
    resetting: "ඊළඟ පාරිභෝගිකයා තත්පර",
    kb: { space: "ඉඩ", backspace: "මකන්න", clear: "සියල්ල මකන්න", done: "අවසන්" },
  },
  ta: {
    title: "வாடிக்கையாளர் கருத்து",
    subtitle: "உங்கள் கருத்து எங்களை மேம்படுத்த உதவுகிறது",
    serviceQ: "நீங்கள் பெற்ற சேவை எது?",
    services: {
      connection: "புதிய மின் இணைப்பு",
      fault: "பழுது / மின்தடை பழுதுபார்ப்பு",
      meter: "மீட்டர் பிரச்சினை",
      billing: "கட்டணம் / செலுத்துதல்",
      other: "மற்றவை",
    },
    ratingTitle: "இன்று உங்கள் அனுபவம் எப்படி இருந்தது?",
    ratingLabels: {
      5: "மிகவும் திருப்தி",
      4: "திருப்தி",
      3: "நடுநிலை",
      2: "திருப்தியில்லை",
      1: "மிகவும் திருப்தியில்லை",
    },
    resolvedQ: "உங்கள் பிரச்சினை தீர்க்கப்பட்டதா?",
    resolutions: { yes: "ஆம்", partly: "பகுதியாக", no: "இல்லை" },
    contactLabel: "கணக்கு எண் / கைப்பேசி எண்",
    contactPlaceholder: "XXXXXXXXXX",
    contactHint: "10 இலக்க கணக்கு எண் அல்லது கைப்பேசி எண்ணை உள்ளிடவும்",
    contactInvalid: "சரியாக 10 இலக்கங்களை உள்ளிடவும்",
    commentLabel: "கருத்துகள் (விருப்பம்)",
    commentPlaceholder: "சிறு கருத்தை எழுதவும்...",
    submit: "கருத்தை சமர்ப்பிக்கவும்",
    submitting: "சமர்ப்பிக்கிறது...",
    incomplete: "சமர்ப்பிக்க மேலே உள்ள அனைத்து கேள்விகளுக்கும் பதிலளிக்கவும்",
    thanks: "நன்றி!",
    thanksSub: "உங்கள் கருத்து பெறப்பட்டது.",
    resetting: "அடுத்த வாடிக்கையாளர்: வினாடிகள்",
    kb: { space: "இடைவெளி", backspace: "அழி", clear: "அனைத்தும் அழி", done: "முடிந்தது" },
  },
};

/** English labels used in the admin dashboard and CSV. */
export const EN = dict.en;
