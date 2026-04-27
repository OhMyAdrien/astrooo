"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { StarBackground } from "@/components/StarBackground";
import { SignBadge } from "@/components/SignBadge";
import { createClient } from "@/lib/supabase/client";
import type { ZodiacSign } from "@/lib/astrology";
import { SIGN_EMOJIS } from "@/lib/astrology";

interface Player {
  id: string;
  name: string;
  sun_sign: ZodiacSign;
  is_host: boolean;
}

interface Guess {
  guesser_id: string;
  target_id: string;
  guessed_sign: ZodiacSign;
  is_correct: boolean;
}

interface LeaderboardEntry {
  player: Player;
  correct: number;
  total: number;
}

export default function RevealPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const [players, setPlayers] = useState<Player[]>([]);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [myId, setMyId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"leaderboard" | "signs">("leaderboard");

  useEffect(() => {
    const playerId = sessionStorage.getItem(`player_${code}`) ?? "";
    setMyId(playerId);

    async function init() {
      const roomRes = await fetch(`/api/rooms?code=${code}`);
      const roomData = await roomRes.json();
      if (roomData.error) return;
      const rid = roomData.room.id;

      const [playersRes, guessesRes] = await Promise.all([
        fetch(`/api/players/reveal?roomId=${rid}`),
        fetch(`/api/guesses/results?roomId=${rid}`),
      ]);

      const playersData = await playersRes.json();
      const guessesData = await guessesRes.json();
      setPlayers(playersData.players ?? []);
      setGuesses(guessesData.guesses ?? []);
      setLoaded(true);

      const supabase = createClient();
      supabase
        .channel(`reveal-guesses-${rid}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "guesses", filter: `room_id=eq.${rid}` }, () => {
          fetch(`/api/guesses/results?roomId=${rid}`)
            .then((r) => r.json())
            .then((d) => setGuesses(d.guesses ?? []));
        })
        .subscribe();
    }

    init();
  }, [code]);

  const leaderboard: LeaderboardEntry[] = players
    .map((player) => {
      const myGuesses = guesses.filter((g) => g.guesser_id === player.id);
      return {
        player,
        correct: myGuesses.filter((g) => g.is_correct).length,
        total: myGuesses.length,
      };
    })
    .sort((a, b) => b.correct - a.correct || b.total - a.total);

  const myGuesses = guesses.filter((g) => g.guesser_id === myId);
  const myCorrect = myGuesses.filter((g) => g.is_correct).length;

  if (!loaded) {
    return (
      <main className="relative flex items-center justify-center min-h-screen">
        <StarBackground />
        <div className="relative z-10 text-indigo-300">Loading results…</div>
      </main>
    );
  }

  return (
    <main className="relative flex flex-col items-center min-h-screen px-4 py-8 overflow-hidden">
      <StarBackground />
      <div className="relative z-10 w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <div className="text-5xl mb-2">🌟</div>
          <h1 className="text-3xl font-bold text-purple-200">The Big Reveal</h1>
          {myId && myGuesses.length > 0 && (
            <p className="text-indigo-300 mt-1">
              You got <span className="text-purple-300 font-bold">{myCorrect}/{myGuesses.length}</span> correct!
            </p>
          )}
        </div>

        <div className="flex rounded-xl overflow-hidden border border-indigo-800/50">
          {(["leaderboard", "signs"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium transition-colors capitalize ${tab === t ? "text-white" : "text-indigo-400"}`}
              style={tab === t ? { background: "rgba(124,58,237,0.5)" } : { background: "rgba(79,70,229,0.1)" }}
            >
              {t === "leaderboard" ? "🏆 Leaderboard" : "♈ Signs"}
            </button>
          ))}
        </div>

        {tab === "leaderboard" ? (
          <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(15,10,40,0.85)", border: "1px solid rgba(99,102,241,0.25)" }}>
            {leaderboard.map((entry, i) => {
              const medals = ["🥇", "🥈", "🥉"];
              const pct = entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0;
              return (
                <div
                  key={entry.player.id}
                  className={`flex items-center gap-3 px-4 py-3 ${i < leaderboard.length - 1 ? "border-b border-indigo-900/50" : ""} ${entry.player.id === myId ? "bg-purple-900/20" : ""}`}
                >
                  <span className="text-xl w-8">{medals[i] ?? `${i + 1}`}</span>
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{ background: "rgba(124,58,237,0.4)" }}>
                    {entry.player.name[0]?.toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-indigo-100 truncate">{entry.player.name}{entry.player.id === myId && " (you)"}</p>
                    <p className="text-xs text-indigo-400">{entry.correct}/{entry.total} correct · {pct}%</p>
                  </div>
                  <div className="text-right">
                    <div className="w-16 h-2 rounded-full bg-indigo-900 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(to right, #7c3aed, #4f46e5)" }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(15,10,40,0.85)", border: "1px solid rgba(99,102,241,0.25)" }}>
            {players.map((player, i) => {
              const guessedByMe = myGuesses.find((g) => g.target_id === player.id);
              return (
                <div
                  key={player.id}
                  className={`flex items-center gap-3 px-4 py-3 ${i < players.length - 1 ? "border-b border-indigo-900/50" : ""}`}
                >
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{ background: "rgba(124,58,237,0.4)" }}>
                    {player.name[0]?.toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-indigo-100 truncate">{player.name}{player.id === myId && " (you)"}</p>
                    {guessedByMe && player.id !== myId && (
                      <p className={`text-xs mt-0.5 ${guessedByMe.is_correct ? "text-green-400" : "text-red-400"}`}>
                        You guessed: {SIGN_EMOJIS[guessedByMe.guessed_sign]} {guessedByMe.guessed_sign} {guessedByMe.is_correct ? "✓" : "✗"}
                      </p>
                    )}
                  </div>
                  <SignBadge sign={player.sun_sign} size="sm" />
                </div>
              );
            })}
          </div>
        )}

        <Link
          href="/"
          className="text-center text-indigo-400 hover:text-purple-300 transition-colors text-sm underline"
        >
          Start a new game ✨
        </Link>
      </div>
    </main>
  );
}
