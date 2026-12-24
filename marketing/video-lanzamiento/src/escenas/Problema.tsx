import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { azar, C, entra, FIJO, rebota, SANS } from "../tema";
import { CabeceraChat, Checks, Foto, Titular } from "../ui/Piezas";

/** Las primeras fotos ya están puestas en el fotograma 0, que hace de portada y cierra el bucle. */
export const PUESTAS = 6;
/** Fotograma en que cae cada una de las 15 fotos. */
export const GOLPES = Array.from({ length: 15 }, (_, i) => (i < PUESTAS ? -6 : Math.round(3 + (i - PUESTAS) * 5.5)));

export const FotoCaida: React.FC<{ i: number; frame: number; desde: number }> = ({ i, frame, desde }) => {
  const p = entra(frame, desde, 5);
  if (frame < desde) return null;
  const col = i % 3;
  const fila = [0, 3, 1, 4, 2][Math.floor(i / 3) % 5];
  return (
    <div
      style={{
        position: "absolute", left: 10 + col * 320 + azar(i) * 90, top: 230 + fila * 290 + azar(i + 40) * 80, width: 420, height: 330,
        border: "12px solid #fff", borderRadius: 22, overflow: "hidden", boxSizing: "border-box", boxShadow: "0 26px 50px rgba(0,0,0,.55)",
        rotate: `${(azar(i + 9) - 0.5) * 34}deg`, scale: String(interpolate(p, [0, 1], [1.9, 1])), opacity: Math.min(1, p * 3),
      }}
    >
      <Foto n={(i % 5) + 1} />
    </div>
  );
};

