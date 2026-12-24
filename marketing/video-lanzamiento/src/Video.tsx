import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { EditorNocturno, Gancho, GOLPES, PUESTAS, SinDatos, Visto } from "./escenas/Problema";
import { BotonWhatsapp, Cierre, FichaWeb, FlyersListos, SubeFotos, TextosIA, TOQUE } from "./escenas/Solucion";
import { tramosDe, type Voz } from "./tiempos";
import { Subtitulos } from "./ui/Subtitulos";

type Efecto = { a: "golpe" | "barrido" | "clic" | "campana" | "burbuja" | "teclado"; f: number; v: number };
type Escena = { nombre: string; Componente: React.FC; efectos: Efecto[] };

const burbujas = (...fs: number[]): Efecto[] => fs.map((f) => ({ a: "burbuja", f, v: 0.45 }));

const ESCENAS: Record<string, Escena> = {
  gancho: { nombre: "1 · Gancho", Componente: Gancho, efectos: GOLPES.slice(PUESTAS - 1).map((f) => ({ a: "golpe", f: Math.max(0, f), v: 0.5 })) },
  visto: { nombre: "2 · Visto", Componente: Visto, efectos: [{ a: "barrido", f: 0, v: 0.35 }, { a: "barrido", f: 22, v: 0.25 }, { a: "golpe", f: 56, v: 1 }] },
  canva: { nombre: "3 · Editor a medianoche", Componente: EditorNocturno, efectos: [{ a: "clic", f: 5, v: 0.5 }, ...burbujas(14, 29, 44)] },
  datos: { nombre: "4 · Sin datos", Componente: SinDatos, efectos: burbujas(0, 13, 25, 37) },
  sube: { nombre: "5 · Sube 6 fotos", Componente: SubeFotos, efectos: [{ a: "barrido", f: 0, v: 0.6 }, ...[0, 1, 2, 3, 4, 5].map((i): Efecto => ({ a: "clic", f: 26 + i * 5, v: 0.35 }))] },
  ficha: { nombre: "6 · Ficha web", Componente: FichaWeb, efectos: [{ a: "barrido", f: 0, v: 0.45 }, { a: "campana", f: 32, v: 0.4 }] },
  whatsapp: { nombre: "7 · Botón de WhatsApp", Componente: BotonWhatsapp, efectos: [{ a: "clic", f: TOQUE, v: 0.8 }, { a: "campana", f: TOQUE + 12, v: 0.4 }] },
  ia: { nombre: "8 · Textos con IA", Componente: TextosIA, efectos: [{ a: "teclado", f: 3, v: 0.35 }] },
  flyers: { nombre: "9 · Flyers", Componente: FlyersListos, efectos: [{ a: "barrido", f: 0, v: 0.45 }, ...burbujas(34, 41, 48)] },
  cierre: { nombre: "10 · Cierre", Componente: Cierre, efectos: [{ a: "golpe", f: 0, v: 0.7 }, { a: "campana", f: 72, v: 0.45 }] },
};

export type VideoProps = { voz: Voz };

export const Video: React.FC<VideoProps> = ({ voz }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio name="Música" src={staticFile(`musica-${voz}.wav`)} volume={0.17} />
      {tramosDe(voz, fps).map((t) => {
        const { nombre, Componente, efectos } = ESCENAS[t.escena];
        return (
          <Sequence key={t.escena} name={nombre} from={t.ini} durationInFrames={t.dur}>
            <Componente />
            <Sequence name="Voz y subtítulos" from={t.voz}>
              <Audio src={staticFile(`voz/${voz}/${t.escena}.wav`)} />
              <Subtitulos palabras={t.palabras} />
            </Sequence>
            {efectos.map((e, i) => <Audio key={i} name={e.a} src={staticFile(`sfx/${e.a}.wav`)} from={e.f} volume={e.v * 0.6} />)}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
