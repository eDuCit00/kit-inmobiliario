import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".agents/**", "data/**", ".next/**", "out/**", "build/**", "coverage/**", "marketing/**", "next-env.d.ts"] },
];

export default config;
