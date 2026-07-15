-- ==========================================================
-- HAUSHALTS-QUEST — Datenbank-Setup für Supabase
-- Im Supabase Dashboard unter "SQL Editor" komplett einfügen und ausführen.
-- ==========================================================

-- Charaktere (genau 2 Slots: 1 und 2)
create table if not exists characters (
  id uuid primary key default gen_random_uuid(),
  slot int unique not null check (slot in (1,2)),
  gamertag text not null,
  avatar_url text,
  created_at timestamptz default now()
);

-- Aufgaben (Basis + Sonderfälle) mit Punktwert
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  points int not null check (points > 0),
  is_custom boolean not null default false,
  created_at timestamptz default now()
);

-- Log jeder erledigten Aufgabe (Grundlage für Punktestand & Zeitstrahl)
create table if not exists completions (
  id uuid primary key default gen_random_uuid(),
  character_id uuid references characters(id) on delete cascade,
  task_id uuid references tasks(id) on delete set null,
  task_name text not null,
  points int not null,
  completed_at timestamptz default now()
);

-- Bereits ausgezahlte/eingelöste Meilenstein-Belohnungen
create table if not exists milestones_claimed (
  id uuid primary key default gen_random_uuid(),
  character_id uuid references characters(id) on delete cascade,
  milestone int not null,
  year int not null,
  claimed_at timestamptz default now(),
  unique (character_id, milestone, year)
);

-- Einkaufsliste
create table if not exists shopping_items (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  is_checked boolean not null default false,
  created_at timestamptz default now()
);

-- Reminder
create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  due_date date,
  is_done boolean not null default false,
  created_at timestamptz default now()
);

-- Kalender-Termine
create table if not exists calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  notes text,
  created_at timestamptz default now()
);

-- ---------------- Basis-Aufgaben vorbefüllen ----------------
insert into tasks (name, points, is_custom) values
  ('Spülmaschine ausräumen', 1, false),
  ('Spülmaschine einräumen', 1, false),
  ('Müll rausbringen', 1, false),
  ('Staub wischen', 1, false),
  ('Bett beziehen', 2, false),
  ('Staubsaugen', 2, false),
  ('Boden wischen', 2, false),
  ('Wäsche waschen', 2, false),
  ('Wäsche aufhängen/trocknen', 1, false),
  ('Wäsche zusammenlegen', 1, false),
  ('Bügeln', 2, false),
  ('Kochen', 2, false),
  ('Einkaufen', 2, false),
  ('Bad putzen', 3, false),
  ('Fenster putzen', 3, false),
  ('Große Hauswoche', 5, false)
on conflict do nothing;

-- ---------------- Row Level Security ----------------
-- Für den privaten Gebrauch zu zweit reicht ein offener Zugriff über den
-- anon-Key. Falls du die App öffentlich zugänglich machst, solltest du
-- die Policies enger fassen (z.B. mit Supabase Auth).
alter table characters enable row level security;
alter table tasks enable row level security;
alter table completions enable row level security;
alter table milestones_claimed enable row level security;
alter table shopping_items enable row level security;
alter table reminders enable row level security;
alter table calendar_events enable row level security;

create policy "allow all - characters" on characters for all using (true) with check (true);
create policy "allow all - tasks" on tasks for all using (true) with check (true);
create policy "allow all - completions" on completions for all using (true) with check (true);
create policy "allow all - milestones_claimed" on milestones_claimed for all using (true) with check (true);
create policy "allow all - shopping_items" on shopping_items for all using (true) with check (true);
create policy "allow all - reminders" on reminders for all using (true) with check (true);
create policy "allow all - calendar_events" on calendar_events for all using (true) with check (true);

-- ---------------- Storage Bucket für Profilbilder ----------------
-- Lässt sich auch bequem im Dashboard unter "Storage" anlegen:
-- Name: avatars, Public bucket: JA
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatar public read" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatar public upload" on storage.objects
  for insert with check (bucket_id = 'avatars');

create policy "avatar public update" on storage.objects
  for update using (bucket_id = 'avatars');
