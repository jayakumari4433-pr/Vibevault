-- ============================================================
-- Grant table privileges to the API roles.
-- Needed when using the newer sb_publishable_ / sb_secret_ keys,
-- which don't inherit privileges automatically.
-- Row Level Security still gates anon/authenticated; service_role
-- (the admin/server key) bypasses RLS and needs these grants to read.
-- Safe to run multiple times.
-- ============================================================

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;

-- make sure any future tables inherit the same grants
alter default privileges in schema public
  grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on functions to anon, authenticated, service_role;
