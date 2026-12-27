import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { AI_DAILY_LIMITS, AI_FLYER_MONTHLY_LIMIT } from "@/lib/schemas";
import { DEMO_AGENT, DEMO_PROPERTIES } from "@/lib/server/demo/data";

const sql = (path: string) => readFileSync(new URL(`../supabase/${path}`, import.meta.url), "utf8");

// Lo mínimo de Supabase que necesita la migración, con los grants por defecto que da la plataforma.
const SUPABASE_STUB = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create schema extensions;
  grant usage on schema public, auth to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  create table auth.users (
    instance_id uuid, id uuid primary key, aud text, role text, email text unique, encrypted_password text,
    email_confirmed_at timestamptz, raw_app_meta_data jsonb, raw_user_meta_data jsonb,
    created_at timestamptz, updated_at timestamptz, confirmation_token text, recovery_token text,
    email_change text, email_change_token_new text);
  create table auth.identities (
    id uuid primary key, user_id uuid references auth.users(id) on delete cascade, provider_id text, provider text,
    identity_data jsonb, last_sign_in_at timestamptz, created_at timestamptz, updated_at timestamptz);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create function extensions.gen_salt(text) returns text language sql as $$ select 'salt' $$;
  create function extensions.crypt(text, text) returns text language sql as $$ select 'hash' $$;
