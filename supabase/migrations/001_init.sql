-- Kit de Ventas Inmobiliario: esquema inicial. Contrato en SPEC.md, sección 3.

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------
create table public.agents (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  whatsapp_number text check (whatsapp_number ~ '^\+[1-9][0-9]{7,14}$'),
  agency_name text check (char_length(agency_name) <= 120),
  avatar_url text check (char_length(avatar_url) <= 2048),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id) on delete cascade,
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(title) between 3 and 120),
  operation text not null check (operation in ('venta', 'alquiler')),
  property_type text not null
    check (property_type in ('departamento', 'casa', 'oficina', 'local', 'terreno', 'otro')),
  price numeric(14, 2) not null check (price > 0),
  currency text not null check (currency in ('USD', 'PEN')),
  district text not null check (char_length(district) between 2 and 80),
  area_m2 numeric(10, 2) check (area_m2 > 0),
  bedrooms integer check (bedrooms between 0 and 50),
  bathrooms integer check (bathrooms between 0 and 50),
  description_raw text check (char_length(description_raw) <= 4000),
  photos jsonb not null default '[]'::jsonb check (
    case
      when jsonb_typeof(photos) = 'array' then
        jsonb_array_length(photos) <= 10
        and not jsonb_path_exists(photos, 'strict $[*] ? (@.type() != "string")')
      else false
    end
  ),
  ai_copy jsonb check (ai_copy is null or jsonb_typeof(ai_copy) = 'object'),
  status text not null default 'active' check (status in ('active', 'sold')),
  created_at timestamptz not null default now()
);

create index properties_agent_created_idx on public.properties (agent_id, created_at desc);
create index properties_agent_active_idx on public.properties (agent_id) where status = 'active';

-- ---------------------------------------------------------------------------
-- Alta automática del agente al registrarse
-- ---------------------------------------------------------------------------
create function public.slugify(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from left(
    trim(both '-' from regexp_replace(
      lower(translate(
        coalesce(value, ''),
        'áàäâãéèëêíìïîóòöôõúùüûñçÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇ',
        'aaaaaeeeeiiiiooooouuuuncAAAAAEEEEIIIIOOOOOUUUUNC'
      )),
      '[^a-z0-9]+', '-', 'g'
    )),
    60
  ));
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120);
  v_base text := coalesce(nullif(public.slugify(v_name), ''), 'agente');
  v_slug text := v_base;
  v_constraint text;
begin
  for attempt in 1..10 loop
    begin
      insert into public.agents (id, full_name, slug) values (new.id, v_name, v_slug);
      return new;
    exception when unique_violation then
      get stacked diagnostics v_constraint = constraint_name;
      -- Solo se reintenta si lo repetido es el slug.
      if v_constraint is distinct from 'agents_slug_key' then
        raise;
      end if;
      v_slug := v_base || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
    end;
  end loop;
  raise exception 'No se pudo generar un slug único para el agente';
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Límite del plan free: máximo 2 propiedades activas
-- ---------------------------------------------------------------------------
create function public.enforce_free_plan_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan text;
  v_active integer;
begin
  if new.status <> 'active' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'active' and old.agent_id = new.agent_id then
    return new;
  end if;

  -- Bloquear al agente serializa altas simultáneas: la segunda ya ve la primera.
  select a.plan into v_plan from public.agents a where a.id = new.agent_id for update;

  if v_plan = 'free' then
    select count(*) into v_active
    from public.properties p
    where p.agent_id = new.agent_id and p.status = 'active' and p.id <> new.id;

    if v_active >= 2 then
      raise exception 'PLAN_LIMIT_REACHED' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

create trigger properties_enforce_free_plan_limit
  before insert or update on public.properties
  for each row execute function public.enforce_free_plan_limit();

revoke execute on function public.slugify(text) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.enforce_free_plan_limit() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Permisos (por columna donde el usuario no debe poder escribir)
-- ---------------------------------------------------------------------------
revoke all on public.agents, public.properties from anon, authenticated;

grant select (id, full_name, slug, whatsapp_number, agency_name, avatar_url, created_at)
  on public.agents to anon;
grant select on public.agents to authenticated;
grant update (full_name, whatsapp_number, agency_name, avatar_url)
  on public.agents to authenticated;

grant select on public.properties to anon, authenticated;
grant insert (
  agent_id, slug, title, operation, property_type, price, currency, district,
  area_m2, bedrooms, bathrooms, description_raw, photos, ai_copy, status
) on public.properties to authenticated;
grant update (
  title, operation, property_type, price, currency, district,
  area_m2, bedrooms, bathrooms, description_raw, photos, ai_copy, status
) on public.properties to authenticated;
grant delete on public.properties to authenticated;

grant all on public.agents, public.properties to service_role;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.agents enable row level security;
alter table public.properties enable row level security;

create policy "agents: lectura pública" on public.agents
  for select to anon, authenticated
  using (true);

create policy "agents: el dueño edita su perfil" on public.agents
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "properties: lectura pública de activas" on public.properties
  for select to anon, authenticated
  using (status = 'active');

create policy "properties: el dueño lee todas las suyas" on public.properties
  for select to authenticated
  using ((select auth.uid()) = agent_id);

create policy "properties: el dueño crea" on public.properties
  for insert to authenticated
  with check ((select auth.uid()) = agent_id);

create policy "properties: el dueño edita" on public.properties
  for update to authenticated
  using ((select auth.uid()) = agent_id)
  with check ((select auth.uid()) = agent_id);

create policy "properties: el dueño borra" on public.properties
  for delete to authenticated
  using ((select auth.uid()) = agent_id);
