create extension if not exists pgcrypto;

create or replace function public.is_valid_book_chapter(p_book text, p_chapter integer)
returns boolean
language sql
immutable
as $$
  select case
    when p_book = 'mat' then p_chapter between 1 and 28
    when p_book = 'mrk' then p_chapter between 1 and 16
    when p_book = 'luk' then p_chapter between 1 and 24
    when p_book = 'jhn' then p_chapter between 1 and 21
    when p_book = 'act' then p_chapter between 1 and 28
    else false
  end;
$$;

create table if not exists public.passages (
  book text not null,
  chapter integer not null,
  content text,
  updated_at timestamptz not null default now()
);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  book text not null,
  chapter integer not null,
  group_name text not null,
  order_name text not null,
  person_name text not null,
  created_at timestamptz not null default now()
);

alter table public.passages
  alter column updated_at set default now(),
  alter column content drop not null;

alter table public.passages
  drop constraint if exists passages_book_chapter_valid,
  add constraint passages_book_chapter_valid check (public.is_valid_book_chapter(book, chapter));

alter table public.readings
  drop constraint if exists readings_book_chapter_valid,
  add constraint readings_book_chapter_valid check (public.is_valid_book_chapter(book, chapter)),
  drop constraint if exists readings_group_name_len,
  add constraint readings_group_name_len check (char_length(btrim(group_name)) between 1 and 80),
  drop constraint if exists readings_order_name_len,
  add constraint readings_order_name_len check (char_length(btrim(order_name)) between 1 and 80),
  drop constraint if exists readings_person_name_len,
  add constraint readings_person_name_len check (char_length(btrim(person_name)) between 1 and 80);

create unique index if not exists idx_passages_book_chapter_unique
  on public.passages (book, chapter);

create unique index if not exists idx_readings_dedup_unique
  on public.readings (book, chapter, group_name, order_name, person_name);

create index if not exists idx_readings_book_chapter
  on public.readings (book, chapter);

create index if not exists idx_readings_created_at
  on public.readings (created_at desc);

drop trigger if exists trg_readings_increment_stats on public.readings;
drop function if exists public.increment_chapter_stats();
drop table if exists public.chapter_stats;

alter table public.passages disable row level security;
alter table public.readings disable row level security;
