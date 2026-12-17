import "server-only";
import type { Agent, Property } from "../../schemas";

// Mantener sincronizado con supabase/seed.sql.
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const DEMO_AGENT: Agent = {
  id: "11111111-1111-4111-8111-111111111111",
  full_name: "Sofía Mendoza",
  slug: "sofia-mendoza",
  whatsapp_number: "+51900000000",
  agency_name: "Mendoza Propiedades",
  avatar_url: null,
  plan: "free",
  created_at: "2026-01-15T15:00:00+00:00",
};

export const DEMO_PROPERTIES: Property[] = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    agent_id: DEMO_AGENT.id,
    slug: "depa-miraflores-2d-a4f1",
    title: "Departamento luminoso cerca del malecón",
    operation: "venta",
    property_type: "departamento",
    price: 245000,
    currency: "USD",
    district: "Miraflores",
    area_m2: 92,
    bedrooms: 2,
    bathrooms: 2,
    description_raw:
      "Piso 5 con ascensor. Sala comedor con buena luz natural, cocina equipada, dormitorio principal con baño propio. Incluye una cochera y un depósito. A pocas cuadras del malecón.",
    photos: [
      photo("1502672260266-1c1ef2d93688"),
      photo("1560448204-e02f11c3d0e2"),
      photo("1484154218962-a197022b5858"),
    ],
    ai_copy: {
      whatsapp:
        "Hola 👋 Te comparto este departamento en *Miraflores*:\n\n• Venta: US$ 245,000\n• 92 m², 2 dormitorios y 2 baños\n• Piso 5 con ascensor\n• Cochera y depósito incluidos\n• A pocas cuadras del malecón\n\n¿Te gustaría visitarlo esta semana?",
      portal:
        "Departamento en venta en Miraflores, a pocas cuadras del malecón.\n\nUbicado en un quinto piso con ascensor, cuenta con 92 m² distribuidos en sala comedor con buena luz natural, cocina equipada, dos dormitorios y dos baños. El dormitorio principal tiene baño propio.\n\nIncluye una cochera y un depósito.\n\nPrecio: US$ 245,000. Escríbenos para coordinar una visita.",
      tiktok_script:
        "¿Buscas depa en Miraflores y todos te parecen oscuros? Mira este. Quinto piso, noventa y dos metros, dos dormitorios y una sala llena de luz natural. Cocina equipada, cochera y depósito incluidos. Y lo mejor: estás a pocas cuadras del malecón. Está en venta en doscientos cuarenta y cinco mil dólares. ¿Quieres verlo? Escríbeme ahora por WhatsApp.",
    },
    status: "active",
    created_at: "2026-01-20T15:00:00+00:00",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    agent_id: DEMO_AGENT.id,
    slug: "depa-jesus-maria-3d-b7c2",
    title: "Departamento familiar cerca del Campo de Marte",
    operation: "venta",
    property_type: "departamento",
    price: 628000,
    currency: "PEN",
    district: "Jesús María",
    area_m2: 84.5,
    bedrooms: 3,
    bathrooms: 2,
    description_raw:
      "Tercer piso en edificio con ascensor. Tres dormitorios, dos baños, sala comedor y cocina con lavandería. Zona residencial cerca del Campo de Marte, colegios y supermercados.",
    photos: [photo("1522708323590-d24dbb6b0267"), photo("1493809842364-78817add7ffb"), photo("1505693416388-ac5ce068fe85")],
    ai_copy: null,
    status: "active",
    created_at: "2026-01-18T15:00:00+00:00",
  },
];
