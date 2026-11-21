create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  role text not null default 'driver' check (role in ('driver','authority','admin')),
  alerts_on boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('Pothole','Broken light','Accident','Flooding')),
  description text not null default '' check (char_length(description) <= 1000),
  photo_url text,
  latitude double precision not null,
  longitude double precision not null,
  location text not null default '',
  status text not null default 'submitted' check (status in ('submitted','verified','fixed')),
  verifications integer not null default 0 check (verifications >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.verifications (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (report_id, user_id)
);

create table if not exists public.status_updates (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  authority_id uuid not null references public.profiles(id) on delete cascade,
  from_status text not null check (from_status in ('submitted','verified','fixed')),
  to_status text not null check (to_status in ('submitted','verified','fixed')),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  report_id uuid references public.reports(id) on delete set null,
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reports_created_at_idx on public.reports (created_at desc);
create index if not exists reports_user_id_idx on public.reports (user_id);
create index if not exists notifications_user_id_idx on public.notifications (user_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), coalesce(new.email, ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.count_verification()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  update public.reports set verifications = verifications + 1 where id = new.report_id;
  return new;
end;
$$;

drop trigger if exists on_verification_added on public.verifications;
create trigger on_verification_added
after insert on public.verifications
for each row execute function public.count_verification();

alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.verifications enable row level security;
alter table public.status_updates enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.my_role() = 'admin');

drop policy if exists "profiles update own without role change" on public.profiles;
create policy "profiles update own without role change" on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid() and role = public.my_role());

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles for update to authenticated
using (public.my_role() = 'admin');

drop policy if exists "reports read all" on public.reports;
create policy "reports read all" on public.reports for select to authenticated
using (true);

drop policy if exists "reports insert own" on public.reports;
create policy "reports insert own" on public.reports for insert to authenticated
with check (user_id = auth.uid() and status = 'submitted' and verifications = 0);

drop policy if exists "reports update by authority" on public.reports;
create policy "reports update by authority" on public.reports for update to authenticated
using (public.my_role() in ('authority','admin'));

drop policy if exists "reports delete by admin" on public.reports;
create policy "reports delete by admin" on public.reports for delete to authenticated
using (public.my_role() = 'admin');

drop policy if exists "verifications read own or staff" on public.verifications;
create policy "verifications read own or staff" on public.verifications for select to authenticated
using (user_id = auth.uid() or public.my_role() in ('authority','admin'));

drop policy if exists "verifications insert own" on public.verifications;
create policy "verifications insert own" on public.verifications for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "status updates read all" on public.status_updates;
create policy "status updates read all" on public.status_updates for select to authenticated
using (true);

drop policy if exists "status updates insert by authority" on public.status_updates;
create policy "status updates insert by authority" on public.status_updates for insert to authenticated
with check (authority_id = auth.uid() and public.my_role() in ('authority','admin'));

drop policy if exists "notifications read own or admin" on public.notifications;
create policy "notifications read own or admin" on public.notifications for select to authenticated
using (user_id = auth.uid() or public.my_role() = 'admin');

drop policy if exists "notifications insert own or staff" on public.notifications;
create policy "notifications insert own or staff" on public.notifications for insert to authenticated
with check (user_id = auth.uid() or public.my_role() in ('authority','admin'));

drop policy if exists "notifications update own" on public.notifications;
create policy "notifications update own" on public.notifications for update to authenticated
using (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('hazard-photos', 'hazard-photos', true)
on conflict (id) do nothing;

drop policy if exists "hazard photos read" on storage.objects;
create policy "hazard photos read" on storage.objects for select
using (bucket_id = 'hazard-photos');

drop policy if exists "hazard photos upload own folder" on storage.objects;
create policy "hazard photos upload own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'hazard-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "hazard photos admin delete" on storage.objects;
create policy "hazard photos admin delete" on storage.objects for delete to authenticated
using (bucket_id = 'hazard-photos' and public.my_role() = 'admin');

create or replace function public.change_report_status(p_report_id uuid, p_next text)
returns void language plpgsql security definer set search_path = public
as $$
declare
  v_owner uuid;
  v_current text;
  v_category text;
begin
  if coalesce(public.my_role(), '') not in ('authority', 'admin') then
    raise exception 'Only authorities can change status.';
  end if;
  select user_id, status, category into v_owner, v_current, v_category
  from public.reports where id = p_report_id;
  if v_owner is null then
    raise exception 'Hazard not found.';
  end if;
  update public.reports set status = p_next where id = p_report_id;
  insert into public.status_updates (report_id, authority_id, from_status, to_status)
  values (p_report_id, auth.uid(), v_current, p_next);
  insert into public.notifications (user_id, report_id, title, body)
  values (v_owner, p_report_id, 'Report update', 'Your ' || lower(v_category) || ' report is now ' || p_next || '.');
end;
$$;

revoke execute on function public.change_report_status(uuid, text) from public, anon;
grant execute on function public.change_report_status(uuid, text) to authenticated;

alter table public.status_updates alter column authority_id drop not null;

create or replace function public.count_verification()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_count integer;
  v_status text;
  v_owner uuid;
  v_category text;
begin
  update public.reports set verifications = verifications + 1
  where id = new.report_id
  returning verifications, status, user_id, category into v_count, v_status, v_owner, v_category;
  if v_status = 'submitted' and v_count >= 3 then
    update public.reports set status = 'verified' where id = new.report_id;
    insert into public.status_updates (report_id, authority_id, from_status, to_status)
    values (new.report_id, null, 'submitted', 'verified');
    insert into public.notifications (user_id, report_id, title, body)
    values (v_owner, new.report_id, 'Report verified', 'Three drivers confirmed your ' || lower(v_category) || ' report.');
  end if;
  return new;
end;
$$;

alter table public.reports drop constraint if exists reports_status_check;
alter table public.reports add constraint reports_status_check check (status in ('submitted','verified','in_progress','fixed'));
alter table public.status_updates drop constraint if exists status_updates_from_status_check;
alter table public.status_updates add constraint status_updates_from_status_check check (from_status in ('submitted','verified','in_progress','fixed'));
alter table public.status_updates drop constraint if exists status_updates_to_status_check;
alter table public.status_updates add constraint status_updates_to_status_check check (to_status in ('submitted','verified','in_progress','fixed'));

create or replace function public.change_report_status(p_report_id uuid, p_next text)
returns void language plpgsql security definer set search_path = public
as $$
declare
  v_owner uuid;
  v_current text;
  v_category text;
  v_phrase text;
begin
  if coalesce(public.my_role(), '') not in ('authority', 'admin') then
    raise exception 'Only authorities can change status.';
  end if;
  select user_id, status, category into v_owner, v_current, v_category
  from public.reports where id = p_report_id;
  if v_owner is null then
    raise exception 'Hazard not found.';
  end if;
  update public.reports set status = p_next where id = p_report_id;
  insert into public.status_updates (report_id, authority_id, from_status, to_status)
  values (p_report_id, auth.uid(), v_current, p_next);
  v_phrase := case p_next
    when 'in_progress' then 'being fixed. A crew is on site'
    when 'fixed' then 'fixed. Thanks for reporting it'
    when 'verified' then 'verified'
    else 'back to submitted'
  end;
  insert into public.notifications (user_id, report_id, title, body)
  values (v_owner, p_report_id, 'Report update', 'Your ' || lower(v_category) || ' report is ' || v_phrase || '.');
end;
$$;
