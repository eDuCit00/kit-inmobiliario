import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { rebota, SANS } from "../tema";
import type { Palabra } from "../tiempos";

const VISUAL: Record<string, string> = { quince: "15", treinta: "30", seis: "6", "Vitri.": "vitri." };

/** Grupos de hasta 4 palabras; la puntuación también corta. */
const agrupar = (palabras: Palabra[]) => {
  const grupos: Palabra[][] = [[]];
  palabras.forEach((p, i) => {
    const g = grupos[grupos.length - 1];
    g.push(p);
    const letras = g.reduce((n, x) => n + x.texto.length + 1, 0);
    const resto = palabras.length - i - 1;
    if (resto > 0 && (/[.,:?…]$/.test(p.texto) ? g.length > 1 : (g.length >= 4 || letras >= 19) && resto > 1)) grupos.push([]);
  });
  return grupos;
};

export const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  if (s > palabras[palabras.length - 1].fin + 0.45) return null;
  const grupos = agrupar(palabras);
  const i = Math.max(0, grupos.findLastIndex((g) => s >= g[0].ini - 0.04));
  const grupo = grupos[i];
  const nace = Math.round((grupo[0].ini - 0.04) * fps);
  return (
    <div style={{ position: "absolute", top: 1420, left: 70, right: 70, display: "flex", justifyContent: "center", zIndex: 50 }}>
      <div style={{ background: "rgba(11,10,9,.88)", borderRadius: 30, padding: "18px 36px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: "-0.02em", lineHeight: 1.15, textAlign: "center", scale: String(0.88 + 0.12 * rebota(frame, nace, 7)) }}>
        {grupo.map((p, k) => {
          const activa = s >= p.ini - 0.03 && (k === grupo.length - 1 || s < grupo[k + 1].ini - 0.03);
          return (
            <span key={k} style={{ color: activa ? "#ffd60a" : "#fff" }}>
              {VISUAL[p.texto] ?? p.texto}
              {k < grupo.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};
