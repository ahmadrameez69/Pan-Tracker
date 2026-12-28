-- Run ONCE in the Supabase SQL Editor, after supabase.sql. Additive: existing rows are kept.
create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 customer_no bigint generated always as identity,
 full_name text not null default '' check (length(full_name)<=80),
 mobile text check (mobile is null or mobile ~ '^[0-9+ ]{7,15}$'),
 role text not null default 'customer' check (role in ('owner','customer')),
 status text not null default 'active' check (status in ('active','suspended')),
 created_at timestamptz not null default now());
create unique index one_owner on public.profiles(role) where role='owner';
insert into public.profiles(id,full_name,mobile)
 select id,left(coalesce(raw_user_meta_data->>'full_name',''),80),
  case when raw_user_meta_data->>'mobile' ~ '^[0-9+ ]{7,15}$' then raw_user_meta_data->>'mobile' end from auth.users on conflict do nothing;

create function public.new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,full_name,mobile) values(new.id,left(coalesce(new.raw_user_meta_data->>'full_name',''),80),
  case when new.raw_user_meta_data->>'mobile' ~ '^[0-9+ ]{7,15}$' then new.raw_user_meta_data->>'mobile' end); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_user();

create function public.is_owner() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='owner' and status='active') $$;
create function public.is_active() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and status='active') $$;

alter table public.profiles enable row level security;
create policy see on public.profiles for select to authenticated using (id=auth.uid() or public.is_owner());
create policy manage on public.profiles for update to authenticated using (public.is_owner()) with check (public.is_owner());
create function public.keep_profile() returns trigger language plpgsql as
$$ begin if auth.uid() is not null and (new.role<>old.role or new.id<>old.id) then raise exception 'role cannot be changed here'; end if; return new; end $$;
create trigger keep_profile before update on public.profiles for each row execute function public.keep_profile();

alter table public.entries add column created_by uuid default auth.uid(), add column deleted_by uuid, add column deleted_at timestamptz;
update public.entries set created_by=user_id where created_by is null;
alter table public.entries alter column created_by set not null;

create table public.entry_audit_logs(id bigint generated always as identity primary key, at timestamptz not null default now(),
 entry_id text not null, customer_id uuid not null, actor uuid, action text not null, entry_date date, old_date date, old_count int, new_count int, note text);
alter table public.entry_audit_logs enable row level security;
create policy see on public.entry_audit_logs for select to authenticated using (public.is_owner());

drop policy own on public.entries;
drop trigger newest on public.entries;
drop function public.keep_newest();
create policy see on public.entries for select to authenticated using (user_id=auth.uid() or public.is_owner());
create policy add on public.entries for insert to authenticated with check ((user_id=auth.uid() and created_by=auth.uid() and public.is_active()) or public.is_owner());
create policy change on public.entries for update to authenticated using (user_id=auth.uid() or public.is_owner()) with check (user_id=auth.uid() or public.is_owner());
revoke delete on public.entries from authenticated, anon;
revoke all on public.entry_audit_logs from anon;
revoke insert,update,delete on public.entry_audit_logs from authenticated;

create function public.guard() returns trigger language plpgsql security definer set search_path=public as $$
declare me uuid:=auth.uid(); boss boolean:=public.is_owner();
begin
 if tg_op='INSERT' then
  if new.deleted then new.deleted_by:=me; new.deleted_at:=now(); end if; return new; end if;
 if me is null then return new; end if;                       -- SQL editor / admin
 if new.updated_at < old.updated_at then return null; end if; -- older device never overwrites newer
 if not boss and (old.created_by<>me or not public.is_active()) then return null; end if; -- owner-made rows are read-only for customers
 if old.deleted then return null; end if;                     -- deleted stays deleted: no restore, no edits
 new.user_id:=old.user_id; new.created_by:=old.created_by; new.id:=old.id;
 if new.deleted then new.count:=old.count; new.date:=old.date; new.note:=old.note; new.deleted_by:=me; new.deleted_at:=now(); end if;
 return new;
end $$;
create trigger guard before insert or update on public.entries for each row execute function public.guard();

create function public.audit() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if tg_op='INSERT' then
  insert into entry_audit_logs(entry_id,customer_id,actor,action,entry_date,new_count,note) values(new.id,new.user_id,new.created_by,case when new.deleted then 'deleted' else 'created' end,new.date,new.count,new.note);
 elsif new.deleted and not old.deleted then
  insert into entry_audit_logs(entry_id,customer_id,actor,action,entry_date,old_count,note) values(new.id,new.user_id,auth.uid(),'deleted',old.date,old.count,old.note);
 elsif (new.count,new.date,new.note) is distinct from (old.count,old.date,old.note) then
  insert into entry_audit_logs(entry_id,customer_id,actor,action,entry_date,old_date,old_count,new_count,note) values(new.id,new.user_id,auth.uid(),'edited',new.date,old.date,old.count,new.count,new.note);
 end if; return null;
end $$;
create trigger audit after insert or update on public.entries for each row execute function public.audit();

-- Make yourself the owner (the ONLY way to become owner). Replace the email, then run this line:
-- update public.profiles set role='owner' where id=(select id from auth.users where email='YOUR_EMAIL');
