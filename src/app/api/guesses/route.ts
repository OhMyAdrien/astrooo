import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { roomId, guesserId, guesses } = body;
  // guesses: Array<{ targetId: string; guessedSign: string }>

  const supabase = await createClient();

  const { data: targets, error: tErr } = await supabase
    .from("players")
    .select("id, sun_sign")
    .eq("room_id", roomId);

  if (tErr) return NextResponse.json({ error: tErr.message }, { status: 500 });

  const signMap = Object.fromEntries(targets!.map((p) => [p.id, p.sun_sign]));

  const rows = guesses.map((g: { targetId: string; guessedSign: string }) => ({
    room_id: roomId,
    guesser_id: guesserId,
    target_id: g.targetId,
    guessed_sign: g.guessedSign,
    is_correct: signMap[g.targetId] === g.guessedSign,
  }));

  // Upsert so re-submissions overwrite
  await supabase.from("guesses").delete().eq("room_id", roomId).eq("guesser_id", guesserId);
  const { error } = await supabase.from("guesses").insert(rows);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
