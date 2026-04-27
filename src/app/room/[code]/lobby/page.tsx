"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { StarBackground } from "@/components/StarBackground";
import { createClient } from "@/lib/supabase/client";

interface Player {
  id: string;
  name: string;
  is_host: boolean;
  created_at: string;
}

export default function LobbyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [roomId, setRoomId] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const hostId = sessionStorage.getItem(`host_${code}`);
    setIsHost(!!hostId);

    async function init() {
      const roomRes = await fetch(`/api/rooms?code=${code}`);
      const roomData = await roomRes.json();
      if (roomData.error) return;
      const rid = roomData.room.id;
      setRoomId(rid);

      if (roomData.room.status === "guessing") {
        router.push(`/room/${code}/guess`);
        return;
      }
      if (roomData.room.status === "revealed") {
        router.push(`/room/${code}/reveal`);
        return;
      }

      const playersRes = await fetch(`/api/players?roomId=${rid}`);
      const playersData = await playersRes.json();
      setPlayers(playersData.players ?? []);

      const supabase = createClient();

      supabase
        .channel(`room-players-${rid}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "players", filter: `room_id=eq.${rid}` }, (payload) => {
          setPlayers((prev) => {
            if (prev.find((p) => p.id === payload.new.id)) return prev;
            return [...prev, payload.new as Player];
          });
        })
        .subscribe();

      supabase
        .channel(`room-status-${rid}`)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${rid}` }, (payload) => {
          if (payload.new.status === "guessing") router.push(`/room/${code}/guess`);
          if (payload.new.status === "revealed") router.push(`/room/${code}/reveal`);
        })
        .subscribe();
    }

    init();
  }, [code, router]);

  async function startGuessing() {
    setStarting(true);
    const hostId = sessionStorage.getItem(`host_${code}`);
    await fetch("/api/reveal", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, hostId }),
    });
  }

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/room/${code}` : "";

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen px-4 py-8 overflow-hidden">
      <StarBackground />
      <div className="relative z-10 w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-200">Waiting Room</h1>
          <p className="text-indigo-400 mt-1">Code: <span className="font-mono font-bold text-purple-300">{code}</span></p>
        </div>

        <div className="rounded-2xl p-4 flex flex-col gap-2" style={{ background: "rgba(15,10,40,0.85)", border: "1px solid rgba(99,102,241,0.25)", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-indigo-200">Crew ({players.length})</h2>
            <span className="flex items-center gap-1.5 text-xs text-green-400">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
              Live
            </span>
          </div>

          {players.length === 0 ? (
            <p className="text-indigo-500 text-sm py-4 text-center">Waiting for people to join…</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {players.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2 rounded-xl" style={{ background: "rgba(79,70,229,0.12)" }}>
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: "rgba(124,58,237,0.4)" }}>
                    {p.name[0]?.toUpperCase()}
                  </span>
                  <span className="flex-1 text-indigo-100 font-medium">{p.name}</span>
                  {p.is_host && <span className="text-xs text-purple-400 font-medium">Host</span>}
                  <span className="text-purple-400">🌟</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl p-3 flex gap-2" style={{ background: "rgba(15,10,40,0.7)", border: "1px solid rgba(99,102,241,0.2)" }}>
          <input readOnly value={shareUrl} className="flex-1 text-sm bg-transparent text-indigo-300 focus:outline-none min-w-0" />
          <button
            onClick={() => navigator.clipboard.writeText(shareUrl)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-white shrink-0"
            style={{ background: "rgba(124,58,237,0.5)" }}
          >
            Copy link
          </button>
        </div>

        {isHost ? (
          <button
            onClick={startGuessing}
            disabled={starting || players.length < 2}
            className="w-full min-h-[56px] rounded-2xl text-white font-semibold text-lg disabled:opacity-50"
            style={{ background: "linear-gradient(to right, #7c3aed, #4f46e5)", boxShadow: "0 4px 24px rgba(124,58,237,0.35)" }}
          >
            {starting ? "Starting…" : players.length < 2 ? "Waiting for more players…" : "Start Guessing Phase 🚀"}
          </button>
        ) : (
          <div className="text-center text-indigo-400 text-sm py-3">
            Waiting for the host to start the game…
          </div>
        )}
      </div>
    </main>
  );
}
