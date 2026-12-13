begin;

set local search_path = pg_catalog;

create schema if not exists wowpolis;
revoke all on schema wowpolis from public, anon, authenticated;
grant usage on schema wowpolis to anon, authenticated, service_role;

create table if not exists wowpolis.projects (
  id bigint generated always as identity primary key,
  name text not null check (name ~ '^[A-Za-z0-9][A-Za-z0-9._ -]{0,79}$' and name !~ '[. ]$'),
  slug text generated always as (lower(name)) stored unique,
  revision uuid not null unique,
  summary text not null check (length(btrim(summary)) between 1 and 20000),
  repo text not null check (repo ~ '^[a-zA-Z0-9-]{1,39}/[a-zA-Z0-9._-]{1,100}$'),
  package text not null check (package ~ '^[A-Za-z0-9]([A-Za-z0-9._-]*[A-Za-z0-9])?$' and length(package) <= 200)
);

alter table wowpolis.projects add column if not exists imported_log text;
alter table wowpolis.projects add column if not exists log_edited boolean not null default false;

create table if not exists wowpolis.files (
  project_id bigint references wowpolis.projects on delete cascade,
  filename text not null,
  content bytea not null check (octet_length(content) between 1 and 5242880),
  primary key (project_id, filename)
);

alter table wowpolis.files drop constraint if exists files_filename_check;
update wowpolis.files set filename = case filename
  when 'snippet_1.py' then 'foo.py'
  when 'snippet_2.py' then 'bar.py'
  when 'snippet_3.py' then 'baz.py'
end where filename in ('snippet_1.py', 'snippet_2.py', 'snippet_3.py');
alter table wowpolis.files add constraint files_filename_check
  check (filename in ('sprite.png','thumb.png','foo.py','bar.py','baz.py'));

create or replace function wowpolis.code_lines(source_text text)
returns integer language sql immutable strict security invoker set search_path = '' as $$
  select greatest(1, length(body) - length(replace(body, E'\n', '')) + 1)
  from (select rtrim(replace(replace(source_text, E'\r\n', E'\n'), E'\r', E'\n'), E'\n') as body) as lines
$$;
revoke all on function wowpolis.code_lines(text) from public, anon, authenticated;
grant execute on function wowpolis.code_lines(text) to service_role;
alter table wowpolis.files add column if not exists line_count integer;
update wowpolis.files set line_count = wowpolis.code_lines(convert_from(content, 'UTF8'))
where filename in ('foo.py','bar.py','baz.py') and line_count is null;

create table if not exists wowpolis.changes (
  project_id bigint references wowpolis.projects on delete cascade,
  position integer check (position between 1 and 10000),
  kind text not null check (kind in ('info', 'warn')),
  message text not null check (length(btrim(message)) between 1 and 2000),
  primary key (project_id, position)
);

alter table wowpolis.projects enable row level security;
alter table wowpolis.files enable row level security;
alter table wowpolis.changes enable row level security;

revoke all on wowpolis.projects, wowpolis.files, wowpolis.changes from public, anon, authenticated;
grant select (id, name, slug, revision, summary, repo, package) on wowpolis.projects to anon, authenticated;
grant select on wowpolis.files, wowpolis.changes to anon, authenticated;
grant select, insert, update, delete on wowpolis.projects, wowpolis.files, wowpolis.changes to service_role;
grant usage on sequence wowpolis.projects_id_seq to service_role;

drop policy if exists published on wowpolis.projects;
create policy published on wowpolis.projects for select to anon, authenticated using (true);
drop policy if exists published on wowpolis.files;
create policy published on wowpolis.files for select to anon, authenticated using (true);
drop policy if exists published on wowpolis.changes;
create policy published on wowpolis.changes for select to anon, authenticated using (true);

