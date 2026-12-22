import {
  ArrowRight,
  Bath,
  BedDouble,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";

const DEMO_PHOTO = "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* Sticky editorial header */}
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
          <Link
            href="/"
            className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl sm:gap-2.5 ${FOCUS_RING}`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent font-serif text-base font-semibold text-on-accent">
              K
            </span>
            <span className="truncate font-serif text-base font-semibold tracking-tight text-ink sm:text-lg">
              Kit Inmobiliario
            </span>
          </Link>

          <nav aria-label="Navegación principal" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/p/depa-miraflores-2d-a4f1"
              className={`hidden min-h-11 items-center rounded-xl px-3.5 text-sm font-medium text-stone transition-colors hover:bg-sand/40 hover:text-ink md:inline-flex ${FOCUS_RING}`}
            >
              Ver demo
            </Link>
            <a
              href="#planes"
              className={`hidden min-h-11 items-center rounded-xl px-3.5 text-sm font-medium text-stone transition-colors hover:bg-sand/40 hover:text-ink sm:inline-flex ${FOCUS_RING}`}
            >
              Planes
            </a>
            <ThemeToggle />
            <Link
              href="/login"
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-3.5 text-sm font-semibold whitespace-nowrap text-on-accent transition-colors hover:bg-accent-hover sm:px-4 ${FOCUS_RING}`}
            >
              Crear cuenta<span className="hidden sm:inline">&nbsp;gratis</span>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero: 3-second clarity split layout (mobile-first 390x844 -> 1280x800) */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Value proposition & primary conversion */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald/25 bg-emerald-soft px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Para agentes inmobiliarios independientes en LATAM</span>
              </div>

              <h1 className="mt-5 font-serif text-3xl leading-[1.08] font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl">
                Convierte 6 fotos de WhatsApp en tu ficha web + flyers en 30 segundos
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-stone sm:mt-5 sm:text-lg">
                Sube las fotos desde tu celular y obtén al instante una ficha profesional lista para compartir, 3
                textos de venta con IA y flyers PNG en 4:5 y 9:16 sin diseñar nada.
              </p>

              {/* Primary + secondary CTAs */}
              <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/login"
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover ${FOCUS_RING}`}
                >
                  Crear cuenta gratis
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/p/depa-miraflores-2d-a4f1"
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sand bg-surface px-6 py-3 text-base font-semibold text-ink transition-colors hover:border-emerald/40 hover:bg-emerald-soft/40 ${FOCUS_RING}`}
                >
                  Ver ficha demo
                  <ExternalLink className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-3.5 text-xs text-stone sm:text-sm">
                Plan Gratis (<strong className="font-semibold text-ink">US$ 0</strong>): hasta{" "}
                <strong className="font-semibold text-ink">2 propiedades activas</strong> · Sin tarjeta ·{" "}
                <Link
                  href="/a/sofia-mendoza"
                  className={`font-semibold text-emerald underline underline-offset-4 hover:text-ink ${FOCUS_RING}`}
                >
                  Explorar catálogo demo
                </Link>
              </p>

              {/* 3-metric architectural proof bar */}
              <dl className="mt-7 grid grid-cols-3 divide-x divide-sand rounded-2xl border border-sand bg-surface py-3.5 text-center sm:max-w-lg">
                <div className="px-2 sm:px-4">
                  <dt className="text-xs font-medium text-stone">Publicación</dt>
                  <dd className="mt-0.5 text-lg font-bold tracking-tight text-ink tabular-nums sm:text-xl">30 seg</dd>
                </div>
                <div className="px-2 sm:px-4">
                  <dt className="text-xs font-medium text-stone">Textos IA</dt>
                  <dd className="mt-0.5 text-lg font-bold tracking-tight text-ink tabular-nums sm:text-xl">
                    3 canales
                  </dd>
                </div>
                <div className="px-2 sm:px-4">
                  <dt className="text-xs font-medium text-stone">Flyers PNG</dt>
                  <dd className="mt-0.5 text-lg font-bold tracking-tight text-ink tabular-nums sm:text-xl">
                    4:5 y 9:16
                  </dd>
                </div>
              </dl>
            </div>

            {/* Live editorial mobile mockup preview */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-sm rounded-[2rem] border border-sand bg-surface p-3 shadow-sm">
                {/* Browser pill bar */}
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-full border border-sand/80 bg-paper px-3.5 py-1.5 text-xs text-stone">
                  <span className="truncate font-medium">kitinmobiliario / p / depa-miraflores</span>
                  <span className="shrink-0 font-semibold text-emerald">En vivo</span>
                </div>

                {/* Clickable mini listing card */}
                <Link
                  href="/p/depa-miraflores-2d-a4f1"
                  className={`group block overflow-hidden rounded-[1.35rem] border border-sand bg-paper transition-colors hover:border-emerald/40 ${FOCUS_RING}`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-soft">
                    <Image
                      src={DEMO_PHOTO}
                      alt="Departamento luminoso cerca del malecón en Miraflores"
                      fill
                      sizes="(max-width: 1024px) 92vw, 380px"
                      preload
                      className="object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-on-accent">
                      Venta
                    </span>
                    <span className="absolute right-2.5 bottom-2.5 rounded-full bg-scrim/75 px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums backdrop-blur-xs">
                      1 / 3
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">US$ 245,000</p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2.5 py-0.5 text-xs font-semibold text-emerald">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Miraflores
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-1 font-serif text-base font-medium text-ink">
                      Departamento luminoso cerca del malecón
                    </p>

                    {/* Divided architectural specs (adapted from 21st Property Preview Card) */}
                    <div className="mt-3 grid grid-cols-3 divide-x divide-sand rounded-xl border border-sand bg-surface py-2.5 text-center tabular-nums">
                      <div className="flex flex-col items-center gap-0.5 px-1">
                        <Maximize2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                        <span className="text-xs font-semibold text-ink">92 m²</span>
                      </div>
                      <div className="flex flex-col items-center gap-0.5 px-1">
                        <BedDouble className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                        <span className="text-xs font-semibold text-ink">2 dorm.</span>
                      </div>
                      <div className="flex flex-col items-center gap-0.5 px-1">
                        <Bath className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                        <span className="text-xs font-semibold text-ink">2 baños</span>
                      </div>
                    </div>

                    <div className="mt-3 flex min-h-10 items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-on-accent">
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Consultar por WhatsApp</span>
                    </div>
                  </div>
                </Link>

                {/* Instant deliverables strip */}
                <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-xs font-semibold text-emerald">
                  <span className="rounded-xl bg-emerald-soft px-2 py-1.5">Ficha web</span>
                  <span className="rounded-xl bg-emerald-soft px-2 py-1.5">3 textos IA</span>
                  <span className="rounded-xl bg-emerald-soft px-2 py-1.5">Flyers PNG</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Antes vs. Después (Before-After Transformation pattern) */}
        <section className="border-y border-sand bg-surface py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Antes vs. Después</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
                La diferencia entre perder un lead y agendar la visita
              </h2>
              <p className="mt-3 text-sm text-pretty text-stone sm:text-base">
                Cambia el bloque de texto desordenado por un enlace editorial que el comprador entiende en segundos.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
              {/* Antes */}
              <div className="flex flex-col rounded-3xl border border-sand bg-paper p-5 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full border border-sand bg-surface px-3 py-1 text-xs font-semibold tracking-wide text-stone uppercase">
                    Antes · Envío tradicional
                  </span>
                  <span className="text-xs text-stone">6 mensajes sueltos</span>
                </div>

                <div className="mt-5 flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-sand bg-chat p-4 sm:p-5">
                  <div className="space-y-3">
                    <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-chat-bubble p-3.5 text-xs leading-relaxed text-ink shadow-2xs sm:text-sm">
                      <p className="font-semibold">SE VENDE DEPA MIRAFLORES URGENTE!!!</p>
                      <p className="mt-1.5">
                        92m2 2 dorm 2 baños piso 5 con ascensor cochera deposito 245mil dolares negociable info al
                        inbox... te mando las fotos aparte
                      </p>
                      <p className="mt-2 text-right text-xs text-ink/75">16:42 ✓✓</p>
                    </div>

                    <div className="ml-auto grid max-w-[85%] grid-cols-3 gap-1.5 rounded-2xl rounded-tr-sm bg-chat-bubble p-2 shadow-2xs">
                      <div className="flex aspect-square items-center justify-center rounded-lg bg-ink/10 text-xs font-medium text-ink">
                        IMG_4821
                      </div>
                      <div className="flex aspect-square items-center justify-center rounded-lg bg-ink/10 text-xs font-medium text-ink">
                        IMG_4822
                      </div>
                      <div className="flex aspect-square items-center justify-center rounded-lg bg-ink/10 text-xs font-medium text-ink">
                        +4 fotos
                      </div>
                    </div>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-stone sm:text-sm">
                  {[
                    "Fotos sueltas que llenan la galería del comprador",
                    "Sin enlace profesional para portales ni Instagram",
                    "Redacción improvisada y sin flyers para historias",
                  ].map((pain) => (
                    <li key={pain} className="flex items-start gap-2.5">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
                      <span>{pain}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Después */}
              <div className="flex flex-col rounded-3xl border-2 border-emerald bg-surface p-5 ring-1 ring-emerald/15 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold tracking-wide text-on-accent uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Después · Con Kit Inmobiliario
                  </span>
                  <Link
                    href="/p/depa-miraflores-2d-a4f1"
                    className={`text-xs font-semibold text-emerald underline underline-offset-4 hover:text-ink ${FOCUS_RING}`}
                  >
                    Abrir en vivo
                  </Link>
                </div>

                <div className="mt-5 flex flex-1 flex-col overflow-hidden rounded-2xl border border-sand bg-paper">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-emerald-soft">
                    <Image
                      src={DEMO_PHOTO}
                      alt="Vista editorial del departamento en Miraflores"
                      fill
                      sizes="(max-width: 1024px) 100vw, 520px"
                      className="object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                      VENTA
                    </span>
                    <span className="absolute right-3 bottom-3 rounded-full bg-scrim/75 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur-xs">
                      1 / 3
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">US$ 245,000</p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Miraflores · US$ 2,663 / m²
                      </span>
                    </div>

                    <div className="grid grid-cols-3 divide-x divide-sand rounded-xl border border-sand bg-surface py-2.5 text-center text-xs font-semibold text-ink tabular-nums sm:text-sm">
                      <span>92 m²</span>
                      <span>2 dorm.</span>
                      <span>2 baños</span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-soft px-2.5 py-1 text-xs font-semibold text-emerald">
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Botón WhatsApp
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-soft px-2.5 py-1 text-xs font-semibold text-emerald">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> 3 textos IA
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-soft px-2.5 py-1 text-xs font-semibold text-emerald">
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" /> Flyers 4:5 y 9:16
                      </span>
                    </div>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-ink sm:text-sm">
                  {[
                    "Un solo link con galería táctil y botón directo a tu WhatsApp",
                    "Textos listos para WhatsApp, portales y guion TikTok en 1 clic",
                    "Flyers PNG listos para Instagram y estados sin usar Canva",
                  ].map((win) => (
                    <li key={win} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                      <span>{win}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 3 pasos */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Cómo funciona</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
              Pensado para publicar desde tu celular entre visitas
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
              <div key={step} className="rounded-2xl border border-sand bg-surface p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-2xl font-semibold text-sand tabular-nums">{step}</span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Planes (adapted from 21st Two-Plan Pricing Cards, id 26895) */}
        <section id="planes" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Planes claros</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
              Empieza gratis y escala cuando crezca tu cartera
            </h2>
            <p className="mt-3 text-sm text-pretty text-stone sm:text-base">
              Publica tus primeras propiedades hoy sin tarjeta y activa Pro cuando necesites más volumen.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Plan Gratis */}
            <article className="flex flex-col gap-6 rounded-3xl border border-sand bg-surface p-7">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-serif text-2xl font-semibold text-ink">Plan Gratis</h3>
                <p className="text-sm text-stone">
                  Ideal para probar tu ficha web editorial y compartir tus primeras propiedades por WhatsApp.
                </p>
              </div>

              <div className="border-y border-sand py-5">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold tracking-tight text-ink tabular-nums">US$ 0</span>
                  <span className="text-sm text-stone">para empezar · sin tarjeta</span>
                </div>
              </div>

              <ul className="flex flex-col gap-3 text-sm text-ink">
                {[
                  "Hasta 2 propiedades activas",
                  "Ficha web pública y catálogo personal",
                  "5 generaciones IA al día",
                  "Descarga de flyers PNG (4:5 y 9:16)",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-2.5 pt-2">
                <Link
                  href="/login"
                  className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-emerald/40 hover:bg-emerald-soft/60 ${FOCUS_RING}`}
                >
                  Crear cuenta gratis
                  <ArrowRight className="h-4 w-4 text-emerald" aria-hidden="true" />
                </Link>
                <Link
                  href="/p/depa-miraflores-2d-a4f1"
                  className={`inline-flex min-h-11 w-full items-center justify-center text-xs font-semibold text-stone transition-colors hover:text-emerald ${FOCUS_RING}`}
                >
                  Ver ficha demo primero
                </Link>
              </div>
            </article>

            {/* Plan Pro */}
            <article className="relative flex flex-col gap-6 rounded-3xl border-2 border-emerald bg-surface p-7 ring-1 ring-emerald/15">
              <span className="absolute -top-3 left-6 inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                Recomendado
              </span>

              <div className="flex flex-col gap-1.5">
                <h3 className="font-serif text-2xl font-semibold text-ink">Plan Pro</h3>
                <p className="text-sm text-stone">
                  Para agentes activos que publican propiedades cada semana y necesitan mayor capacidad de IA.
                </p>
              </div>

              <div className="border-y border-sand py-5">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold tracking-tight text-ink tabular-nums">US$ 9</span>
                  <span className="text-sm text-stone">/ mes</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-emerald">En Perú: S/ 33/mes vía Yape o Plin</p>
              </div>

              <ul className="flex flex-col gap-3 text-sm text-ink">
                {[
                  "Propiedades activas ilimitadas",
                  "Hasta 50 generaciones IA al día",
                  "Ficha web pública y catálogo personal",
                  "Descarga de flyers PNG (4:5 y 9:16)",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-2">
                <a
                  href={PRO_UPGRADE_WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-on-accent transition-colors hover:bg-accent-hover ${FOCUS_RING}`}
                >
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Mejorar a Pro
                </a>
              </div>
            </article>
          </div>

          <p className="mt-6 text-center text-xs text-stone">
            Activación directa por WhatsApp en minutos · Cancela cuando quieras sin permanencia.
          </p>
        </section>
      </main>

      <footer className="border-t border-sand bg-paper py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-stone sm:flex-row sm:px-6">
          <p className="font-serif font-semibold text-ink">Kit de Ventas Inmobiliario</p>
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
