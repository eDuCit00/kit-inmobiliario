# CLAUDE.md

Vitri (antes Kit de Ventas Inmobiliario): Next.js 16 (App Router) + TypeScript estricto + Tailwind 4 + Supabase + Cloudflare R2 + Gemini Flash.

**Antes de editar lee `SPEC.md` (contrato) y `HANDOFF.md` (estado).** Si cambias un contrato, actualiza `SPEC.md` en el mismo cambio.

## Reglas
- **TypeScript estricto.** Sin `any`, `@ts-ignore` ni `eslint-disable` para silenciar errores.
- **Supabase solo con `@supabase/ssr`** para todo lo que use sesión: `src/lib/supabase/{client,server,proxy}.ts`. Las lecturas públicas usan un cliente anónimo sin cookies (`src/lib/server/public.ts`).
- **RLS obligatorio** en toda tabla nueva, con grants explícitos y por columna cuando haya campos que el usuario no deba editar. No usar `service_role` para esquivar RLS.
- **Límite free en servidor**: API y trigger. Nunca confiar en la UI.
- **Cada endpoint** usa `apiRoute()` + `requireSession()` y valida la entrada con Zod. El proxy no cuenta como autorización.
- **Errores** con `ApiError` y los códigos de `SPEC.md`. No devolver mensajes internos del proveedor ni de la base de datos.
- **Secretos** solo en `.env.local`; toda variable nueva va en `.env.example`. Nada secreto con prefijo `NEXT_PUBLIC_`.
- Lo que hay en `src/lib/server` empieza con `import "server-only"`.
- Next 16 usa `src/proxy.ts`, no `middleware.ts`.
- Las migraciones aplicadas no se editan: crear `002_*.sql`.
- El modo demo nunca debe activarse en producción.

## Antes de cerrar
`npx tsc --noEmit`, `npm run lint`, `npm test` y `npm run build` deben pasar (o `/check`). Después, actualiza `HANDOFF.md`.

## Mapa
- `src/lib/schemas.ts`: esquemas Zod y tipos compartidos
- `src/lib/server/repo.ts`: interfaz de datos; la implementan `repo-supabase.ts` y `demo/store.ts`
- `src/lib/server/properties.ts`: reglas de negocio (límite, slug, fotos)
- `supabase/`: migraciones y seed · `tests/`: Vitest; el SQL se prueba con PGlite
