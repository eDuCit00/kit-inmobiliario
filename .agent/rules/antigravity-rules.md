# Reglas para Google Antigravity

## Reglas de UX Inmobiliaria y Tema
- Toda pantalla y componente nuevo debe soportar Modo Claro y Modo Oscuro usando exclusivamente los tokens semánticos de `src/app/globals.css` (nunca colores hardcodeados como `bg-white` o `text-black`).
- Los campos de contraseña siempre incluyen botón accesible para mostrar/ocultar (`Eye`/`EyeOff`), y todo registro exige confirmación de contraseña.
- Todo elemento interactivo móvil debe tener área táctil mínima de `44×44px` (`min-h-11`).
- El lienzo de exportación de `flyer-studio.tsx` usa sus propios tokens fijos y nunca depende del modo oscuro de la UI.

## Antes de editar
1. Lee completos `SPEC.md` (contrato) y `HANDOFF.md` (estado y pendientes). Siempre, en cada sesión.
2. Si algo del contrato no alcanza para la UI, **pregunta**. No lo cambies ni inventes campos.

## Tu foco (Fase 2)
- UI **mobile-first a 390px**, según la guía visual de `SPEC.md` §7.
- Ficha pública `/p/[slug]` y catálogo `/a/[slug]`.
- Dashboard: `/dashboard`, `/dashboard/nueva`, perfil del agente.
- Generador de flyers en `/dashboard/propiedad/[id]/flyers` con `html-to-image` (instálalo tú).

## No modificar sin confirmación
- `/supabase`
- `/src/lib/server`
- Contratos de `/src/app/api`
- Tampoco `/src/lib/supabase`, `/src/proxy.ts` ni `/src/lib/schemas.ts`, de los que dependen los anteriores.

## Cómo trabajar
- Puedes rehacer las páginas actuales: son mínimas a propósito. Conserva sus llamadas a datos, `notFound()` y `requirePageSession()`.
- Importa tipos de `@/lib/schemas` y helpers de `@/lib/format`.
- No importes `@/lib/server/*` en componentes con `"use client"`.
- Desde el navegador, usa la API de `SPEC.md` §5. Comprueba `error.code`, no el texto de `message`.
- Trata `PLAN_LIMIT_REACHED` como una invitación a mejorar de plan, no como un fallo.
- Cubre siempre carga, vacío, error y sin fotos. `area_m2`, `bedrooms`, `bathrooms`, `whatsapp_number` y `ai_copy` pueden ser `null`.
- Comprime con `compressImage()` antes de subir.
- En flyers, carga las fotos con `next/image` (mismo origen) para que `html-to-image` no falle por CORS.
- Sin `.env.local` el proyecto arranca en modo demo con datos reales de ejemplo (`SPEC.md` §6).

## Antes de terminar
Ejecuta `npx tsc --noEmit`, `npm run lint`, `npm test` y `npm run build`, y actualiza `HANDOFF.md`.
