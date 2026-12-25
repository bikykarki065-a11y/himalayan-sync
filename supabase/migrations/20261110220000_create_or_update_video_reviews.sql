-- Migration: Create and align video_reviews table
create table if not exists public.video_reviews (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  client_name text not null default 'Adventurer',
  destination text not null default 'Himalayas, Nepal',
  video_url text not null,
  youtube_id text not null default '',
  thumbnail_url text,
  description text,
  rating integer default 5 check (rating >= 1 and rating <= 5),
  is_fullscreen boolean default true,
  allow_fullscreen boolean default true,
  is_visible boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Ensure all required columns exist even if the table already existed previously
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'destination') then
    alter table public.video_reviews add column destination text not null default 'Himalayas, Nepal';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'youtube_id') then
    alter table public.video_reviews add column youtube_id text not null default '';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'thumbnail_url') then
    alter table public.video_reviews add column thumbnail_url text;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'rating') then
    alter table public.video_reviews add column rating integer default 5 check (rating >= 1 and rating <= 5);
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'is_fullscreen') then
    alter table public.video_reviews add column is_fullscreen boolean default true;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'allow_fullscreen') then
    alter table public.video_reviews add column allow_fullscreen boolean default true;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'video_reviews' and column_name = 'is_visible') then
    alter table public.video_reviews add column is_visible boolean default true;
  end if;
end $$;

-- Enable Row Level Security
alter table public.video_reviews enable row level security;

-- Public read access policy for visible reviews
drop policy if exists "Public can view visible video reviews" on public.video_reviews;
create policy "Public can view visible video reviews"
  on public.video_reviews for select
  using (is_visible = true);

-- Authenticated admin access policy
drop policy if exists "Admins can manage video reviews" on public.video_reviews;
create policy "Admins can manage video reviews"
  on public.video_reviews for all
  using (auth.role() = 'authenticated');
