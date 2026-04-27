import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseBirthDate, calculateSunSign } from "@/lib/astrology";
import { nanoid } from "nanoid";

export async function POST(request: Request) {
  const body = await request.json();
  const { roomId, name, birthDate, birthMonth, birthDay, sunSign, isHost } = body;

  let resolvedSign = sunSign;

  if (!resolvedSign && birthDate) {
    resolvedSign = parseBirthDate(birthDate);
  } else if (!resolvedSign && birthMonth && birthDay) {
    resolvedSign = calculateSunSign(parseInt(birthMonth), parseInt(birthDay));
  }

  if (!resolvedSign) {
    return NextResponse.json({ error: "Could not determine sun sign" }, { status: 400 });
  }

  const supabase = await createClient();
  const playerId = nanoid();

  const { data, error } = await supabase
    .from("players")
    .insert({
      id: playerId,
      room_id: roomId,
      name,
      sun_sign: resolvedSign,
      is_host: isHost ?? false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ player: data });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId");
  if (!roomId) return NextResponse.json({ error: "Missing roomId" }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("players")
    .select("id, name, is_host, created_at")
    .eq("room_id", roomId)
    .order("created_at");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ players: data });
}
