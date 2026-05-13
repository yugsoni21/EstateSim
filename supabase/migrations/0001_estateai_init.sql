-- EstateAI Growth Platform schema + RLS

create extension if not exists "pgcrypto";

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  company_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Properties
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  address text,
  city text,
  province text,
  country text,
  price numeric,
  bedrooms int,
  bathrooms int,
  square_feet int,
  property_type text,
  description text,
  status text default 'draft',
  created_at timestamptz not null default now()
);

create index if not exists properties_user_id_idx on public.properties(user_id);

alter table public.properties enable row level security;

create policy "properties_select_own"
on public.properties
for select
using (auth.uid() = user_id);

create policy "properties_insert_own"
on public.properties
for insert
with check (auth.uid() = user_id);

create policy "properties_update_own"
on public.properties
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "properties_delete_own"
on public.properties
for delete
using (auth.uid() = user_id);

-- Property images
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  image_url text not null,
  image_type text,
  created_at timestamptz not null default now()
);

create index if not exists property_images_property_id_idx on public.property_images(property_id);

alter table public.property_images enable row level security;

create policy "property_images_select_own"
on public.property_images
for select
using (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.user_id = auth.uid()
  )
);

create policy "property_images_insert_own"
on public.property_images
for insert
with check (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.user_id = auth.uid()
  )
);

create policy "property_images_delete_own"
on public.property_images
for delete
using (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.user_id = auth.uid()
  )
);

-- Marketing packs
create table if not exists public.marketing_packs (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  instagram_caption text,
  reel_script text,
  youtube_script text,
  facebook_ad text,
  email_campaign text,
  luxury_listing_description text,
  created_at timestamptz not null default now()
);

create index if not exists marketing_packs_property_id_idx on public.marketing_packs(property_id);

alter table public.marketing_packs enable row level security;

create policy "marketing_packs_select_own"
on public.marketing_packs
for select
using (
  exists (
    select 1 from public.properties p
    where p.id = marketing_packs.property_id
      and p.user_id = auth.uid()
  )
);

create policy "marketing_packs_insert_own"
on public.marketing_packs
for insert
with check (
  exists (
    select 1 from public.properties p
    where p.id = marketing_packs.property_id
      and p.user_id = auth.uid()
  )
);

-- Staging results
create table if not exists public.staging_results (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  original_image_url text not null,
  staged_image_url text not null,
  style text,
  prompt text,
  created_at timestamptz not null default now()
);

create index if not exists staging_results_property_id_idx on public.staging_results(property_id);

alter table public.staging_results enable row level security;

create policy "staging_results_select_own"
on public.staging_results
for select
using (
  exists (
    select 1 from public.properties p
    where p.id = staging_results.property_id
      and p.user_id = auth.uid()
  )
);

create policy "staging_results_insert_own"
on public.staging_results
for insert
with check (
  exists (
    select 1 from public.properties p
    where p.id = staging_results.property_id
      and p.user_id = auth.uid()
  )
);

-- Buyer profiles
create table if not exists public.buyer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  budget_min numeric,
  budget_max numeric,
  preferred_city text,
  bedrooms int,
  bathrooms int,
  property_type text,
  lifestyle_preferences text,
  created_at timestamptz not null default now()
);

create index if not exists buyer_profiles_user_id_idx on public.buyer_profiles(user_id);

alter table public.buyer_profiles enable row level security;

create policy "buyer_profiles_select_own"
on public.buyer_profiles
for select
using (auth.uid() = user_id);

create policy "buyer_profiles_insert_own"
on public.buyer_profiles
for insert
with check (auth.uid() = user_id);

create policy "buyer_profiles_update_own"
on public.buyer_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "buyer_profiles_delete_own"
on public.buyer_profiles
for delete
using (auth.uid() = user_id);

-- Recommendations
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  buyer_profile_id uuid not null references public.buyer_profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  match_score int,
  explanation text,
  created_at timestamptz not null default now()
);

create index if not exists recommendations_buyer_profile_id_idx on public.recommendations(buyer_profile_id);
create index if not exists recommendations_property_id_idx on public.recommendations(property_id);

alter table public.recommendations enable row level security;

create policy "recommendations_select_own"
on public.recommendations
for select
using (
  exists (
    select 1 from public.buyer_profiles bp
    where bp.id = recommendations.buyer_profile_id
      and bp.user_id = auth.uid()
  )
);

create policy "recommendations_insert_own"
on public.recommendations
for insert
with check (
  exists (
    select 1 from public.buyer_profiles bp
    where bp.id = recommendations.buyer_profile_id
      and bp.user_id = auth.uid()
  )
  and
  exists (
    select 1 from public.properties p
    where p.id = recommendations.property_id
      and p.user_id = auth.uid()
  )
);

-- Automatically create profile row on signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), null)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

