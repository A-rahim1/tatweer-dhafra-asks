-- Run once in the Supabase SQL Editor BEFORE pushing the matching code.
-- Adds "already offers" vs "could start" to offers. Existing rows stay 'unspecified'.
alter table public.offers
  add column if not exists offer_kind text not null default 'unspecified'
  check (offer_kind in ('existing', 'could_start', 'unspecified'));
