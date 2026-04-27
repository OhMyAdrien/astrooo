"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { StarBackground } from "@/components/StarBackground";
import { SignSelect } from "@/components/SignSelect";
import { ZodiacSign } from "@/lib/astrology";
import { createClient } from "@/lib/supabase/client";

interface Player {
  id: string;
  name: string;
  is_host: boolean;
}

export default function GuessPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();

  const [players, setPlayers] = useState<Player[]>([]);
  const [myId, setMyId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [guesses, setGuesses] = useState<Record<string, ZodiacSign | "">>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [revealing, setRevealing] = useState(false);

  useEffect(() => {
    const hostId = sessionStorage.getItem(`host_${code}`);
    const playerId = sessionStorage.getItem(`player_${code}`);
    setIsHost(!!hostId);
    setMyId(playerId ?? "");

    async function init() {
      const roomRes = await fetch(`/api/rooms?code=${code}`);
      const roomData = await roomRes.json();
      if (roomData.error) return;
      const rid = roomData.room.id;
      setRoomId(rid);

      if (roomData.room.status === "revealed") {
        router.push(`/room/${code}/reveal`);
        return;
      }

      const playersRes = await fetch(`/api/players?roomId=${rid}`);
      const playersData = await playersRes.json();
      const allPlayers: Player[] = playersData.players ?? [];
      setPlayers(allPlayers);

      const initialGuesses: Record<string, ZodiacSign | ""> = {};
      for (const p of allPlayers) {
        if (p.id !== (playerId ?? "")) initialGuesses[p.id] = "";
      }
      setGuesses(initialGuesses);

      const supabase = createClient();
      supabase
        .channel(`guess-room-status-${rid}`)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${rid}` }, (payload) => {
          if (payload.new.status === "revealed") router.push(`/room/${code}/reveal`);
        })
        .subscribe();
    }

    init();
  }, [code, router]);

  async function submitGuesses() {
    const allFilled = Object.values(guesses).every((v) => v !== "");
    if (!allFilled) return;

    setLoading(true);
    const guessArray = Object.entries(guesses).map(([targetId, guessedSign]) => ({ targetId, guessedSign }));

    await fetch("/api/guesses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, guesserId: myId, guesses: guessArray }),
    });
    setSubmitted(true);
    setLoading(false);
  }

  async function triggerReveal() {
    setRevealing(true);
    const hostId = sessionStorage.getItem(`host_${code}`);
    await fetch("/api/reveal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, hostId }),
    });
  }

  const others = players.filter((p) => p.id !== myId);
  const allFilled = others.length > 0 && others.every((p) => guesses[p.id]);

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen px-4 py-8 overflow-hidden">
      <StarBackground />
      <div className="relative z-10 w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-200">Guessing Phase</h1>
          <p className="text-indigo-400 mt-1">What sign is each teammate?</p>
        </div>

        {submitted ? (
          <div className="rounded-2xl p-6 text-center flex flex-col gap-4" style={{ background: "rgba(15,10,40,0.85)", border: "1px solid rgba(99,102,241,0.25)" }}>
            <div className="text-4xl">🔮</div>
            <p className="text-indigo-200 text-lg font-semibold">Guesses locked in!</p>
            <p className="text-indigo-400 text-sm">Waiting for the host to reveal the results…</p>
            {isHost && (
              <button
                onClick={triggerReveal}
                disabled={revealing}
                className="w-full min-h-[52px] rounded-2xl text-white font-semibold text-lg mt-2 disabled:opacity-50"
                style={{ background: "linear-gradient(to right, #7c3aed, #4f46e5)" }}
              >
                {revealing ? "Revealing…" : "Reveal Results ✨"}
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-2xl p-5 flex flex-col gap-4" style={{ background: "rgba(15,10,40,0.85)", border: "1px solid rgba(99,102,241,0.25)", backdropFilter: "blur(12px)" }}>
            {others.length === 0 ? (
              <p className="text-indigo-400 text-center py-4">No other players yet…</p>
            ) : (
              others.map((player) => (
                <div key={player.id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{ background: "rgba(124,58,237,0.4)" }}>
                      {player.name[0]?.toUpperCase()}
                    </span>
                    <span className="font-medium text-indigo-100">{player.name}</span>
                  </div>
                  <SignSelect
                    value={guesses[player.id] ?? ""}
                    onChange={(v) => setGuesses((prev) => ({ ...prev, [player.id]: v }))}
                    placeholder={`What sign is ${player.name}?`}
                  />
                </div>
              ))
            )}

            <button
              onClick={submitGuesses}
              disabled={!allFilled || loading}
              className="w-full min-h-[52px] rounded-2xl text-white font-semibold text-lg mt-2 disabled:opacity-50 transition-all"
              style={{ background: "linear-gradient(to right, #7c3aed, #4f46e5)", boxShadow: allFilled ? "0 4px 24px rgba(124,58,237,0.35)" : "none" }}
            >
              {loading ? "Locking in…" : allFilled ? "Lock In Guesses 🔒" : "Fill in all signs to submit"}
            </button>
          </div>
        )}

        {submitted && isHost && (
          <p className="text-center text-xs text-indigo-500">You can reveal anytime — even if not everyone has submitted.</p>
        )}
      </div>
    </main>
  );
}
