# Video de lanzamiento de vitri

Vertical 1080 × 1920, 30 fps, unos 31 s. Proyecto Remotion independiente de la app.

- Vista previa: `npm install` y `npm run dev`
- Exportar: `npx remotion bundle --out-dir=out/bundle` y `bash scripts/exportar.sh dalia` (o `jorge`). Sale en `out/`, que no se versiona.
- Cambiar el guion o la voz: edita `GUION` en `scripts/voz.py` y ejecuta `uv run --no-project --with edge-tts python scripts/voz.py dalia`. Luego `uv run --no-project --with numpy python scripts/sonido.py`. Escenas y subtítulos se reajustan solos.
- Escenas: `src/escenas/`. Pausas: `src/data/pausas.json`.

La música y los efectos se sintetizan en `scripts/sonido.py`. La voz usa `edge-tts`, un cliente no oficial de las voces de Microsoft Edge: revisa sus condiciones antes de usarla en anuncios pagados.
La foto 6 es un recorte de la vista del balcón. No mencionar precios ni planes de vitri.
