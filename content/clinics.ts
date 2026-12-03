import type { L10n } from "@/lib/i18n";

/** Clinic branches and their branch-specific contact details. */
export const clinics = [
  {
    id: "manzala",
    name: { en: "El Manzala", ar: "المنزلة" },
    address: {
      en: "Station Square, next to Mesbah Pharmacy",
      ar: "ميدان المحطة بجوار صيدلية مصباح",
    },
    phone: "01272907252",
    hours: {
      en: "Sunday & Wednesday, 4–8 pm · Tuesday, 7 pm",
      ar: "الأحد والأربعاء من ٤ إلى ٨ مساءً · الثلاثاء ٧ مساءً",
    },
    mapLink: "https://maps.google.com/maps?q=31.163028717041016%2C31.938112258911133&z=17&hl=en",
    mapEmbedUrl: "https://www.google.com/maps?q=31.163028717041016,31.938112258911133&output=embed",
  },
  {
    id: "kordi",
    name: { en: "El Kordi", ar: "الكردي" },
    address: {
      en: "Medical Tower, next to Noaman Gas Station, above Dr. Wissam Megahed Pharmacy",
      ar: "البرج الطبي - بجوار بنزينة نعمان - أعلى صيدلية د. وسام مجاهد",
    },
    phone: "01556154250",
    hours: {
      en: "Sunday & Wednesday, 12 pm · By prior booking",
      ar: "الأحد والأربعاء ١٢ ظهرًا · بحجز مسبق",
    },
    mapLink: "https://maps.google.com/maps/search/5Q8C%2BG25%2C%20El-Kordy%2C%20Menyet%20El%20Nasr%2C%20Dakahlia%20Governorate%207841112%2C%20Egypt/@31.166284561157227,31.77021598815918,17z?hl=en",
    mapEmbedUrl: "https://www.google.com/maps?q=31.166284561157227,31.77021598815918&output=embed",
  },
  {
    id: "mit-selsil",
    name: { en: "Mit Selsil", ar: "ميت سلسيل" },
    address: {
      en: "Agricultural Road, opposite the Central Hospital",
      ar: "الطريق الزراعي - مقابل المستشفى المركزي",
    },
    phone: "01556154250",
    hours: {
      en: "Daily at 7 pm, except Tuesday & Friday",
      ar: "يوميًا الساعة ٧ مساءً ما عدا الثلاثاء والجمعة",
    },
    mapLink: "https://www.google.com/maps/search/?api=1&query=5Q8X%2BP3M%2C+El-Kordy%2C+Mit+Selsil%2C+Dakahlia+Governorate%2C+Egypt",
    mapEmbedUrl: "https://www.google.com/maps?q=5Q8X%2BP3M%2C+El-Kordy%2C+Mit+Selsil%2C+Dakahlia+Governorate%2C+Egypt&output=embed",
  },
  {
    id: "mansoura",
    name: { en: "Mansoura", ar: "المنصورة" },
    address: {
      en: "Al Arab Hospital, beginning of Abd El Salam Aref Street, next to the Stadium",
      ar: "مستشفى العرب - أول عبد السلام عارف - بجوار الاستاد",
    },
    phone: "01022606933",
    hours: {
      en: "Saturday & Tuesday, 12 pm",
      ar: "السبت والثلاثاء الساعة ١٢ ظهرًا",
    },
    mapLink: "https://maps.google.com/maps?q=31.03372573852539%2C31.393648147583008&z=17&hl=en",
    mapEmbedUrl: "https://www.google.com/maps?q=31.03372573852539,31.393648147583008&output=embed",
  },
] satisfies {
  id: string;
  name: L10n;
  address: L10n;
  phone: string;
  hours: L10n;
  mapLink: string;
  mapEmbedUrl: string;
}[];