`;

const ANA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const LUIS = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
let db: PGlite;
let counter = 0;

async function as<T extends object>(role: "anon" | string, query: string, params: unknown[] = []): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [role === "anon" ? "" : role]);
    await tx.exec(`set local role ${role === "anon" ? "anon" : "authenticated"}`);
    return (await tx.query<T>(query, params)).rows;
  });
}

const signUp = (id: string, name: string | null) =>
  db.query("insert into auth.users (id, raw_user_meta_data) values ($1, $2)", [id, name && { full_name: name }]);

const addProperty = (asUser: string, owner: string, status = "active") =>
  as<{ id: string }>(
    asUser,
    `insert into properties (agent_id, slug, title, operation, property_type, price, currency, district, status)
     values ($1, $2, 'Casa de prueba', 'venta', 'casa', 100, 'USD', 'Surco', $3) returning id`,
    [owner, `casa-surco-${++counter}`, status],
  ).then((rows) => rows[0]!.id);

beforeEach(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUB);
  await db.exec(sql("migrations/001_init.sql"));
  await db.exec(sql("migrations/002_ai_rate_limit.sql"));
  await db.exec(sql("migrations/003_ai_flyers.sql"));
  await signUp(ANA, "Ana Ñúñez Pérez");
  await signUp(LUIS, "Luis Rojas");
});

describe("alta de agentes", () => {
  it("crea slugs limpios y únicos", async () => {
    await signUp("cccccccc-cccc-4ccc-8ccc-cccccccccccc", "ANA  Ñúñez, PÉREZ");
    await signUp("dddddddd-dddd-4ddd-8ddd-dddddddddddd", null);
    const { rows } = await db.query<{ slug: string; plan: string }>("select slug, plan from agents order by id");
    expect(rows[0]).toEqual({ slug: "ana-nunez-perez", plan: "free" });
    expect(rows[2]!.slug).toMatch(/^ana-nunez-perez-[0-9a-f]{6}$/);
    expect(rows[3]!.slug).toBe("agente");
  });

  it("no impide el registro con un nombre larguísimo", async () => {
    await signUp("eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee", "Nombre ".repeat(60));
    expect((await db.query("select 1 from agents")).rows).toHaveLength(3);
  });
});

describe("RLS y permisos", () => {
  it("el anónimo solo ve activas y no puede escribir", async () => {
    await addProperty(ANA, ANA);
    const sold = await addProperty(ANA, ANA, "sold");
    expect(await as("anon", "select id from properties")).toHaveLength(1);
    expect(await as("anon", "select id from properties where id = $1", [sold])).toHaveLength(0);
    await expect(addProperty("anon", ANA)).rejects.toThrow(/permission denied/);
    await expect(as("anon", "delete from properties")).rejects.toThrow(/permission denied/);
  });

  it("el anónimo lee agentes, pero no su plan", async () => {
    expect(await as("anon", "select slug, whatsapp_number from agents")).toHaveLength(2);
    await expect(as("anon", "select plan from agents")).rejects.toThrow(/permission denied/);
  });

  it("el dueño ve también sus vendidas; otros agentes no", async () => {
    await addProperty(ANA, ANA, "sold");
    expect(await as(ANA, "select id from properties")).toHaveLength(1);
    expect(await as(LUIS, "select id from properties")).toHaveLength(0);
  });

  it("nadie crea, edita ni borra lo ajeno", async () => {
    const id = await addProperty(ANA, ANA);
    await expect(addProperty(LUIS, ANA)).rejects.toThrow(/row-level security/);
    expect(await as(LUIS, "update properties set price = 1 where id = $1 returning id", [id])).toHaveLength(0);
    expect(await as(LUIS, "delete from properties where id = $1 returning id", [id])).toHaveLength(0);
    expect(await as(LUIS, "update agents set full_name = 'x' where id = $1 returning id", [ANA])).toHaveLength(0);
    expect(await as(ANA, "update properties set price = 5 where id = $1 returning id", [id])).toHaveLength(1);
    expect(await as(ANA, "delete from properties where id = $1 returning id", [id])).toHaveLength(1);
  });

  it("el agente no puede cambiar su plan, su slug ni el dueño de una propiedad", async () => {
    await addProperty(ANA, ANA);
    for (const query of [
      "update agents set plan = 'pro'",
      "update agents set slug = 'otro'",
      `update properties set agent_id = '${LUIS}'`,
      "update properties set slug = 'otro'",
      "delete from agents",
      `insert into agents (id, slug, plan) values ('${ANA}', 'x', 'pro')`,
    ]) {
      await expect(as(ANA, query), query).rejects.toThrow(/permission denied/);
    }
    expect(await as(ANA, "update agents set full_name = 'Ana' returning id")).toHaveLength(1);
  });
});

describe("límite del plan free", () => {
  it("bloquea la tercera activa al crear y al reactivar", async () => {
    const first = await addProperty(ANA, ANA);
    await addProperty(ANA, ANA);
    const sold = await addProperty(ANA, ANA, "sold");
    await expect(addProperty(ANA, ANA)).rejects.toThrow("PLAN_LIMIT_REACHED");
    const reactivate = () => as(ANA, "update properties set status = 'active' where id = $1 returning id", [sold]);
    await expect(reactivate()).rejects.toThrow("PLAN_LIMIT_REACHED");
    // Editar una activa sigue permitido, y vender una libera el cupo.
    expect(await as(ANA, "update properties set price = 9 where id = $1 returning id", [first])).toHaveLength(1);
    await as(ANA, "update properties set status = 'sold' where id = $1", [first]);
    expect(await reactivate()).toHaveLength(1);
    await addProperty(LUIS, LUIS);
  });

  it("no se puede saltar con una inserción múltiple", async () => {
    const row = (n: number) => `('${ANA}', 'lote-${n}', 'Lote', 'venta', 'terreno', 1, 'USD', 'Lurín')`;
    await expect(
      as(
        ANA,
        `insert into properties (agent_id, slug, title, operation, property_type, price, currency, district)
         values ${[1, 2, 3].map(row).join(",")}`,
      ),
    ).rejects.toThrow("PLAN_LIMIT_REACHED");
  });

  it("pro no tiene límite", async () => {
    await db.query("update agents set plan = 'pro' where id = $1", [ANA]);
    for (let i = 0; i < 4; i++) await addProperty(ANA, ANA);
    expect(await as("anon", "select id from properties")).toHaveLength(4);
  });
});

it("valida photos: array de textos, máximo 10", async () => {
  const id = await addProperty(ANA, ANA);
  const setPhotos = (photos: unknown) =>
    as(ANA, "update properties set photos = $1::jsonb where id = $2 returning id", [JSON.stringify(photos), id]);
  expect(await setPhotos(Array(10).fill("https://x.test/a.webp"))).toHaveLength(1);
  for (const bad of [Array(11).fill("x"), [1], [["x"]], {}, "x"]) {
    await expect(setPhotos(bad), JSON.stringify(bad)).rejects.toThrow(/check constraint/);
  }
});

it("el seed carga y coincide con el modo demo", async () => {
  await db.exec(sql("seed.sql"));
  const agents = await db.query<Record<string, unknown>>("select * from agents where id = $1", [DEMO_AGENT.id]);
  expect({ ...agents.rows[0], created_at: null }).toEqual({ ...DEMO_AGENT, created_at: null });
  const { rows } = await db.query<Record<string, unknown>>(
    "select *, price::float8 as price, area_m2::float8 as area_m2 from properties order by created_at desc",
  );
  expect(rows.map((r) => ({ ...r, created_at: null }))).toEqual(
    DEMO_PROPERTIES.map((p) => ({ ...p, created_at: null })),
  );
});

describe("tope diario de IA", () => {
  const reserve = (who: string) =>
    as<{ id: string }>(who, "select public.reserve_ai_copy_usage() as id").then((rows) => rows[0]!.id);
  const release = (who: string, id: string) => as(who, "select public.release_ai_copy_usage($1)", [id]);
  const used = async (agent: string) =>
    (await db.query<{ n: number }>("select count(*)::int as n from ai_copy_usage where agent_id = $1", [agent]))
      .rows[0]!.n;

  it("free: rechaza la sexta en 24 h, con el plan en el detalle, sin afectar a otros", async () => {
    for (let i = 0; i < AI_DAILY_LIMITS.free; i++) await reserve(ANA);
    await expect(reserve(ANA)).rejects.toMatchObject({ message: "AI_RATE_LIMIT_REACHED", detail: "free" });
    expect(await used(ANA)).toBe(AI_DAILY_LIMITS.free);
    await reserve(LUIS);

    // Lo de hace más de 24 horas ya no cuenta.
    await db.query("update ai_copy_usage set created_at = now() - interval '24 hours 1 second' where agent_id = $1", [ANA]);
    await reserve(ANA);
  });

  it("pro: 50 en 24 h", async () => {
    await db.query("update agents set plan = 'pro' where id = $1", [ANA]);
    for (let i = 0; i < AI_DAILY_LIMITS.pro; i++) await reserve(ANA);
    await expect(reserve(ANA)).rejects.toMatchObject({ message: "AI_RATE_LIMIT_REACHED", detail: "pro" });
  });

  it("liberar devuelve el cupo, pero solo a su dueño", async () => {
    const ids: string[] = [];
    for (let i = 0; i < AI_DAILY_LIMITS.free; i++) ids.push(await reserve(ANA));
    await release(LUIS, ids[0]!);
    expect(await used(ANA)).toBe(AI_DAILY_LIMITS.free);
    await release(ANA, ids[0]!);
    expect(await used(ANA)).toBe(AI_DAILY_LIMITS.free - 1);
    await reserve(ANA);
  });

  it("nadie lee ni escribe la tabla directamente; el anónimo no usa las funciones", async () => {
    const id = await reserve(ANA);
    for (const query of [
      "select * from ai_copy_usage",
      "delete from ai_copy_usage",
      "update ai_copy_usage set created_at = now() - interval '2 days'",
      `insert into ai_copy_usage (agent_id) values ('${ANA}')`,
    ]) {
      await expect(as(ANA, query), query).rejects.toThrow(/permission denied/);
    }
    await expect(reserve("anon")).rejects.toThrow(/permission denied/);
    await expect(release("anon", id)).rejects.toThrow(/permission denied/);
  });

  it("borrar al usuario borra su registro de uso", async () => {
    await reserve(ANA);
    await db.query("delete from auth.users where id = $1", [ANA]);
    expect(await used(ANA)).toBe(0);
  });
});

describe("tope mensual de flyers con IA", () => {
  const reserve = (who: string) =>
    as<{ id: string }>(who, "select public.reserve_ai_flyer_usage() as id").then((rows) => rows[0]!.id);
  const release = (who: string, id: string) => as(who, "select public.release_ai_flyer_usage($1)", [id]);
  const used = (who: string) =>
    as<{ n: number }>(who, "select public.get_ai_flyer_usage() as n").then((rows) => rows[0]!.n);
  const makePro = (id: string) => db.query("update agents set plan = 'pro' where id = $1", [id]);

  it("solo Pro puede reservar", async () => {
    await expect(reserve(ANA)).rejects.toThrow("PRO_REQUIRED");
    await makePro(ANA);
    await reserve(ANA);
    await expect(reserve(LUIS)).rejects.toThrow("PRO_REQUIRED");
  });

  it("corta en el límite, cuenta por agente y se renueva con el mes de Lima", async () => {
    await makePro(ANA);
    await makePro(LUIS);
    for (let i = 0; i < AI_FLYER_MONTHLY_LIMIT; i++) await reserve(ANA);
    await expect(reserve(ANA)).rejects.toThrow("AI_FLYER_LIMIT_REACHED");
    expect([await used(ANA), await used(LUIS)]).toEqual([AI_FLYER_MONTHLY_LIMIT, 0]);

    const startOfMonth = "date_trunc('month', now() at time zone 'America/Lima') at time zone 'America/Lima'";
    await db.query(`update ai_flyer_usage set created_at = ${startOfMonth}`);
    await expect(reserve(ANA)).rejects.toThrow("AI_FLYER_LIMIT_REACHED");
    await db.query(`update ai_flyer_usage set created_at = ${startOfMonth} - interval '1 second'`);
    expect(await used(ANA)).toBe(0);
    await reserve(ANA);
  });

  it("liberar devuelve el cupo solo a su dueño y nadie toca la tabla directamente", async () => {
    await makePro(ANA);
    const id = await reserve(ANA);
    await release(LUIS, id);
    expect(await used(ANA)).toBe(1);
    for (const query of [
      "select * from ai_flyer_usage",
      "delete from ai_flyer_usage",
      `insert into ai_flyer_usage (agent_id) values ('${ANA}')`,
    ]) {
      await expect(as(ANA, query), query).rejects.toThrow(/permission denied/);
    }
    await expect(used("anon")).rejects.toThrow(/permission denied/);
    await expect(reserve("anon")).rejects.toThrow(/permission denied/);
    await expect(release("anon", id)).rejects.toThrow(/permission denied/);
    await release(ANA, id);
    expect(await used(ANA)).toBe(0);
  });
});
