/**
 * Avatar editorial por defecto para agentes sin foto propia.
 * Silueta geométrica minimalista con terno/saco (estilo SaaS moderno) que se adapta
 * automáticamente a Modo Claro y Modo Oscuro usando únicamente tokens de `globals.css`.
 */
export function DefaultAvatar({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`block shrink-0 ${className}`}
    >
      {/* Fondo editorial suave y halo arquitectónico */}
      <rect width="64" height="64" className="fill-emerald-soft" />
      <circle cx="32" cy="30" r="24" className="fill-emerald/8" />

      {/* Cabeza geométrica limpia */}
      <circle cx="32" cy="22" r="9.25" className="fill-emerald" />

      {/* Saco / terno entallado */}
      <path
        d="M11 64C11 47.4 19.6 39.5 32 39.5C44.4 39.5 53 47.4 53 64H11Z"
        className="fill-emerald"
      />

      {/* Cuello de camisa en V con alto contraste en ambos temas */}
      <path d="M24.8 40.4L32 54.6L39.2 40.4H24.8Z" className="fill-surface" />

      {/* Solapas sutiles del saco */}
      <path
        d="M24.8 40.4L21.8 47.2L25.4 49.2L24.2 51.6L32 56.6"
        className="stroke-emerald-soft/45"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39.2 40.4L42.2 47.2L38.6 49.2L39.8 51.6L32 56.6"
        className="stroke-emerald-soft/45"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Corbata minimalista */}
      <path
        d="M30.5 41.8H33.5L32.8 44.6L33.9 55.2L32 58.2L30.1 55.2L31.2 44.6L30.5 41.8Z"
        className="fill-emerald"
      />

      {/* Detalle discreto de pañuelo en el bolsillo */}
      <path d="M39.2 51.8H44.6" className="stroke-surface/85" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
