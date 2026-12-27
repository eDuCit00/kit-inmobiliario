# HANDOFF.md

**Estado (27-12-2026):** Fase 1 (backend/datos), Fase 2 (UI editorial mobile-first + generador de flyers PNG en navegador), modo claro/oscuro, tope diario de IA, limpieza de fotos en R2 y cambio de marca a **Vitri** terminados. El contrato está en `SPEC.md`.

> **Antes de desplegar el código actual**, ejecuta en el SQL Editor de Supabase las migraciones que falten:
> - `supabase/migrations/002_ai_rate_limit.sql`: sin ella, `POST /api/generate-copy` responde 500 a todos los usuarios.
> - `supabase/migrations/003_ai_flyers.sql`: sin ella, los flyers con IA responden 500 y no se ve el contador. El resto de la app funciona.

## Empezar
```bash
npm install
npm run dev        # sin .env.local arranca en modo demo
```
- http://localhost:3000/dashboard (sin login en demo)
- http://localhost:3000/a/demo y http://localhost:3000/p/demo-miraflores (demo pública, en cualquier entorno)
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

## Construido (18-12-2026 — Tope de IA y limpieza de R2)
- **Tope diario de IA** (`SPEC.md` §2): 5 generaciones cada 24 h en `free` y 50 en `pro`, ventana móvil. Sin cupo, `429 AI_RATE_LIMIT_REACHED` con el mensaje del plan y **sin llamar a Gemini**.
  - Migración `002_ai_rate_limit.sql`: tabla `ai_copy_usage` (índice `(agent_id, created_at desc)`, RLS sin acceso directo) y funciones `reserve_ai_copy_usage()` / `release_ai_copy_usage(id)`.
  - El cupo se **reserva antes** de llamar a Gemini, con la fila del agente bloqueada: diez peticiones simultáneas con un solo cupo libre dejan pasar solo una. Si Gemini falla o no responde, la reserva se borra: solo cuentan las exitosas. Si la reserva no se puede devolver, el cupo vuelve solo a las 24 h.
  - Código: `src/lib/server/ai-usage.ts` (`withAiCopyQuota`), `reserveAiCopy`/`releaseAiCopy` en `repo.ts`, `repo-supabase.ts` y `demo/store.ts`.
  - Formato de error: el mismo de siempre, `{ "error": { "code", "message" } }`. La UI ya muestra `message` con `errorMessage()`, así que el aviso aparece sin tocarla.
- **Limpieza de fotos en R2** (`SPEC.md` §5.4, §5.8 y §5.9): al quitar fotos de una propiedad, borrarla o cambiar el avatar, se borran de R2 los archivos que ya nadie usa.
  - Solo archivos subidos por el propio agente (`agents/<id>/<uuid>.webp|jpg`); nunca URLs externas como las de Unsplash del seed.
  - Antes de borrar se comprueba que la foto no siga en otra propiedad ni en el avatar, porque una misma URL puede estar en varios sitios.
  - Se borra después de guardar en la base de datos, con un `DeleteObject` por foto (sin checksum) y 5 s de timeout. Si R2 falla, la respuesta al usuario no cambia y queda una línea `[r2] no se pudieron borrar ...` en los logs.
  - Código: `src/lib/server/image-cleanup.ts` y `deleteImages`/`ownImageKey` en `r2.ts`.
- **Para Antigravity:** `AI_RATE_LIMIT_REACHED` llega como `ApiRequestError` con ese `code`. Si se quiere un aviso propio (por ejemplo, invitar a Pro como con `PLAN_LIMIT_REACHED`), hay que distinguirlo de `AI_RATE_LIMITED`, que significa que Gemini está saturado y conviene reintentar en un minuto.

