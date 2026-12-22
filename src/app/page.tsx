import { createClient } from "@supabase/supabase-js";
import {
  ArrowRight,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  MessageCircle,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { LandingFloatingCta } from "@/components/landing-floating-cta";
import { BeforeAfterInteractive, HeroProductStage, PricingSection } from "@/components/landing-interactive";
import { Reveal } from "@/components/motion";
import { ThemeToggle } from "@/components/theme";
import { BRAND_NAME } from "@/lib/brand";
import { getPublicProperty } from "@/lib/server/public";
import { getBackend } from "@/lib/supabase/config";

// Resuelve dinámicamente la propiedad/catálogo demo activo para evitar enlaces 404 en cualquier entorno.
export const dynamic = "force-dynamic";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

const DEFAULT_DEMO_PROPERTY_SLUG = "depa-miraflores-2d-a4f1";
const DEFAULT_DEMO_AGENT_SLUG = "sofia-mendoza";

type DemoLinks = {
  propertyHref: string;
  catalogHref: string | null;
  catalogLabel: string;
};

async function resolveDemoLinks(): Promise<DemoLinks> {
  const backend = getBackend();

  if (backend.kind === "demo") {
    return {
      propertyHref: `/p/${DEFAULT_DEMO_PROPERTY_SLUG}?demo=1`,
      catalogHref: `/a/${DEFAULT_DEMO_AGENT_SLUG}?demo=1`,
      catalogLabel: "/a/sofia-mendoza · 2 activas",
    };
  }

  if (backend.kind === "supabase") {
    try {
      const seeded = await getPublicProperty(DEFAULT_DEMO_PROPERTY_SLUG);
      if (seeded) {
        return {
          propertyHref: `/p/${seeded.property.slug}?demo=1`,
          catalogHref: `/a/${seeded.agent.slug}?demo=1`,
          catalogLabel: `/a/${seeded.agent.slug}`,
        };
      }

      // Fallback público anónimo (sin cookies ni lectura de `plan`): toma la primera propiedad activa.
      const db = createClient(backend.url, backend.anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: prop } = await db
        .from("properties")
        .select("slug, agent_id")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (prop && typeof prop.slug === "string" && typeof prop.agent_id === "string") {
        const { data: agent } = await db
          .from("agents")
          .select("slug, full_name")
          .eq("id", prop.agent_id)
          .maybeSingle();
        const agentSlug = agent && typeof agent.slug === "string" ? agent.slug : null;
        return {
          propertyHref: `/p/${prop.slug}?demo=1`,
          catalogHref: agentSlug ? `/a/${agentSlug}?demo=1` : null,
          catalogLabel: agentSlug ? `/a/${agentSlug}` : "Catálogo público",
        };
      }
    } catch {
      // Si la consulta falla, cae limpiamente a la vista previa interactiva de la landing.
    }
  }

  return {
    propertyHref: "#demo-interactiva",
    catalogHref: null,
    catalogLabel: "Tu enlace personal /a/tu-nombre",
  };
}

export default async function HomePage() {
  const demo = await resolveDemoLinks();

  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* Sticky frosted header */}
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} · Inicio`}
            className={`flex min-h-11 min-w-0 items-center rounded-xl px-1 ${FOCUS_RING}`}
          >
            <BrandLogo size="md" />
          </Link>

          <nav aria-label="Navegación principal" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href="#como-funciona"
              className={`hidden min-h-11 items-center rounded-xl px-3 text-sm font-medium text-stone transition-colors hover:bg-sand/40 hover:text-ink lg:inline-flex ${FOCUS_RING}`}
            >
              Cómo funciona
            </a>
            <Link
              href={demo.propertyHref}
              className={`hidden min-h-11 items-center rounded-xl px-3 text-sm font-medium text-stone transition-colors hover:bg-sand/40 hover:text-ink md:inline-flex ${FOCUS_RING}`}
            >
              Ver demo
            </Link>
            <a
              href="#planes"
              className={`hidden min-h-11 items-center rounded-xl px-3 text-sm font-medium text-stone transition-colors hover:bg-sand/40 hover:text-ink sm:inline-flex ${FOCUS_RING}`}
            >
              Planes
            </a>
            <ThemeToggle />
            <Link
              href="/login"
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-3.5 text-sm font-semibold whitespace-nowrap text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] sm:px-4 ${FOCUS_RING}`}
            >
              Crear cuenta<span className="hidden sm:inline">&nbsp;gratis</span>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Atmospheric Hero + Interactive 3-Tab Product Showcase */}
        <section className="relative overflow-x-clip">
          <div aria-hidden="true" className="bg-editorial-grid pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="hero-radial-glow pointer-events-none absolute inset-0" />

          <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <Reveal delay={0} y={10}>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald/25 bg-surface/90 px-4 py-1.5 text-xs font-semibold text-emerald shadow-2xs backdrop-blur-xs">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Hecho para agentes inmobiliarios independientes en LATAM</span>
                </div>
              </Reveal>

              <Reveal delay={0.06} y={14}>
                <h1 className="mt-6 font-serif text-4xl leading-[1.06] font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl">
                  Convierte 6 fotos de WhatsApp en tu ficha web + flyers{" "}
                  <span className="text-emerald italic">en 30 segundos</span>
                </h1>
              </Reveal>

              <Reveal delay={0.12} y={14}>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty text-stone sm:text-lg">
                  Publica desde tu celular una ficha editorial lista para compartir, genera 3 textos de venta con IA y
                  descarga flyers PNG en 4:5 y 9:16 sin tocar Canva.
                </p>
              </Reveal>

              <Reveal delay={0.18} y={14}>
                <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/login"
                    className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3 text-base font-semibold text-on-accent shadow-sm transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
                  >
                    <span>Crear cuenta gratis</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href={demo.propertyHref}
                    className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sand bg-surface px-7 py-3 text-base font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 hover:bg-emerald-soft/40 active:scale-[0.98] ${FOCUS_RING}`}
                  >
                    <span>Ver ficha demo</span>
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-emerald transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                <p className="mt-4 text-xs text-stone sm:text-sm">
                  Plan Gratis (<strong className="font-semibold text-ink">US$ 0</strong>): hasta 2 propiedades activas ·
                  Sin tarjeta
                  {demo.catalogHref && (
                    <>
                      {" "}
                      ·{" "}
                      <Link
                        href={demo.catalogHref}
                        className={`font-semibold text-emerald underline underline-offset-4 hover:text-ink ${FOCUS_RING}`}
                      >
                        Explorar catálogo demo
                      </Link>
                    </>
                  )}
                </p>
              </Reveal>
            </div>

            {/* Sentinel for scroll-triggered floating CTA */}
            <div id="hero-sentinel" aria-hidden="true" className="h-px w-full" />

            {/* Interactive 3-tab showcase (Ficha web · 3 Textos IA · Flyers PNG) */}
            <Reveal delay={0.22} y={18}>
              <HeroProductStage demoPropertyHref={demo.propertyHref} />
            </Reveal>
          </div>
        </section>

        {/* Asymmetric Bento Capabilities Grid */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-emerald">Todo en un solo kit</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
              Diseñado para cerrar visitas desde el celular
            </h2>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bento 1: WebP mobile speed */}
            <Reveal delay={0.04} className="lg:col-span-7">
              <div className="card-interactive flex h-full flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                    <Zap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-ink sm:text-2xl">
                    Compresión WebP automática en tu celular
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-stone">
                    Sube hasta 10 fotos pesadas directo desde tu galería. Las optimizamos antes de subir para que tu
                    ficha cargue instantáneamente incluso con señal 4G.
                  </p>
                </div>

                <div className="rounded-2xl border border-sand bg-paper p-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-stone">6 fotos originales · 18.4 MB</span>
                    <span className="text-emerald tabular-nums">720 KB WebP (-96%)</span>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-sand/70">
                    <div className="h-full w-11/12 rounded-full bg-accent" />
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Bento 2: Link-in-bio catalog */}
            <Reveal delay={0.09} className="lg:col-span-5">
              <div className="card-interactive flex h-full flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                    <Layers className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-ink sm:text-2xl">
                    Tu catálogo personal link-in-bio
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Pon un solo enlace en tu bio de Instagram y perfil de WhatsApp Business con todas tus propiedades
                    activas filtrables por Venta y Alquiler.
                  </p>
                </div>

                {demo.catalogHref ? (
                  <Link
                    href={demo.catalogHref}
                    className={`group flex items-center justify-between gap-3 rounded-2xl border border-sand bg-paper p-4 transition-[border-color,transform] duration-150 hover:border-emerald/40 active:scale-[0.99] ${FOCUS_RING}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-serif text-sm font-semibold text-on-accent">
                        V
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">Ver catálogo en vivo</p>
                        <p className="truncate text-xs text-stone">{demo.catalogLabel}</p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-emerald transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 rounded-2xl border border-sand bg-paper p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-serif text-sm font-semibold text-on-accent">
                      V
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">Catálogo listo al registrarte</p>
                      <p className="truncate text-xs text-stone">{demo.catalogLabel}</p>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>

            {/* Bento 3: Prefilled WhatsApp */}
            <Reveal delay={0.12} className="lg:col-span-5">
              <div className="card-interactive flex h-full flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-ink sm:text-2xl">
                    Consultas con contexto real
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Nunca más recibas un &ldquo;¿precio?&rdquo; sin saber de qué propiedad hablan. El botón flotante
                    prellena título, precio y enlace exacto.
                  </p>
                </div>

                <div className="rounded-2xl border border-sand bg-chat p-3.5">
                  <p className="rounded-xl rounded-tr-sm bg-chat-bubble px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                    &ldquo;Hola Sofía, me interesa Departamento luminoso en Miraflores (US$ 245,000)...&rdquo;
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Bento 4: Browser PNG flyers */}
            <Reveal delay={0.16} className="lg:col-span-7">
              <div className="card-interactive flex h-full flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                    <ImageIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-ink sm:text-2xl">
                    3 plantillas de flyers PNG en 1 clic
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-stone">
                    Portada Impacto, Mosaico de 3 Fotos y Ficha Resumen exportados en alta resolución directo desde tu
                    navegador para Instagram, Facebook y TikTok.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    { name: "Portada Impacto", ratio: "1080 × 1350" },
                    { name: "Mosaico 3 Fotos", ratio: "4:5 y 9:16" },
                    { name: "Ficha Resumen", ratio: "Listo para PNG" },
                  ].map((tpl) => (
                    <div key={tpl.name} className="rounded-2xl border border-sand bg-paper p-3.5">
                      <p className="text-xs font-semibold text-ink">{tpl.name}</p>
                      <p className="mt-1 text-xs text-emerald tabular-nums">{tpl.ratio}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Interactive Antes vs. Después */}
        <BeforeAfterInteractive demoPropertyHref={demo.propertyHref} />

        {/* 3 pasos */}
        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 sm:px-6 sm:pt-24">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-emerald">Cómo funciona</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
              Publica entre visitas en 3 pasos simples
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: Upload,
                step: "01",
                title: "Sube tus fotos y datos clave",
                desc: "Comprimimos tus fotos automáticamente a WebP y armamos tu ficha editorial con precio, distrito y especificaciones.",
              },
              {
                icon: Sparkles,
                step: "02",
                title: "Copia tus textos listos con IA",
                desc: "Obtén en segundos el mensaje de WhatsApp, la descripción para portales y el guion para TikTok o Reels.",
              },
              {
                icon: Layers,
                step: "03",
                title: "Descarga flyers y comparte tu link",
                desc: "Exporta flyers en PNG (Post 4:5 y Story 9:16) directo desde tu navegador y comparte tu catálogo personal.",
              },
            ].map(({ icon: Icon, step, title, desc }, idx) => (
              <Reveal key={step} delay={idx * 0.07}>
                <div className="card-interactive h-full rounded-3xl border border-sand bg-surface p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-serif text-3xl font-semibold text-sand tabular-nums">{step}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Interactive Two-Plan Pricing Section */}
        <PricingSection />

        {/* Closing Editorial CTA Banner */}
        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-emerald/25 bg-surface px-6 py-10 text-center shadow-xs sm:px-10 sm:py-14">
              <div aria-hidden="true" className="hero-radial-glow pointer-events-none absolute inset-0" />
              <div className="relative mx-auto max-w-xl">
                <p className="text-xs font-semibold tracking-wider text-emerald">Listo en menos de un minuto</p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
                  Tu próxima captación merece una ficha impecable
                </h2>
                <p className="mt-3 text-sm text-pretty text-stone sm:text-base">
                  Crea tu cuenta gratis en {BRAND_NAME} y comparte hoy mismo tu primer enlace editorial por WhatsApp.
                </p>
                <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/login"
                    className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3 text-base font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
                  >
                    <span>Crear cuenta gratis</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href={demo.propertyHref}
                    className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-6 py-3 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 active:scale-[0.98] ${FOCUS_RING}`}
                  >
                    <span>Ver ficha demo</span>
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-emerald transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-sand bg-paper py-8 pb-20 sm:pb-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-stone sm:flex-row sm:px-6">
          <BrandLogo size="sm" />
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href={demo.propertyHref} className={`hover:text-emerald ${FOCUS_RING}`}>
              Ficha demo
            </Link>
            {demo.catalogHref && (
              <Link href={demo.catalogHref} className={`hover:text-emerald ${FOCUS_RING}`}>
                Catálogo demo
              </Link>
            )}
            <Link href="/login" className={`hover:text-emerald ${FOCUS_RING}`}>
              Ingresar
            </Link>
          </div>
        </div>
      </footer>

      {/* Scroll-triggered floating CTA */}
      <LandingFloatingCta />
    </div>
  );
}
