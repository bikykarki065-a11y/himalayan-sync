-- Representatives table for the "Speak with our representative" footer section
create table if not exists public.representatives (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  whatsapp_number text,
  photo_url text,
  region text default 'Nepal',
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.representatives enable row level security;

drop policy if exists "Allow public read representatives" on public.representatives;
create policy "Allow public read representatives"
  on public.representatives for select using (true);

drop policy if exists "Allow admin manage representatives" on public.representatives;
create policy "Allow admin manage representatives"
  on public.representatives for all to authenticated using (true) with check (true);
