"use client";
import { ZODIAC_SIGNS, SIGN_EMOJIS, ZodiacSign } from "@/lib/astrology";

interface SignSelectProps {
  value: string;
  onChange: (v: ZodiacSign | "") => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SignSelect({ value, onChange, placeholder = "Pick a sign…", disabled }: SignSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as ZodiacSign | "")}
      disabled={disabled}
      className="w-full min-h-[48px] rounded-xl bg-indigo-950/80 border border-indigo-700/50 text-indigo-100 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 appearance-none cursor-pointer"
    >
      <option value="">{placeholder}</option>
      {ZODIAC_SIGNS.map((sign) => (
        <option key={sign} value={sign}>
          {SIGN_EMOJIS[sign]} {sign}
        </option>
      ))}
    </select>
  );
}
