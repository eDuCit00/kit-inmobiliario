import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { azar, C, entra, FIJO, rebota, SANS } from "../tema";
import { Ficha } from "../ui/Ficha";
import { Celular, FondoCrema, Foto, Icono, Logo, Titular } from "../ui/Piezas";
import { Flyer, FLYERS } from "../ui/Flyer";
import { FotoCaida, PUESTAS } from "./Problema";

const ORDEN = [1, 2, 3, 4, 5, 6];

export const SubeFotos: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const flash = interpolate(frame, [0, 9], [1, 0], FIJO);
  const listas = ORDEN.filter((_, i) => frame >= 26 + i * 5).length;
  const sale = entra(frame, durationInFrames - 8, 8);
  return (
    <FondoCrema>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, scale: String(0.5 + 0.5 * rebota(frame, 2)), opacity: entra(frame, 2, 5) }}><Logo alto={92} /></div>
      <Titular top={310} size={112} desde={8}>Sube 6 fotos</Titular>
      <div style={{ position: "absolute", left: 110, top: 490, width: 860, scale: String(1 - sale * 0.35), opacity: 1 - sale }}>
        {ORDEN.map((n, i) => {
          const p = entra(frame, 3 + i * 3, 20);
          const ok = rebota(frame, 26 + i * 5, 9);
          return (
            <div key={n} style={{ position: "absolute", left: (i % 2) * 440, top: Math.floor(i / 2) * 270, width: 420, height: 250, borderRadius: 32, overflow: "hidden", boxShadow: "0 24px 44px -20px rgba(15,61,62,.5)", translate: `${(azar(i + 3) - 0.5) * 1300 * (1 - p)}px ${(azar(i + 20) - 0.7) * 1100 * (1 - p)}px`, rotate: `${(azar(i + 9) - 0.5) * 90 * (1 - p)}deg` }}>
              <Foto n={n} />
              <div style={{ position: "absolute", right: 18, top: 18, width: 62, height: 62, borderRadius: 60, background: C.emerald, color: "#fff", display: "grid", placeItems: "center", scale: String(ok) }}><Icono t="check" s={36} grosor={3.500} /></div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1318, left: 110, width: 860, height: 22, borderRadius: 20, background: C.sand, overflow: "hidden", opacity: 1 - sale }}>
        <div style={{ height: "100%", width: `${(listas / 6) * 100}%`, background: C.emerald, borderRadius: 20 }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, zIndex: 40 }} />
    </FondoCrema>
  );
};

export const FichaWeb: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = rebota(frame, 0, 18);
  const seg = Math.round(interpolate(frame, [4, 32], [0, 30], FIJO));
  return (
    <FondoCrema>
      <Titular top={170} size={96}>Tu ficha web<br />en <span style={{ color: "#1f7a70" }}>30 segundos</span></Titular>
      <Celular style={{ translate: `0px ${(1 - p) * 500}px`, rotate: `${(1 - p) * 9}deg`, scale: String(interpolate(frame, [0, durationInFrames], [0.98, 1.03], FIJO)) }}>
        <Ficha ver={(i) => entra(frame, 5 + i * 5, 12)} sube={interpolate(frame, [52, 84], [0, 330], { ...FIJO, easing: (x) => x * x * (3 - 2 * x) })} />
      </Celular>
      <div style={{ position: "absolute", left: 70, top: 500, zIndex: 12, opacity: 1 - entra(frame, 48, 8), background: C.emerald, color: "#fff", borderRadius: 34, padding: "18px 32px", fontFamily: SANS, fontWeight: 800, fontSize: 60, fontVariantNumeric: "tabular-nums", rotate: "-7deg", scale: String(rebota(frame, 6) * (seg === 30 ? 1 + 0.15 * (1 - entra(frame, 32, 10)) : 1)), boxShadow: "0 24px 44px -16px rgba(15,61,62,.7)" }}>
        0:{String(seg).padStart(2, "0")}
      </div>
    </FondoCrema>
  );
};