export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const n = GOLPES.filter((g) => frame >= g).length;
  const ultimo = GOLPES[n - 1];
  const sacude = Math.max(0, 1 - (frame - ultimo) / 4) * 13;
  return (
    <AbsoluteFill style={{ background: C.chat, overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${(azar(frame) - 0.5) * sacude * 2}px ${(azar(frame + 5) - 0.5) * sacude * 2}px`, scale: String(interpolate(frame, [0, 80], [1, 1.07], FIJO)) }}>
        <CabeceraChat nombre="Laura (clienta)" estado="en línea" />
        {GOLPES.map((_, i) => <FotoCaida key={i} i={i} frame={frame} desde={GOLPES[i]} />)}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 22%, rgba(0,0,0,.6) 38%, rgba(0,0,0,.6) 60%, transparent 76%)" }} />
      <div style={{ position: "absolute", top: 730, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 800, color: "#fff", letterSpacing: "-0.04em", lineHeight: 1 }}>
        <div style={{ fontSize: 150, textShadow: "0 8px 40px rgba(0,0,0,.7)" }}>
          ¿<span style={{ color: "#ffd60a", display: "inline-block", scale: String(1 + sacude / 60) }}>15</span> fotos
        </div>
        <div style={{ display: "inline-block", marginTop: 16, padding: "10px 40px 24px", background: "#e5383b", borderRadius: 24, fontSize: 150, rotate: "-3deg" }}>sueltas?</div>
      </div>
    </AbsoluteFill>
  );
};

export const Visto: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const leido = 56;
  const sello = rebota(frame, leido, 10);
  // Dos impulsos de dedo, cada vez con menos ganas.
  const y = interpolate(frame, [0, 14, 22, 42], [0, -900, -900, -1500], FIJO);
  return (
    <AbsoluteFill style={{ background: C.chat, overflow: "hidden" }}>
      <CabeceraChat nombre="Laura (clienta)" estado={frame < leido + 6 ? "en línea" : "últ. vez hace un momento"} />
      <div style={{ position: "absolute", top: 230, right: 50, translate: `0px ${y}px` }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ width: 560, height: 400, marginBottom: 20, background: C.chatOut, borderRadius: 26, padding: 10, boxSizing: "border-box", position: "relative" }}>
            <Foto n={(i % 5) + 1} style={{ borderRadius: 18 }} />
            <div style={{ position: "absolute", right: 26, bottom: 24, background: "rgba(0,0,0,.5)", borderRadius: 20, padding: "6px 14px", color: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 26, display: "flex", alignItems: "center", gap: 8 }}>
              21:47 <Checks s={22} color={frame >= leido - 4 ? C.blue : "#c5d0d5"} />
            </div>
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ background: "rgba(5,10,13,.72)", opacity: entra(frame, leido, 6) }} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", opacity: Math.min(1, sello * 2), scale: String(interpolate(sello, [0, 1], [1.7, 1]) + interpolate(frame, [leido, durationInFrames], [0, 0.05], FIJO)) }}>
        <div style={{ fontSize: 210, lineHeight: 1.1 }}>😶</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 190, color: "#fff", letterSpacing: "-0.05em", display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
          Visto <Checks s={92} color={C.blue} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ARCHIVOS = ["flyer.png", "flyer_final.png", "flyer_final_FINAL2.png"];

export const EditorNocturno: React.FC = () => {
  const frame = useCurrentFrame();
  const mueve = interpolate(frame, [4, 16, 24, 34, 44, 54], [0, 1, 1, -0.6, -0.6, 0.7], FIJO);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0a1024,#1a1f3d)", overflow: "hidden", fontFamily: SANS }}>
      <Titular color="#fff" size={132} serif={false} top={190}>11:58 p. m.</Titular>
      <div style={{ position: "absolute", left: 80, top: 400, width: 920, height: 800, background: "#e9eaf0", borderRadius: 30, overflow: "hidden", boxShadow: "0 0 140px rgba(130,150,255,.35)", scale: String(interpolate(frame, [0, 80], [1, 1.04], FIJO)) }}>
        <div style={{ height: 72, background: "#fff", display: "flex", alignItems: "center", gap: 14, padding: "0 28px" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 22, height: 22, borderRadius: 20, background: c }} />)}
          <div style={{ marginLeft: 24, fontSize: 28, fontWeight: 600, color: "#666" }}>Editor de diseño · sin guardar</div>
        </div>
        <div style={{ position: "absolute", left: 190, top: 102, width: 540, height: 660, background: "#fff176", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 40, top: 200, width: 390, height: 260, rotate: "-4deg" }}><Foto n={3} style={{ objectFit: "fill" }} /></div>
          <div style={{ position: "absolute", left: 270, top: 380, width: 300, height: 190, rotate: "7deg" }}><Foto n={2} style={{ objectFit: "fill" }} /></div>
          <div style={{ position: "absolute", left: -10, top: 40, width: 600, fontFamily: "'Comic Sans MS', cursive", fontWeight: 700, fontSize: 64, lineHeight: 1, color: "#e5007d", textShadow: "4px 4px 0 #00c2ff", rotate: "-6deg" }}>¡¡OPORTUNIDAD<br />ÚNICA!!</div>
          <div style={{ position: "absolute", left: 60 + mueve * 90, top: 545 + mueve * 24, border: "4px solid #7c4dff", padding: "4px 12px", fontFamily: "Impact, sans-serif", fontSize: 58, color: "#d50000", rotate: `${mueve * 7}deg` }}>LLAMAR YA!!!</div>
        </div>
        <svg viewBox="0 0 24 24" width={76} height={76} style={{ position: "absolute", left: 560 + mueve * 90, top: 700 + mueve * 24 }}>
          <path d="M4 2l15 12h-7l-3.500 7z" fill="#111" stroke="#fff" strokeWidth={1.500} />
        </svg>
      </div>
      {ARCHIVOS.map((a, i) => {
        const p = rebota(frame, 14 + i * 15, 10);
        return (
          <div key={a} style={{ position: "absolute", top: 1030 + i * 98, left: 120 + i * 110, padding: "18px 34px", borderRadius: 22, background: i === 2 ? "#e5383b" : "#fff", color: i === 2 ? "#fff" : "#222", fontSize: 44, fontWeight: 700, boxShadow: "0 16px 40px rgba(0,0,0,.45)", opacity: Math.min(1, p * 2), scale: String(0.6 + 0.4 * p) }}>
            {a}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const PREGUNTAS = [
  { t: "¿Y el precio?", f: 0 },
  { t: "¿Cuántos metros tiene?", f: 13 },
  { t: "¿En qué zona es?", f: 25 },
  { t: "¿Hola? 👀", f: 37 },
];

export const SinDatos: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.chat, overflow: "hidden", fontFamily: SANS }}>
      <CabeceraChat nombre="Laura (clienta)" estado="escribiendo…" />
      {PREGUNTAS.map((q, i) => {
        const p = rebota(frame, q.f - (i === 0 ? 3 : 0), 9);
        return (
          <div key={q.t} style={{ position: "absolute", left: 60, top: 330 + i * 230, padding: "36px 50px 42px", borderRadius: "10px 44px 44px 44px", background: C.chatIn, color: C.chatText, fontWeight: 700, fontSize: 74, letterSpacing: "-0.02em", whiteSpace: "nowrap", transformOrigin: "0 0", opacity: Math.min(1, p * 2), scale: String(0.5 + 0.5 * p) }}>
            {q.t}
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "#000", opacity: frame >= durationInFrames - 8 ? 1 : 0, zIndex: 60 }} />
    </AbsoluteFill>
  );
};
