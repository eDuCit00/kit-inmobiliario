# HANDOFF.md

**Estado (18-12-2026):** Fase 1 (backend/datos), Fase 2 (UI editorial mobile-first + generador de flyers PNG en navegador) y modo claro/oscuro terminados y verificados. El contrato está en `SPEC.md`.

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

## Construido (Fase 2 — UI y Flyers)
- **Sistema visual editorial:** paleta alabastro cálido (`#FAF8F5`), superficies blancas, divisores arena (`#E8E1D5`) y acento verde esmeralda oscuro (`#0F3D3E`), tipografía `Fraunces` + `Plus Jakarta Sans` (`tabular-nums`), objetivos táctiles ≥44px.
- **Landing page (`/`):** titular enfocado en agentes LATAM, bloque visual "Antes vs. Después", acceso directo a la ficha demo (`/p/depa-miraflores-2d-a4f1`) y catálogo demo (`/a/sofia-mendoza`), y CTA a cuenta gratis (2 propiedades activas).
- **Ficha pública (`/p/[slug]`):** galería táctil deslizable con indicador `1 / N` y lightbox fullscreen, jerarquía precio/distrito/specs, descripción (`ai_copy.portal ?? description_raw`), ubicación referencial por distrito (sin APIs de mapas), tarjeta del agente con enlace a `/a/[slug]`, botón flotante fijo en móvil **"Consultar por WhatsApp"** con mensaje prellenado (título, precio y URL) y pie de página discreto *"Ficha creada en 30s"* (Opción A: visible en fichas públicas sin modificar `PublicAgent` ni SQL).
- **Catálogo personal (`/a/[slug]`):** encabezado link-in-bio con avatar/monograma, WhatsApp directo, botón copiar enlace y filtros rápidos (`Todas`, `Venta`, `Alquiler`).
- **Dashboard y creación en 2 pasos (`/dashboard`, `/dashboard/nueva`, `/dashboard/propiedad/[id]/editar`):** contador de uso del plan (`X de 2 propiedades activas en Plan Gratis`), acciones rápidas (copiar link, ver ficha, flyers, editar, marcar vendida/reactivar, eliminar), modal limpio ante `PLAN_LIMIT_REACHED`, perfil con subida de avatar, y flujo móvil en 2 pasos (Paso 1 fotos WebP + datos con `description_raw` etiquetado como *"Descripción adicional (visible al público)"*; Paso 2 generación automática `/api/generate-copy` con 3 pestañas `WhatsApp`, `Portales`, `Guion TikTok` y copiado en 1 clic).
- **Generador de Flyers PNG (`/dashboard/propiedad/[id]/flyers`):** 100% en navegador con `html-to-image` (`toPng`) cargando imágenes vía `next/image` (mismo origen, sin errores CORS). Formatos **Post 4:5 (1080×1350)** y **Story / TikTok 9:16 (1080×1920)**, 3 plantillas (**Portada Impacto**, **Mosaico 3 Fotos**, **Ficha Resumen**), selector de foto principal y descarga PNG en 1 clic.
- **Pantallas de soporte:** `/login` estilizado, `not-found.tsx` y `error.tsx`.

## Verificado (Fase 2)
- `npx tsc --noEmit`, `npm run lint`, `npm test` (33/33) y `npm run build` en verde.
- Verificación en navegador integrado en **móvil (`390×844`)** y **escritorio (`1280×800`)** sobre `/`, `/p/depa-miraflores-2d-a4f1`, `/a/sofia-mendoza`, `/dashboard`, `/dashboard/nueva` (modal `PLAN_LIMIT_REACHED` y alta completa en 2 pasos) y `/dashboard/propiedad/22222222-2222-4222-8222-222222222222/flyers`:
  - Sin scroll horizontal en ninguna ruta ni resolución.
  - Botón flotante de WhatsApp con margen libre sobre el pie de página en `390×844`.
  - Descarga PNG en alta resolución (`1080×1350` / `1080×1920`) completada sin errores en consola.

