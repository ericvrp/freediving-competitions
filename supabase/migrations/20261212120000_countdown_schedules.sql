begin;

create function public.countdown_schedule_valid(payload jsonb)
returns boolean language plpgsql immutable strict set search_path = '' as $$
declare row_data jsonb;
begin
  if octet_length(payload::text) > 524288
    or jsonb_typeof(payload) <> 'object'
    or not (payload ?& array['officialTops', 'fullCountUp', 'showBreaks'])
    or payload - array['officialTops', 'fullCountUp', 'showBreaks'] <> '{}'::jsonb
    or jsonb_typeof(payload->'fullCountUp') <> 'boolean'
    or jsonb_typeof(payload->'showBreaks') <> 'boolean'
    or jsonb_typeof(payload->'officialTops') <> 'array' then
    return false;
  end if;
  if jsonb_array_length(payload->'officialTops') not between 1 and 2000 then
    return false;
  end if;
  for row_data in select value from jsonb_array_elements(payload->'officialTops') loop
    if jsonb_typeof(row_data) <> 'object'
      or not (row_data ?& array['timestamp','name','zone','followingBreakText','timeOffsetMinutesSinceCreation'])
      or row_data - array['timestamp','name','zone','followingBreakText','timeOffsetMinutesSinceCreation','announceStart'] <> '{}'::jsonb
      or jsonb_typeof(row_data->'timestamp') <> 'string'
      or row_data->>'timestamp' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](\.[0-9]{1,3})?Z$'
      or jsonb_typeof(row_data->'name') <> 'string' or char_length(row_data->>'name') > 200
      or jsonb_typeof(row_data->'zone') <> 'string' or char_length(row_data->>'zone') > 80
      or jsonb_typeof(row_data->'followingBreakText') <> 'string' or char_length(row_data->>'followingBreakText') > 500
      or jsonb_typeof(row_data->'timeOffsetMinutesSinceCreation') <> 'number'
      or abs((row_data->>'timeOffsetMinutesSinceCreation')::numeric) > 1000000000
      or (row_data ? 'announceStart' and jsonb_typeof(row_data->'announceStart') <> 'boolean') then
      return false;
    end if;
    perform (row_data->>'timestamp')::timestamptz;
  end loop;
  return true;
exception when data_exception then
  return false;
end;
$$;

