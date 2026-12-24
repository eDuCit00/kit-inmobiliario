import dalia from "./data/voz-dalia.json";
import jorge from "./data/voz-jorge.json";
import pausas from "./data/pausas.json";

export type Voz = "dalia" | "jorge";
export type Palabra = { texto: string; ini: number; fin: number };
export type Tramo = { escena: string; palabras: Palabra[]; ini: number; dur: number; voz: number };

const FRASES = { dalia, jorge };

/** Cada escena dura lo que su frase más la pausa: si cambia la voz, se reajusta todo. */
export const tramosDe = (voz: Voz, fps: number): Tramo[] => {
  const frases = FRASES[voz];
  let s = 0;
  return frases.map((f, i) => {
    const previa = i === 0 ? pausas.inicio : 0;
    const siguiente = frases[i + 1];
    const pausa = !siguiente
      ? pausas.final
      : siguiente.escena === "sube"
        ? pausas.antesDeSolucion
        : pausas.entreEscenas;
    const ini = Math.round(s * fps);
    s += previa + f.duracion + pausa;
    return { escena: f.escena, palabras: f.palabras, ini, dur: Math.round(s * fps) - ini, voz: Math.round(previa * fps) };
  });
};

export const duracionDe = (voz: Voz, fps: number) => tramosDe(voz, fps).reduce((n, t) => n + t.dur, 0);
