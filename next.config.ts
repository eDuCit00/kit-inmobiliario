import type { NextConfig } from "next";

type RemotePattern = { protocol: "http" | "https"; hostname: string };

function r2Pattern(): RemotePattern[] {
  const raw = process.env.R2_PUBLIC_URL;
  if (!raw) return [];
  if (!URL.canParse(raw)) throw new Error("R2_PUBLIC_URL no es una URL válida");
  const url = new URL(raw);
  return [
    {
      protocol: url.protocol === "http:" ? "http" : "https",
      hostname: url.hostname,
    },
  ];
}

const nextConfig: NextConfig = {
  images: {
    // images.unsplash.com: solo para las fotos de demo y del seed.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.r2.dev" },
      ...r2Pattern(),
    ],
  },
};

export default nextConfig;
