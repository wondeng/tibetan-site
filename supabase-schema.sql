-- ============================================================
-- Tibetan Language Site: Supabase schema
-- Run this whole file in: Supabase Dashboard > SQL Editor > New query
-- Safe to run on a new project or on top of the original one: it keeps existing lessons.
-- ============================================================

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  level text not null check (level in ('elementary', 'intermediate', 'advanced')),
  semester text not null check (semester in ('fall', 'spring')),
  lesson_number integer not null,
  title text not null,
  description text,
  youtube_url text,
  article_url text,
  published boolean default true
);
-- Which practice deck the lesson links to (ids are in src/data/decks.ts)
alter table lessons add column if not exists deck text;

create table if not exists lesson_files (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  lesson_id uuid references lessons(id) on delete cascade,
  file_name text not null,
  file_path text not null,
  file_type text not null check (file_type in ('pdf', 'audio', 'other')),
  public_url text
);

-- People allowed to add and edit lessons. Only the dashboard can change this list.
create table if not exists editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- One row per signed-in student: their level, review progress and saved words.
create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  level text check (level in ('elementary', 'intermediate', 'advanced')),
  progress jsonb not null default '{}',
  saved jsonb not null default '[]',
  updated_at timestamptz default now()
);

alter table profiles enable row level security;
alter table lessons enable row level security;
alter table lesson_files enable row level security;
alter table editors enable row level security;

create or replace function public.is_editor() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.editors where user_id = (select auth.uid())) $$;

insert into storage.buckets (id, name, public)
values ('lesson-files', 'lesson-files', true)
on conflict do nothing;

-- Remove the original policies. "Admin upload access" let anyone upload files.
drop policy if exists "Public read access" on storage.objects;
drop policy if exists "Admin upload access" on storage.objects;
drop policy if exists "Public can read published lessons" on lessons;
drop policy if exists "Public can read lesson files" on lesson_files;
drop policy if exists "Service role full access to lessons" on lessons;
drop policy if exists "Service role full access to lesson files" on lesson_files;
drop policy if exists "Students manage their own profile" on profiles;
drop policy if exists "Editors manage lessons" on lessons;
drop policy if exists "Editors manage lesson files" on lesson_files;
drop policy if exists "Editors manage stored files" on storage.objects;

create policy "Public can read published lessons" on lessons
  for select using (published = true);
create policy "Public can read lesson files" on lesson_files
  for select using (exists (select 1 from lessons l where l.id = lesson_id and l.published));

create policy "Students manage their own profile" on profiles
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Editors manage lessons" on lessons
  for all to authenticated using (public.is_editor()) with check (public.is_editor());
create policy "Editors manage lesson files" on lesson_files
  for all to authenticated using (public.is_editor()) with check (public.is_editor());
create policy "Editors manage stored files" on storage.objects
  for all to authenticated
  using (bucket_id = 'lesson-files' and public.is_editor())
  with check (bucket_id = 'lesson-files' and public.is_editor());

-- ============================================================
-- Starter lessons, added only if the table is empty
-- ============================================================
insert into lessons (level, semester, lesson_number, title, description, deck)
select * from (values
  ('elementary', 'fall', 1, 'The Tibetan alphabet', 'Introduction to the 30 Tibetan consonants (Uchen script) and their pronunciation.', 'alphabet'),
  ('elementary', 'fall', 2, 'Vowels and stacking', 'The four Tibetan vowel markers, superscribed and subscribed letters, and syllable formation.', 'vowels'),
  ('elementary', 'fall', 3, 'Basic greetings', 'Common greetings and introductions in colloquial Tibetan (Lhasa dialect).', 'greetings'),
  ('elementary', 'spring', 1, 'Everyday verbs', 'High-frequency verbs: to go, to eat, to speak, to want. Conjugation in present and past tenses.', 'verbs'),
  ('intermediate', 'fall', 1, 'Complex verb forms', 'Future and conditional verb conjugations. Honorific and humble verb registers (zhe-sa).', 'honorifics'),
  ('advanced', 'fall', 1, 'Classical Tibetan grammar', 'Introduction to chöke (literary Tibetan). Key differences from colloquial.', null),
  ('advanced', 'fall', 2, 'Reading: "Broken Wings"', 'Tibetan translation of Kahlil Gibran''s "Broken Wings" (གཤོག་པ་རལ་བ།). Close reading of opening chapters.', null)
) as seed
where not exists (select 1 from lessons);

-- ============================================================
-- LAST STEP: make the professor an editor
-- 1. Authentication > Users > Add user: enter their email and a password.
-- 2. Put that email below, then run just this statement:
--
--   insert into editors select id from auth.users where email = 'PROFESSOR_EMAIL';
-- ============================================================
