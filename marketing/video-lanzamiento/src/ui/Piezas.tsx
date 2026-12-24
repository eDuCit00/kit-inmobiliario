import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, entra, rebota, SANS, SERIF } from "../tema";

export const Foto: React.FC<{ n: number; style?: React.CSSProperties }> = ({ n, style }) => (
  <Img src={staticFile(`fotos/${n}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }} />
);

const CASA =
  "M4 13.4A1.5 1.5 0 0 1 4.56 12.23L15.06 3.83A1.5 1.5 0 0 1 16.94 3.83L27.44 12.23A1.5 1.5 0 0 1 28 13.4V26.5A1.5 1.5 0 0 1 26.5 28H5.5A1.5 1.5 0 0 1 4 26.5Z" +
  "M11.42 23.92L19.92 15.42A1.3 1.3 0 0 0 18.08 13.58L9.58 22.08A1.3 1.3 0 0 0 11.42 23.92Z" +
  "M17.92 24.42L22.42 19.92A1.3 1.3 0 0 0 20.58 18.08L16.08 22.58A1.3 1.3 0 0 0 17.92 24.42Z";

export const Logo: React.FC<{ alto: number; marca?: string; texto?: string }> = ({ alto, marca = C.emerald, texto = C.ink }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: alto * 0.26 }}>
    <svg viewBox="0 0 32 32" width={alto} height={alto}>
      <path fill={marca} fillRule="evenodd" d={CASA} />
    </svg>
    <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: alto * 0.94, letterSpacing: "-0.035em", lineHeight: 1, color: texto }}>
      vitri
    </span>
  </div>
);

const TRAZOS = {
  chat: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z",
  pin: "M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  area: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  cama: "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 18h20",
  bano: "M10 4 8 6M17 19v2M2 12h20M7 19v2M9 5 7.6 3.7A2.4 2.4 0 0 0 4 5.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
  check: "M20 6 9 17l-5-5",
  baja: "M12 3v12M7 11l5 5 5-5M4 21h16",
  sube: "M12 20V4M5 11l7-7 7 7",
  chispa: "M12 3l2 6.5a3 3 0 0 0 1.8 1.8L22 13l-6.2 1.9A3 3 0 0 0 14 17l-2 6-2-6a3 3 0 0 0-1.8-2L2 13l6.2-1.7A3 3 0 0 0 10 9.500Z",
} as const;

export const Icono: React.FC<{ t: keyof typeof TRAZOS; s: number; color?: string; grosor?: number }> = ({ t, s, color = "currentColor", grosor = 2 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d={TRAZOS[t]} />
  </svg>
);

/** Titular de escena, dentro de la zona que no tapan TikTok ni Reels. */
export const Titular: React.FC<{ children: React.ReactNode; color?: string; top?: number; size?: number; serif?: boolean; desde?: number }> = ({
  children, color = C.ink, top = 200, size = 100, serif = true, desde = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute", top, left: 80, right: 80, textAlign: "center", color, zIndex: 20,
        fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 700 : 800, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.03em",
        opacity: entra(frame, desde, 6), translate: `0px ${(1 - rebota(frame, desde)) * 50}px`,
      }}
    >
      {children}
    </div>
  );
};

export const Checks: React.FC<{ s: number; color: string }> = ({ s, color }) => (
  <svg viewBox="0 0 30 18" width={s * 1.6} height={s} fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 10l5 5L18 3M12 13l2 2L26 3" />
  </svg>
);

export const CabeceraChat: React.FC<{ nombre: string; estado: string }> = ({ nombre, estado }) => (
  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 190, background: C.chatIn, display: "flex", alignItems: "flex-end", gap: 26, padding: "0 60px 24px", zIndex: 5, fontFamily: SANS, boxSizing: "border-box" }}>
    <div style={{ width: 88, height: 88, borderRadius: 99, background: "#6a7f8c", color: "#fff", display: "grid", placeItems: "center", fontSize: 42, fontWeight: 700 }}>
      {nombre[0]}
    </div>
    <div style={{ paddingBottom: 2 }}>
      <div style={{ color: C.chatText, fontSize: 42, fontWeight: 700 }}>{nombre}</div>
      <div style={{ color: C.chatMeta, fontSize: 28, fontWeight: 500 }}>{estado}</div>
    </div>
  </div>
);

export const FondoCrema: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 55% at 50% 38%, #dcebe7 0%, ${C.paper} 75%)`, overflow: "hidden" }}>
    {children}
  </AbsoluteFill>
);

/** Celular con pantalla de 600 × 960. */
export const Celular: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 226, top: 440, width: 628, height: 948, borderRadius: 76, background: "#141312", padding: 14, boxSizing: "border-box", boxShadow: "0 60px 110px -40px rgba(15,61,62,.6)", ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 62, overflow: "hidden", background: C.paper }}>
      {children}
      <div style={{ position: "absolute", top: 16, left: "50%", marginLeft: -75, width: 150, height: 36, borderRadius: 40, background: "#141312", zIndex: 9 }} />
    </div>
  </div>
);
