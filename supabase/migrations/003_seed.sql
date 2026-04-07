-- ============================================================
-- Migration 003: Seed data for development/testing
-- Run AFTER creating real auth users via Supabase dashboard,
-- then update the UUIDs below to match.
-- ============================================================

-- ── Placeholder UUIDs (replace with real auth.users IDs) ────
-- Pavel  → 00000000-0000-0000-0000-000000000001
-- Sasha  → 00000000-0000-0000-0000-000000000002
-- Eva    → 00000000-0000-0000-0000-000000000003

-- ── Profiles (roles) ─────────────────────────────────────────
-- After Google OAuth, profiles are auto-created by the trigger.
-- Use this to SET ROLES on existing profiles:

/*
update public.profiles set role = 'admin'    where email = 'pavel@horizonsgetaways.com';
update public.profiles set role = 'designer' where email = 'sasha@horizonsgetaways.com';
update public.profiles set role = 'reviewer' where email = 'eva@horizonsgetaways.com';
update public.profiles set role = 'reviewer' where email = 'alika@horizonsgetaways.com';
update public.profiles set role = 'reviewer' where email = 'diana@horizonsgetaways.com';
update public.profiles set role = 'reviewer' where email = 'igor@horizonsgetaways.com';
update public.profiles set role = 'reviewer' where email = 'rustam@horizonsgetaways.com';
*/

-- ── Designers (sidebar entries) ──────────────────────────────
insert into public.designers (id, name) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Sasha'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'Igor'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'Eva'),
  ('aaaaaaaa-0000-0000-0000-000000000004', 'Alika'),
  ('aaaaaaaa-0000-0000-0000-000000000005', 'Diana')
on conflict (id) do nothing;

-- ── Mock assets (point at real Drive files later) ────────────
insert into public.assets (id, designer_id, title, type, gdrive_file_id, gdrive_thumbnail_url) values
  (
    'bbbbbbbb-0000-0000-0000-000000000001',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Summer Campaign Banner',
    'banner',
    'REPLACE_WITH_DRIVE_FILE_ID',
    null
  ),
  (
    'bbbbbbbb-0000-0000-0000-000000000002',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Bali Package Post',
    'post',
    'REPLACE_WITH_DRIVE_FILE_ID',
    null
  ),
  (
    'bbbbbbbb-0000-0000-0000-000000000003',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'IG Story October',
    'story',
    'REPLACE_WITH_DRIVE_FILE_ID',
    null
  )
on conflict (id) do nothing;
