-- 🐞 Báo lỗi từ game (TJ đồng ý 2026-12-07). CHỈ THÊM bảng mới, không sửa bảng cũ.
-- Ghi: nút 🐞 trong Sảnh / phòng game (js/plaza.js report()). Không có nội dung âm thanh; có tên người chơi + loại máy + tình trạng voice.
create table if not exists public.game_issues (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  room_code text,
  player_id uuid,
  player_name text,
  ua text,
  note text,
  info jsonb
);
alter table public.game_issues enable row level security;
-- ai cũng GHI được (anon), chỉ đọc qua dashboard / service role (không có policy select cho anon)
drop policy if exists "issues_insert" on public.game_issues;
create policy "issues_insert" on public.game_issues for insert to anon, authenticated with check (true);
