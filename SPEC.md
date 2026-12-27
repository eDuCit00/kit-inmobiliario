# SPEC.md: Vitri (antes Kit de Ventas Inmobiliario)

Contrato del proyecto. Si el código y este archivo se contradicen, se corrige uno de los dos en el mismo cambio. **Los contratos de API y de base de datos no se modifican sin confirmación.**

## 1. Producto

**Vitri** ("Tu vitrina inmobiliaria, lista en minutos."): micro-SaaS para agentes inmobiliarios independientes de LATAM. Un agente registra sus propiedades, obtiene una ficha pública por propiedad, un catálogo público propio, textos listos para WhatsApp, portales y TikTok, y (Fase 2) flyers descargables.

| Fase | Alcance | Responsable |
|---|---|---|
| 1 | Base de datos, auth, API, subida a R2, IA, modo demo, pantallas mínimas | Claude Code |
| 2 | UI completa, fichas, catálogo, dashboard, flyers con `html-to-image` | Google Antigravity |

**Stack:** Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS 4, Supabase (Postgres + Auth), Cloudflare R2, Gemini Flash, Zod 4.

## 2. Regla de negocio: plan free

- `free`: máximo **2** propiedades con `status = 'active'`. `pro`: sin límite.
- Se valida **siempre en servidor**, al crear una propiedad activa y al reactivar una vendida:
  1. en la API, que responde `403 PLAN_LIMIT_REACHED`;
  2. en un trigger de Postgres que bloquea la fila del agente, para cubrir peticiones simultáneas y escrituras directas con la anon key.
- Las propiedades `sold` no cuentan. Editar una propiedad ya activa nunca se bloquea.
- Si un agente baja de `pro` a `free` conserva sus activas, pero no puede crear ni reactivar hasta tener menos de 2.
- El agente no puede cambiar su propio `plan`. Solo `service_role` (panel de Supabase o un futuro webhook de pago).

### Tope diario de IA

- `POST /api/generate-copy` admite **5** generaciones en `free` y **50** en `pro` en las últimas 24 horas. Es una ventana móvil: cada generación deja de contar 24 horas después de hecha. Constante `AI_DAILY_LIMITS` en `src/lib/schemas.ts`; la hace cumplir la función `reserve_ai_copy_usage()` de la base de datos.
- Sin cupo responde `429 AI_RATE_LIMIT_REACHED` **sin llamar a Gemini**.
- Solo cuentan las generaciones exitosas. El cupo se reserva antes de llamar a Gemini (así las peticiones simultáneas no superan el tope) y se devuelve si la generación falla. Una entrada inválida tampoco consume cupo.

### Flyers con IA (solo Pro)

- `POST /api/flyers/ai` (§5.12) crea 3 opciones por generación. En `free` responde `403 PRO_REQUIRED` sin llamar a Gemini; la interfaz muestra una maqueta ilustrativa y el CTA a Pro.
- Tope: **15** generaciones por mes calendario, en hora de Lima. Constante `AI_FLYER_MONTHLY_LIMIT` en `src/lib/schemas.ts`; lo hace cumplir `reserve_ai_flyer_usage()`, que también comprueba el plan. Sin cupo, `429 AI_FLYER_LIMIT_REACHED`.
- El cupo se reserva antes de llamar a Gemini. Cuenta si sale **al menos una** opción, aunque el usuario cierre la página; si fallan las tres, se devuelve.
- Estilos y prompts en `src/lib/ai-flyers.ts`: `editorial`, `proptech` e `impacto`. Prohíben alterar la foto e inventar datos, y dictan las zonas seguras de `FLYER_FORMATS`. Son instrucciones a un modelo, no garantías: la interfaz pide revisar el flyer antes de publicar.

### Flyers del estudio por plan

Reglas en `src/lib/flyers.ts`. El flyer del estudio se genera entero en el navegador, así que estas diferencias son de interfaz: no hay endpoint que las haga cumplir.

