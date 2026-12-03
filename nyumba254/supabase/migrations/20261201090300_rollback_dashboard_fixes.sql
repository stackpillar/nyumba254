-- Rollback of the three migrations pushed on 2026-12-01:
--   20261201090000_bio_length_guard.sql
--   20261201090100_add_notif_weekly_digest.sql
--   20261201090200_identity_docs_own_folder.sql
--
-- The corresponding code changes were reverted, so nothing in the repo reads or
-- writes any of these objects. They are removed here to leave the schema as it
-- was before.

drop trigger if exists guard_profile_bio_length on public.profiles;
drop function if exists public.guard_profile_bio_length();

alter table public.profiles drop column if exists notif_weekly_digest;

drop policy if exists identity_docs_own_upload on storage.objects;
drop policy if exists identity_docs_own_delete on storage.objects;
drop policy if exists identity_docs_own_read on storage.objects;