export const TOQUE = 20;

export const BotonWhatsapp: React.FC = () => {
  const frame = useCurrentFrame();
  const pulsado = interpolate(frame, [TOQUE - 3, TOQUE, TOQUE + 6], [0, 1, 0], FIJO);
  const onda = interpolate(frame, [TOQUE, TOQUE + 14], [0, 1], FIJO);
  const aviso = rebota(frame, TOQUE + 12, 14);
  const dedo = entra(frame, 2, 15);
  return (
    <FondoCrema>
      <Titular top={170} size={96}>Te escriben<br /><span style={{ color: "#1f7a70" }}>directo a ti</span></Titular>
      <Celular style={{ scale: "1.03" }}><Ficha sube={330} pulsado={pulsado} /></Celular>
      <div style={{ position: "absolute", left: 540 - 130, top: 1305 - 130, width: 260, height: 260, borderRadius: 200, border: `10px solid ${C.mint}`, boxSizing: "border-box", scale: String(onda * 1.5), opacity: frame < TOQUE ? 0 : 1 - onda }} />
      <div style={{ position: "absolute", left: 640, top: 1300, fontSize: 130, lineHeight: 1, translate: `${(1 - dedo) * 260}px ${(1 - dedo) * 200}px`, scale: String(1 - pulsado * 0.14), opacity: dedo * (1 - entra(frame, TOQUE + 8, 8)), zIndex: 60 }}>👆</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 600, background: C.surface, borderRadius: 44, padding: "36px 42px 40px", boxShadow: "0 50px 100px -24px rgba(15,61,62,.65)", border: `2px solid ${C.sand}`, fontFamily: SANS, color: C.ink, opacity: Math.min(1, aviso * 2), translate: `0px ${(1 - aviso) * -160}px`, zIndex: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 700, color: C.stone }}>
          <div style={{ width: 70, height: 70, borderRadius: 20, background: "#1faa59", color: "#fff", display: "grid", placeItems: "center" }}><Icono t="chat" s={42} grosor={2.500} /></div>
          Laura <span style={{ marginLeft: "auto", fontSize: 30, fontWeight: 600 }}>ahora</span>
        </div>
        <div style={{ marginTop: 24, fontSize: 50, lineHeight: 1.28, fontWeight: 700, letterSpacing: "-0.02em" }}>
          Hola Carlos, me interesa el departamento en Miraflores {"(US$\u00a0245,000)."}
        </div>
      </div>
    </FondoCrema>
  );
};

const TEXTO_IA = "Hola, te comparto este departamento en Miraflores:\n\n• Venta: US$ 245,000\n• 92 m², 2 dormitorios y 2 baños\n• A pocas cuadras del malecón\n\n¿Coordinamos una visita esta semana?";
const PESTANAS = ["WhatsApp", "Portales", "Guion TikTok"];

export const TextosIA: React.FC = () => {
  const frame = useCurrentFrame();
  const letras = Math.floor(interpolate(frame, [3, 42], [0, TEXTO_IA.length], FIJO));
  const p = rebota(frame, 0, 14);
  return (
    <FondoCrema>
      <Titular top={190} size={94}>Textos listos <span style={{ color: "#1f7a70" }}>con IA</span></Titular>
      <div style={{ position: "absolute", left: 80, top: 480, width: 920, height: 860, boxSizing: "border-box", background: C.surface, border: `2px solid ${C.sand}`, borderRadius: 48, padding: 44, fontFamily: SANS, color: C.ink, boxShadow: "0 50px 90px -40px rgba(15,61,62,.5)", scale: String(0.85 + 0.15 * p), opacity: Math.min(1, p * 2) }}>
        <div style={{ display: "flex", gap: 14 }}>
          {PESTANAS.map((t, i) => (
            <div key={t} style={{ padding: "18px 30px", borderRadius: 99, fontSize: 34, fontWeight: 700, whiteSpace: "nowrap", background: i === 0 ? C.emerald : C.emeraldSoft, color: i === 0 ? "#fff" : C.emerald, scale: String(0.7 + 0.3 * rebota(frame, 3 + i * 5, 10)) }}>{t}</div>
          ))}
        </div>
        <div style={{ marginTop: 40, fontSize: 45, lineHeight: 1.4, fontWeight: 600, whiteSpace: "pre-line", letterSpacing: "-0.01em" }}>
          {TEXTO_IA.slice(0, letras)}
          <span style={{ display: "inline-block", width: 6, height: 46, background: C.emerald, marginLeft: 4, translate: "0px 8px" }} />
        </div>
        <div style={{ position: "absolute", right: 40, top: -44, color: C.emerald, scale: String(rebota(frame, 8)), rotate: `${frame}deg` }}><Icono t="chispa" s={96} /></div>
      </div>
    </FondoCrema>
  );
};

