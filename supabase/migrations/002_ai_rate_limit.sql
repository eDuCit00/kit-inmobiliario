-- Tope diario de generaciones de IA (POST /api/generate-copy). Contrato en SPEC.md, secciones 2 y 3.
--
-- La API reserva un cupo ANTES de llamar a Gemini y lo libera si la generación falla: así solo cuentan
-- las exitosas y diez peticiones simultáneas no pueden pasar todas cuando queda un cupo.
--
-- El agente no puede leer ni escribir esta tabla, ni siquiera sus filas. Si pudiera leer los `id`,
-- podría liberar con la anon key las reservas de sus propias generaciones en curso y superar el tope.
-- Todo pasa por las dos funciones de abajo.

create table public.ai_copy_usage (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index ai_copy_usage_agent_created_idx on public.ai_copy_usage (agent_id, created_at desc);

alter table public.ai_copy_usage enable row level security;
-- Sin políticas ni permisos para anon y authenticated: RLS niega todo acceso directo.
revoke all on public.ai_copy_usage from anon, authenticated;
grant all on public.ai_copy_usage to service_role;

-- Reserva una generación para el agente con sesión. Límites: free 5 y pro 50 cada 24 horas
-- (deben coincidir con AI_DAILY_LIMITS de src/lib/schemas.ts).
-- Sin cupo lanza 'AI_RATE_LIMIT_REACHED' con el plan en DETAIL, para que la API arme el mensaje.
create function public.reserve_ai_copy_usage()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agent uuid := auth.uid();
  v_plan text;
  v_used integer;
  v_limit integer;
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

  select count(*) into v_used
  from public.ai_copy_usage u
  where u.agent_id = v_agent and u.created_at > now() - interval '24 hours';

  v_limit := case v_plan when 'pro' then 50 else 5 end;
  if v_used >= v_limit then
    raise exception 'AI_RATE_LIMIT_REACHED' using errcode = 'P0001', detail = v_plan;
  end if;

  insert into public.ai_copy_usage (agent_id) values (v_agent) returning id into v_id;
  return v_id;
end;
$$;

-- Devuelve el cupo de una generación que falló. Solo el dueño y conociendo el id, que nunca es legible.
create function public.release_ai_copy_usage(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.ai_copy_usage where id = p_id and agent_id = auth.uid();
$$;

revoke execute on function public.reserve_ai_copy_usage() from public, anon;
revoke execute on function public.release_ai_copy_usage(uuid) from public, anon;
grant execute on function public.reserve_ai_copy_usage() to authenticated, service_role;
grant execute on function public.release_ai_copy_usage(uuid) to authenticated, service_role;
