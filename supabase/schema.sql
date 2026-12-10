-- Luhmea Supabase schema (matches the app's data model exactly)
-- Run this whole file once in: Supabase Dashboard > SQL Editor > New query > Run.
-- It is safe to re-run. WARNING: it drops/recreates the tables below (including
-- any older tables with the same names from a previous schema version).

drop table if exists public.user_state cascade;
drop table if exists public.reports cascade;
drop table if exists public.comments cascade;
drop table if exists public.recipes cascade;
drop table if exists public.categories cascade;
drop table if exists public.profiles cascade;
drop table if exists public.user_achievements cascade;
drop table if exists public.achievements cascade;
drop table if exists public.completed_recipes cascade;
drop table if exists public.saved_recipes cascade;
drop table if exists public.recipe_likes cascade;
drop table if exists public.recipe_ratings cascade;
drop table if exists public.recipe_images cascade;
drop table if exists public.recipe_steps cascade;
drop table if exists public.recipe_ingredients cascade;
drop table if exists public.followers cascade;
drop table if exists public.user_profiles cascade;
drop table if exists public.recipe_categories cascade;
drop table if exists public.users cascade;

-- Helper: is the caller the Luhmea admin?
create or replace function public.is_luhmea_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'kareumdevsupport@gmail.com'
$$;

-- ---------- profiles (one per auth user) ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  display_name text,
  email text,
  role text not null default 'creator',
  data jsonb not null default '{}'::jsonb,   -- avatar, bio, specialties, followers, following, ...
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- categories ----------
create table public.categories (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

-- ---------- recipes ----------
create table public.recipes (
  id text primary key,
  author_id text,
  title text,
  category_id text,
  is_official boolean not null default false,
  data jsonb not null,                        -- full recipe object (ingredients, steps, 3D config, likes ...)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- comments ----------
create table public.comments (
  id text primary key,
  recipe_id text,
  user_id text,
  data jsonb not null,
  created_at timestamptz not null default now()
);

-- ---------- reports ----------
create table public.reports (
  id text primary key,
  reporter_id text,
  data jsonb not null,
  created_at timestamptz not null default now()
);

-- ---------- per-user progress (saved, viewed, completed, ratings) ----------
create table public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  saved jsonb not null default '[]'::jsonb,
  viewed jsonb not null default '[]'::jsonb,
  completed jsonb not null default '[]'::jsonb,
  ratings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.profiles   enable row level security;
alter table public.categories enable row level security;
alter table public.recipes    enable row level security;
alter table public.comments   enable row level security;
alter table public.reports    enable row level security;
alter table public.user_state enable row level security;

-- profiles
create policy "profiles readable" on public.profiles for select using (true);
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id or public.is_luhmea_admin());

-- categories
create policy "categories readable" on public.categories for select using (true);
create policy "categories write signed-in" on public.categories for insert with check (auth.uid() is not null);
create policy "categories update admin" on public.categories for update using (public.is_luhmea_admin());
create policy "categories delete admin" on public.categories for delete using (public.is_luhmea_admin());

-- recipes
create policy "recipes readable" on public.recipes for select using (true);
create policy "recipes insert own" on public.recipes for insert
  with check (author_id = auth.uid()::text or public.is_luhmea_admin());
create policy "recipes update own" on public.recipes for update
  using (author_id = auth.uid()::text or public.is_luhmea_admin());
create policy "recipes delete own" on public.recipes for delete
  using (author_id = auth.uid()::text or public.is_luhmea_admin());

-- comments
create policy "comments readable" on public.comments for select using (true);
create policy "comments insert own" on public.comments for insert
  with check (user_id = auth.uid()::text or public.is_luhmea_admin());
create policy "comments update own/admin" on public.comments for update
  using (user_id = auth.uid()::text or public.is_luhmea_admin());
create policy "comments delete own/admin" on public.comments for delete
  using (user_id = auth.uid()::text or public.is_luhmea_admin());

-- reports (anyone signed in can file; only admin reads/updates)
create policy "reports insert signed-in" on public.reports for insert with check (auth.uid() is not null);
create policy "reports read own/admin" on public.reports for select
  using (reporter_id = auth.uid()::text or public.is_luhmea_admin());
create policy "reports update admin" on public.reports for update using (public.is_luhmea_admin());

-- user_state (private)
create policy "state read own" on public.user_state for select using (auth.uid() = user_id);
create policy "state insert own" on public.user_state for insert with check (auth.uid() = user_id);
create policy "state update own" on public.user_state for update using (auth.uid() = user_id);

-- ---------- Auto-create a profile whenever someone signs up ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name, email, role, data)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'displayName', split_part(new.email, '@', 1)),
    new.email,
    case when new.email = 'kareumdevsupport@gmail.com' then 'admin' else 'creator' end,
    jsonb_build_object(
      'bio', coalesce(new.raw_user_meta_data ->> 'bio', 'Home cook exploring Luhmea.'),
      'specialties', coalesce(new.raw_user_meta_data -> 'specialties', '["Beginner cook"]'::jsonb),
      'followers', '[]'::jsonb,
      'following', '["user-luhmea-official"]'::jsonb
    )
  )
  on conflict (id) do nothing;
  insert into public.user_state (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Back-fill profiles for users that already signed up
insert into public.profiles (id, username, display_name, email, role, data)
select u.id,
       coalesce(u.raw_user_meta_data ->> 'username', split_part(u.email, '@', 1)),
       coalesce(u.raw_user_meta_data ->> 'displayName', split_part(u.email, '@', 1)),
       u.email,
       case when u.email = 'kareumdevsupport@gmail.com' then 'admin' else 'creator' end,
       jsonb_build_object('bio', 'Home cook exploring Luhmea.', 'specialties', '["Beginner cook"]'::jsonb,
                          'followers', '[]'::jsonb, 'following', '["user-luhmea-official"]'::jsonb)
from auth.users u
on conflict (id) do nothing;

insert into public.user_state (user_id) select id from auth.users on conflict do nothing;