| | `free` | `pro` |
|---|---|---|
| Paletas | 2: Claro y Oscuro | las 2 base, 4 premium (Medianoche, Terracota, Oliva, Borgoña) y color propio en Hex |
| Quitar "Creado con vitri" | sí, mientras `FREE_WATERMARK_REMOVAL` sea `true` (oferta de entrada) | sí |

- El pie "Creado con vitri" sale por defecto en ambos planes.
- Una opción de Pro pulsada en `free` muestra una invitación en la propia tarjeta y no cambia el flyer.
- El color propio elige la base clara u oscura según el tono y solo lo oscurece si no llega a contraste AA.

## 3. Base de datos

Fuente: `supabase/migrations/001_init.sql`.

### `agents`

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | PK, FK `auth.users(id)` on delete cascade |
| `full_name` | text | not null, máx. 120 |
| `slug` | text | not null, único. Lo genera la base de datos; no editable |
| `whatsapp_number` | text | null hasta configurar el perfil. E.164: `+51987654321` |
| `agency_name` | text | null, máx. 120 |
| `avatar_url` | text | null |
| `plan` | text | `'free' \| 'pro'`, default `'free'`. No editable por el agente |
| `created_at` | timestamptz | default `now()` |

### `properties`

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | PK, default `gen_random_uuid()` |
| `agent_id` | uuid | not null, FK `agents(id)` on delete cascade |
| `slug` | text | not null, único. Lo genera la API; no editable |
| `title` | text | not null, 3 a 120 |
| `operation` | text | `'venta' \| 'alquiler'` |
| `property_type` | text | `'departamento' \| 'casa' \| 'oficina' \| 'local' \| 'terreno' \| 'otro'` |
| `price` | numeric(14,2) | > 0 |
| `currency` | text | `'USD' \| 'PEN'` |
| `district` | text | not null, 2 a 80 |
| `area_m2` | numeric(10,2) | null o > 0 |
| `bedrooms` | int | null o 0 a 50 |
| `bathrooms` | int | null o 0 a 50 |
| `description_raw` | text | null, máx. 4000. **Es público**: no pedir notas privadas aquí |
| `photos` | jsonb | array de strings (URLs), máx. 10, default `[]`. La primera es la portada |
| `ai_copy` | jsonb | null o `{ whatsapp, portal, tiktok_script, hashtags? }` |
| `status` | text | `'active' \| 'sold'`, default `'active'` |
| `created_at` | timestamptz | default `now()` |

### `ai_copy_usage`

Una fila por generación de IA exitosa o en curso. Fuente: `supabase/migrations/002_ai_rate_limit.sql`.

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | PK, default `gen_random_uuid()` |
| `agent_id` | uuid | not null, FK `agents(id)` on delete cascade |
| `created_at` | timestamptz | default `now()`. Índice `(agent_id, created_at desc)` |

| Función | Quién | Qué hace |
|---|---|---|
| `reserve_ai_copy_usage()` | `authenticated` | Bloquea al agente, cuenta sus filas de 24 h e inserta una. Devuelve el `id`. Sin cupo lanza `AI_RATE_LIMIT_REACHED` con el plan en `DETAIL` |
| `release_ai_copy_usage(id)` | `authenticated` | Borra esa reserva si es del agente. La API la llama cuando la generación falla |

### `ai_flyer_usage`

Una fila por generación de flyers con IA (3 opciones). Fuente: `supabase/migrations/003_ai_flyers.sql`. Mismas columnas, índice y restricciones de acceso que `ai_copy_usage`.

| Función | Quién | Qué hace |
|---|---|---|
| `get_ai_flyer_usage()` | `authenticated` | Generaciones propias del mes actual |
| `reserve_ai_flyer_usage()` | `authenticated` | Bloquea al agente, comprueba plan y cupo e inserta una fila. Devuelve el `id`. Lanza `PRO_REQUIRED` o `AI_FLYER_LIMIT_REACHED` |
| `release_ai_flyer_usage(id)` | `authenticated` | Borra esa reserva si es del agente |

