-- ============================================================================
-- OmniPost (Multi-Account Social Media Command Center)
-- Initial Supabase PostgreSQL Migration
-- ============================================================================

-- Enable pgcrypto for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'starter', 'pro')),
  max_accounts int not null default 2,
  subscription_status text not null default 'active',
  billing_customer_id text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile row on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, plan_tier, max_accounts, subscription_status)
  values (new.id, coalesce(new.email, ''), 'free', 2, 'active')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. SOCIAL ACCOUNTS
-- ----------------------------------------------------------------------------
create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'youtube', 'x', 'facebook')),
  provider_account_id text not null unique,
  account_name text not null,
  account_handle text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_social_accounts_user_id on public.social_accounts(user_id);

alter table public.social_accounts enable row level security;

create policy "Users can view their own social accounts"
  on public.social_accounts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own social accounts"
  on public.social_accounts for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own social accounts"
  on public.social_accounts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own social accounts"
  on public.social_accounts for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. OAUTH STATES (Short-lived one-time nonces for OAuth callback verification)
-- ----------------------------------------------------------------------------
create table if not exists public.oauth_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  state_token text not null unique,
  platform text not null check (platform in ('instagram', 'youtube', 'x', 'facebook')),
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  created_at timestamptz not null default now()
);

create index if not exists idx_oauth_states_token on public.oauth_states(state_token);

alter table public.oauth_states enable row level security;

-- Only service_role / backend routes should manage oauth_states,
-- but allow users to read/delete their own if needed.
create policy "Users can manage their own oauth states"
  on public.oauth_states for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. POSTS
-- ----------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  youtube_title text,
  media_urls jsonb not null default '[]'::jsonb,
  media_type text not null default 'text' check (media_type in ('text', 'image', 'video')),
  target_account_ids uuid[] not null default '{}',
  scheduled_for timestamptz,
  status text not null default 'draft' check (
    status in ('draft', 'scheduled', 'publishing', 'published', 'partial_failed', 'failed')
  ),
  results jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_user_id on public.posts(user_id);
create index if not exists idx_posts_status on public.posts(status);

alter table public.posts enable row level security;

create policy "Users can view their own posts"
  on public.posts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own posts"
  on public.posts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. STORAGE BUCKET: post-media (Public read, authenticated user upload/delete)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('post-media', 'post-media', true)
on conflict (id) do nothing;

create policy "Public read access for post-media"
  on storage.objects for select
  using (bucket_id = 'post-media');

create policy "Authenticated users can upload to their own folder in post-media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own files in post-media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
