import type { Property, PublicAgent } from "./schemas";

/**
 * Demo pública de la portada: datos ficticios y fijos que se sirven en cualquier entorno, sin
 * consultar Supabase. No confundir con el modo demo local (`src/lib/server/demo`), que simula una
 * sesión y nunca se activa en producción.
 */

export const DEMO_AGENT_PROFILE: PublicAgent = {
  id: "d0000000-0000-4000-8000-000000000001",
  full_name: "Carlos Mendoza",
  slug: "demo",
  // Sin dígitos a propósito: whatsappLink genera `wa.me/?text=...`, que deja al visitante elegir el
  // chat. Así se prueba el botón real sin escribirle a un número que podría ser de alguien.
  whatsapp_number: "+",
  agency_name: "Mendoza Propiedades",
  avatar_url: null,
};

const LIVING_ROOM = "/demo/depa-1.jpg";
const KITCHEN = "/demo/depa-2.jpg";
const BEDROOM = "/demo/depa-3.jpg";
const BATHROOM = "/demo/depa-4.jpg";
const BALCONY = "/demo/depa-5.jpg";

export const DEMO_LISTINGS: Property[] = [
  {
    id: "d0000000-0000-4000-8000-000000000011",
    agent_id: DEMO_AGENT_PROFILE.id,
    slug: "demo-miraflores",
    title: "Departamento luminoso con balcón cerca al malecón",
    operation: "venta",
    property_type: "departamento",
    price: 245000,
    currency: "USD",
    district: "Miraflores",
    area_m2: 92,
    bedrooms: 2,
    bathrooms: 2,
    description_raw:
      "Departamento de 92 m² en piso alto con ascensor, a pocas cuadras del malecón de Miraflores.\n\nLa sala comedor recibe luz natural durante el día gracias a sus ventanales. La cocina abierta tiene isla, muebles de madera y espacio para el desayuno. El balcón, con vista al mar y a los parques, alcanza para una mesa y dos sillones.\n\nCuenta con 2 dormitorios y 2 baños; el principal tiene baño propio con ducha de vidrio templado. Incluye 1 cochera.",
    photos: [LIVING_ROOM, KITCHEN, BEDROOM, BATHROOM, BALCONY],
    ai_copy: null,
    status: "active",
    created_at: "2026-12-15T15:00:00+00:00",
  },
  {
    id: "d0000000-0000-4000-8000-000000000012",
    agent_id: DEMO_AGENT_PROFILE.id,
    slug: "demo-san-isidro",
    title: "Departamento amoblado con cocina abierta cerca de El Olivar",
    operation: "alquiler",
    property_type: "departamento",
    price: 1650,
    currency: "USD",
    district: "San Isidro",
    area_m2: 105,
    bedrooms: 2,
    bathrooms: 2,
    description_raw:
      "Departamento amoblado de 105 m² en una calle residencial de San Isidro, a pocos minutos a pie del bosque El Olivar y del centro financiero.\n\nLa cocina abierta con isla se integra a la sala comedor. Los 2 dormitorios son amplios y el principal tiene baño propio. Se entrega con muebles y cocina equipada, listo para mudarse.\n\nIncluye 1 cochera. Contrato mínimo de un año.",
    photos: [KITCHEN, LIVING_ROOM, BATHROOM, BEDROOM, BALCONY],
    ai_copy: null,
    status: "active",
    created_at: "2026-12-10T15:00:00+00:00",
  },
  {
    id: "d0000000-0000-4000-8000-000000000013",
    agent_id: DEMO_AGENT_PROFILE.id,
    slug: "demo-barranco",
    title: "Departamento con terraza y vista al mar en Barranco",
    operation: "venta",
    property_type: "departamento",
    price: 318000,
    currency: "USD",
    district: "Barranco",
    area_m2: 118,
    bedrooms: 3,
    bathrooms: 2,
    description_raw:
      "Departamento de 118 m² con terraza y vista abierta al mar, cerca de los cafés, galerías y parques de Barranco.\n\nLa terraza con piso de madera se conecta con la sala, ideal para recibir visitas al atardecer. Tiene 3 dormitorios, 2 baños completos y una cocina con isla y buen espacio de almacenamiento.\n\nEdificio con ascensor. Incluye 1 cochera y depósito.",
    photos: [BALCONY, BEDROOM, LIVING_ROOM, KITCHEN, BATHROOM],
    ai_copy: null,
    status: "active",
    created_at: "2026-12-05T15:00:00+00:00",
  },
];

export const DEMO_PROPERTY_HREF = "/p/demo-miraflores";
export const DEMO_CATALOG_HREF = `/a/${DEMO_AGENT_PROFILE.slug}`;

export function findDemoProperty(slug: string): { property: Property; agent: PublicAgent } | null {
  const property = DEMO_LISTINGS.find((listing) => listing.slug === slug);
  return property ? { property, agent: DEMO_AGENT_PROFILE } : null;
}

export function findDemoCatalog(slug: string): { agent: PublicAgent; properties: Property[] } | null {
  return slug === DEMO_AGENT_PROFILE.slug ? { agent: DEMO_AGENT_PROFILE, properties: DEMO_LISTINGS } : null;
}

export function isDemoAgent(agent: PublicAgent): boolean {
  return agent.id === DEMO_AGENT_PROFILE.id;
}