### RLS y permisos

| Quién | `agents` | `properties` |
|---|---|---|
| Anónimo | lee todo **menos `plan`** | lee `status = 'active'` |
| Autenticado | lee todo; edita en su fila solo `full_name, whatsapp_number, agency_name, avatar_url` | lee activas de todos y todas las suyas; crea, edita y borra solo las suyas |

- La fila de `agents` la crea un trigger al registrarse el usuario y se borra en cascada con él. No hay insert ni delete desde el cliente.
- `id`, `agent_id`, `slug` y `created_at` no se pueden editar (permisos por columna).
- Como anónimo, `select('*')` sobre `agents` falla por `plan`: pedir columnas explícitas.
- `ai_copy_usage`: nadie la lee ni la escribe directamente (RLS sin políticas y sin permisos para `anon` ni `authenticated`). Solo se usa con las dos funciones de arriba. Si el agente pudiera leer los `id`, podría liberar con la anon key sus reservas en curso y superar el tope.

## 4. Rutas

| Ruta | Acceso | Contenido |
|---|---|---|
| `/` | pública | Portada |
| `/login` | pública | Ingreso y registro con correo y contraseña. Con sesión redirige a `/dashboard` |
| `/auth/callback` | pública | Confirmación de correo. No es una pantalla |
| `/dashboard` | privada | Propiedades del agente y su perfil |
| `/dashboard/nueva` | privada | Alta de propiedad |
| `/dashboard/propiedad/[id]/flyers` | privada | Flyers (marcador en Fase 1) |
| `/p/[slug]` | pública | Ficha de una propiedad activa. Vendida o inexistente: 404 |
| `/a/[slug]` | pública | Catálogo de propiedades activas del agente |

`/dashboard/*` se protege en `src/proxy.ts` (sin sesión redirige a `/login?next=...`). Además, cada página privada y cada endpoint verifica la sesión por su cuenta.

Las páginas (Server Components) leen los datos con funciones de servidor, no con `fetch` a la API:

| Función | Archivo | Devuelve |
|---|---|---|
| `getPublicProperty(slug)` | `src/lib/server/public.ts` | `{ property, agent } \| null` |
| `getPublicCatalog(slug)` | `src/lib/server/public.ts` | `{ agent, properties } \| null` |
| `requirePageSession()` | `src/lib/server/auth.ts` | `{ agentId, repo, demo }`; sin sesión redirige a `/login` |
| `getOwnAgent(session)` | `src/lib/server/agents.ts` | `Agent` |
| `session.repo.listProperties(status?)` | `src/lib/server/repo.ts` | `Property[]` |
| `getOwnProperty(session, id)` | `src/lib/server/properties.ts` | `Property`; si no existe lanza `ApiError` `NOT_FOUND` |

Tipos y esquemas Zod compartidos con el navegador: `src/lib/schemas.ts`.

## 5. API

JSON en ambos sentidos. Desde el navegador conviene usar `apiFetch` (`src/lib/client/api.ts`), que lanza `ApiRequestError` con `code`, `message` y `details`. Autenticación por cookie de sesión de Supabase (mismo origen, no hay que enviar nada extra). Todos los endpoints son privados.

