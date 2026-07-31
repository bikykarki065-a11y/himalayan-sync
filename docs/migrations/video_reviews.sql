-- Video Reviews (Admin > Video Reviews, public /company/video-reviews)
create table if not exists public.video_reviews (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_name text,
  destination text,
  description text,
  video_url text not null,
  thumbnail_url text,
  rating numeric,
  allow_fullscreen boolean not null default true,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Columns added after the first release (safe to re-run)
alter table public.video_reviews add column if not exists destination text;
alter table public.video_reviews add column if not exists thumbnail_url text;
alter table public.video_reviews add column if not exists rating numeric;

grant select on public.video_reviews to anon;
grant select, insert, update, delete on public.video_reviews to authenticated;
grant all on public.video_reviews to service_role;

alter table public.video_reviews enable row level security;

drop policy if exists "Public can read visible video reviews" on public.video_reviews;
create policy "Public can read visible video reviews"
  on public.video_reviews for select
  to anon, authenticated
  using (is_visible = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage video reviews" on public.video_reviews;
create policy "Authenticated can manage video reviews"
  on public.video_reviews for all
  to authenticated
  using (true) with check (true);

-- 5-photo hero grid for trek cards
alter table public.adventures add column if not exists gallery_images jsonb default '[]'::jsonb;
