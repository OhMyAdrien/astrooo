export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export type ZodiacSign = typeof ZODIAC_SIGNS[number];

export const SIGN_EMOJIS: Record<ZodiacSign, string> = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋",
  Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏",
  Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

const SIGN_DATES: Array<{ sign: ZodiacSign; month: number; day: number }> = [
  { sign: "Capricorn", month: 1, day: 20 },
  { sign: "Aquarius", month: 2, day: 19 },
  { sign: "Pisces", month: 3, day: 20 },
  { sign: "Aries", month: 4, day: 20 },
  { sign: "Taurus", month: 5, day: 21 },
  { sign: "Gemini", month: 6, day: 21 },
  { sign: "Cancer", month: 7, day: 22 },
  { sign: "Leo", month: 8, day: 23 },
  { sign: "Virgo", month: 9, day: 23 },
  { sign: "Libra", month: 10, day: 23 },
  { sign: "Scorpio", month: 11, day: 22 },
  { sign: "Sagittarius", month: 12, day: 22 },
];

export function calculateSunSign(month: number, day: number): ZodiacSign {
  for (const { sign, month: m, day: d } of SIGN_DATES) {
    if (month < m || (month === m && day < d)) return sign;
  }
  return "Capricorn";
}

export function parseBirthDate(dateStr: string): ZodiacSign | null {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  return calculateSunSign(month, day);
}
