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
import { BeforeAfterInteractive, HeroProductStage, PricingSection } from "@/components/landing-interactive";
import { ThemeToggle } from "@/components/theme";
import { BRAND_NAME } from "@/lib/brand";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

export default function HomePage() {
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
              href="/p/depa-miraflores-2d-a4f1"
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
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-3.5 text-sm font-semibold whitespace-nowrap text-on-accent shadow-xs transition-colors hover:bg-accent-hover sm:px-4 ${FOCUS_RING}`}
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
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald/25 bg-surface/90 px-4 py-1.5 text-xs font-semibold text-emerald shadow-2xs backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Hecho para agentes inmobiliarios independientes en LATAM</span>
              </div>

              <h1 className="mt-6 font-serif text-4xl leading-[1.06] font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl">
                Convierte 6 fotos de WhatsApp en tu ficha web + flyers{" "}
                <span className="text-emerald italic">en 30 segundos</span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty text-stone sm:text-lg">
                Publica desde tu celular una ficha editorial lista para compartir, genera 3 textos de venta con IA y
                descarga flyers PNG en 4:5 y 9:16 sin tocar Canva.
              </p>

              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/login"
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3 text-base font-semibold text-on-accent shadow-sm transition-colors hover:bg-accent-hover ${FOCUS_RING}`}
                >
                  Crear cuenta gratis
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/p/depa-miraflores-2d-a4f1"
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sand bg-surface px-7 py-3 text-base font-semibold text-ink transition-colors hover:border-emerald/40 hover:bg-emerald-soft/40 ${FOCUS_RING}`}
                >
                  Ver ficha demo
                  <ExternalLink className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-4 text-xs text-stone sm:text-sm">
                Plan Gratis (<strong className="font-semibold text-ink">US$ 0</strong>): hasta 2 propiedades activas ·
                Sin tarjeta ·{" "}
                <Link
                  href="/a/sofia-mendoza"
                  className={`font-semibold text-emerald underline underline-offset-4 hover:text-ink ${FOCUS_RING}`}
                >
                  Explorar catálogo demo
                </Link>
              </p>
            </div>

            {/* Interactive 3-tab showcase (Ficha web · 3 Textos IA · Flyers PNG) */}
            <HeroProductStage />
          </div>
        </section>

        {/* Asymmetric Bento Capabilities Grid (adapted from 21st Bento Grid patterns) */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-emerald">Todo en un solo kit</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
              Diseñado para cerrar visitas desde el celular
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bento 1: WebP mobile speed */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7 lg:col-span-7">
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

            {/* Bento 2: Link-in-bio catalog */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7 lg:col-span-5">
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

              <Link
                href="/a/sofia-mendoza"
                className={`flex items-center justify-between gap-3 rounded-2xl border border-sand bg-paper p-4 transition-colors hover:border-emerald/40 ${FOCUS_RING}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-serif text-sm font-semibold text-on-accent">
                    SM
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">Sofía Mendoza</p>
                    <p className="truncate text-xs text-stone">/a/sofia-mendoza · 2 activas</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              </Link>
            </div>

            {/* Bento 3: Prefilled WhatsApp */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7 lg:col-span-5">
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

            {/* Bento 4: Browser PNG flyers */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-sand bg-surface p-6 sm:p-7 lg:col-span-7">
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
          </div>
        </section>

        {/* Interactive Antes vs. Después */}
        <BeforeAfterInteractive />

        {/* 3 pasos */}
        <section id="como-funciona" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-emerald">Cómo funciona</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
              Publica entre visitas en 3 pasos simples
            </h2>
          </div>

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
            ].map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="rounded-3xl border border-sand bg-surface p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-3xl font-semibold text-sand tabular-nums">{step}</span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Two-Plan Pricing Section */}
        <PricingSection />
      </main>

      <footer className="border-t border-sand bg-paper py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-stone sm:flex-row sm:px-6">
          <BrandLogo size="sm" />
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/p/depa-miraflores-2d-a4f1" className={`hover:text-emerald ${FOCUS_RING}`}>
              Ficha demo
            </Link>
            <Link href="/a/sofia-mendoza" className={`hover:text-emerald ${FOCUS_RING}`}>
              Catálogo demo
            </Link>
            <Link href="/login" className={`hover:text-emerald ${FOCUS_RING}`}>
              Ingresar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
