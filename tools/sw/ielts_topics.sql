-- Chủ đề IELTS đã ra thi (THÍ SINH KỂ LẠI, không chính thức) + link đề mẫu CHÍNH THỨC. Công khai chỉ đọc; dữ liệu gốc: tools/sw/ielts_topics.json
-- IELTS không công bố đề thật các năm trước. Bảng này CHỈ chứa chủ đề tóm bằng lời mình + link nguồn, KHÔNG chứa nguyên văn câu hỏi / bài đọc / audio của ai.
create table if not exists public.ielts_topics (
  id text primary key,
  kind text not null check (kind in ('reported','official_sample')),
  skill text not null check (skill in ('speaking','writing','reading','listening')),
  part text not null default '',
  module text not null default 'academic',
  topic text not null,
  topic_vi text not null default '',
  qtype text not null default '',
  reported_from date,
  reported_to date,
  source_name text not null,
  source_url text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists ielts_topics_idx on public.ielts_topics (skill, part, reported_to desc);
alter table public.ielts_topics enable row level security;
revoke all on public.ielts_topics from anon, authenticated;
grant select on public.ielts_topics to anon, authenticated;
drop policy if exists ielts_topics_read on public.ielts_topics;
create policy ielts_topics_read on public.ielts_topics for select to anon, authenticated using (true);