### 5.1 Errores

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Revisa los datos enviados.", "details": [{ "path": "price", "message": "..." }] } }
```

`message` está en español y se puede mostrar al usuario. `details` solo aparece en `VALIDATION_ERROR`; `path` usa puntos (`files.0.size`) y es `""` si el problema es el cuerpo completo.

| HTTP | `code` | Dónde |
|---|---|---|
| 400 | `VALIDATION_ERROR` | todos. Incluye JSON inválido y campos desconocidos (`plan`, `slug`, `agent_id`...) |
| 400 | `PHOTO_LIMIT_REACHED` | `upload-url` |
| 401 | `UNAUTHENTICATED` | todos |
| 403 | `PLAN_LIMIT_REACHED` | `POST /api/properties`, `PATCH /api/properties/[id]` |
| 403 | `PRO_REQUIRED` | `flyers/ai` en plan `free` |
| 404 | `NOT_FOUND` | propiedad inexistente **o de otro agente** |
| 429 | `AI_RATE_LIMITED` | `generate-copy`: Gemini está saturado; reintentar en un minuto |
| 429 | `AI_RATE_LIMIT_REACHED` | `generate-copy`: el agente agotó su cupo diario (§2). `message` indica el límite de su plan |
| 429 | `AI_FLYER_LIMIT_REACHED` | `flyers/ai`: sin generaciones este mes (§2) |
| 500 | `INTERNAL_ERROR` | todos |
| 502 | `AI_FAILED` | `generate-copy`: fallo del proveedor o respuesta con formato inválido. `flyers/ai`: no se pudo leer la foto principal |
| 503 | `AI_NOT_CONFIGURED` | `generate-copy` y `flyers/ai` sin `GEMINI_API_KEY` |
| 503 | `STORAGE_NOT_CONFIGURED` | `upload-url` sin variables de R2 |
| 503 | `CONFIG_MISSING` | todos, en producción sin claves de Supabase |
| 504 | `AI_TIMEOUT` | `generate-copy`, más de 25 s |

### 5.2 Objetos

```jsonc
// Agent
{
  "id": "uuid", "full_name": "Sofía Mendoza", "slug": "sofia-mendoza",
  "whatsapp_number": "+51900000000", // o null
  "agency_name": "Mendoza Propiedades", // o null
  "avatar_url": "https://...", // o null
  "plan": "free", "created_at": "2026-01-15T15:00:00+00:00"
}

