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

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  book text not null,
  chapter integer not null,
  group_name text not null,
  order_name text not null,
  person_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_readings_book_chapter on public.readings (book, chapter);
create index if not exists idx_readings_created_at on public.readings (created_at desc);
create index if not exists idx_readings_book_chapter_created_at on public.readings (book, chapter, created_at desc);

alter table public.readings
  drop constraint if exists readings_book_chapter_valid,
  add constraint readings_book_chapter_valid check (public.is_valid_book_chapter(book, chapter)),
  drop constraint if exists readings_group_name_len,
  add constraint readings_group_name_len check (char_length(btrim(group_name)) between 1 and 40),
  drop constraint if exists readings_order_name_len,
  add constraint readings_order_name_len check (char_length(btrim(order_name)) between 1 and 40),
  drop constraint if exists readings_person_name_len,
  add constraint readings_person_name_len check (char_length(btrim(person_name)) between 1 and 40);

create table if not exists public.chapter_stats (
  book text not null,
  chapter integer not null,
  count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (book, chapter)
);

alter table public.chapter_stats
  drop constraint if exists chapter_stats_book_chapter_valid,
  add constraint chapter_stats_book_chapter_valid check (public.is_valid_book_chapter(book, chapter)),
  drop constraint if exists chapter_stats_count_nonnegative,
  add constraint chapter_stats_count_nonnegative check (count >= 0);

create table if not exists public.passages (
  book text not null,
  chapter integer not null,
  content text not null,
  updated_at timestamptz not null default now(),
  primary key (book, chapter)
);

alter table public.passages
  drop constraint if exists passages_book_chapter_valid,
  add constraint passages_book_chapter_valid check (public.is_valid_book_chapter(book, chapter)),
  drop constraint if exists passages_content_len,
  add constraint passages_content_len check (char_length(btrim(content)) between 1 and 200000);

create or replace function public.increment_chapter_stats()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.chapter_stats (book, chapter, count, updated_at)
  values (new.book, new.chapter, 1, now())
  on conflict (book, chapter)
  do update set
    count = public.chapter_stats.count + 1,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists trg_readings_increment_stats on public.readings;

create trigger trg_readings_increment_stats
after insert on public.readings
for each row
execute function public.increment_chapter_stats();
