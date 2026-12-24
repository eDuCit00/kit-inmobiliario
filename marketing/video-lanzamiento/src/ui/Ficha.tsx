import React from "react";
import { C, SANS, SERIF } from "../tema";
import { Foto, Icono } from "./Piezas";

const DATOS = [
  { t: "area", v: "92 m²", l: "Área total" },
  { t: "cama", v: "2", l: "Dormitorios" },
  { t: "bano", v: "2", l: "Baños" },
] as const;

const chip: React.CSSProperties = { borderRadius: 99, padding: "8px 20px", fontSize: 22, fontWeight: 700 };

/** Reproduce la ficha pública /p/demo-miraflores en móvil. `ver(i)` controla la entrada de cada bloque. */
export const Ficha: React.FC<{ sube?: number; ver?: (i: number) => number; pulsado?: number }> = ({ sube = 0, ver = () => 1, pulsado = 0 }) => {
  const bloque = (i: number): React.CSSProperties => ({ opacity: ver(i), translate: `0px ${(1 - ver(i)) * 36}px` });
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: SANS, color: C.ink, background: C.paper }}>
      <div style={{ translate: `0px ${-sube}px` }}>
        <div style={{ height: 410, position: "relative", overflow: "hidden" }}>
          <Foto n={1} style={{ scale: String(1.12 - ver(0) * 0.12) }} />
          <div style={{ position: "absolute", right: 24, bottom: 22, background: "rgba(11,10,9,.65)", color: "#fff", ...chip }}>1 / 6</div>
        </div>
        <div style={{ padding: "26px 30px" }}>
          <div style={{ display: "flex", gap: 12, ...bloque(1) }}>
            <span style={{ ...chip, background: C.emerald, color: "#fff" }}>Venta</span>
            <span style={{ ...chip, background: C.surface, border: `2px solid ${C.sand}`, color: C.stone }}>Departamento</span>
          </div>
          <div style={{ fontSize: 68, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 16, ...bloque(2) }}>US$ 245,000</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: C.emerald, fontSize: 32, fontWeight: 700, marginTop: 4, ...bloque(2) }}>
            <Icono t="pin" s={32} /> Miraflores
          </div>
          <div style={{ display: "flex", marginTop: 24, border: `2px solid ${C.sand}`, borderRadius: 28, background: C.surface, padding: "20px 0", ...bloque(3) }}>
            {DATOS.map((d, i) => (
              <div key={d.l} style={{ flex: 1, textAlign: "center", borderLeft: i ? `2px solid ${C.sand}` : undefined }}>
                <div style={{ width: 54, height: 54, borderRadius: 99, background: C.emeraldSoft, color: C.emerald, display: "grid", placeItems: "center", margin: "0 auto 8px" }}>
                  <Icono t={d.t} s={28} />
                </div>
                <div style={{ fontSize: 34, fontWeight: 800 }}>{d.v}</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: C.stone }}>{d.l}</div>
              </div>
            ))}
          </div>
          <div style={{ borderLeft: `4px solid ${C.emerald}`, paddingLeft: 22, marginTop: 34, ...bloque(4) }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.emerald }}>Detalle de la propiedad</div>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 42, lineHeight: 1.15, marginTop: 6 }}>Departamento luminoso con balcón cerca al malecón</div>
          </div>
          <div style={{ fontSize: 27, lineHeight: 1.6, fontWeight: 500, marginTop: 24, color: "#34302c" }}>
            Departamento de 92 m² en piso alto con ascensor, a pocas cuadras del malecón de Miraflores.
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 190, background: `linear-gradient(0deg, ${C.paper} 55%, transparent)` }} />
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, background: C.surface, border: `2px solid ${C.sand}`, borderRadius: 30, padding: 14, boxShadow: "0 20px 40px -14px rgba(15,61,62,.35)", ...bloque(5) }}>
        <div style={{ background: pulsado > 0 ? "#0a2c2d" : C.emerald, color: "#fff", borderRadius: 20, height: 84, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 31, fontWeight: 700, scale: String(1 - pulsado * 0.05) }}>
          <Icono t="chat" s={36} /> Consultar por WhatsApp
        </div>
      </div>
    </div>
  );
};