## Verificado (18-12-2026 — Tope de IA y limpieza de R2)
- `npx tsc --noEmit`, `npm run lint`, `npm test` (53/53) y `npm run build` en verde.
- **SQL en PGlite:** la sexta reserva en `free` y la 51 en `pro` se rechazan con el plan en `DETAIL`; otro agente no se ve afectado; lo de hace más de 24 h no cuenta; solo el dueño libera su reserva; ni `anon` ni `authenticated` leen o escriben `ai_copy_usage` directamente, y `anon` no ejecuta las funciones.
- **API (demo, Gemini simulado):** 5 generaciones bien y la sexta 429 sin llamar a Gemini; los fallos de Gemini (502) y las entradas inválidas (400) no consumen cupo; `pro` llega a 50; el cupo se recupera a las 24 h exactas.
- **R2:** con un R2 falso en la propia prueba, el SDK envía un `DELETE /<bucket>/<clave>` firmado (AWS4) y sin cabeceras de checksum; si R2 responde 403 no se lanza error y se registra. En la API: quitar fotos, borrar propiedad y cambiar avatar borran exactamente las fotos que ya nadie usa; con R2 caído la operación responde 204.
- **No verificado:** la llamada RPC real a través de PostgREST (por eso hay que ejecutar la migración en Supabase y probar una generación) ni el borrado contra el R2 real. El token de R2 debe tener permiso de **escritura**, que incluye borrar.

## Construido (21-12-2026 — Marca Vitri)
- **Nombre:** "Kit Inmobiliario" pasa a **Vitri**, tagline "Tu vitrina inmobiliaria, lista en minutos.". Nombre, tagline, descripción y OpenGraph común viven en `src/lib/brand.ts`.
- **Logo:** `src/components/brand-logo.tsx`. Isotipo de casa de vidrio sobre una grilla de 32×32: un solo trazado con `evenodd`, así los reflejos son huecos y se ve el fondo; no usa máscaras ni ids. `BrandLogo` (isotipo `emerald` + wordmark "vitri" en Plus Jakarta Sans 700, color `ink`) cambia solo con el tema. `BrandTile` es la loseta `accent` del panel.
- **Favicon:** `src/app/icon.svg`. Next genera `<link rel="icon" type="image/svg+xml" sizes="any">`. La loseta es `#0f3d3e` y pasa a `#2e7d73` cuando el sistema está en oscuro.
- **Pantallas:** barra y pie de `/` (el pie suma el tagline), maqueta "vitri / p / depa-miraflores" y bloque "Después · Con Vitri"; cabecera y titular de `/login` ("Tu vitrina inmobiliaria, lista en segundos"); loseta del panel (enlace a `/` de 44×44 con `aria-label`); pies "Ficha creada en 30s con vitri" (`/p/[slug]`) y "Catálogo creado con vitri" (`/a/[slug]`).
- **Metadatos:** título por defecto "Vitri · Tu vitrina inmobiliaria, lista en minutos", plantilla `%s | Vitri`, `applicationName` y OpenGraph (`siteName`, `type`, `locale: es_PE`). `/p/[slug]` y `/a/[slug]` esparcen `BRAND_OPEN_GRAPH`, porque Next reemplaza el `openGraph` del layout cuando la página define el suyo.
- **WhatsApp del Plan Pro:** el mensaje prellenado de `PRO_UPGRADE_WHATSAPP_URL` (`src/lib/plans.ts`) dice "en Vitri" y se arma con `encodeURIComponent`. Los mensajes del comprador al agente no mencionan la marca y no cambiaron.
- **Sin cambios, a propósito:** variables de entorno, bucket de R2, tablas, el nombre del paquete `kit-inmobiliario`, la clave `kit-theme` de `localStorage` (cambiarla borraría el tema guardado de cada usuario) y el comentario de `001_init.sql` (las migraciones aplicadas no se editan). Los flyers no llevan logo: su lienzo solo usa tokens `flyer-*`.

