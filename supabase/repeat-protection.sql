-- Repeat protection. Run once in the Supabase SQL Editor BEFORE uploading the new website files.
-- The database turns network address + basic device details into a scrambled code (same_device),
-- using a random secret that never leaves the database. The details themselves are not stored.

alter table public.wishes add column if not exists device_hint text;
alter table public.wishes add column if not exists same_device text;

create schema if not exists private;
create table if not exists private.salt (value text not null);
insert into private.salt
  select gen_random_uuid()::text || gen_random_uuid()::text
  where not exists (select 1 from private.salt);

create or replace function private.mark_same_device()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  headers json;
  ip text;
begin
  new.same_device := null;  -- never trust a value sent by the browser
  begin
    headers := nullif(current_setting('request.headers', true), '')::json;
    ip := coalesce(headers->>'cf-connecting-ip', split_part(headers->>'x-forwarded-for', ',', 1));
    ip := nullif(trim(ip), '');
    if ip like '%:%' then
      ip := network(set_masklen(ip::inet, 64))::text;  -- IPv6 addresses change within a network
    end if;
    if ip is not null and new.device_hint is not null then
      new.same_device := encode(sha256(convert_to(
        (select value from private.salt limit 1) || '|' || ip || '|' || left(new.device_hint, 120),
        'UTF8')), 'hex');
    end if;
  exception when others then
    new.same_device := null;  -- a wish must always be saved, even if this step fails
  end;
  new.device_hint := null;
  return new;
end $$;

drop trigger if exists wishes_same_device on public.wishes;
create trigger wishes_same_device before insert on public.wishes
  for each row execute function private.mark_same_device();

-- By 15 January 2027, together with the contact details, run:
--   update public.wishes set same_device = null, notify_contact = null;
