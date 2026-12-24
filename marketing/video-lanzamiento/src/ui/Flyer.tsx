import React from "react";
import { C, SANS, SERIF } from "../tema";
import { Foto, Icono } from "./Piezas";

export const FLYERS = ["mosaico", "resumen", "impacto"] as const;

const TITULO = "Departamento luminoso con balcón cerca al malecón";
const fila: React.CSSProperties = { display: "flex", alignItems: "center" };
const op: React.CSSProperties = { borderRadius: 99, background: C.emerald, color: "#fff", padding: "14px 32px", fontSize: 26, fontWeight: 700, letterSpacing: "0.14em" };

const Zona = () => <div style={{ ...fila, gap: 12, color: C.emerald, fontSize: 34, fontWeight: 700 }}><Icono t="pin" s={34} /> Miraflores</div>;
const Contacto = () => <div style={{ ...fila, gap: 12, background: C.emerald, color: "#fff", borderRadius: 18, padding: "18px 28px", fontSize: 28, fontWeight: 700 }}><Icono t="chat" s={30} /> WhatsApp</div>;
const Medidas = () => (
  <div style={{ ...fila, gap: 34, fontSize: 32, fontWeight: 700, color: C.stone }}>
    <span style={{ ...fila, gap: 12 }}><Icono t="area" s={30} color={C.emerald} />92 m²</span>
    <span style={{ ...fila, gap: 12 }}><Icono t="cama" s={30} color={C.emerald} />2 dorm.</span>
    <span style={{ ...fila, gap: 12 }}><Icono t="bano" s={30} color={C.emerald} />2 baños</span>
  </div>
);

/** Las tres plantillas reales de flyer-studio.tsx en formato post 1080 × 1350. */
export const Flyer: React.FC<{ tipo: (typeof FLYERS)[number] }> = ({ tipo }) => {
  const base: React.CSSProperties = { position: "relative", width: 1080, height: 1350, background: C.paper, color: C.ink, fontFamily: SANS, overflow: "hidden", boxSizing: "border-box", borderRadius: 40, boxShadow: "0 60px 120px -30px rgba(15,61,62,.6)" };
  if (tipo === "impacto") {
    return (
      <div style={base}>
        <Foto n={5} style={{ height: "72%", objectPosition: "72% 50%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(26,24,22,.85), rgba(26,24,22,.15) 60%)" }} />
        <div style={{ position: "absolute", top: 56, left: 56, ...op }}>VENTA</div>
        <div style={{ position: "absolute", left: 48, right: 48, bottom: 48, background: C.paper, borderRadius: 36, padding: 48 }}>
          <Zona />
          <div style={{ fontSize: 82, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 8 }}>US$ 245,000</div>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 42, lineHeight: 1.25, marginTop: 12 }}>{TITULO}</div>
          <div style={{ borderTop: `2px solid ${C.sand}`, borderBottom: `2px solid ${C.sand}`, padding: "24px 0", margin: "28px 0" }}><Medidas /></div>
          <div style={{ ...fila, justifyContent: "space-between" }}><div style={{ fontSize: 32, fontWeight: 700 }}>Carlos Mendoza</div><Contacto /></div>
        </div>
      </div>
    );
  }
  if (tipo === "mosaico") {
    const marco: React.CSSProperties = { borderRadius: 28, overflow: "hidden", flex: 1 };
    return (
      <div style={{ ...base, padding: 48, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ ...fila, justifyContent: "space-between" }}><div style={op}>VENTA</div><Zona /></div>
        <div style={{ height: 440, borderRadius: 28, overflow: "hidden" }}><Foto n={1} /></div>
        <div style={{ display: "flex", gap: 20, height: 330 }}><div style={marco}><Foto n={2} /></div><div style={marco}><Foto n={3} /></div></div>
        <div style={{ background: C.surface, border: `2px solid ${C.sand}`, borderRadius: 32, padding: 36 }}>
          <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 16 }}>US$ 245,000</div>
          <Medidas />
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...base, padding: 56 }}>
      <div style={{ ...fila, justifyContent: "space-between", borderBottom: `2px solid ${C.sand}`, paddingBottom: 28 }}><div style={op}>VENTA</div><Zona /></div>
      <div style={{ height: 420, borderRadius: 32, overflow: "hidden", marginTop: 32 }}><Foto n={4} /></div>
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 50, lineHeight: 1.2, marginTop: 32 }}>{TITULO}</div>
      <div style={{ fontSize: 76, fontWeight: 800, color: C.emerald, letterSpacing: "-0.03em", margin: "16px 0 28px" }}>US$ 245,000</div>
      <Medidas />
      <div style={{ position: "absolute", left: 56, right: 56, bottom: 56, background: C.emerald, color: "#fff", borderRadius: 32, padding: "32px 40px" }}>
        <div style={{ fontSize: 24, fontWeight: 600, opacity: 0.8 }}>Agenda tu visita hoy</div>
        <div style={{ fontSize: 42, fontWeight: 700 }}>Carlos Mendoza</div>
      </div>
    </div>
  );
};
