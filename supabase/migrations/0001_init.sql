-- Ranchi Rides / Ranchi Bike Rental — 0001 schema
-- Run in Supabase SQL Editor in order: 0001_init.sql, then 0002_rls.sql, then (dev only) seed.dev.sql
-- All timestamps are timestamptz; business display/input is Asia/Kolkata.
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- Profiles: one row per Supabase Auth user; role gates /admin.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'staff' check (role in ('admin','staff')),
  created_at timestamptz not null default now()
);
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  email text,
  created_at timestamptz not null default now()
);
create index if not exists idx_customers_phone on public.customers (phone);

create table if not exists public.bikes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  model text not null,
  registration_number text unique,
  description text,
  category text not null check (category in ('scooter','commuter','cruiser','sports','adventure')),
  engine_capacity int,
  mileage numeric,
  transmission text,
  fuel_type text,
  hourly_price int not null check (hourly_price >= 0),
  daily_price int not null check (daily_price >= 0),
  security_deposit int not null default 0 check (security_deposit >= 0),
  status text not null default 'active' check (status in ('active','maintenance','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_bikes_status on public.bikes (status);
create index if not exists idx_bikes_category on public.bikes (category);

create table if not exists public.bike_images (
  id uuid primary key default gen_random_uuid(),
  bike_id uuid not null references public.bikes(id) on delete cascade,
  image_url text not null,
  is_primary boolean not null default false,
  sort_order int not null default 0
);
create index if not exists idx_bike_images_bike on public.bike_images (bike_id);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  bike_id uuid not null references public.bikes(id) on delete restrict,
  customer_id uuid not null references public.customers(id) on delete restrict,
  pickup_at timestamptz not null,
  return_at timestamptz not null,
  pricing_type text not null check (pricing_type in ('hourly','daily')),
  rental_duration int not null check (rental_duration >= 1),
  price_per_unit int not null check (price_per_unit >= 0),
  rental_amount int not null check (rental_amount >= 0),
  deposit_amount int not null default 0 check (deposit_amount >= 0),
  total_amount int not null check (total_amount >= 0),
  status text not null default 'pending'
    check (status in ('pending','confirmed','rejected','cancelled','handed_over','completed')),
  admin_notes text,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_booking_times check (return_at > pickup_at)
);
create index if not exists idx_bookings_bike on public.bookings (bike_id);
create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_pickup on public.bookings (pickup_at);
create index if not exists idx_bookings_code on public.bookings (booking_code);

-- Prevent overlapping CONFIRMED / HANDED_OVER bookings for the same bike.
-- Half-open [pickup_at, return_at): a return at 10:00 and a pickup at 10:00 do not overlap.
-- Pending bookings are deliberately NOT blocked here (they do not reserve the bike);
-- the admin rechecks availability inside a transaction at confirmation time.
-- NOTE: exclusion constraints need the status predicate as a GiST-indexable
-- condition; we enforce it with a partial GiST index + a trigger below.
create index if not exists idx_bookings_no_overlap
  on public.bookings using gist (bike_id, tstzrange(pickup_at, return_at, '[)'))
  where status in ('confirmed','handed_over');
-- Trigger: re-check overlap inside the transaction (covers status changes
-- pending -> confirmed and direct inserts), raising on conflict.
create or replace function public.check_booking_overlap() returns trigger as $$
begin
  if new.status in ('confirmed','handed_over') then
    if exists (
      select 1 from public.bookings b
      where b.bike_id = new.bike_id and b.id <> new.id
        and b.status in ('confirmed','handed_over')
        and tstzrange(b.pickup_at, b.return_at, '[)') && tstzrange(new.pickup_at, new.return_at, '[)')
    ) then
      raise exception 'Bike % is already booked for the requested period', new.bike_id;
    end if;
    if exists (
      select 1 from public.maintenance_blocks m
      where m.bike_id = new.bike_id
        and tstzrange(m.starts_at, m.ends_at, '[)') && tstzrange(new.pickup_at, new.return_at, '[)')
    ) then
      raise exception 'Bike % is under maintenance for the requested period', new.bike_id;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;
drop trigger if exists trg_booking_overlap on public.bookings;
create trigger trg_booking_overlap before insert or update on public.bookings
  for each row execute function public.check_booking_overlap();

create table if not exists public.maintenance_blocks (
  id uuid primary key default gen_random_uuid(),
  bike_id uuid not null references public.bikes(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  created_at timestamptz not null default now(),
  constraint chk_maintenance_times check (ends_at > starts_at)
);
create index if not exists idx_maintenance_bike on public.maintenance_blocks (bike_id);

create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount int not null check (amount >= 0),
  payment_type text not null check (payment_type in ('rental','deposit','refund')),
  payment_method text not null check (payment_method in ('cash','upi','bank_transfer','other')),
  payment_status text not null default 'recorded' check (payment_status in ('recorded','refunded','pending')),
  recorded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists idx_payments_booking on public.payment_records (booking_id);

create table if not exists public.booking_status_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  previous_status text,
  new_status text not null,
  changed_by uuid references auth.users(id),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_history_booking on public.booking_status_history (booking_id);

-- Audit: append a history row whenever a booking's status changes.
create or replace function public.log_booking_status_change() returns trigger as $$
begin
  if old.status is distinct from new.status then
    insert into public.booking_status_history (booking_id, previous_status, new_status)
    values (new.id, old.status, new.status);
  end if;
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;
drop trigger if exists trg_booking_status_history on public.bookings;
create trigger trg_booking_status_history before update on public.bookings
  for each row execute function public.log_booking_status_change();

-- Keep bikes.updated_at fresh.
create or replace function public.touch_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end; $$ language plpgsql;
drop trigger if exists trg_bikes_updated on public.bikes;
create trigger trg_bikes_updated before update on public.bikes
  for each row execute function public.touch_updated_at();
