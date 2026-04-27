import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { nanoid } from "nanoid";

export async function POST() {
  const supabase = await createClient();
  const code = nanoid(6).toUpperCase();
  const hostId = nanoid();

  const { data, error } = await supabase
    .from("rooms")
    .insert({ code, host_id: hostId, status: "waiting" })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ room: data, hostId });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select()
    .eq("code", code)
    .single();

  if (error) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  return NextResponse.json({ room: data });
}
