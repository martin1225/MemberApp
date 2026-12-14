-- ===========================================================================
-- Kelantan Chinese Chamber of Commerce — database schema
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- ===========================================================================

-- --- Tables ----------------------------------------------------------------

create table if not exists sk_membership_tiers (
  id          text primary key,
  name_zh     text not null,
  name_en     text not null,
  rank        int  not null default 100
);

create table if not exists sk_categories (
  id          text primary key,
  slug        text unique not null,
  name_zh     text not null,
  name_en     text not null,
  icon        text not null default '📁'
);

create table if not exists sk_members (
  id               text primary key default gen_random_uuid()::text,
  slug             text unique not null,
  status           text not null default 'active' check (status in ('active','inactive')),
  featured         boolean not null default false,
  company_name_zh  text not null,
  company_name_en  text not null,
  contact_person   text not null default '',
  position_zh      text not null default '',
  position_en      text not null default '',
  phone            text not null default '',
  whatsapp         text,
  email            text,
  website          text,
  address_zh       text not null default '',
  address_en       text not null default '',
  google_maps_url  text,
  logo_url         text,
  cover_photo_url  text,
  description_zh   text not null default '',
  description_en   text not null default '',
  established_year int,
  joined_year      int,
  tier_id          text references sk_membership_tiers(id) on delete set null,
  latitude         double precision,
  longitude        double precision,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Many-to-many: a member can belong to several sk_categories.
create table if not exists sk_member_categories (
  member_id    text references sk_members(id) on delete cascade,
  category_id  text references sk_categories(id) on delete cascade,
  primary key (member_id, category_id)
);

create index if not exists idx_members_status on sk_members(status);
create index if not exists idx_member_categories_member on sk_member_categories(member_id);

-- Keep updated_at fresh on writes.
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_members_updated_at on sk_members;
create trigger trg_members_updated_at before update on sk_members
  for each row execute function set_updated_at();

-- --- View consumed by the app ----------------------------------------------
-- Flattens the join table into a `category_slugs text[]` column so the
-- frontend can read a member and its sk_categories in a single query.

create or replace view sk_members_with_categories as
select
  m.*,
  coalesce(
    array_agg(c.slug) filter (where c.slug is not null),
    '{}'
  ) as category_slugs
from sk_members m
left join sk_member_categories mc on mc.member_id = m.id
left join sk_categories c on c.id = mc.category_id
group by m.id;

-- --- Row Level Security -----------------------------------------------------
-- Public may READ active data. Writes are performed from the Supabase
-- dashboard / service role only (which bypasses RLS), so we add no write
-- policies for the anon/public role.

alter table sk_members            enable row level security;
alter table sk_categories         enable row level security;
alter table sk_membership_tiers   enable row level security;
alter table sk_member_categories  enable row level security;

drop policy if exists "public read active sk_members" on sk_members;
create policy "public read active sk_members" on sk_members
  for select using (status = 'active');

drop policy if exists "public read sk_categories" on sk_categories;
create policy "public read sk_categories" on sk_categories
  for select using (true);

drop policy if exists "public read tiers" on sk_membership_tiers;
create policy "public read tiers" on sk_membership_tiers
  for select using (true);

drop policy if exists "public read sk_member_categories" on sk_member_categories;
create policy "public read sk_member_categories" on sk_member_categories
  for select using (true);

-- Views run with the privileges of their owner; expose it to the API roles.
grant select on sk_members_with_categories to anon, authenticated;

-- ===========================================================================
-- Community submissions ("Add a business")
-- Anyone may submit a new business; it stays 'pending' until an admin approves
-- it in the Supabase dashboard. Approved rows automatically appear in the app.
-- ===========================================================================

create table if not exists sk_business_submissions (
  id               uuid primary key default gen_random_uuid(),
  status           text not null default 'pending'
                     check (status in ('pending','approved','rejected')),
  company_name_zh  text not null default '',
  company_name_en  text not null default '',
  category_slugs   text[] not null default '{}',
  contact_person   text not null default '',
  phone            text not null default '',
  whatsapp         text,
  email            text,
  website          text,
  address          text not null default '',
  description      text not null default '',
  latitude         double precision,
  longitude        double precision,
  photo_url        text,
  submitter_email  text,
  created_at       timestamptz not null default now()
);

alter table sk_business_submissions enable row level security;

-- Anyone (anon) may INSERT a submission, but only as 'pending'. They cannot
-- read, update or delete submissions — admins do that from the dashboard
-- (service role bypasses RLS).
drop policy if exists "anyone can submit" on sk_business_submissions;
create policy "anyone can submit" on sk_business_submissions
  for insert to anon, authenticated with check (status = 'pending');

-- The public may READ only approved submissions (so approved businesses show).
drop policy if exists "public read approved submissions" on sk_business_submissions;
create policy "public read approved submissions" on sk_business_submissions
  for select using (status = 'approved');

