"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarBackground } from "@/components/StarBackground";

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function createRoom() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/rooms", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sessionStorage.setItem(`host_${data.room.code}`, data.hostId);
      router.push(`/room/${data.room.code}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen px-4 overflow-hidden">
      <StarBackground />
      <div className="relative z-10 flex flex-col items-center gap-8 text-center max-w-lg w-full">
        <div className="text-7xl select-none">✨</div>
        <div>
          <h1 className="text-5xl font-bold tracking-tight mb-3" style={{ background: "linear-gradient(to bottom, #fff, #c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Astrooo
          </h1>
          <p className="text-indigo-300 text-lg leading-relaxed">
            The cosmic team icebreaker.<br />Discover your teammates&apos; star signs — and see who knows who best.
          </p>
        </div>

        <button
          onClick={createRoom}
          disabled={loading}
          className="w-full min-h-[56px] rounded-2xl text-white font-semibold text-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg"
          style={{ background: "linear-gradient(to right, #7c3aed, #4f46e5)", boxShadow: "0 4px 24px rgba(124,58,237,0.4)" }}
        >
          {loading ? "Creating room…" : "Create a Room ✨"}
        </button>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="grid grid-cols-3 gap-4 w-full text-sm text-indigo-400/80">
          {[["🔮", "Pick your sign or birth date"], ["🪐", "Guess teammates' signs"], ["🏆", "Reveal & compete"]].map(([icon, text]) => (
            <div key={text} className="flex flex-col items-center gap-1 p-3 rounded-xl" style={{ background: "rgba(79,70,229,0.1)", border: "1px solid rgba(79,70,229,0.2)" }}>
              <span className="text-2xl">{icon}</span>
              <span className="text-center leading-tight">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
