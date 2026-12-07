-- Haul Diary: run this once in Supabase > SQL Editor > New query > Run.

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  gender text not null default 'girl' check (gender in ('girl','boy')),
  created_at timestamptz default now());

create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique default encode(gen_random_bytes(6),'hex'),
  owner uuid references auth.users,
  max_members int not null default 8,
  created_at timestamptz default now());

create table if not exists members (
  group_id uuid references groups on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role text not null default 'member',
  joined_at timestamptz default now(),
  primary key (group_id, user_id));

create table if not exists user_state (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz default now());

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  group_id uuid not null references groups on delete cascade,
  name text not null, brand text default 'Shop', price numeric not null default 0,
  cat text default 'Other', art text default 'custom', pal int default 0, tone text default '#F6C1D6',
  note text default '', url text default '', host text default '',
  shared boolean not null default false,
  created_at timestamptz default now());

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  group_id uuid not null references groups on delete cascade,
  photo_path text not null, caption text default '', tag text default 'general',
  shared boolean not null default false,
  created_at timestamptz default now());

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  label text not null, amount numeric not null default 0, cat text default 'Other', date text,
  created_at timestamptz default now());

-- helper: the groups I belong to (security definer avoids policy recursion)
create or replace function my_groups() returns setof uuid
  language sql security definer stable set search_path = public as
  $$ select group_id from members where user_id = auth.uid() $$;

-- new account -> profile (name and gender come from the sign-up form)
create or replace function handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, gender) values (
    new.id, coalesce(new.raw_user_meta_data->>'name',''),
    case when new.raw_user_meta_data->>'gender' = 'boy' then 'boy' else 'girl' end);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- group functions
create or replace function create_group(p_name text) returns groups
  language plpgsql security definer set search_path = public as $$
declare g groups;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  if exists (select 1 from groups) then raise exception 'The group already exists. Ask for the invite link.'; end if;
  insert into groups (name, owner) values (p_name, auth.uid()) returning * into g;
  insert into members (group_id, user_id, role) values (g.id, auth.uid(), 'owner');
  return g;
end $$;

create or replace function join_group(p_code text) returns uuid
  language plpgsql security definer set search_path = public as $$
declare g groups;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  select * into g from groups where invite_code = lower(trim(p_code));
  if not found then raise exception 'That invite link is not valid.'; end if;
  if exists (select 1 from members where group_id = g.id and user_id = auth.uid()) then return g.id; end if;
  if (select count(*) from members where group_id = g.id) >= g.max_members then raise exception 'This group is full.'; end if;
  insert into members (group_id, user_id) values (g.id, auth.uid());
  return g.id;
end $$;

-- shows the group name on the invite page before login
create or replace function invite_info(p_code text) returns text
  language sql security definer stable set search_path = public as
  $$ select name from groups where invite_code = lower(trim(p_code)) $$;

revoke execute on function create_group(text), join_group(text) from public, anon;
grant execute on function create_group(text), join_group(text) to authenticated;
grant execute on function invite_info(text) to anon, authenticated;

-- row level security
alter table profiles enable row level security;
alter table groups enable row level security;
alter table members enable row level security;
alter table user_state enable row level security;
alter table items enable row level security;
alter table posts enable row level security;
alter table expenses enable row level security;

create policy "profiles read" on profiles for select to authenticated
  using (id = auth.uid() or id in (select user_id from members where group_id in (select my_groups())));
create policy "profiles update own" on profiles for update to authenticated using (id = auth.uid());
create policy "groups read" on groups for select to authenticated using (id in (select my_groups()));
create policy "members read" on members for select to authenticated using (group_id in (select my_groups()));
create policy "members leave" on members for delete to authenticated using (user_id = auth.uid());
create policy "state own" on user_state for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "items read" on items for select to authenticated
  using (owner = auth.uid() or (shared and group_id in (select my_groups())));
create policy "items add" on items for insert to authenticated
  with check (owner = auth.uid() and group_id in (select my_groups()));
create policy "items edit" on items for update to authenticated using (owner = auth.uid());
create policy "items delete" on items for delete to authenticated using (owner = auth.uid());

create policy "posts read" on posts for select to authenticated
  using (owner = auth.uid() or (shared and group_id in (select my_groups())));
create policy "posts add" on posts for insert to authenticated
  with check (owner = auth.uid() and group_id in (select my_groups()));
create policy "posts edit" on posts for update to authenticated using (owner = auth.uid());
create policy "posts delete" on posts for delete to authenticated using (owner = auth.uid());

create policy "expenses own" on expenses for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

-- photo storage (private bucket; shared photos are readable by group members)
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict (id) do nothing;
create policy "photos add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (select 1 from public.posts p where p.photo_path = name and p.shared and p.group_id in (select public.my_groups()))));
