-- ============================================================
-- XE & ỐNG KÍNH — Supabase Database & Storage Setup
-- Copy toàn bộ file này dán vào Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Bảng lưu toàn bộ dữ liệu portfolio (JSONB)
create table if not exists public.portfolio_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- Bật Row Level Security (RLS)
alter table public.portfolio_state enable row level security;

-- Cấp quyền đọc cho khách công khai (anon) và đọc/ghi cho Admin đã đăng nhập (authenticated)
grant usage on schema public to anon, authenticated;
grant select on table public.portfolio_state to anon;
grant select, insert, update on table public.portfolio_state to authenticated;

-- Khách công khai được phép ĐỌC
drop policy if exists "Public can read portfolio" on public.portfolio_state;
create policy "Public can read portfolio"
  on public.portfolio_state
  for select
  using (true);

-- Chỉ tài khoản Admin đã đăng nhập mới được THÊM / SỬA
drop policy if exists "Authenticated admins can insert portfolio" on public.portfolio_state;
create policy "Authenticated admins can insert portfolio"
  on public.portfolio_state
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated admins can update portfolio" on public.portfolio_state;
create policy "Authenticated admins can update portfolio"
  on public.portfolio_state
  for update
  to authenticated
  using (true)
  with check (true);

-- 2. Kho lưu ảnh công khai (Storage Bucket: portfolio-media)
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

-- Ai cũng xem được ảnh công khai
drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects
  for select
  using (bucket_id = 'portfolio-media');

-- Chỉ Admin đã đăng nhập mới được tải ảnh lên / cập nhật / xóa ảnh
drop policy if exists "Admins can upload portfolio media" on storage.objects;
create policy "Admins can upload portfolio media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media');

drop policy if exists "Admins can update portfolio media" on storage.objects;
create policy "Admins can update portfolio media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admins can delete portfolio media" on storage.objects;
create policy "Admins can delete portfolio media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media');
