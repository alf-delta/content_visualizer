-- ============================================================
-- Migration 002: Row Level Security
-- ============================================================

-- ── Enable RLS on all tables ─────────────────────────────────

alter table public.profiles      enable row level security;
alter table public.designers     enable row level security;
alter table public.assets        enable row level security;
alter table public.reactions     enable row level security;
alter table public.comments      enable row level security;
alter table public.notifications enable row level security;

-- ── Helper: current user role ────────────────────────────────

create or replace function public.my_role()
returns user_role
language sql stable
security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ── PROFILES ─────────────────────────────────────────────────

-- Anyone authenticated can read all profiles (avatars, names)
create policy "profiles: authenticated can read"
  on public.profiles for select
  to authenticated
  using (true);

-- Users can update only their own profile
create policy "profiles: owner can update"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ── DESIGNERS ────────────────────────────────────────────────

create policy "designers: authenticated can read"
  on public.designers for select
  to authenticated
  using (true);

create policy "designers: admin can insert"
  on public.designers for insert
  to authenticated
  with check (public.my_role() = 'admin');

create policy "designers: admin can update"
  on public.designers for update
  to authenticated
  using (public.my_role() = 'admin');

create policy "designers: admin can delete"
  on public.designers for delete
  to authenticated
  using (public.my_role() = 'admin');

-- ── ASSETS ───────────────────────────────────────────────────

create policy "assets: authenticated can read non-archived"
  on public.assets for select
  to authenticated
  using (archived = false);

create policy "assets: designer/admin can insert"
  on public.assets for insert
  to authenticated
  with check (public.my_role() in ('designer', 'admin'));

-- Designers can update their own assets; admins can update any
create policy "assets: owner or admin can update"
  on public.assets for update
  to authenticated
  using (
    public.my_role() = 'admin'
    or (
      public.my_role() = 'designer'
      and designer_id in (
        select id from public.designers where profile_id = auth.uid()
      )
    )
  );

-- No hard deletes — use archived = true (update policy covers this)

-- ── REACTIONS ────────────────────────────────────────────────

create policy "reactions: authenticated can read"
  on public.reactions for select
  to authenticated
  using (true);

create policy "reactions: authenticated can upsert own"
  on public.reactions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "reactions: owner can update"
  on public.reactions for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "reactions: owner can delete"
  on public.reactions for delete
  to authenticated
  using (user_id = auth.uid());

-- ── COMMENTS ─────────────────────────────────────────────────

create policy "comments: authenticated can read"
  on public.comments for select
  to authenticated
  using (true);

create policy "comments: authenticated can insert"
  on public.comments for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "comments: owner can update"
  on public.comments for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "comments: owner or admin can delete"
  on public.comments for delete
  to authenticated
  using (user_id = auth.uid() or public.my_role() = 'admin');

-- ── NOTIFICATIONS ────────────────────────────────────────────

create policy "notifications: owner can read"
  on public.notifications for select
  to authenticated
  using (user_id = auth.uid());

create policy "notifications: owner can update (mark read)"
  on public.notifications for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Inserts done by DB triggers / Edge Functions only (service role)