## Verificado (21-12-2026 — Marca Vitri)
- `npx tsc --noEmit`, `npm test` (53/53) y `npm run build` en verde; el build lista `/icon.svg`. `eslint src tests` sin problemas. `npm run lint` falla solo por scripts `.cjs` de `.agents/skills/` (carpeta sin versionar, ajena a la app).
- En demo (`next dev`): `/`, `/login`, `/dashboard`, `/p/depa-miraflores-2d-a4f1` y `/a/sofia-mendoza` responden 200; `/icon.svg` responde `image/svg+xml`. El HTML trae el título, `application-name`, `og:site_name=Vitri` y `og:locale` también en `/p` y `/a`, y el enlace Pro termina en `en%20Vitri`.
- En Chrome, con iframes de 390 px en claro y oscuro: cabeceras de `/`, `/login` y `/dashboard`. Pies de `/`, `/p` y `/a` revisados en oscuro.
- **Sin verificar:** el favicon en Safari e iOS (no se probó; para la pantalla de inicio de iOS haría falta un `apple-icon.png`, porque Next no acepta `apple-icon` en SVG) y la vista previa real al compartir un enlace en WhatsApp.

## Construido (22-12-2026 — Demo pública independiente)
- `src/lib/demo-data.ts`: Carlos Mendoza y 3 propiedades (Miraflores, San Isidro, Barranco). Se sirven sin consultar Supabase (`SPEC.md` §6). La portada ya no busca propiedades reales para enlazar y pasa a ser estática.
- `DemoPreviewBar`: aviso de demostración, enlace a `/login` y vuelta al inicio. Se retiró `?demo=1`, que mostraba la barra sobre fichas reales.
- Fotos: `public/demo/depa-1.jpg` a `depa-5.jpg` (1600 px, 114–200 KB), generadas de los originales `Gemini_Generated_Image_*.jpeg` (12 MB en total), que siguen en esa carpeta. **Moverlos fuera de `public/` antes de hacer commit**: todo lo que hay ahí se publica.
- **Pendiente:** el trigger de alta puede asignar el slug `demo` a quien se registre con el nombre "Demo"; su catálogo quedaría tapado por el de la demo. Reservarlo requiere una migración.
- **Verificado:** `tsc`, `npm run lint`, `npm test` (58/58) y `npm run build`. Con `next start`, las 3 fichas y `/a/demo` responden 200; revisadas en Chrome headless a 390 y 1280 px, solo en oscuro.

## Construido (23-12-2026 — Estudio de flyers: zonas seguras y colores por plan)
- **Archivos:** reglas en `src/lib/flyers.ts` (formatos, zonas seguras, paletas, plan), diseño en `src/components/flyer-canvas.tsx`, controles y exportación en `flyer-studio.tsx`. Contrato en `SPEC.md` §2 y §7. Sin cambios de API ni de base de datos.
- **Zonas seguras:** las 3 plantillas se rehicieron para respetarlas en 9:16 y 4:5. Interruptor "Ver zona segura IG/TikTok" en la vista previa.
- **Colores:** 2 paletas en Gratis; 4 más y color propio en Pro. Invitación a Pro discreta dentro de la tarjeta.
- **Marca de agua:** es el primer control y quitarla es gratis por ahora. Para volverlo exclusivo de Pro: `FREE_WATERMARK_REMOVAL = false` en `src/lib/flyers.ts`; la invitación ya está hecha.
- **Corregido:** el PNG de Mosaico repetía la primera foto en los tres huecos, porque la caché de `html-to-image` ignora la consulta de `/_next/image?url=…` (`includeQueryParams`).
- **Portada:** la lista de cada plan menciona sus paletas.
- `tsconfig.json` excluye `data/` (skills de Remotion sin versionar), que rompía `tsc`.

## Verificado (23-12-2026 — Estudio de flyers)
- En Chrome headless a 390×844, midiendo cada texto del lienzo en las 6 combinaciones de formato y plantilla, con datos normales y extremos: ninguno sale de la zona segura. PNG de 1080×1350 y 1080×1920.
- El PNG es idéntico con las guías activadas y sin ellas, y si se descarga a mitad de una transición de paleta.
- Pro, en escritorio y modo oscuro: paletas, color propio y código no válido. **Sin probar:** Safari/iOS y dispositivos reales.

