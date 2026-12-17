-- Datos de prueba, iguales al modo demo (src/lib/server/demo/data.ts).
-- SOLO para proyectos de desarrollo: crea un usuario con contraseña conocida.
--   correo: sofia@demo.local   contraseña: demo-sofia-2026

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111111',
  'authenticated', 'authenticated', 'sofia@demo.local',
  extensions.crypt('demo-sofia-2026', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', '{"full_name": "Sofía Mendoza"}',
  now(), now(), '', '', '', ''
);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
values (
  gen_random_uuid(),
  '11111111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111',
  'email',
  '{"sub": "11111111-1111-4111-8111-111111111111", "email": "sofia@demo.local", "email_verified": true}',
  now(), now(), now()
);

-- La fila de agents ya la creó el trigger.
update public.agents
set slug = 'sofia-mendoza',
    whatsapp_number = '+51900000000',
    agency_name = 'Mendoza Propiedades',
    created_at = '2026-01-15T15:00:00Z'
where id = '11111111-1111-4111-8111-111111111111';

insert into public.properties (
  id, agent_id, slug, title, operation, property_type, price, currency, district,
  area_m2, bedrooms, bathrooms, description_raw, photos, ai_copy, status, created_at
) values
(
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'depa-miraflores-2d-a4f1',
  'Departamento luminoso cerca del malecón',
  'venta', 'departamento', 245000, 'USD', 'Miraflores', 92, 2, 2,
  'Piso 5 con ascensor. Sala comedor con buena luz natural, cocina equipada, dormitorio principal con baño propio. Incluye una cochera y un depósito. A pocas cuadras del malecón.',
  '[
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80"
  ]'::jsonb,
  jsonb_build_object(
    'whatsapp', E'Hola 👋 Te comparto este departamento en *Miraflores*:\n\n• Venta: US$ 245,000\n• 92 m², 2 dormitorios y 2 baños\n• Piso 5 con ascensor\n• Cochera y depósito incluidos\n• A pocas cuadras del malecón\n\n¿Te gustaría visitarlo esta semana?',
    'portal', E'Departamento en venta en Miraflores, a pocas cuadras del malecón.\n\nUbicado en un quinto piso con ascensor, cuenta con 92 m² distribuidos en sala comedor con buena luz natural, cocina equipada, dos dormitorios y dos baños. El dormitorio principal tiene baño propio.\n\nIncluye una cochera y un depósito.\n\nPrecio: US$ 245,000. Escríbenos para coordinar una visita.',
    'tiktok_script', '¿Buscas depa en Miraflores y todos te parecen oscuros? Mira este. Quinto piso, noventa y dos metros, dos dormitorios y una sala llena de luz natural. Cocina equipada, cochera y depósito incluidos. Y lo mejor: estás a pocas cuadras del malecón. Está en venta en doscientos cuarenta y cinco mil dólares. ¿Quieres verlo? Escríbeme ahora por WhatsApp.'
  ),
  'active', '2026-01-20T15:00:00Z'
),
(
  '33333333-3333-4333-8333-333333333333',
  '11111111-1111-4111-8111-111111111111',
  'depa-jesus-maria-3d-b7c2',
  'Departamento familiar cerca del Campo de Marte',
  'venta', 'departamento', 628000, 'PEN', 'Jesús María', 84.5, 3, 2,
  'Tercer piso en edificio con ascensor. Tres dormitorios, dos baños, sala comedor y cocina con lavandería. Zona residencial cerca del Campo de Marte, colegios y supermercados.',
  '[
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=80"
  ]'::jsonb,
  null, 'active', '2026-01-18T15:00:00Z'
);
