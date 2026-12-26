create table public.citizen_policy_documents (
  policy_key text not null
    check (policy_key in ('terms_of_use', 'privacy_policy')),
  version text not null
    check (char_length(btrim(version)) between 1 and 64),
  document_url text not null
    check (document_url ~ '^https://'),
  published_at timestamptz not null default now(),
  is_current boolean not null default false,
  primary key (policy_key, version)
);

create unique index one_current_version_per_citizen_policy
  on public.citizen_policy_documents (policy_key)
  where is_current;

create table public.citizen_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  citizen_identifier text not null unique default (
    'SN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  display_name text not null
    check (char_length(btrim(display_name)) between 1 and 80),
  registered_at timestamptz not null default now(),
  level smallint not null default 0 check (level >= 0),
  clearance smallint not null default 0 check (clearance >= 0),
  roles text[] not null default array['citizen']::text[]
);

create table public.citizen_orientation_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  assessment_version text,
  started_at timestamptz,
  completed_at timestamptz,
  check ((status = 'completed') = (completed_at is not null))
);

create table public.citizen_policy_consents (
  user_id uuid primary key references auth.users (id) on delete cascade,
  terms_policy_key text not null default 'terms_of_use'
    check (terms_policy_key = 'terms_of_use'),
  terms_version text not null,
  terms_accepted_at timestamptz not null default now(),
  privacy_policy_key text not null default 'privacy_policy'
    check (privacy_policy_key = 'privacy_policy'),
  privacy_version text not null,
  privacy_accepted_at timestamptz not null default now(),
  foreign key (terms_policy_key, terms_version)
    references public.citizen_policy_documents (policy_key, version),
  foreign key (privacy_policy_key, privacy_version)
    references public.citizen_policy_documents (policy_key, version)
);

alter table public.citizen_policy_documents enable row level security;
alter table public.citizen_profiles enable row level security;
alter table public.citizen_orientation_progress enable row level security;
alter table public.citizen_policy_consents enable row level security;

revoke all on table public.citizen_policy_documents from anon, authenticated;
revoke all on table public.citizen_profiles from anon, authenticated;
revoke all on table public.citizen_orientation_progress from anon, authenticated;
revoke all on table public.citizen_policy_consents from anon, authenticated;

grant select on table public.citizen_profiles to authenticated;
grant select on table public.citizen_orientation_progress to authenticated;
grant select on table public.citizen_policy_consents to authenticated;

create policy "Citizens can read their own profile"
  on public.citizen_profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Citizens can read their own orientation progress"
  on public.citizen_orientation_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Citizens can read their own policy consent"
  on public.citizen_policy_consents
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create function public.create_citizen_records()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_display_name text :=
    nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '');
  requested_terms_version text :=
    nullif(btrim(new.raw_user_meta_data ->> 'terms_version'), '');
  requested_privacy_version text :=
    nullif(btrim(new.raw_user_meta_data ->> 'privacy_version'), '');
  current_terms_version text;
  current_privacy_version text;
begin
  if requested_display_name is null
    or char_length(requested_display_name) > 80 then
    raise exception 'Citizen display name must contain 1 to 80 characters';
  end if;

  select version into current_terms_version
  from public.citizen_policy_documents
  where policy_key = 'terms_of_use' and is_current;

  select version into current_privacy_version
  from public.citizen_policy_documents
  where policy_key = 'privacy_policy' and is_current;

  if current_terms_version is null
    or current_privacy_version is null
    or requested_terms_version is distinct from current_terms_version
    or requested_privacy_version is distinct from current_privacy_version then
    raise exception 'Current Terms of Use and Privacy Policy consent is required';
  end if;

  insert into public.citizen_profiles (user_id, display_name)
  values (new.id, requested_display_name);

  insert into public.citizen_orientation_progress (user_id)
  values (new.id);

  insert into public.citizen_policy_consents (
    user_id,
    terms_version,
    privacy_version
  )
  values (
    new.id,
    current_terms_version,
    current_privacy_version
  );

  return new;
end;
$$;

revoke all on function public.create_citizen_records() from public, anon, authenticated;

create trigger on_auth_user_created_create_citizen_records
  after insert on auth.users
  for each row execute procedure public.create_citizen_records();
