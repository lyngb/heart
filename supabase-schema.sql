-- ============================================
-- Supabase Schema: 音乐星座 (Music Constellation)
-- ============================================

-- 1. 留言表
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  author text,
  color text not null default '#FFD700',
  position_x float not null default 0.5,
  position_y float not null default 0.5,
  week_number int not null,
  created_at timestamptz not null default now()
);

create index idx_messages_week on messages(week_number);
create index idx_messages_created on messages(created_at desc);

-- RLS: 允许匿名读、写
alter table messages enable row level security;

create policy "允许所有人查看留言"
  on messages for select
  using (true);

create policy "允许所有人创建留言"
  on messages for insert
  with check (true);


-- 2. 每周音乐表
create table if not exists weekly_music (
  id uuid primary key default gen_random_uuid(),
  week_number int not null unique,
  status text not null default 'collecting' check (status in ('collecting', 'composing', 'published')),
  audio_url text,
  created_at timestamptz not null default now()
);

create index idx_weekly_music_week on weekly_music(week_number);

alter table weekly_music enable row level security;

create policy "允许所有人查看每周音乐"
  on weekly_music for select
  using (true);

create policy "允许所有人插入/更新"
  on weekly_music for insert
  with check (true);

create policy "允许所有人更新"
  on weekly_music for update
  using (true);
