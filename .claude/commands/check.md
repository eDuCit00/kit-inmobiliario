---
description: Verifica tipos, lint y build, y corrige los errores sin romper SPEC.md
---
Lee `SPEC.md` y ejecuta en orden, sin pasar al siguiente hasta que el actual salga limpio:

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`

Si algo falla:
- Corrige la causa, no el síntoma. Nada de `any`, `@ts-ignore`, `eslint-disable` ni relajar la configuración.
- No cambies contratos de API, columnas, rutas ni códigos de error de `SPEC.md`. Si la única solución lo exige, detente y pregunta.
- Después de corregir, vuelve a empezar desde el paso 1.

Si cambiaste código, ejecuta también `npm test`. Termina con un resumen: resultado de cada comando y qué corregiste.
