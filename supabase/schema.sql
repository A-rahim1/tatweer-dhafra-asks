-- Dhafra Asks: database structure for hand-over.
-- Reconstructed from the code: the column names are the ones the website and pipeline read and write.
-- Column types and limits are the closest match. Compare with the live project before relying on them.
-- Run in the Supabase SQL editor of a new project, then add the keys from .env.example as GitHub secrets.

create table if not exists public.wishes (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  -- sent by the visitor (website form)
  wish            text not null check (char_length(wish) between 5 and 280),
  place           text not null,
  time_of_day     text not null,
  group_size      text not null,
  pay_band        text,
  pay_group_band  text,
  visitor_id      text,          -- random number made in the visitor's browser, never shown publicly
  why_missing     text,
  trip_type       text,
  notify_contact  text,          -- private, deleted by the stated date
  notify_consent  boolean not null default false,
  status          text not null default 'new',
  device_hint     text,          -- emptied by the trigger in repeat-protection.sql, never stored
  same_device     text,          -- private scrambled code of network + device, see repeat-protection.sql
  -- written by the pipeline
  wish_clean      text,
  language        text,
  category        text,
  tags            text[],
  is_commercial   boolean,
  flag            text,
  processed_at    timestamptz
);

create table if not exists public.offers (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  wish_ref         text not null,   -- short one-way code of a wish id
  tag              text,
  contact          text,            -- private, deleted by the stated date
  contact_consent  boolean not null default false,
  verified         boolean not null default false,
  offer_kind       text not null default 'unspecified'
                   check (offer_kind in ('existing', 'could_start', 'unspecified'))
);

-- The public key may only add rows. Nobody can read or change rows with it.
alter table public.wishes enable row level security;
alter table public.offers enable row level security;

create policy "anyone can send a wish" on public.wishes
  for insert to anon with check (status = 'new');
create policy "anyone can add an offer" on public.offers
  for insert to anon with check (verified = false);
