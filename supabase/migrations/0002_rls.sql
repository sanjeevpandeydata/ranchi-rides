-- 0002 Row Level Security. Run after 0001_init.sql.
-- Principle: public (anon) may ONLY read active bikes + their images.
-- Customers/bookings/payments/history are never readable by anon.
-- Admin/staff (profiles.role in ('admin','staff')) manage everything via
-- server-side checks; RLS mirrors that using auth.uid() -> profiles.
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.bikes enable row level security;
alter table public.bike_images enable row level security;
alter table public.bookings enable row level security;
alter table public.maintenance_blocks enable row level security;
alter table public.payment_records enable row level security;
alter table public.booking_status_history enable row level security;

create or replace function public.is_admin_or_staff() returns boolean as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','staff'));
$$ language sql stable security definer;

-- Public read: active bikes only.
create policy "public read active bikes" on public.bikes for select using (status = 'active');
create policy "public read bike images of active bikes" on public.bike_images for select
  using (exists (select 1 from public.bikes b where b.id = bike_images.bike_id and b.status = 'active'));
-- Admin/staff full access.
create policy "staff manage bikes" on public.bikes for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());
create policy "staff manage bike_images" on public.bike_images for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());
create policy "staff manage customers" on public.customers for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());
create policy "staff manage bookings" on public.bookings for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());
create policy "staff manage maintenance" on public.maintenance_blocks for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());
create policy "staff manage payments" on public.payment_records for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());
create policy "staff read history" on public.booking_status_history for select using (public.is_admin_or_staff());
-- Profiles: users read/update their own row; staff read all profiles.
create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_admin_or_staff());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- NOTE: anonymous booking creation goes through the /api/bookings server
-- route, which uses the service-role key server-side (never exposed to the
-- browser). No anon INSERT policy is granted on bookings/customers.
-- Storage: create a PUBLIC bucket `bike-images` for bike photos and a
-- PRIVATE bucket `kyc-documents` (if KYC is added later) in the dashboard:
--   Storage > Create bucket > bike-images (public), kyc-documents (private).
-- Uploads are validated server-side (type/size) in /api/admin/upload.
