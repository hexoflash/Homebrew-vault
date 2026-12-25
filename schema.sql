create table profiles(id uuid primary key references auth.users on delete cascade, role text not null default 'user');
create function new_user() returns trigger language plpgsql security definer set search_path=public as $$begin insert into profiles(id) values(new.id); return new; end$$;
create trigger on_signup after insert on auth.users for each row execute function new_user();
create function is_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
create table projects(
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users,
 name text not null check(length(name) between 2 and 80), description text not null, console text not null check(console in('PS4','PS5','PS4 & PS5')),
 category text not null check(category in('PS4 Mods','PS5 Mods','PS4 Homebrew','PS5 Homebrew','PKG Utilities','Themes','Tools','Other Community Projects')),
 version text not null, compatibility text not null, instructions text not null, changelog text not null, developer text not null,
 cover_path text not null, screenshots text[] not null default '{}', file_path text, external_url text check(external_url ~ '^https://'),
 file_name text not null, file_size text not null, rights_proof text not null check(length(rights_proof)>9),
 status text not null default 'pending' check(status in('pending','approved','rejected')), downloads int not null default 0, created_at timestamptz not null default now(),
 check(file_path is not null or external_url is not null),
 check(file_path is null or (file_path like user_id::text||'/%' and file_path ~* '\.(pkg|zip|7z|elf|bin)$')),
 check(cover_path like user_id::text||'/%'));
create function force_pending() returns trigger language plpgsql as $$begin
 new.status:='pending'; new.downloads:=0; new.created_at:=now();
 if exists(select 1 from unnest(new.screenshots) s where s not like new.user_id::text||'/%') then raise 'bad path'; end if;
 return new; end$$;
create trigger pending before insert on projects for each row execute function force_pending();
create table settings(id int primary key check(id=1), ads jsonb not null);
insert into settings values(1,'{"banner":true,"between":true,"sidebar":true,"detail":true}');
alter table profiles enable row level security; alter table projects enable row level security; alter table settings enable row level security;
create policy own on profiles for select using(id=auth.uid());
create policy read on projects for select using(status='approved' or user_id=auth.uid() or is_admin());
create policy submit on projects for insert with check(user_id=auth.uid());
create policy edit on projects for update using(is_admin());
create policy remove on projects for delete using(is_admin());
create policy read on settings for select using(true);
create policy edit on settings for update using(is_admin());
create function record_download(pid uuid) returns void language sql security definer set search_path=public as $$update projects set downloads=downloads+1 where id=pid and status='approved'$$;
insert into storage.buckets(id,name,public,file_size_limit) values('uploads','uploads',false,524288000);
create policy up on storage.objects for insert to authenticated with check(bucket_id='uploads' and (storage.foldername(name))[1]=auth.uid()::text);
create policy down on storage.objects for select using(bucket_id='uploads' and (public.is_admin() or (storage.foldername(name))[1]=auth.uid()::text
 or exists(select 1 from public.projects p where p.status='approved' and (objects.name in(p.file_path,p.cover_path) or objects.name=any(p.screenshots)))));
create policy wipe on storage.objects for delete using(bucket_id='uploads' and public.is_admin());
