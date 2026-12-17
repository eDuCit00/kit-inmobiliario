import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertySummary } from "@/components/property-summary";
import { formatPrice, whatsappLink } from "@/lib/format";
import { getPublicProperty } from "@/lib/server/public";

// Siempre con datos frescos: al venderse, la ficha debe desaparecer de inmediato.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPublicProperty((await params).slug);
  if (!data) return { title: "Propiedad no disponible" };
  const { property } = data;
  const title = `${formatPrice(property)} · ${property.district}`;
  const cover = property.photos[0];
  return {
    title,
    description: property.title,
    openGraph: { title, description: property.title, ...(cover && { images: [cover] }) },
  };
}

export default async function PropertyPage({ params }: Props) {
  const data = await getPublicProperty((await params).slug);
  if (!data) notFound();
  const { property, agent } = data;
  const contact = whatsappLink(
    agent.whatsapp_number,
    `Hola ${agent.full_name}, me interesa "${property.title}" en ${property.district}.`,
  );

  return (
    <>
      {property.photos.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt={`Foto ${index + 1} de ${property.title}`}
          width={1600}
          height={1067}
          sizes="(max-width: 576px) 100vw, 576px"
          preload={index === 0}
        />
      ))}
      <PropertySummary property={property} />
      <h1 className="text-xl">{property.title}</h1>
      <p className="whitespace-pre-line">{property.ai_copy?.portal ?? property.description_raw}</p>
      <p>
        <Link className="underline" href={`/a/${agent.slug}`}>
          {agent.full_name}
        </Link>
        {agent.agency_name && `, ${agent.agency_name}`}
      </p>
      {contact && (
        <a className="min-h-11 underline" href={contact} target="_blank" rel="noreferrer">
          Escribir por WhatsApp
        </a>
      )}
    </>
  );
}