export const FlyersListos: React.FC = () => {
  const frame = useCurrentFrame();
  const lugares = [{ x: -225, r: -8, z: 1 }, { x: 225, r: 8, z: 2 }, { x: 0, r: 0, z: 3 }];
  return (
    <FondoCrema>
      <Titular top={190} size={108}>Flyers <span style={{ color: "#1f7a70" }}>listos</span></Titular>
      {FLYERS.map((tipo, i) => {
        const abre = rebota(frame, 5 + i * 2, 18);
        const l = lugares[i];
        const ok = rebota(frame, 34 + i * 7, 10);
        const esc = i === 2 ? 0.56 : 0.47;
        return (
          <div key={tipo} style={{ position: "absolute", left: 540 - 540, top: 860 - 675, width: 1080, height: 1350, zIndex: l.z, translate: `${l.x * abre}px ${(1 - entra(frame, 0, 12)) * 700 + (i === 2 ? 20 : -10)}px`, rotate: `${l.r * abre}deg`, scale: String(esc) }}>
            <Flyer tipo={tipo} />
            <div style={{ position: "absolute", right: i === 0 ? undefined : 50, left: i === 0 ? 50 : undefined, top: -60, padding: "24px 38px", borderRadius: 99, background: C.emerald, color: "#fff", display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 62, scale: String(ok), boxShadow: "0 20px 50px rgba(15,61,62,.5)" }}>
              <Icono t="baja" s={62} grosor={3} /> PNG
            </div>
          </div>
        );
      })}
    </FondoCrema>
  );
};

export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enlace = rebota(frame, 72, 14);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #1f6a66 0%, ${C.emerald} 60%, #0a2c2d 100%)`, overflow: "hidden", fontFamily: SANS }}>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, scale: String(0.6 + 0.4 * rebota(frame, 0)) }}><Logo alto={190} marca="#ffffff" texto="#ffffff" /></div>
      <Titular top={630} size={184} color="#fff" desde={3}>Pruébalo<br /><span style={{ color: "#ffd60a" }}>gratis</span></Titular>
      <div style={{ position: "absolute", top: 1130, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, enlace * 2), scale: String((0.7 + 0.3 * enlace) * (1 + 0.025 * Math.sin(frame / 4))) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, background: "#fff", color: C.emerald, borderRadius: 99, padding: "34px 60px", fontWeight: 800, fontSize: 66, letterSpacing: "-0.03em" }}>
          <div style={{ translate: `0px ${Math.sin(frame / 3) * 7}px`, display: "flex" }}><Icono t="sube" s={64} grosor={3.500} /></div>
          Link en el perfil
        </div>
      </div>
      {/* Al final caen las mismas fotos que abren el video, para enlazar el bucle. */}
      {Array.from({ length: PUESTAS }, (_, i) => <FotoCaida key={i} i={i} frame={frame} desde={durationInFrames - 16 + i * 2} />)}
    </AbsoluteFill>
  );
};
