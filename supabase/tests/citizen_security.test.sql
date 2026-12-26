begin;

select plan(25);

select ok(
  to_regclass('public.citizen_profiles') is not null,
  'citizen profile table exists'
);

select ok(
  exists (
    select 1
    from pg_constraint
    where conrelid = 'public.citizen_profiles'::regclass
      and contype = 'f'
      and conkey = array[
        (select attnum
         from pg_attribute
         where attrelid = 'public.citizen_profiles'::regclass
           and attname = 'user_id')
      ]::smallint[]
      and confrelid = 'auth.users'::regclass
  ),
  'profile user_id references auth.users'
);

select ok(
  exists (
    select 1
    from pg_constraint
    where conrelid = 'public.citizen_profiles'::regclass
      and contype in ('p', 'u')
      and conkey = array[
        (select attnum
         from pg_attribute
         where attrelid = 'public.citizen_profiles'::regclass
           and attname = 'citizen_identifier')
      ]::smallint[]
  ),
  'citizen identifier is unique'
);

select ok(
  exists (
    select 1
    from pg_attribute a
    join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where a.attrelid = 'public.citizen_profiles'::regclass
      and a.attname = 'level'
      and pg_get_expr(d.adbin, d.adrelid) = '0'
  ),
  'new profiles start at Level 0'
);

select ok(
  (select relrowsecurity
   from pg_class
   where oid = 'public.citizen_profiles'::regclass),
  'citizen profile RLS is enabled'
);

select ok(
  exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'citizen_profiles'
      and cmd = 'SELECT'
      and 'authenticated' = any(roles)
      and position('auth.uid()' in qual) > 0
      and position('user_id' in qual) > 0
  ),
  'profile SELECT policy is scoped to auth.uid()'
);

select ok(
  has_table_privilege('authenticated', 'public.citizen_profiles', 'SELECT'),
  'authenticated citizens can select profiles subject to RLS'
);

select ok(
  not has_table_privilege('authenticated', 'public.citizen_profiles', 'INSERT')
    and not has_table_privilege('authenticated', 'public.citizen_profiles', 'UPDATE')
    and not has_table_privilege('authenticated', 'public.citizen_profiles', 'DELETE'),
  'citizens cannot directly insert, update, or delete profiles'
);

select ok(
  to_regclass('public.citizen_orientation_progress') is not null,
  'orientation progress table exists'
);

select ok(
  to_regclass('public.citizen_policy_documents') is not null,
  'policy document registry exists'
);

select ok(
  (select relrowsecurity
   from pg_class
   where oid = 'public.citizen_policy_documents'::regclass),
  'policy document registry RLS is enabled'
);

select ok(
  not has_table_privilege(
    'authenticated',
    'public.citizen_policy_documents',
    'SELECT'
  )
    and not has_table_privilege(
      'anon',
      'public.citizen_policy_documents',
      'SELECT'
    ),
  'clients cannot edit or read the private policy registry'
);

select ok(
  exists (
    select 1
    from pg_index
    where indrelid = 'public.citizen_policy_documents'::regclass
      and indisunique
      and indpred is not null
  ),
  'only one current version per policy can be published'
);

select ok(
  to_regclass('public.citizen_policy_consents') is not null,
  'policy consent audit table exists'
);

select ok(
  (select count(*) = 2
   from pg_constraint
   where conrelid = 'public.citizen_policy_consents'::regclass
     and confrelid = 'public.citizen_policy_documents'::regclass
     and contype = 'f'),
  'consent receipts reference immutable policy versions'
);

select ok(
  (select relrowsecurity
   from pg_class
   where oid = 'public.citizen_policy_consents'::regclass),
  'policy consent RLS is enabled'
);

select ok(
  exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'citizen_policy_consents'
      and cmd = 'SELECT'
      and 'authenticated' = any(roles)
      and position('auth.uid()' in qual) > 0
      and position('user_id' in qual) > 0
  ),
  'policy consent SELECT is scoped to auth.uid()'
);

select ok(
  not has_table_privilege('authenticated', 'public.citizen_policy_consents', 'INSERT')
    and not has_table_privilege('authenticated', 'public.citizen_policy_consents', 'UPDATE')
    and not has_table_privilege('authenticated', 'public.citizen_policy_consents', 'DELETE'),
  'citizens cannot alter consent audit records'
);

select ok(
  (select relrowsecurity
   from pg_class
   where oid = 'public.citizen_orientation_progress'::regclass),
  'orientation progress RLS is enabled'
);

select ok(
  exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'citizen_orientation_progress'
      and cmd = 'SELECT'
      and 'authenticated' = any(roles)
      and position('auth.uid()' in qual) > 0
      and position('user_id' in qual) > 0
  ),
  'orientation SELECT policy is scoped to auth.uid()'
);

select ok(
  not has_table_privilege(
    'authenticated',
    'public.citizen_orientation_progress',
    'INSERT'
  )
    and not has_table_privilege(
      'authenticated',
      'public.citizen_orientation_progress',
      'UPDATE'
    )
    and not has_table_privilege(
      'authenticated',
      'public.citizen_orientation_progress',
      'DELETE'
    ),
  'citizens cannot directly change orientation progression'
);

select ok(
  has_function_privilege(
    'authenticated',
    'public.create_citizen_records()',
    'EXECUTE'
  ) = false,
  'citizens cannot call the security-definer trigger function'
);

select ok(
  exists (
    select 1
    from pg_trigger
    where tgrelid = 'auth.users'::regclass
      and tgname = 'on_auth_user_created_create_citizen_records'
      and not tgisinternal
  ),
  'profile records are created by the auth user trigger'
);

select ok(
  position(
    'current Terms of Use and Privacy Policy consent is required'
    in pg_get_functiondef('public.create_citizen_records()'::regprocedure)
  ) > 0,
  'signup trigger rejects missing or outdated policy consent'
);

select ok(
  exists (
    select 1
    from pg_constraint
    where conrelid = 'public.citizen_profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%level%>= 0%'
  ),
  'profile level cannot be negative'
);

select * from finish();
rollback;