## Construido (27-12-2026 — Subida en segundo plano, hashtags, guion por fotos y flyers con IA)
- **Fotos en segundo plano:** `photo-uploader.ts` (store sin React, con pruebas) y `photo-picker.tsx`, compartidos por alta y edición. La compresión va de una en una y las subidas en paralelo. **Cambio en edición:** agregar fotos ya no guarda solo; se guarda con "Guardar cambios" y un aviso lo recuerda.
- **Textos IA:** hashtags en 3 capas y guion "Gancho / Recorrido / Cierre" foto por foto, en la misma llamada y con el mismo cupo diario. El guion sigue siendo un texto editable en `tiktok_script`: sin migración y compatible con lo guardado.
- **Flyers con IA (Pro):** pestaña nueva junto al estudio de siempre, que no cambió. Ver `SPEC.md` §2 y §5.12. La respuesta va por partes para mostrar cada opción al llegar y no chocar con límites de tamaño del hosting.
- **Seguridad:** `photos` se puede escribir con la anon key, así que `src/lib/server/photos.ts` solo descarga de una lista de orígenes y sin redirecciones (SSRF).
- **Variable nueva, opcional:** `GEMINI_IMAGE_MODEL`. **Dependencia declarada:** `sharp` (ya la instalaba Next).
- **Costo** (precios de Google, dic-2026, imagen 1K): unos US$ 0.20 por generación con `gemini-3.1-flash-image`, hasta US$ 3 al mes por usuario Pro que agote el cupo. Con `gemini-3.1-flash-lite-image`, la mitad. Una imagen que supera los 90 s puede cobrarse igual aunque se devuelva el cupo.
- `eslint.config.mjs` ignora `.agents/` y `data/` (skills de terceros), que hacían fallar `npm run lint`.

## Verificado (27-12-2026)
- `tsc`, lint, pruebas y build en verde. SQL de la 003 en PGlite: plan, tope, cambio de mes, permisos y liberación.
- En Chrome a 390 px y escritorio, en demo, con un R2 local lento: campos editables mientras sube, contador, cancelar, reintentar tras un fallo, publicar y editar. Flyers con imágenes **simuladas**: llegada por partes, una opción fallida, cupo agotado, vista grande y PNG de 1080×1920.
- Con Gemini real: textos, hashtags y guion con 3 fotos (unos 8 s; 786 tokens de imagen). Los dos modelos de imagen existen para la clave configurada.
- **Sin verificar:** una generación de flyers con el modelo de imagen real (es de pago): fidelidad de la foto, ortografía, precio y zonas seguras. Tampoco las funciones de la 003 a través de PostgREST ni Safari/iOS.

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
- Cobro del plan `pro`. Mientras tanto se cambia a mano en el panel de Supabase.
- **Fotos huérfanas que aún quedan en R2:** las subidas que nunca se guardan (el agente sube fotos y abandona el formulario) y las de un usuario borrado desde Supabase. Para eso hace falta una tarea periódica que liste el bucket y borre lo que ninguna fila referencia; necesitaría la `service_role` o una Edge Function.
- La UI no muestra cuántas generaciones de **textos** con IA quedan. Requeriría un endpoint nuevo (por ejemplo `GET /api/ai-usage`).

## Notas
- **Video de lanzamiento:** proyecto Remotion independiente en `marketing/video-lanzamiento/` (ver su `README.md`). `marketing` está excluido en `tsconfig.json` y `eslint.config.mjs` para que el build de la app no lo compile.
- `AGENTS.md` lo genera `next dev`; conviene dejarlo en el repositorio.
- TypeScript 6 y ESLint 9 están fijados a propósito: `eslint-config-next` aún no admite TypeScript 7.
- Si ves un aviso de hidratación con `cz-shortcut-listen`, lo causa la extensión ColorZilla.
- Sin JavaScript la interfaz queda en modo claro: el tema lo aplica el script de `<head>`.
- `.agent/rules/antigravity-rules.md` ya tenía, sin confirmar en git, una sección "Reglas de UX Inmobiliaria y Tema" escrita fuera de esta sesión; no se tocó.
