-- Tope mensual de flyers con IA (POST /api/flyers/ai), solo Plan Pro. Contrato en SPEC.md, secciones 2 y 3.
--
-- Mismo patrón que 002_ai_rate_limit.sql: la API reserva ANTES de llamar a Gemini y libera si no sale
-- ningún flyer. Una fila = una generación (3 opciones). El agente no lee ni escribe la tabla: si viera
-- los `id`, podría liberar con la anon key las reservas de generaciones en curso y superar el tope.

create table public.ai_flyer_usage (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index ai_flyer_usage_agent_created_idx on public.ai_flyer_usage (agent_id, created_at desc);

alter table public.ai_flyer_usage enable row level security;
-- Sin políticas ni permisos para anon y authenticated: RLS niega todo acceso directo.
revoke all on public.ai_flyer_usage from anon, authenticated;
grant all on public.ai_flyer_usage to service_role;

-- Generaciones del agente con sesión en el mes calendario actual, en hora de Lima.
create function public.get_ai_flyer_usage()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.ai_flyer_usage u
  where u.agent_id = auth.uid()
    and u.created_at >= date_trunc('month', now() at time zone 'America/Lima') at time zone 'America/Lima';
$$;

-- Reserva una generación. Límite: 15 al mes (debe coincidir con AI_FLYER_MONTHLY_LIMIT de src/lib/schemas.ts).
-- Lanza 'PRO_REQUIRED' si el plan no es pro y 'AI_FLYER_LIMIT_REACHED' si no queda cupo.
create function public.reserve_ai_flyer_usage()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agent uuid := auth.uid();
  v_plan text;
  v_id uuid;
begin
  if v_agent is null then
    raise exception 'UNAUTHENTICATED' using errcode = '42501';
  end if;

  -- Bloquear al agente serializa peticiones simultáneas: la segunda ya ve la reserva de la primera.
  select a.plan into v_plan from public.agents a where a.id = v_agent for update;
  if not found then
    raise exception 'AGENT_NOT_FOUND' using errcode = 'P0002';
  end if;
  if v_plan <> 'pro' then
    raise exception 'PRO_REQUIRED' using errcode = 'P0001';
  end if;
  if public.get_ai_flyer_usage() >= 15 then
    raise exception 'AI_FLYER_LIMIT_REACHED' using errcode = 'P0001';
  end if;

  insert into public.ai_flyer_usage (agent_id) values (v_agent) returning id into v_id;
  return v_id;
end;
$$;

-- Devuelve el cupo de una generación que falló. Solo el dueño y conociendo el id, que nunca es legible.
create function public.release_ai_flyer_usage(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.ai_flyer_usage where id = p_id and agent_id = auth.uid();
$$;

revoke execute on function public.get_ai_flyer_usage() from public, anon;
revoke execute on function public.reserve_ai_flyer_usage() from public, anon;
revoke execute on function public.release_ai_flyer_usage(uuid) from public, anon;
grant execute on function public.get_ai_flyer_usage() to authenticated, service_role;
grant execute on function public.reserve_ai_flyer_usage() to authenticated, service_role;
grant execute on function public.release_ai_flyer_usage(uuid) to authenticated, service_role;
