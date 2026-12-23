-- Kho đề IELTS (đủ 4 kỹ năng), mỗi dòng 1 đề. Công khai CHỈ ĐỌC; ghi bằng service role / SQL (tools/sw/ielts_push.js).
-- KHÔNG dùng sw_private_sets cho IELTS: khung TOEIC đọc bảng đó và sẽ hiện lẫn đề IELTS.
create table if not exists public.ielts_sets (
  id text primary key,
  skill text not null check (skill in ('speaking','writing','reading','listening')),
  module text not null default 'academic',
  title text not null,
  data jsonb not null,
  sources text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ielts_sets_skill_idx on public.ielts_sets (skill, id);
alter table public.ielts_sets enable row level security;
revoke all on public.ielts_sets from anon, authenticated;
grant select on public.ielts_sets to anon, authenticated;
drop policy if exists ielts_sets_read on public.ielts_sets;
create policy ielts_sets_read on public.ielts_sets for select to anon, authenticated using (true);
