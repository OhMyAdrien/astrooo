import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { roomId, hostId } = body;

  const supabase = await createClient();

  const { data: room, error: rErr } = await supabase
    .from("rooms")
    .select()
    .eq("id", roomId)
    .single();

  if (rErr || !room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (room.host_id !== hostId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { error } = await supabase
    .from("rooms")
    .update({ status: "revealed" })
    .eq("id", roomId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const { roomId, hostId } = body;

  const supabase = await createClient();

  const { data: room, error: rErr } = await supabase
    .from("rooms")
    .select()
    .eq("id", roomId)
    .single();

  if (rErr || !room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (room.host_id !== hostId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { error } = await supabase
    .from("rooms")
    .update({ status: "guessing" })
    .eq("id", roomId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