create table public.countdown_schedules (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null check (name ~ '[^[:space:]]' and char_length(name) <= 100),
  payload jsonb not null check (public.countdown_schedule_valid(payload)),
  schema_version integer not null default 1 check (schema_version = 1),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index countdown_schedules_owner_idx on public.countdown_schedules(owner_id);

create table public.countdown_schedule_shares (
  schedule_id uuid references public.countdown_schedules(id) on delete cascade,
  recipient_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (schedule_id, recipient_id)
);
create index countdown_schedule_shares_recipient_idx on public.countdown_schedule_shares(recipient_id);

-- Orphan cleanup can delete these rows after independently verifying account
-- deletion. Deleting an orphaned owned schedule also removes its grants.
comment on column public.countdown_schedules.owner_id is 'Auth user ID; deliberately no Auth foreign key.';
comment on column public.countdown_schedule_shares.recipient_id is 'Auth user ID; deliberately no Auth foreign key.';

create table public.countdown_schedule_share_limits (
  actor_id uuid primary key,
  window_start timestamptz not null,
  attempts integer not null
);

alter table public.countdown_schedules enable row level security;
alter table public.countdown_schedule_shares enable row level security;
alter table public.countdown_schedule_share_limits enable row level security;
revoke all on public.countdown_schedules, public.countdown_schedule_shares,
  public.countdown_schedule_share_limits from public, anon, authenticated, service_role;
grant select on public.countdown_schedules, public.countdown_schedule_shares to authenticated;

create policy countdown_schedule_read_own_grant on public.countdown_schedule_shares
  for select to authenticated using (recipient_id = (select auth.uid()));
create policy countdown_schedule_read on public.countdown_schedules
  for select to authenticated using (
    owner_id = (select auth.uid()) or exists (
      select 1 from public.countdown_schedule_shares grant_row
      where grant_row.schedule_id = countdown_schedules.id
        and grant_row.recipient_id = (select auth.uid())
    )
  );

create function public.countdown_schedule_list()
returns table(id uuid, name text, owned boolean, revision integer, updated_at timestamptz,
  start_count integer, first_start timestamptz, last_start timestamptz)
language sql stable set search_path = '' as $$
  select s.id, s.name, s.owner_id = auth.uid(), s.revision, s.updated_at,
    summary.start_count, summary.first_start, summary.last_start
  from public.countdown_schedules s
  cross join lateral (
    select count(*)::integer as start_count,
      min((row_data->>'timestamp')::timestamptz) as first_start,
      max((row_data->>'timestamp')::timestamptz) as last_start
    from jsonb_array_elements(s.payload->'officialTops') row_data
  ) summary
  order by s.updated_at desc, s.id;
$$;

create function public.countdown_schedule_mutate(
  operation text, target uuid default null, expected_revision integer default null,
  new_name text default null, new_payload jsonb default null,
  expected_recipients uuid[] default null, recipient uuid default null
) returns integer language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  saved public.countdown_schedules;
  recipients uuid[];
begin
  if actor is null then raise insufficient_privilege; end if;
  if operation = 'remove' then
    perform 1 from public.countdown_schedules s where s.id = target and exists (
      select 1 from public.countdown_schedule_shares
      where schedule_id = s.id and recipient_id = actor
    ) for update;
    if not found then return 1; end if;
    delete from public.countdown_schedule_shares where schedule_id = target and recipient_id = actor;
    return 1;
  end if;

  select * into saved from public.countdown_schedules where id = target and owner_id = actor for update;
  if not found then return null; end if;
  if operation = 'revoke' then
    delete from public.countdown_schedule_shares where schedule_id = target and recipient_id = recipient;
    return saved.revision;
  end if;
  if expected_revision is distinct from saved.revision then return null; end if;

  case operation
    when 'rename' then
      update public.countdown_schedules
        set name = btrim(new_name), revision = revision + 1, updated_at = clock_timestamp()
        where id = target returning revision into saved.revision;
    when 'overwrite' then
      select array(select recipient_id from public.countdown_schedule_shares where schedule_id = target order by recipient_id)
        into recipients;
      if recipients is distinct from expected_recipients then return null; end if;
      update public.countdown_schedules
        set payload = new_payload, schema_version = 1, revision = revision + 1, updated_at = clock_timestamp()
        where id = target returning revision into saved.revision;
    when 'delete' then
      delete from public.countdown_schedules where id = target;
    else raise invalid_parameter_value;
  end case;
  return saved.revision;
end;
$$;

create function public.countdown_schedule_create(new_name text, new_payload jsonb)
returns table(id uuid, revision integer) language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  return query insert into public.countdown_schedules as saved(owner_id, name, payload)
    values (auth.uid(), btrim(new_name), new_payload)
    returning saved.id, saved.revision;
end;
$$;

create function public.countdown_schedule_access(actor uuid, target uuid, addresses text[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  attempts integer;
  share_result jsonb;
  request_time timestamptz := clock_timestamp();
begin
  perform 1 from public.countdown_schedules where id = target and owner_id = actor for update;
  if not found then return null; end if;
  if addresses is null then
    return (
      select coalesce(jsonb_agg(jsonb_build_object('id', s.recipient_id, 'email', u.email)
        order by s.recipient_id), '[]'::jsonb)
      from public.countdown_schedule_shares s left join auth.users u on u.id = s.recipient_id
      where s.schedule_id = target
    );
  end if;

  if cardinality(addresses) not between 1 and 10 or exists (
    select 1 from unnest(addresses) address where address is null or char_length(address) > 254
      or address !~ '^[^[:space:]@,]+@[^[:space:]@,]+\.[^[:space:]@,]+$'
  ) then raise invalid_parameter_value; end if;

  insert into public.countdown_schedule_share_limits as limits(actor_id, window_start, attempts)
    values (actor, request_time, 1)
    on conflict (actor_id) do update set
      window_start = case when limits.window_start <= request_time - interval '1 minute'
        then request_time else limits.window_start end,
      attempts = case when limits.window_start <= request_time - interval '1 minute'
        then 1 else least(limits.attempts + 1, 11) end
    returning limits.attempts into attempts;
  if attempts > 10 then return jsonb_build_object('limited', true); end if;

  with eligible as materialized (
    select (array_agg(u.id))[1] as id, lower(u.email) as address
    from auth.users u where u.email_confirmed_at is not null
      and u.deleted_at is null and not coalesce(u.is_anonymous, false)
      and (u.banned_until is null or u.banned_until <= request_time)
      and lower(u.email) = any(addresses)
    group by lower(u.email)
    having count(*) = 1 and bool_and(u.id <> actor)
  ), inserted as (
    insert into public.countdown_schedule_shares(schedule_id, recipient_id)
      select target, id from eligible on conflict do nothing returning recipient_id
  )
  select jsonb_build_object(
    'shared', count(*),
    'failed', cardinality(addresses) - count(*),
    'failed_addresses', array(select unnest(addresses) except select address from eligible order by 1)
  ) into share_result from eligible;
  return share_result;
end;
$$;

revoke all on function public.countdown_schedule_valid(jsonb),
  public.countdown_schedule_list(), public.countdown_schedule_create(text, jsonb),
  public.countdown_schedule_mutate(text, uuid, integer, text, jsonb, uuid[], uuid),
  public.countdown_schedule_access(uuid, uuid, text[]) from public, anon, authenticated, service_role;
grant execute on function public.countdown_schedule_list(), public.countdown_schedule_create(text, jsonb),
  public.countdown_schedule_mutate(text, uuid, integer, text, jsonb, uuid[], uuid) to authenticated;
grant execute on function public.countdown_schedule_access(uuid, uuid, text[]) to service_role;

commit;
