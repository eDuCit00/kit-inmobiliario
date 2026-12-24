import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import { duracionDe } from "./tiempos";
import { Video, type VideoProps } from "./Video";

const FPS = 30;
const medir: CalculateMetadataFunction<VideoProps> = ({ props }) => ({ durationInFrames: duracionDe(props.voz, FPS) });

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="VitriLanzamiento" component={Video} width={1080} height={1920} fps={30} durationInFrames={940} defaultProps={{ voz: "dalia" }} calculateMetadata={medir} />
    <Composition id="VitriLanzamientoJorge" component={Video} width={1080} height={1920} fps={30} durationInFrames={940} defaultProps={{ voz: "jorge" }} calculateMetadata={medir} />
  </>
);