create or replace function public.wowpolis_changes(version_id uuid, start_at integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('kind', c.kind, 'message', c.message)
      order by c.position), '[]'::jsonb)
  from wowpolis.changes c
  where c.project_id = (select id from wowpolis.projects where revision = version_id)
    and start_at >= 0
    and c.position > start_at
    and c.position::bigint <= start_at::bigint + case when start_at = 0 then 3 else 5 end
$$;

create or replace function public.wowpolis_index()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', p.name, 'revision', p.revision, 'repo', p.repo,
    'package', p.package, 'summary', p.summary,
    'changes', public.wowpolis_changes(p.revision, 0),
    'lines', (select jsonb_agg(f.line_count order by case f.filename
               when 'foo.py' then 1 when 'bar.py' then 2 else 3 end)
              from wowpolis.files f where f.project_id = p.id and f.filename in ('foo.py','bar.py','baz.py')),
    'total', (select count(*) from wowpolis.changes c where c.project_id = p.id)
  ) order by p.slug ~ 'rithms?$', p.id), '[]'::jsonb)
  from wowpolis.projects p
$$;

create or replace function public.wowpolis_examples(version_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_agg(convert_from(f.content, 'UTF8')
    order by case f.filename when 'foo.py' then 1 when 'bar.py' then 2 else 3 end)
  from wowpolis.files f join wowpolis.projects p on f.project_id = p.id
  where p.revision = version_id and f.filename in ('foo.py','bar.py','baz.py')
$$;

create or replace function public.wowpolis_image(version_id uuid, small boolean)
returns text language sql stable security invoker set search_path = '' as $$
  select encode(f.content, 'base64') from wowpolis.files f
  join wowpolis.projects p on p.id = f.project_id
  where p.revision = version_id and f.filename = case when small then 'thumb.png' else 'sprite.png' end
$$;

create or replace function public.wowpolis_links(version_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('repo', repo, 'package', package)
  from wowpolis.projects where revision = version_id
$$;

create or replace function public.bonsai_read(project_name text, include_log boolean)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'name', p.name, 'revision', p.revision,
    'total', (select count(*) from wowpolis.changes where project_id = p.id),
    'changes', case when include_log then (
      select coalesce(jsonb_agg(jsonb_build_object('number', position, 'kind', kind, 'message', message)
        order by position), '[]'::jsonb) from wowpolis.changes where project_id = p.id
    ) end
  ) from wowpolis.projects p where p.slug = lower(project_name)
$$;

create or replace function public.bonsai_publish(
  operation text, project_name text, expected uuid, next_id uuid, payload jsonb, log_mode text
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  target bigint;
  prior uuid;
  edited boolean;
  previous_hash text;
  incoming_hash text := md5((payload->'changes')::text);
  keep boolean := false;
  slot text;
begin
  if operation in ('project', 'update') then
    if jsonb_typeof(payload->'changes') is distinct from 'array' or
       jsonb_typeof(payload->'snippets') is distinct from 'object' then
      raise exception 'Invalid project files';
    end if;
    if jsonb_array_length(payload->'changes') > 10000 then
      return jsonb_build_object('status', 'full');
    end if;
  end if;
  if operation = 'project' then
    insert into wowpolis.projects (name, revision, summary, repo, package, imported_log)
      values (project_name, next_id, payload->>'summary', payload->>'repo', payload->>'package', incoming_hash)
      on conflict (slug) do nothing returning id into target;
    if not found then return jsonb_build_object('status', 'duplicate'); end if;
  elsif operation in ('update', 'delete') then
    select id, revision, log_edited, imported_log into target, prior, edited, previous_hash
    from wowpolis.projects where slug = lower(project_name) for update;
    if not found then return jsonb_build_object('status', 'missing'); end if;
    if prior is distinct from expected then return jsonb_build_object('status', 'conflict'); end if;
    if operation = 'delete' then
      delete from wowpolis.projects where id = target;
      return jsonb_build_object('status', 'deleted');
    end if;
    if log_mode is null or log_mode not in ('auto', 'keep', 'replace') then
      raise exception 'Invalid log mode';
    end if;
    if log_mode = 'auto' and edited and incoming_hash is distinct from previous_hash then
      return jsonb_build_object('status','diverged');
    end if;
    keep := log_mode = 'keep' or (log_mode = 'auto' and edited);
    update wowpolis.projects set name = project_name, revision = next_id, summary = payload->>'summary',
      repo = payload->>'repo', package = payload->>'package', imported_log = incoming_hash,
      log_edited = keep where id = target;
    delete from wowpolis.files where project_id = target;
    if not keep then delete from wowpolis.changes where project_id = target; end if;
  else
    raise exception 'Invalid operation';
  end if;

  insert into wowpolis.files (project_id, filename, content) values
    (target, 'sprite.png', decode(payload->>'sprite', 'base64')),
    (target, 'thumb.png', decode(payload->>'thumb', 'base64'));
  foreach slot in array array['foo.py','bar.py','baz.py'] loop
    insert into wowpolis.files (project_id, filename, content, line_count)
      values (target, slot, convert_to(payload->'snippets'->>slot, 'UTF8'),
        wowpolis.code_lines(payload->'snippets'->>slot));
  end loop;
  if not keep then
    insert into wowpolis.changes (project_id, position, kind, message)
      select target, n, item->>'kind', item->>'message'
      from jsonb_array_elements(payload->'changes') with ordinality as log(item, n);
  end if;
  return jsonb_build_object('status', 'published', 'revision', next_id, 'kept', keep);
end
$$;

create or replace function public.bonsai_post(
  project_name text, expected uuid, next_id uuid, action text, entry_no integer, category text, body text
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  target bigint;
  prior uuid;
  total integer;
begin
  select id, revision into target, prior from wowpolis.projects
    where slug = lower(project_name) for update;
  if not found then return jsonb_build_object('status', 'missing'); end if;
  if prior is distinct from expected then return jsonb_build_object('status', 'conflict'); end if;
  select count(*) into total from wowpolis.changes where project_id = target;

  if action = 'add' then
    if total >= 10000 then return jsonb_build_object('status','full'); end if;
    entry_no := total + 1;
    insert into wowpolis.changes (project_id, position, kind, message)
      values (target, entry_no, category, body);
  elsif entry_no is null or entry_no not between 1 and total then
    return jsonb_build_object('status','range');
  elsif action = 'edit' then
    update wowpolis.changes set message = body where project_id = target and position = entry_no;
  elsif action = 'become' then
    update wowpolis.changes set kind = category where project_id = target and position = entry_no;
  elsif action = 'delete' then
    with removed as (
      delete from wowpolis.changes where project_id = target and position >= entry_no
      returning project_id, position, kind, message
    )
    insert into wowpolis.changes (project_id, position, kind, message)
      select project_id, position - 1, kind, message from removed
      where position > entry_no order by position;
  else
    raise exception 'Invalid post action';
  end if;
  update wowpolis.projects set revision = next_id, log_edited = true where id = target;
  return jsonb_build_object('status','saved','revision',next_id,'number',entry_no);
end
$$;

revoke all on function public.wowpolis_index(), public.wowpolis_changes(uuid, integer),
  public.wowpolis_image(uuid, boolean), public.wowpolis_examples(uuid), public.wowpolis_links(uuid),
  public.bonsai_read(text, boolean), public.bonsai_publish(text, text, uuid, uuid, jsonb, text),
  public.bonsai_post(text, uuid, uuid, text, integer, text, text) from public, anon, authenticated;

grant execute on function public.wowpolis_index(), public.wowpolis_changes(uuid, integer),
  public.wowpolis_image(uuid, boolean), public.wowpolis_examples(uuid), public.wowpolis_links(uuid)
  to anon, authenticated, service_role;
grant execute on function public.bonsai_read(text, boolean),
  public.bonsai_publish(text, text, uuid, uuid, jsonb, text),
  public.bonsai_post(text, uuid, uuid, text, integer, text, text) to service_role;

notify pgrst, 'reload schema';
commit;
