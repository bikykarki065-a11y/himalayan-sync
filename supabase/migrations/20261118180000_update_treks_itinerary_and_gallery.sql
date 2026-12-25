-- Migration: Add gallery, itinerary, day_summaries, and overview_text to adventures and create treks table

-- 1. Ensure adventures table supports custom gallery, dual itinerary, and overview_text
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'adventures' and column_name = 'gallery') then
    alter table public.adventures add column gallery jsonb default '[]'::jsonb;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'adventures' and column_name = 'itinerary') then
    alter table public.adventures add column itinerary jsonb default '[]'::jsonb;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'adventures' and column_name = 'day_summaries') then
    alter table public.adventures add column day_summaries jsonb default '[]'::jsonb;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'adventures' and column_name = 'overview_text') then
    alter table public.adventures add column overview_text text default '';
  end if;
end $$;

-- 2. Create dedicated treks table for decoupled trek itinerary, gallery, and overview management
create table if not exists public.treks (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  overview_text text default '',
  gallery jsonb default '[]'::jsonb, -- array of { id?: string, url: string, caption: string }
  itinerary jsonb default '[]'::jsonb, -- array of { id?: string, day: number, title: string, altitude: string, duration: string, distance: string, description: string }
  day_summaries jsonb default '[]'::jsonb, -- array of { day: number, title: string, altitude: string }
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Ensure column exists if table was already created
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'treks' and column_name = 'overview_text') then
    alter table public.treks add column overview_text text default '';
  end if;
end $$;

-- Enable RLS and policies
alter table public.treks enable row level security;

drop policy if exists "Public can view treks" on public.treks;
create policy "Public can view treks"
  on public.treks for select
  using (true);

drop policy if exists "Admins can manage treks" on public.treks;
create policy "Admins can manage treks"
  on public.treks for all
  using (auth.role() = 'authenticated');
