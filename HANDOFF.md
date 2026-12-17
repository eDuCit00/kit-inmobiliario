# HANDOFF.md

**Estado (17-12-2026):** Fase 1 terminada. Sigue la Fase 2 (UI y flyers) a cargo de Antigravity. El contrato está en `SPEC.md`.

## Empezar
```bash
npm install
npm run dev        # sin .env.local arranca en modo demo
```
- http://localhost:3000/dashboard (sin login en demo)
- http://localhost:3000/a/sofia-mendoza
- http://localhost:3000/p/depa-miraflores-2d-a4f1 (USD)
- http://localhost:3000/p/depa-jesus-maria-3d-b7c2 (PEN)

La cuenta demo ya tiene sus 2 activas: crear otra devuelve `PLAN_LIMIT_REACHED`. Marca una como vendida para probar el alta.

| Comando | Uso |
|---|---|
| `npx tsc --noEmit` | tipos |
| `npm run lint` | ESLint |
| `npm test` | Vitest: API, reglas, SQL y RLS |
| `npm run build` | build de producción |

## Construido
- **Base de datos:** `supabase/migrations/001_init.sql` (tablas, RLS, permisos por columna, alta automática de agente, límite free) y `supabase/seed.sql`.
- **Auth:** correo y contraseña, `/auth/callback`, protección de `/dashboard/*` en `src/proxy.ts`.
- **API:** `GET/PATCH /api/agent`, `GET/POST /api/properties`, `GET/PATCH/DELETE /api/properties/[id]`, `POST /api/upload-url`, `POST /api/generate-copy`.
- **Navegador:** `compressImage`, `uploadPhotos`, `apiFetch` en `src/lib/client/`.
- **Páginas mínimas conectadas a datos:** todas las de `SPEC.md` §4. Su aspecto es provisional.

## Para Antigravity (Fase 2)
1. Ficha `/p/[slug]` y catálogo `/a/[slug]`.
2. Dashboard, perfil (con avatar) y alta de propiedad.
3. Pantallas sin hacer, con la API ya lista: **editar** y **borrar** propiedad, reordenar fotos, y **generar, editar y copiar** los textos de IA.
4. Flyers en `/dashboard/propiedad/[id]/flyers` con `html-to-image` (sin instalar). Hoy es un marcador.
5. Páginas 404 y de error, y recuperación de contraseña.

## Configurar servicios reales
1. **Supabase:** crea un proyecto nuevo. Ejecuta `001_init.sql` en el SQL Editor. En Authentication > URL Configuration, pon la URL del sitio y añade `http://localhost:3000/auth/callback` y la de producción a las redirecciones. `seed.sql` es **solo para desarrollo**: crea un usuario con contraseña conocida.
2. **R2:** crea el bucket, conéctale un dominio público y un token con lectura y escritura solo sobre ese bucket. Agrega esta regla CORS con tus dominios:
   ```json
   [{ "AllowedOrigins": ["http://localhost:3000", "https://TU-DOMINIO"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
   ```
3. **Gemini:** crea `GEMINI_API_KEY` en Google AI Studio.
4. Copia `.env.example` como `.env.local`. En el hosting, define las variables **antes del build**: las `NEXT_PUBLIC_*` y el dominio de R2 quedan fijados al compilar.

## Verificado y por verificar
**Verificado:** tipos, lint, pruebas y build sin claves. SQL, RLS y seed en Postgres embebido (PGlite) con el esquema `auth` simulado. En navegador, en demo: perfil, cambio de estado, alta, compresión a WebP y subida a un servidor local que imita R2. En producción sin claves responde 503.

**Sin verificar, requiere claves reales:**
- Registro, confirmación de correo, login y cierre de sesión.
- Consultas de `src/lib/server/repo-supabase.ts` contra un proyecto Supabase real.
- El seed en un proyecto real (el login de `sofia@demo.local`).
- Subida a R2 con su CORS.
- Calidad y tiempo de respuesta de Gemini, y que el modelo por defecto `gemini-flash-latest` esté disponible en tu cuenta.
- La alternativa JPEG de `compressImage` en Safari.

## Pendiente antes de lanzar
- **Límite de uso de `generate-copy` por agente.** Hoy un usuario con sesión puede llamarlo sin tope, y cada llamada tiene costo.
- Cobro del plan `pro`. Mientras tanto se cambia a mano en el panel de Supabase.
- Limpieza en R2 de fotos huérfanas: borrar una propiedad o quitar una foto no elimina el archivo.

## Notas
- `AGENTS.md` lo genera `next dev`; conviene dejarlo en el repositorio.
- TypeScript 6 y ESLint 9 están fijados a propósito: `eslint-config-next` aún no admite TypeScript 7.
- Si ves un aviso de hidratación con `cz-shortcut-listen`, lo causa la extensión ColorZilla.