## Construido (18-12-2026 — Modo oscuro y pulido UX)
- **Paleta "Esmeralda editorial" en claro y oscuro** (`src/app/globals.css`). Claro: la de siempre. Oscuro: fondo carbón cálido `#12110F`, tarjetas `#1C1A17`, bordes `#3A352E`, texto `#F3EFE8`, acento esmeralda claro `#7CC4B6` para texto e íconos y `#2E7D73` para botones con texto blanco. Contrastes medidos (WCAG): texto principal ≥15:1, secundario ≥6.7:1, botones 4.89:1, error 7.56:1.
- **Tokens nuevos:** `surface` (sustituye a `bg-white`), `accent`/`accent-hover`/`on-accent` (rellenos), `danger`, `scrim` (velo fijo de modales, lightbox y etiquetas sobre fotos), `chat`/`chat-bubble` (ilustración de WhatsApp de la portada). `emerald` queda para texto, íconos, bordes e indicadores.
- **Selector de tema** (`ThemeToggle`, `src/components/theme.tsx`) en la barra superior de portada, login, ficha, catálogo, panel, alta, edición y flyers. Botón de 44×44 con `aria-pressed`. Guarda en `localStorage` (`kit-theme`); sin preferencia guardada sigue a `prefers-color-scheme`, también en vivo, y sincroniza entre pestañas. Actualiza `<meta name="theme-color">`.
- **Sin destello al recargar:** script bloqueante en `<head>` (patrón de la guía de Next 16 "Preventing flash before hydration") y `ThemeSync` que reaplica el tema tras el remontaje de Strict Mode en desarrollo.
- **Flyers aislados:** el lienzo de `flyer-studio.tsx` usa solo tokens fijos `flyer-*` y `scheme-light`. Los controles del estudio sí siguen el tema.
- **`/login`:** `PasswordField` (`src/components/password-field.tsx`) con botón de ojo `Eye`/`EyeOff` de 44×44 y nombre accesible ("Mostrar/Ocultar contraseña"). En "Crear cuenta", campo obligatorio "Confirmar contraseña" con su ojo: muestra "Las contraseñas no coinciden." en cuanto se desvía (no mientras se escribe un inicio correcto), marca `aria-invalid` y bloquea el envío; si coinciden, muestra "Las contraseñas coinciden." y habilita el botón.
- **Pulido UX:** modal de límite del plan con foco inicial, cierre con Escape o clic fuera y foco devuelto al cerrar; lightbox con foco en "Cerrar"; campos con borde de error vía `aria-invalid`; cabecera de la portada en una línea a 390 px; motivo SVG de ubicación con `currentColor` (antes `#0f3d3e` fijo, invisible en oscuro); texto de la ilustración de WhatsApp con contraste AA en ambos modos.
- **Corregido:** en `/p/[slug]` el tipo de inmueble salía vacío ("· Miraflores"): la página es un Server Component e importaba `PROPERTY_TYPE_LABELS` de `ui.tsx` (`"use client"`), que en el servidor llega como referencia de cliente. Las constantes viven ahora en `src/lib/labels.ts`. También el aviso de Next por `<Image fill>` sin padre posicionado en las miniaturas de la galería.

## Verificado (18-12-2026)
- `npx tsc --noEmit`, `npm run lint`, `npm test` (36/36) y `npm run build` en verde.
- En Chrome, en claro y oscuro, a **390×844** y **1280×800** (iframes de tamaño exacto): `/`, `/p/depa-miraflores-2d-a4f1`, `/a/sofia-mendoza`, `/dashboard`, `/dashboard/nueva` (modal de límite) y flyers. Sin scroll horizontal; la barra de WhatsApp no tapa el pie.
- Selector: alterna, persiste, respeta el tema del sistema sin preferencia guardada, sincroniza otra pestaña y no deja avisos de hidratación en consola. El HTML de producción trae el script de tema antes de `<body>`.
- Flyers: el PNG generado por el botón de descarga es **idéntico píxel a píxel** en claro y oscuro (Portada Impacto 1080×1350 y Ficha Resumen 1080×1920).
- `/login` (con Supabase real): contraseñas distintas → error y envío bloqueado; iguales → confirmación y botón habilitado; los ojos alternan cada campo por separado. **No se envió ningún registro** para no crear cuentas en el proyecto real.
- Para probar el panel con `.env.local` presente: `NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_ANON_KEY= SUPABASE_SERVICE_ROLE_KEY= npx next dev` arranca en modo demo sin tocar el archivo.

## Configurar servicios reales
1. **Supabase:** crea un proyecto nuevo. Ejecuta `001_init.sql` en el SQL Editor. En Authentication > URL Configuration, pon la URL del sitio y añade `http://localhost:3000/auth/callback` y la de producción a las redirecciones. `seed.sql` es **solo para desarrollo**: crea un usuario con contraseña conocida.
2. **R2:** crea el bucket, conéctale un dominio público y un token con lectura y escritura solo sobre ese bucket. Agrega esta regla CORS con tus dominios:
   ```json
   [{ "AllowedOrigins": ["http://localhost:3000", "https://TU-DOMINIO"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
   ```
