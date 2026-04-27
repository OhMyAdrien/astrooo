"use client";
import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { StarBackground } from "@/components/StarBackground";
import { SignSelect } from "@/components/SignSelect";
import { ZODIAC_SIGNS, SIGN_EMOJIS, ZodiacSign } from "@/lib/astrology";

type BirthMode = "sign" | "date";

export default function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();

  const [room, setRoom] = useState<{ id: string; status: string } | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState("");
  const [mode, setMode] = useState<BirthMode>("sign");
  const [selectedSign, setSelectedSign] = useState<ZodiacSign | "">("");
  const [birthDate, setBirthDate] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    const storedHostId = sessionStorage.getItem(`host_${code}`);
    setIsHost(!!storedHostId);
    fetch(`/api/rooms?code=${code}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setNotFound(true);
        else setRoom(d.room);
      });
  }, [code]);

  async function join() {
    if (!name.trim()) { setError("Please enter your name"); return; }
    if (mode === "sign" && !selectedSign) { setError("Please pick a sign"); return; }
    if (mode === "date" && !birthDate) { setError("Please enter your birth date"); return; }

    setLoading(true);
    setError("");

    const storedHostId = sessionStorage.getItem(`host_${code}`);

    const body: Record<string, unknown> = {
      roomId: room!.id,
      name: name.trim(),
      isHost: !!storedHostId,
    };

    if (mode === "sign") {
      body.sunSign = selectedSign;
    } else {
      body.birthDate = birthDate;
    }

    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sessionStorage.setItem(`player_${code}`, data.player.id);
      router.push(`/room/${code}/lobby`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  if (notFound) {
    return (
      <main className="relative flex items-center justify-center min-h-screen">
        <StarBackground />
        <div className="relative z-10 text-center">
          <p className="text-2xl text-red-400">Room not found 🌑</p>
          <a href="/" className="mt-4 inline-block text-purple-400 underline">Go home</a>
        </div>
      </main>
    );
  }

  if (!room) {
    return (
      <main className="relative flex items-center justify-center min-h-screen">
        <StarBackground />
        <div className="relative z-10 text-indigo-300">Loading…</div>
      </main>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen px-4 py-8 overflow-hidden">
      <StarBackground />
      <div className="relative z-10 w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-200">Join the Room</h1>
          <p className="text-indigo-400 mt-1">Room code: <span className="font-mono text-purple-300 font-bold">{code}</span></p>
        </div>

        {isHost && (
          <div className="rounded-2xl p-4 flex flex-col gap-2" style={{ background: "rgba(79,70,229,0.15)", border: "1px solid rgba(79,70,229,0.3)" }}>
            <p className="text-sm text-indigo-300 font-medium">Share this link with your team:</p>
            <div className="flex gap-2">
              <input
                readOnly
                value={shareUrl}
                className="flex-1 rounded-xl px-3 py-2 text-sm bg-black/30 text-indigo-200 border border-indigo-800/50 focus:outline-none"
              />
              <button
                onClick={() => navigator.clipboard.writeText(shareUrl)}
                className="px-3 py-2 rounded-xl text-sm font-medium text-white"
                style={{ background: "rgba(124,58,237,0.6)" }}
              >
                Copy
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl p-6 flex flex-col gap-5" style={{ background: "rgba(15,10,40,0.85)", border: "1px solid rgba(99,102,241,0.25)", backdropFilter: "blur(12px)" }}>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-indigo-300">Display name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full min-h-[48px] rounded-xl bg-indigo-950/80 border border-indigo-700/50 text-indigo-100 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-indigo-600"
            />
          </div>

          <div className="flex rounded-xl overflow-hidden border border-indigo-800/50">
            {(["sign", "date"] as BirthMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${mode === m ? "text-white" : "text-indigo-400"}`}
                style={mode === m ? { background: "rgba(124,58,237,0.5)" } : { background: "rgba(79,70,229,0.1)" }}
              >
                {m === "sign" ? "I know my sign ♌" : "Enter birth date 📅"}
              </button>
            ))}
          </div>

          {mode === "sign" ? (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-indigo-300">Sun sign</label>
              <div className="grid grid-cols-3 gap-2">
                {ZODIAC_SIGNS.map((sign) => (
                  <button
                    key={sign}
                    onClick={() => setSelectedSign(sign)}
                    className={`py-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-1 ${selectedSign === sign ? "text-white shadow-lg" : "text-indigo-300"}`}
                    style={selectedSign === sign
                      ? { background: "linear-gradient(135deg, #7c3aed, #4f46e5)", boxShadow: "0 2px 12px rgba(124,58,237,0.5)" }
                      : { background: "rgba(79,70,229,0.1)", border: "1px solid rgba(79,70,229,0.2)" }}
                  >
                    <span className="text-lg">{SIGN_EMOJIS[sign]}</span>
                    <span>{sign}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-indigo-300">Date of birth</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl bg-indigo-950/80 border border-indigo-700/50 text-indigo-100 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer text-sm text-indigo-400">
                <div
                  onClick={() => setTimeUnknown(!timeUnknown)}
                  className={`w-10 h-6 rounded-full transition-colors relative ${timeUnknown ? "bg-purple-600" : "bg-indigo-900"}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${timeUnknown ? "translate-x-5" : "translate-x-1"}`} />
                </div>
                Time unknown — use noon default (95% accurate for sun sign)
              </label>
            </div>
          )}

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            onClick={join}
            disabled={loading}
            className="w-full min-h-[52px] rounded-2xl text-white font-semibold text-lg transition-all disabled:opacity-60"
            style={{ background: "linear-gradient(to right, #7c3aed, #4f46e5)", boxShadow: "0 4px 24px rgba(124,58,237,0.3)" }}
          >
            {loading ? "Joining…" : "Join the Stars 🌟"}
          </button>
        </div>
      </div>
    </main>
  );
}
