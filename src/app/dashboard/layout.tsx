import type { ReactNode } from "react";

// Todo el panel depende de la sesión: nunca se prerenderiza en el build.
export const dynamic = "force-dynamic";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
