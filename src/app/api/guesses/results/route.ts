import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId");
  if (!roomId) return NextResponse.json({ error: "Missing roomId" }, { status: 400 });

  const supabase = await createClient();

  const { data: room } = await supabase.from("rooms").select("status").eq("id", roomId).single();
  if (room?.status !== "revealed") {
    return NextResponse.json({ error: "Room not yet revealed" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("guesses")
    .select("guesser_id, target_id, guessed_sign, is_correct")
    .eq("room_id", roomId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ guesses: data });
}
