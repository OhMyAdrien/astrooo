-- Run this in your Supabase SQL editor

-- Rooms
create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  host_id text not null,
  status text not null default 'waiting' check (status in ('waiting', 'guessing', 'revealed')),
  created_at timestamptz default now()
);

-- Players (birth data is never stored — only the computed sun_sign)
create table if not exists players (
  id text primary key,
  room_id uuid not null references rooms(id) on delete cascade,
  name text not null,
  sun_sign text not null,
  is_host boolean not null default false,
  created_at timestamptz default now()
);

-- Guesses
create table if not exists guesses (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  guesser_id text not null references players(id) on delete cascade,
  target_id text not null references players(id) on delete cascade,
  guessed_sign text not null,
  is_correct boolean not null default false,
  created_at timestamptz default now(),
  unique (room_id, guesser_id, target_id)
);

-- Indexes
create index if not exists idx_players_room_id on players(room_id);
create index if not exists idx_guesses_room_id on guesses(room_id);
create index if not exists idx_guesses_guesser on guesses(guesser_id);

-- Row Level Security (public read/write for this demo app)
alter table rooms enable row level security;
alter table players enable row level security;
alter table guesses enable row level security;

create policy "Public rooms" on rooms for all using (true) with check (true);
create policy "Public players" on players for all using (true) with check (true);
create policy "Public guesses" on guesses for all using (true) with check (true);

-- Enable real-time
alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table players;
alter publication supabase_realtime add table guesses;
