import { SIGN_EMOJIS, ZodiacSign } from "@/lib/astrology";

export function SignBadge({ sign, size = "md" }: { sign: ZodiacSign; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-sm px-2 py-0.5", md: "text-base px-3 py-1", lg: "text-lg px-4 py-2" };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-purple-900/60 border border-purple-500/40 font-medium text-purple-200 ${sizes[size]}`}>
      <span>{SIGN_EMOJIS[sign]}</span>
      <span>{sign}</span>
    </span>
  );
}
