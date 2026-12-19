-- Roblazing Online — Supabase schema
-- Run this once in the Supabase SQL editor (Project → SQL Editor → New query).

-- ───────────────────────────────────────────────────────────
-- 1. Profiles (one row per auth user, public info + role)
-- ───────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ───────────────────────────────────────────────────────────
-- 2. Boards (forum sections) — admin-managed
-- ───────────────────────────────────────────────────────────
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  section text not null,
  title text not null,
  description text not null default '',
  icon text not null default 'flame',
  color text not null default '#4c86f5',
  allow_user_topics boolean not null default true,
  topic_count integer not null default 0,
  post_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.boards enable row level security;

create policy "Boards are viewable by everyone"
  on public.boards for select
  using (true);

create policy "Only admins can insert boards"
  on public.boards for insert
  with check (public.is_admin());

create policy "Only admins can update boards"
  on public.boards for update
  using (public.is_admin());

create policy "Only admins can delete boards"
  on public.boards for delete
  using (public.is_admin());

-- ───────────────────────────────────────────────────────────
-- 3. Topics (threads inside a board)
-- ───────────────────────────────────────────────────────────
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  title text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  post_count integer not null default 0,
  pinned boolean not null default false,
  edited_at timestamptz,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.topics enable row level security;

create policy "Topics are viewable by everyone"
  on public.topics for select
  using (true);

-- Only lets you create a topic if the board allows regular users to,
-- or you are an admin.
create policy "Create topics where allowed"
  on public.topics for insert
  with check (
    auth.uid() = created_by
    and (
      public.is_admin()
      or exists (
        select 1 from public.boards b
        where b.id = board_id and b.allow_user_topics = true
      )
    )
  );

create policy "Author or admin can update topic"
  on public.topics for update
  using (auth.uid() = created_by or public.is_admin());

create policy "Author or admin can delete topic"
  on public.topics for delete
  using (auth.uid() = created_by or public.is_admin());

-- ───────────────────────────────────────────────────────────
-- 4. Posts (messages inside a topic; the first post is the topic body)
-- ───────────────────────────────────────────────────────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  board_id uuid not null references public.boards(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  edited_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Posts are viewable by everyone"
  on public.posts for select
  using (true);

create policy "Authenticated users can post"
  on public.posts for insert
  with check (auth.uid() = author_id);

create policy "Author or admin can update post"
  on public.posts for update
  using (auth.uid() = author_id or public.is_admin());

create policy "Author or admin can delete post"
  on public.posts for delete
  using (auth.uid() = author_id or public.is_admin());

-- ───────────────────────────────────────────────────────────
-- 5. Keep board/topic counters in sync automatically
-- ───────────────────────────────────────────────────────────
create or replace function public.handle_new_post()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.topics
    set post_count = post_count + 1,
        last_activity_at = now()
    where id = new.topic_id;
  update public.boards
    set post_count = post_count + 1
    where id = new.board_id;
  return new;
end;
$$;

create trigger on_post_created
  after insert on public.posts
  for each row execute function public.handle_new_post();

create or replace function public.handle_post_deleted()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.topics set post_count = greatest(0, post_count - 1) where id = old.topic_id;
  update public.boards set post_count = greatest(0, post_count - 1) where id = old.board_id;
  return old;
end;
$$;

create trigger on_post_deleted
  after delete on public.posts
  for each row execute function public.handle_post_deleted();

create or replace function public.handle_new_topic()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.boards set topic_count = topic_count + 1 where id = new.board_id;
  return new;
end;
$$;

create trigger on_topic_created
  after insert on public.topics
  for each row execute function public.handle_new_topic();

create or replace function public.handle_topic_deleted()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.boards set topic_count = greatest(0, topic_count - 1) where id = old.board_id;
  return old;
end;
$$;

create trigger on_topic_deleted
  after delete on public.topics
  for each row execute function public.handle_topic_deleted();

-- ───────────────────────────────────────────────────────────
-- 6. Avatar storage bucket (public read, owner write)
-- ───────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Avatar images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can update their own avatar"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- ───────────────────────────────────────────────────────────
-- 7. Seed the default boards (safe to re-run)
-- ───────────────────────────────────────────────────────────
insert into public.boards (section, title, description, icon, color, allow_user_topics)
select * from (values
  ('Основной раздел', 'Новости проекта', 'Главные события и объявления проекта', 'megaphone', '#3b7cf0', false),
  ('Основной раздел', 'Правила проекта', 'Правила игры и поведения на форуме', 'book', '#8a5cf0', false),
  ('Основной раздел', 'Обновления', 'Изменения и нововведения в игре', 'rocket', '#2fae72', false),
  ('Сообщество', 'Помощь новичкам', 'Ответы на вопросы об игре', 'graduation', '#d99a2b', true),
  ('Сообщество', 'Предложения', 'Идеи по улучшению проекта', 'bulb', '#d9c22b', true),
  ('Сообщество', 'Общение', 'Свободное общение игроков', 'chat', '#3b7cf0', true),
  ('Поддержка', 'Жалобы и обращения', 'Обращения к администрации проекта', 'shield', '#e0503a', true),
  ('Поддержка', 'Технический раздел', 'Ошибки и техническая помощь', 'gear', '#8a5cf0', true)
) as seed(section, title, description, icon, color, allow_user_topics)
where not exists (select 1 from public.boards);

-- ───────────────────────────────────────────────────────────
-- 8. After you sign up through the app with your own account,
--    make yourself the developer/admin by running (once):
--
--    update public.profiles set role = 'admin' where username = 'maxim_durov';
-- ───────────────────────────────────────────────────────────