3. **Gemini:** crea `GEMINI_API_KEY` en Google AI Studio. Desde el 28-may-2026 AI Studio solo emite claves de autorización `AQ.`; funcionan con el SDK actual. Cópiala completa con «Copy key» desde el detalle de la clave (la lista la muestra enmascarada) y pégala en Vercel **sin comillas** y sin `GEMINI_API_KEY=` delante.
4. Copia `.env.example` como `.env.local`. En el hosting, define las variables **antes del build**: las `NEXT_PUBLIC_*` y el dominio de R2 quedan fijados al compilar. Los nombres deben coincidir con `.env.example` (p. ej. `R2_BUCKET`, no `R2_BUCKET_NAME`). Tras cambiar una variable en Vercel, vuelve a desplegar.

## Diagnóstico de `generate-copy`
Cada fallo deja una línea `[generate-copy]` en los logs de Vercel con el HTTP y el motivo de Google, el modelo y la forma de la clave (prefijo, largo, comillas), nunca la clave. Cómo leerla:
- `HTTP 400 INVALID_ARGUMENT (API_KEY_INVALID)` con `clave=ni AQ. ni AIza`: el valor configurado no es una clave (comillas, texto de relleno o pegado con el nombre de la variable).
- `HTTP 401 UNAUTHENTICATED (ACCESS_TOKEN_TYPE_UNSUPPORTED)` con `clave=AQ.`: Google no reconoce esa clave `AQ.`. Una clave recién creada tarda hasta un minuto en activarse. Si sigue, créala de nuevo en AI Studio.
- `HTTP 404 ... not found for API version v1`: el modelo no existe en la API `v1`, que es la que usa `@google/genai`. Los alias `*-latest` solo existen en `v1beta`. Revisa `GEMINI_MODEL`.
- `Gemini no respondió en 25 s`: timeout (la UI muestra `AI_TIMEOUT`, no `AI_FAILED`).

## Verificado y por verificar
**Verificado:** tipos, lint, pruebas y build sin claves. SQL, RLS y seed en Postgres embebido (PGlite) con el esquema `auth` simulado. En navegador, en demo: perfil, cambio de estado, alta, compresión a WebP y subida a un servidor local que imita R2. En producción sin claves responde 503.

**Sin verificar, requiere claves reales:**
- Registro, confirmación de correo, login y cierre de sesión.
- Consultas de `src/lib/server/repo-supabase.ts` contra un proyecto Supabase real.
- El seed en un proyecto real (el login de `sofia@demo.local`).
- Subida a R2 con su CORS.
- Calidad de los textos de Gemini en uso real. **Verificado (18-12-2026)** con clave `AQ.` real: el modelo por defecto `gemini-3.5-flash-lite` responde en unos 3 s con los 3 textos válidos. Con datos mínimos tiende a añadir frases genéricas de ubicación, y el guion de TikTok sale algo más corto (37–45 palabras) que lo pedido. `gemini-2.5-flash` ya no está disponible para claves nuevas (404). Los Flash grandes (`gemini-3.6-flash`, `gemini-3.8-flash`) tardaron más de 90 s, por encima del timeout de 25 s.
- La alternativa JPEG de `compressImage` en Safari.

## Pendiente antes de lanzar
- **Límite de uso de `generate-copy` por agente.** Hoy un usuario con sesión puede llamarlo sin tope, y cada llamada tiene costo.
- Cobro del plan `pro`. Mientras tanto se cambia a mano en el panel de Supabase.
- Limpieza en R2 de fotos huérfanas: borrar una propiedad o quitar una foto no elimina el archivo.

## Notas
- `AGENTS.md` lo genera `next dev`; conviene dejarlo en el repositorio.
- TypeScript 6 y ESLint 9 están fijados a propósito: `eslint-config-next` aún no admite TypeScript 7.
- Si ves un aviso de hidratación con `cz-shortcut-listen`, lo causa la extensión ColorZilla.
- Sin JavaScript la interfaz queda en modo claro: el tema lo aplica el script de `<head>`.
- `.agent/rules/antigravity-rules.md` ya tenía, sin confirmar en git, una sección "Reglas de UX Inmobiliaria y Tema" escrita fuera de esta sesión; no se tocó.
