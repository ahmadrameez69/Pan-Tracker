create table public.entries(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null check (length(id)<=64), date date not null, count int not null check (count between 0 and 200),
 note text not null default '' check (length(note)<=200), ts bigint not null default 0,
 updated_at bigint not null default 0, deleted boolean not null default false, primary key(user_id,id));
alter table public.entries enable row level security;
create policy own on public.entries for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create function public.keep_newest() returns trigger language plpgsql as
$$ begin if new.updated_at < old.updated_at then return null; end if; return new; end $$;
create trigger newest before update on public.entries for each row execute function public.keep_newest();
