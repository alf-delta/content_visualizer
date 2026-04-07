-- ============================================================
-- Design Review Board — Horizons Getaways
-- Migration 001: Core schema
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ── ENUMS ────────────────────────────────────────────────────

create type user_role   as enum ('admin', 'designer', 'reviewer');
create type asset_type  as enum ('banner', 'post', 'story', 'other');
create type reaction_type as enum ('like', 'dislike');

-- ── PROFILES ─────────────────────────────────────────────────
-- Extends Supabase Auth users (auth.users)

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null,
  display_name  text not null default '',
  avatar_url    text,
  role          user_role not null default 'reviewer',
  created_at    timestamptz not null default now()
);

comment on table public.profiles is
  'Extended user profile, one row per auth.users entry.';

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── DESIGNERS ────────────────────────────────────────────────
-- Display entries in the sidebar (can differ from auth profiles)

create table public.designers (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid references public.profiles (id) on delete set null,
  name        text not null,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

comment on table public.designers is
  'Designer entries shown in the left sidebar.';

-- ── ASSETS ───────────────────────────────────────────────────

create table public.assets (
  id                  uuid primary key default gen_random_uuid(),
  designer_id         uuid not null references public.designers (id) on delete cascade,
  title               text not null,
  description         text,
  type                asset_type not null default 'other',
  gdrive_file_id      text not null,
  gdrive_thumbnail_url text,
  gdrive_full_url     text,
  width               integer,
  height              integer,
  archived            boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

comment on table public.assets is
  'Design files — metadata only, binaries live in Google Drive.';

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger assets_updated_at
  before update on public.assets
  for each row execute procedure public.set_updated_at();

-- Index for designer feed
create index assets_designer_id_created_at_idx
  on public.assets (designer_id, created_at desc)
  where archived = false;

-- ── REACTIONS ────────────────────────────────────────────────

create table public.reactions (
  id         uuid primary key default gen_random_uuid(),
  asset_id   uuid not null references public.assets (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       reaction_type not null,
  created_at timestamptz not null default now(),

  constraint reactions_asset_user_unique unique (asset_id, user_id)
);

comment on table public.reactions is
  'One reaction per user per asset. UNIQUE enforced at DB level.';

create index reactions_asset_id_idx on public.reactions (asset_id);

-- ── COMMENTS ─────────────────────────────────────────────────

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  asset_id   uuid not null references public.assets (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.comments is
  'Free-text comments on assets, supports edit/delete by owner.';

create trigger comments_updated_at
  before update on public.comments
  for each row execute procedure public.set_updated_at();

create index comments_asset_id_created_at_idx
  on public.comments (asset_id, created_at asc);

-- ── NOTIFICATIONS ────────────────────────────────────────────

create type notification_type as enum ('new_comment', 'new_asset');

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       notification_type not null,
  asset_id   uuid references public.assets (id) on delete cascade,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_id_read_idx
  on public.notifications (user_id, read, created_at desc);

-- ── VIEWS ────────────────────────────────────────────────────

-- Asset list with reaction counts (avoids N+1 on the client)
create or replace view public.assets_with_counts as
select
  a.*,
  d.name        as designer_name,
  d.avatar_url  as designer_avatar_url,
  coalesce(r.likes,    0) as likes,
  coalesce(r.dislikes, 0) as dislikes,
  coalesce(c.count,    0) as comment_count
from public.assets a
join public.designers d on d.id = a.designer_id
left join (
  select
    asset_id,
    count(*) filter (where type = 'like')    as likes,
    count(*) filter (where type = 'dislike') as dislikes
  from public.reactions
  group by asset_id
) r on r.asset_id = a.id
left join (
  select asset_id, count(*) as count
  from public.comments
  group by asset_id
) c on c.asset_id = a.id
where a.archived = false;

comment on view public.assets_with_counts is
  'Assets enriched with designer info, like/dislike counts, and comment count.';
