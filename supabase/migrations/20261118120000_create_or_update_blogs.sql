-- Migration: Create and configure blogs table with RLS policies

create table if not exists public.blogs (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  category text not null,
  excerpt text not null,
  content text not null, -- supports markdown or rich text HTML
  cover_image text, -- URL for article header/card image
  read_time text default '5 min read',
  author text default 'Himalayan Sync Team',
  is_published boolean default true,
  published_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Ensure all columns exist if the table was partially created
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'blogs' and column_name = 'cover_image') then
    alter table public.blogs add column cover_image text;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'blogs' and column_name = 'read_time') then
    alter table public.blogs add column read_time text default '5 min read';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'blogs' and column_name = 'author') then
    alter table public.blogs add column author text default 'Himalayan Sync Team';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'blogs' and column_name = 'is_published') then
    alter table public.blogs add column is_published boolean default true;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'blogs' and column_name = 'published_at') then
    alter table public.blogs add column published_at timestamp with time zone default timezone('utc'::text, now());
  end if;
end $$;

-- Enable Row Level Security
alter table public.blogs enable row level security;

-- Public can view published blogs
drop policy if exists "Public can view published blogs" on public.blogs;
create policy "Public can view published blogs"
  on public.blogs for select
  using (is_published = true);

-- Admins can manage blogs
drop policy if exists "Admins can manage blogs" on public.blogs;
create policy "Admins can manage blogs"
  on public.blogs for all
  using (auth.role() = 'authenticated');
