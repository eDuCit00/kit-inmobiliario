import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertySummary } from "@/components/property-summary";
import { getPublicCatalog } from "@/lib/server/public";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const catalog = await getPublicCatalog((await params).slug);
  if (!catalog) return { title: "Catálogo no disponible" };
  const { agent, properties } = catalog;
  const title = `Propiedades de ${agent.full_name}`;
  const cover = properties[0]?.photos[0];
  return { title, openGraph: { title, ...(cover && { images: [cover] }) } };
}

export default async function CatalogPage({ params }: Props) {
  const catalog = await getPublicCatalog((await params).slug);
  if (!catalog) notFound();
  const { agent, properties } = catalog;

  return (
    <>
      <h1 className="text-2xl font-semibold">{agent.full_name}</h1>
      {agent.agency_name && <p>{agent.agency_name}</p>}
      {properties.length === 0 && <p>No hay propiedades disponibles por ahora.</p>}
      {properties.map((property) => (
        <Link key={property.id} href={`/p/${property.slug}`} className="flex flex-col gap-1">
          {property.photos[0] && (
            <Image
              src={property.photos[0]}
              alt=""
              width={1600}
              height={1067}
              sizes="(max-width: 576px) 100vw, 576px"
            />
          )}
          <PropertySummary property={property} />
          <span>{property.title}</span>
        </Link>
      ))}
    </>
  );
}