// Property
{
  "id": "uuid", "agent_id": "uuid", "slug": "depa-miraflores-2d-a4f1",
  "title": "Departamento con vista al parque en Miraflores",
  "operation": "venta", "property_type": "departamento",
  "price": 245000, "currency": "USD", "district": "Miraflores",
  "area_m2": 92, "bedrooms": 2, "bathrooms": 2, // cada uno puede ser null
  "description_raw": "...", // o null
  "photos": ["https://..."],
  "ai_copy": { "whatsapp": "...", "portal": "...", "tiktok_script": "...", "hashtags": ["#Miraflores"] }, // o null
  "status": "active", "created_at": "2026-01-20T15:00:00+00:00"
}
```

En páginas públicas el agente es `PublicAgent`: lo mismo sin `plan` ni `created_at`.

### 5.3 `GET /api/agent`
**200** `{ "agent": Agent }`

### 5.4 `PATCH /api/agent`
Al menos un campo:
```json
{ "full_name": "Sofía Mendoza", "whatsapp_number": "+51900000000", "agency_name": "Mendoza Propiedades", "avatar_url": null }
```
- `full_name`: 2 a 120. `whatsapp_number`: con código de país; se aceptan espacios, guiones y paréntesis, y se guarda como E.164. `agency_name`: string o `null`.
- `avatar_url`: `null`, la actual, o una `public_url` obtenida de `POST /api/upload-url`. Al cambiarlo o quitarlo, el anterior se borra de R2 (ver §5.8).

**200** `{ "agent": Agent }`

### 5.5 `GET /api/properties`
Query opcional `?status=active|sold`. Solo las propias, más recientes primero.
**200** `{ "properties": Property[] }`

### 5.6 `POST /api/properties`
```json
{
  "title": "Departamento con vista al parque en Miraflores",
  "operation": "venta", "property_type": "departamento",
  "price": 245000, "currency": "USD", "district": "Miraflores",
  "area_m2": 92, "bedrooms": 2, "bathrooms": 2,
  "description_raw": "Piso 5, cochera incluida", "photos": [], "ai_copy": null, "status": "active"
}
```
- Obligatorios: `title, operation, property_type, price, currency, district`. El resto es opcional (`null`, `[]` y `"active"` por defecto).
- Los números se envían como número, no como texto.
- `photos`: máx. 10, solo `public_url` propias obtenidas de `POST /api/upload-url`.

**201** `{ "property": Property }` · **403** `PLAN_LIMIT_REACHED`

### 5.7 `GET /api/properties/[id]`
**200** `{ "property": Property }` · **404** `NOT_FOUND`

### 5.8 `PATCH /api/properties/[id]`
Cualquier subconjunto no vacío de los campos del `POST`. `photos` reemplaza el array completo (sirve para reordenar o quitar) y acepta también las URLs que ya tenía. El `slug` no cambia.

Las fotos que se quitan se borran de R2 después de guardar, salvo que sigan en otra propiedad del agente o en su avatar. Solo se borran imágenes subidas por el propio agente (nunca URLs externas). Si R2 falla, la respuesta no cambia y el archivo queda huérfano (se registra `[r2]` en los logs).
**200** `{ "property": Property }` · **403** `PLAN_LIMIT_REACHED` al pasar de `sold` a `active` · **404**

### 5.9 `DELETE /api/properties/[id]`
**204** sin cuerpo · **404** `NOT_FOUND`

También borra de R2 las fotos de la propiedad, con las mismas reglas que §5.8.

### 5.10 `POST /api/upload-url`
```json
{ "property_id": "uuid", "files": [{ "content_type": "image/webp", "size": 384213 }] }
```
- `property_id` es opcional: se omite al crear una propiedad o subir el avatar.
- `content_type`: `image/webp` o `image/jpeg`. `size`: bytes exactos, máx. 2097152 (2 MB).
- `PHOTO_LIMIT_REACHED` si hay más de 10 archivos, o si sumados a las fotos ya guardadas de `property_id` superan 10.

**200**, en el mismo orden que `files`:
```json
{ "uploads": [{ "upload_url": "https://...", "public_url": "https://...", "headers": { "Content-Type": "image/webp" }, "expires_in": 300 }] }
```

`uploadPhoto(file, signal?)` de `src/lib/client/upload-photos.ts` hace los pasos 1 a 3 y devuelve la `public_url`. Los formularios usan `usePhotoUploader` (`src/lib/client/photo-uploader.ts`): sube en segundo plano al elegir, con cancelar y reintentar por foto; solo se bloquea el botón de guardar mientras alguna sube. Las que fallan no se guardan. Flujo completo:
1. `compressImage(file)` de `src/lib/client/compress-image.ts`.
2. `POST /api/upload-url` con `type` y `size` del archivo **comprimido**.
3. `fetch(upload_url, { method: "PUT", headers, body: file })`. Tipo y tamaño van firmados: si no coinciden, R2 responde 403.
4. Guardar las `public_url` en `photos` con `POST` o `PATCH /api/properties`.

### 5.11 `POST /api/generate-copy`
```json
{
  "title": "opcional", "operation": "venta", "property_type": "departamento",
  "price": 245000, "currency": "USD", "district": "Miraflores",
  "area_m2": 92, "bedrooms": 2, "bathrooms": 2, "description_raw": "Piso 5, cochera incluida",
  "photos": ["https://..."]
}
```
Obligatorios: `operation, property_type, price, currency, district`.

`photos` (máx. 10) sirve para el guion: el servidor las descarga, las reduce a 512 px y las numera en ese orden. Solo descarga fotos subidas por el propio agente y de `images.unsplash.com` (seed y demo); las demás, y las que fallen, se omiten.

**200**
```json
{ "copy": { "whatsapp": "...", "portal": "...", "tiktok_script": "...", "hashtags": ["#Miraflores", "..."] } }
```
- `tiktok_script`: un solo texto con `GANCHO (0–3 s)`, `RECORRIDO` (una línea `Foto N · Ambiente: frase` por foto, o `Toma N` sin fotos) y `CIERRE`.
- `hashtags`: de 10 a 12, en 3 capas (zona, intención y rubro). La IA propone y `src/lib/hashtags.ts` limpia y completa. Es opcional al guardar: los textos anteriores no lo tienen.

**429** `AI_RATE_LIMIT_REACHED` (cupo diario agotado, §2):
```json
{ "error": { "code": "AI_RATE_LIMIT_REACHED", "message": "Alcanzaste tu límite diario de 5 generaciones en el plan gratis. Vuelve mañana o mejora a Pro." } }
```
En `pro` el mensaje es "Alcanzaste tu límite diario de 50 generaciones en el plan Pro. Vuelve mañana.". Las respuestas 4xx y 5xx de este endpoint no consumen cupo.

**No guarda nada**: para conservar el texto, enviarlo como `ai_copy` en `POST` o `PATCH /api/properties`. Puede tardar varios segundos; mostrar estado de carga.

### 5.12 `POST /api/flyers/ai`
```json
{ "property_id": "uuid", "format": "story" }
```
`format`: `story` (9:16, 1080×1920) o `post` (4:5, 1080×1350). Usa `photos[0]` y los datos guardados; sin fotos responde `400 VALIDATION_ERROR`.

**200** `application/x-ndjson`, una línea por evento en cuanto ocurre:
```
{"type":"flyer","style":"proptech","image":"data:image/jpeg;base64,..."}
{"type":"error","style":"impacto","message":"No pudimos crear esta opción."}
{"type":"done","remaining":14}
```
Los errores previos (plan, cupo, configuración) llegan como JSON normal (§5.1). `done` puede faltar si no se pudo leer el cupo. Los flyers **no se guardan**. En el navegador, `requestAiFlyers` y `downloadAsPng` (`src/lib/client/ai-flyers.ts`).

Modelo: `GEMINI_IMAGE_MODEL`; por defecto `gemini-3.1-flash-image`. Máximo 90 s por imagen.

## 6. Demo pública y modo demo

Son dos cosas distintas.

### Demo pública (todos los entornos)

Datos ficticios y fijos de `src/lib/demo-data.ts` (agente Carlos Mendoza, 3 propiedades, fotos en `public/demo/`). `getPublicProperty` y `getPublicCatalog` los devuelven **sin consultar Supabase**, también en producción.

- `/p/demo-miraflores`, `/p/demo-san-isidro`, `/p/demo-barranco` y `/a/demo`. Los enlaces de demo de la portada apuntan aquí.
- Estas páginas muestran `DemoPreviewBar`, que avisa que es una demostración. El parámetro `?demo=1` ya no tiene efecto.
- No da sesión ni acceso al panel o a la API. El botón de WhatsApp abre `wa.me` sin número.
- Los slugs de la demo tienen prioridad sobre la base de datos: `demo` queda reservado para el catálogo.

### Modo demo (solo desarrollo)

Se activa solo si faltan **las dos** claves públicas de Supabase y `NODE_ENV` no es `production`. En producción sin claves se responde `CONFIG_MISSING`; aparte de la demo pública, nunca se muestran datos falsos.

- Sesión simulada de `sofia-mendoza` (plan `free`, 2 activas): `/dashboard` abre sin login.
- `/a/sofia-mendoza`, `/p/depa-miraflores-2d-a4f1` (USD), `/p/depa-jesus-maria-3d-b7c2` (PEN).
- Los cambios viven en memoria y se pierden al reiniciar el servidor.
- El tope diario de IA también se aplica, en memoria: 5 generaciones hasta reiniciar el servidor o esperar 24 horas.
- `POST /api/properties` devuelve `PLAN_LIMIT_REACHED` de entrada. Para probar un alta, marcar antes una propiedad como `sold` o enviar `status: "sold"`.
- `generate-copy` devuelve un texto de ejemplo si no hay `GEMINI_API_KEY`; `upload-url` responde `STORAGE_NOT_CONFIGURED` si no hay R2.

## 7. Guía visual (Fase 2)

Estética editorial inmobiliaria moderna: se parece más a una revista de arquitectura que a un panel SaaS.

- **Mobile-first a 390px.** La mayoría abre los enlaces desde WhatsApp. Después se adapta a escritorio.
- **Neutros cálidos** como base, un solo acento (paleta "Esmeralda editorial"). Tokens semánticos en `src/app/globals.css`, con valor claro y oscuro: `paper`, `surface`, `sand`, `stone`, `ink`, `clay`, `emerald`, `emerald-soft`, `accent` (+ `accent-hover`, `on-accent`), `danger`, `chat`. Fijos: `scrim` (velo de modales y fotos). Nada de `bg-white` ni `text-black` en la interfaz; `text-white` solo sobre fotos o `scrim`.
- **Modo claro y oscuro.** `data-theme` en `<html>`; lo fija antes de pintar el script de `src/components/theme.tsx` (preferencia en `localStorage` con clave `kit-theme`, si no la hay sigue a `prefers-color-scheme`). Selector `ThemeToggle` en la barra superior de cada pantalla.
- **Marca.** Nombre, tagline, descripción y OpenGraph común en `src/lib/brand.ts` (`BRAND_NAME`, `BRAND_TAGLINE`, `BRAND_DESCRIPTION`, `BRAND_OPEN_GRAPH`); en textos se escribe "Vitri" y el logo dice "vitri". Logo en `src/components/brand-logo.tsx`: `BrandLogo` (isotipo `emerald` + wordmark `ink`, tamaños `xs`–`lg`), `BrandMark` (solo isotipo, `currentColor`) y `BrandTile` (isotipo blanco sobre `accent`). Favicon: `src/app/icon.svg`, loseta `#0f3d3e` que pasa a `#2e7d73` con `prefers-color-scheme: dark`. Una página que define `openGraph` debe esparcir `BRAND_OPEN_GRAPH`, porque Next reemplaza el del layout en vez de combinarlo. El logo no va en el lienzo de flyers (usa tokens de tema, no `flyer-*`). Los identificadores internos siguen igual: paquete `kit-inmobiliario`, clave `kit-theme` de `localStorage`, variables de entorno, bucket de R2 y tablas.
- **Flyers aislados del tema.** El lienzo de exportación de `flyer-studio.tsx` usa solo tokens `flyer-*` (y `scrim`): el PNG es igual en ambos modos. Cada paleta sobrescribe esos tokens con variables CSS; el diseño está en `flyer-canvas.tsx`.
- **Zonas seguras de flyers** (`FLYER_FORMATS`). 9:16 (1080×1920): 250 px arriba, 420 abajo, 170 a la derecha y 60 a la izquierda. 4:5 (1080×1350): 80 px por lado. Ningún texto las invade; las fotos y los fondos sí llegan al borde. Las guías de la vista previa van fuera del nodo que se exporta.
- Contraseñas con botón para mostrar/ocultar (`PasswordField`); el registro exige confirmarla.
- Las constantes que use un Server Component (`PROPERTY_TYPE_LABELS`, `OPERATION_LABELS`, `formatArea`) se importan de `src/lib/labels.ts`, no de un módulo `"use client"`.
- **Jerarquía:** primero **precio** y **distrito**, luego metraje, dormitorios y baños, y al final el título y la descripción.
- Fotografía grande, aire generoso, líneas finas en lugar de sombras y tarjetas anidadas.
- CTA de WhatsApp siempre accesible en fichas; objetivos táctiles de 44px o más; contraste AA.
- Precios con `formatPrice` y enlaces con `whatsappLink` (`src/lib/format.ts`). Textos en español neutro de LATAM.
