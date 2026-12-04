import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = path.join(process.cwd(), '.local_data', 'providers_directory', 'providers_directory.sqlite');
const isRemove = process.argv.includes('--remove');

const DEMO_BRANDS_BY_SLUG = {
  'locacion-y-banquete': [
    { name: 'Hacienda Los Olivos del Valle', contact: 'Valeria Mendoza', price: 14500, desc: 'Casona campestre rodeada de jardines centenarios, salón vidriado y banquete de autor para bodas hasta 300 invitados.' },
    { name: 'Finca Santa Elena Boutique', contact: 'Rodrigo Salvatierra', price: 11800, desc: 'Arquitectura republicana restaurada con patio empedrado, pérgola iluminada y cocina de autor peruana.' },
    { name: 'Mirador Villa Blanca', contact: 'Camila Paredes', price: 16200, desc: 'Salón panorámico con vista al valle, pista de mármol y servicio integral de menaje y catering premium.' },
    { name: 'Casa Quinta San Sebastián', contact: 'Mateo Villalobos', price: 9800, desc: 'Espacio íntimo con jardines para ceremonia civil al aire libre y salón techado climatizado.' },
  ],
  'fotografia-y-video': [
    { name: 'Atelier Luz & Grano', contact: 'Sebastián Quiroz', price: 4200, desc: 'Fotografía documental y cinematografía editorial en 4K con enfoque natural y atemporal para bodas destino.' },
    { name: 'Norteño Visual Studio', contact: 'Lucía Benavides', price: 3600, desc: 'Cobertura completa desde getting ready hasta fiesta con doble cámara, dron FPV y galería digital privada.' },
    { name: 'Estudio Álvaro & Co.', contact: 'Álvaro Chávez', price: 5400, desc: 'Relato visual fine-art con fotolibro artesanal italiano y tráiler cinematográfico en 72 horas.' },
    { name: 'Bruma Cine Bodas', contact: 'Daniela Rosales', price: 3200, desc: 'Películas de boda con audio profesional de votos, sesiones preboda y archivo en alta resolución.' },
  ],
  'musica-y-iluminacion': [
    { name: 'Lumen Pro Escenarios', contact: 'Giancarlo Torres', price: 4800, desc: 'Diseño lumínico arquitectónico, pistas LED personalizadas, audio line-array y ambientación cálida.' },
    { name: 'Sinfonía & Cuarteto Clásico', contact: 'Mariana Ugarte', price: 2400, desc: 'Cuarteto de cuerdas, arpa y soprano para ceremonias religiosas, civiles y cóctel de recepción.' },
    { name: 'Aura Sound & Lighting', contact: 'Felipe Cabrera', price: 3900, desc: 'Iluminación vintage con guirnaldas de focos Edison, cabezas móviles beam y sonorización completa.' },
    { name: 'Acústica Bodas Perú', contact: 'Renata Guzmán', price: 2900, desc: 'Ensamble acústico en vivo para cóctel y cena más refuerzo sonoro inalámbrico para discursos.' },
  ],
  'orquesta-y-dj': [
    { name: 'Orquesta La Gran Gala', contact: 'Ernesto Delgado', price: 6500, desc: '12 músicos en escena con repertorio bailable de salsa, cumbia, rock clásico, merengue y pachanga.' },
    { name: 'DJ Nico Montalvo', contact: 'Nicolás Montalvo', price: 2600, desc: 'Cabina de lujo, mezclas en vivo personalizadas por bloques musicales y coordinación de momentos clave.' },
    { name: 'Sonora Élite Band', contact: 'Patricia Arce', price: 5800, desc: 'Banda crossover con cantantes en vivo, sección de vientos y animación elegante sin interrupciones.' },
    { name: 'Beat & Vinyl Collective', contact: 'Joaquín Risco', price: 3100, desc: 'DJ set híbrido con saxofonista y percusionista en vivo para recepciones modernas.' },
  ],
  'floristeria-y-decoracion': [
    { name: 'Botánica Rosa Silvestre', contact: 'Jimena Castañeda', price: 5200, desc: 'Arreglos florales orgánicos con rosas de jardín, ranúnculos, follaje de estación y arcos ceremoniales.' },
    { name: 'Taller Floral Alhelí', contact: 'Gabriela Núñez', price: 3800, desc: 'Ramos de novia artesanales, centros de mesa elevados, pasillos florales y boutonnieres.' },
    { name: 'Jardín de Magnolia', contact: 'Sofía Lozada', price: 6400, desc: 'Instalaciones colgantes florales, altares botánicos y diseño cromático a medida.' },
    { name: 'Verbena Estudio Floral', contact: 'Paula Salazar', price: 4100, desc: 'Decoración floral sostenible con flores locales seleccionadas y velas flotantes.' },
  ],
  'decoracion-y-mobiliario': [
    { name: 'Mesa & Estilo Alquiler', contact: 'Fernando Aguilar', price: 4900, desc: 'Mobiliario de tendencia: sillas Crossback, mesas de madera parota, salas lounge y barras capitonadas.' },
    { name: 'Atelier Deco Casa', contact: 'Andrea Villanueva', price: 6200, desc: 'Concepto integral de ambientación, toldos arquitectónicos, tarimas enteladas y vajilla dorada.' },
    { name: 'Carpas & Lounges del Sur', contact: 'Mauricio León', price: 5500, desc: 'Toldos estructurales transparentes, pisos entablados y mobiliario en rattan natural.' },
    { name: 'Mármol & Lino Eventos', contact: 'Claudia Cáceres', price: 4300, desc: 'Mantelería en lino belga, copas talladas, bajoplatos artesanales y señalética en acrílico.' },
  ],
  'wedding-planner': [
    { name: 'Atelier Bodas & Detalles', contact: 'Fiorella Romero', price: 7500, desc: 'Planificación integral de principio a fin, gestión de presupuesto, curaduría de proveedores y dirección del día B.' },
    { name: 'Círculo Nupcial Perú', contact: 'Alejandra Miranda', price: 5800, desc: 'Organización personalizada, diseño de cronograma minuto a minuto y coordinación de hasta 3 asistentes.' },
    { name: 'Carolina Paz Weddings', contact: 'Carolina Paz', price: 8200, desc: 'Especialistas en bodas destino en Cusco, Arequipa, Lima y playas del norte con atención bilingüe.' },
    { name: 'Estudio Sí Acepto', contact: 'Melissa Herrera', price: 4600, desc: 'Asesoría parcial, auditoría de contratos, ensayos de ceremonia y producción completa el día de la boda.' },
  ],
  'hora-loca-y-shows': [
    { name: 'Carnaval & Fantasía Show', contact: 'Diego Zúñiga', price: 2200, desc: 'Elenco temático con zanqueros LED, tambores batucada, personajes de época y cotillón premium.' },
    { name: 'La Comparsa Imperial', contact: 'Karla Ríos', price: 1900, desc: 'Show coreográfico de hora loca neón, robots luminosos y cañones de confeti biodegradable.' },
    { name: 'Tambores del Alba', contact: 'Bruno Santillán', price: 2500, desc: 'Batucada en vivo con bailarines, fuego frío para primer baile y activación temática peruana.' },
    { name: 'Show Espejo & Gala', contact: 'Natalia Córdova', price: 2800, desc: 'Animación artística de alto impacto con bailarines de espejos, violín eléctrico y chisperos.' },
  ],
  'vestuario-y-belleza': [
    { name: 'Maison Blanche Novias', contact: 'Ximena Polar', price: 4500, desc: 'Vestidos de novia de alta costura, confección a medida en encaje francés y pruebas personalizadas.' },
    { name: 'Sastrería Don Vittore', contact: 'Víctor Hugo Flores', price: 2400, desc: 'Ternos y smokings italianos a medida para el novio, padrinos y cortejo masculino.' },
    { name: 'Atelier Marfil Bridal', contact: 'Daniela Alarcón', price: 3800, desc: 'Colección nupcial romántica, velos catedral bordados a mano y tocados artesanales.' },
    { name: 'Casa Novia & Etiqueta', contact: 'Roxana Campos', price: 2900, desc: 'Alquiler y venta de vestidos de estreno, ajustes de sastrería y asesoría de imagen integral.' },
  ],
  'maquillaje-y-peinado': [
    { name: 'Estudio Brillo Nupcial', contact: 'Stephany Morales', price: 1350, desc: 'Maquillaje aerográfico de larga duración resistente a lágrimas y peinado con prueba previa incluida.' },
    { name: 'Luciana Makeup Artist', contact: 'Luciana Bustamante', price: 1600, desc: 'Look luminoso editorial para novias, colocación profesional de velo y retoque antes de la recepción.' },
    { name: 'Atelier Cabello & Piel', contact: 'Paola Espinoza', price: 1150, desc: 'Equipos móviles para atender simultáneamente a la novia, mamá de la novia y damas de honor.' },
    { name: 'Camila Vero Beauty', contact: 'Camila Verástegui', price: 1450, desc: 'Preparación dermatológica pre-maquillaje, ondas Hollywood y fijación profesional de 16 horas.' },
  ],
  'banqueteria-y-bebidas': [
    { name: 'Sabores del Perú Catering', contact: 'Chef Ignacio Zapata', price: 180, desc: 'Menú gourmet de 3 tiempos fusionando cocina criolla contemporánea y estación de ceviches en vivo (precio por persona).' },
    { name: 'Mesa Alta Banquetes', contact: 'Chef Mariana Tello', price: 155, desc: 'Banquete completo con bocaditos calientes, plato servido, trasnoche y mozos uniformados.' },
    { name: 'Alquimia Barra Libre', contact: 'Andrés Cárdenas', price: 1950, desc: 'Barra móvil iluminada con coctelería de autor, pisco sour de maracuyá, chilcanos y bartenders show.' },
    { name: 'Fuego & Brasa Eventos', contact: 'Chef Martín Roldán', price: 140, desc: 'Estaciones gastronómicas campestres, cilindro gourmet, quesos y fiambres artesanales.' },
  ],
  'pasteleria-y-mesa-de-dulces': [
    { name: 'Dulce Marfil Tortas', contact: 'Beatriz Montoya', price: 1650, desc: 'Tortas de boda de varios pisos en fondant o buttercream floral con rellenos gourmet personalizados.' },
    { name: 'Atelier Dulcería Fina', contact: 'Verónica Prado', price: 1900, desc: 'Mesas de dulces temáticas con macarons, trufas belgas, alfajores de almendra y montaje completo.' },
    { name: 'Cacao & Vainilla Studio', contact: 'Lorena Vásquez', price: 1400, desc: 'Pastelería artesanal semi-naked cake, mini postres en copa y opciones veganas o sin gluten.' },
    { name: 'Casa Azúcar & Arte', contact: 'Estefanía Quispe', price: 2100, desc: 'Torta monumental con flores de azúcar hechas a mano y barra de postres tradicionales peruanos.' },
  ],
  'papeleria-y-recuerdos': [
    { name: 'Prensa & Papel Atelier', contact: 'María Gracia Pezet', price: 950, desc: 'Invitaciones impresas en papel algodón con sello de lacre, caligrafía y menús personalizados.' },
    { name: 'Taller Detalles con Alma', contact: 'Claudia Reyna', price: 850, desc: 'Recuerdos para invitados: velas aromáticas, botellitas de pisco grabadas y pantuflas bordadas.' },
    { name: 'Tinta Dorada Studio', contact: 'Hugo Benites', price: 1100, desc: 'Papelería completa del evento: seating chart en espejo, numeradores de mesa y misales.' },
    { name: 'Lacre & Lino Papelería', contact: 'Fabiola Sotelo', price: 780, desc: 'Diseño gráfico nupcial exclusivo, sobres forrados botánicos y kits anti-resaca personalizados.' },
  ],
  'transporte-y-movilidad': [
    { name: 'Clásicos de Colección Perú', contact: 'Ricardo Barreto', price: 1200, desc: 'Autos clásicos convertibles restaurados con chofer de etiqueta y decoración floral en el capó.' },
    { name: 'Vans Ejecutivas VIP', contact: 'Óscar Medina', price: 950, desc: 'Traslado puntual para invitados y familiares en vans Mercedes Sprinter con aire acondicionado.' },
    { name: 'Lujo Nupcial Motors', contact: 'Carlos Peña', price: 1450, desc: 'Sedanes ejecutivos y SUV de alta gama para los novios con brindis a bordo y ruta fotográfica.' },
    { name: 'Carruajes & Estilo Eventos', contact: 'Jorge Arévalo', price: 1100, desc: 'Movilidad nupcial con cobertura en ceremonia, sesión de fotos y llegada a la recepción.' },
  ],
  'joyeria-y-alianzas': [
    { name: 'Orfebrería Oro & Destino', contact: 'Maestra Elena Suárez', price: 2800, desc: 'Aros de matrimonio en oro 18k hechos a medida con grabado láser interior y certificado de autenticidad.' },
    { name: 'Atelier Diamante Sur', contact: 'Mauricio Vela', price: 3500, desc: 'Anillos de compromiso, alianzas confort fit en oro rosa, blanco o amarillo y arras nupciales.' },
    { name: 'Casa Joyera San Marcos', contact: 'Patricio Navarro', price: 2200, desc: 'Diseño personalizado 3D de alianzas matrimoniales con mantenimiento gratuito anual.' },
    { name: 'Plata & Oro Filigrana', contact: 'Rosa María Díaz', price: 1950, desc: 'Alianzas artesanales, gemelos para el novio y accesorios en perlas cultivadas para la novia.' },
  ],
  'coordinacion-y-protocolo': [
    { name: 'Protocolo Maestro Perú', contact: 'Giselle Alzamora', price: 1800, desc: 'Dirección exclusiva del día de la boda, recepción de proveedores, control de tiempos y protocolo de ingreso.' },
    { name: 'Equipo Día Perfecto', contact: 'Luis Miguel Pardo', price: 1500, desc: 'Coordinadora líder y dos asistentes con intercomunicadores desde el montaje hasta el cierre de fiesta.' },
    { name: 'Maestra de Ceremonias Liz', contact: 'Lizbeth Cueva', price: 1200, desc: 'Conducción elegante de ceremonia simbólica, guión personalizado de historia de amor y protocolo.' },
    { name: 'Staff & Anfitrionas Gala', contact: 'Sandra Huamán', price: 1400, desc: 'Registro de invitados en recepción, asignación de mesas en tiempo real y asistencia a adultos mayores.' },
  ],
  'otros-servicios': [
    { name: 'Cabina 360° & Espejo Mágico', contact: 'Kevin Santamaría', price: 1150, desc: 'Estación de video 360° slow motion y cabina espejo táctil con impresión instantánea ilimitada.' },
    { name: 'Nanny Kids Club Bodas', contact: 'Cecilia Paredes', price: 980, desc: 'Zona infantil segura dentro de la boda con cuidadoras tituladas, juegos didácticos y mini carpa.' },
    { name: 'Pintura en Vivo Atelier', contact: 'Artista Valeria Cruz', price: 2200, desc: 'Cuadro al óleo pintado en vivo durante la ceremonia o primer baile como recuerdo único para los novios.' },
    { name: 'Fuegos Fríos & Humo Bajo', contact: 'Marco Antonio Silva', price: 1300, desc: 'Efectos especiales seguros para interiores: piso de nubes para el vals y chispas frías sincronizadas.' },
  ],
};

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');

if (isRemove) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const demoProvs = db.prepare("SELECT id, account_id FROM pd_providers WHERE id LIKE 'prov_demo_%'").all();
    for (const dp of demoProvs) {
      db.prepare('DELETE FROM pd_provider_coverage_cities WHERE provider_id = ?').run(dp.id);
      db.prepare('DELETE FROM pd_provider_social_links WHERE provider_id = ?').run(dp.id);
      db.prepare('DELETE FROM pd_provider_packages WHERE provider_id = ?').run(dp.id);
      db.prepare('DELETE FROM pd_provider_additionals WHERE provider_id = ?').run(dp.id);
      db.prepare('DELETE FROM pd_activity_logs WHERE provider_id = ?').run(dp.id);
      db.prepare('DELETE FROM pd_providers WHERE id = ?').run(dp.id);
      if (dp.account_id) {
        db.prepare("DELETE FROM pd_sessions WHERE subject_id = ? AND subject_type = 'provider'").run(dp.account_id);
        db.prepare('DELETE FROM pd_provider_accounts WHERE id = ?').run(dp.account_id);
      }
    }
    db.exec('COMMIT');
    console.log(`DEMO_REMOVED: ${demoProvs.length}`);
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    console.error(err);
    process.exit(1);
  }
  process.exit(0);
}

const categories = db.prepare('SELECT id, name, slug FROM pd_categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC').all();
const cities = db.prepare('SELECT id, name FROM pd_cities WHERE is_active = 1 ORDER BY name ASC').all();

if (categories.length === 0 || cities.length === 0) {
  console.error('Faltan categorías o ciudades en pd_categories / pd_cities.');
  process.exit(1);
}

const existingDemoCount = db.prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE id LIKE 'prov_demo_%'").get().c;
if (existingDemoCount > 0) {
  console.log(`ALREADY_SEEDED: ${existingDemoCount} demo providers`);
  process.exit(0);
}

db.exec('BEGIN IMMEDIATE');
try {
  const insProv = db.prepare(
    `INSERT INTO pd_providers
      (id, account_id, business_name, category_id, category_name, contact_person, phone, email, logo_url, description, origin_city_id, origin_city_name, status, is_published, profile_completed)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 'active', 1, 1)`,
  );
  const insCov = db.prepare('INSERT INTO pd_provider_coverage_cities (provider_id, city_id, city_name) VALUES (?, ?, ?)');
  const insSoc = db.prepare('INSERT INTO pd_provider_social_links (id, provider_id, network_name, url, sort_order) VALUES (?, ?, ?, ?, ?)');
  const insPkg = db.prepare(
    `INSERT INTO pd_provider_packages
      (id, provider_id, name, description, photo_url, price, currency, included_services_json, conditions, sort_order, is_published)
     VALUES (?, ?, ?, ?, NULL, ?, 'PEN', ?, ?, ?, 1)`,
  );
  const insAdd = db.prepare(
    `INSERT INTO pd_provider_additionals
      (id, provider_id, name, description, price, currency, photo_url, sort_order, is_published)
     VALUES (?, ?, ?, ?, ?, 'PEN', NULL, ?, 1)`,
  );

  let created = 0;
  categories.forEach((cat, catIdx) => {
    const fallbackBrands = [1, 2, 3, 4].map((n) => ({
      name: `${cat.name} Estudio ${n}`,
      contact: `Asesor ${cat.name.split(' ')[0]} ${n}`,
      price: 2000 + n * 500,
      desc: `Servicio profesional especializado en ${cat.name.toLowerCase()} para matrimonios y recepciones en Perú.`,
    }));
    const brands = DEMO_BRANDS_BY_SLUG[cat.slug] || fallbackBrands;

    brands.forEach((brand, bIdx) => {
      const provId = `prov_demo_${cat.slug.replace(/[^a-z0-9]/g, '_').slice(0, 18)}_${bIdx + 1}`;
      const originCity = cities[(catIdx * 4 + bIdx) % cities.length];
      const cov1 = cities[(catIdx * 4 + bIdx + 3) % cities.length];
      const cov2 = cities[(catIdx * 4 + bIdx + 9) % cities.length];
      const covCities = Array.from(new Map([[originCity.id, originCity], [cov1.id, cov1], [cov2.id, cov2]]).values());

      const slugHandle = brand.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 22);
      const phone = `+51 9${String(40000000 + catIdx * 100000 + bIdx * 1357).slice(0, 8)}`;
      const email = `contacto.${slugHandle}@demo-casanovia.pe`;

      insProv.run(
        provId,
        brand.name,
        cat.id,
        cat.name,
        brand.contact,
        phone,
        email,
        brand.desc,
        originCity.id,
        originCity.name,
      );

      for (const cc of covCities) {
        insCov.run(provId, cc.id, cc.name);
      }

      insSoc.run(`soc_demo_${created}_1`, provId, 'Instagram', `https://instagram.com/${slugHandle}`, 0);
      insSoc.run(`soc_demo_${created}_2`, provId, 'Facebook', `https://facebook.com/${slugHandle}`, 1);

      const basePrice = brand.price;
      const premiumPrice = Math.round(basePrice * 1.45);
      insPkg.run(
        `pkg_demo_${created}_1`,
        provId,
        `Paquete Esencial · ${cat.name.split('&')[0].trim()}`,
        'Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.',
        basePrice,
        JSON.stringify([
          'Reunión previa de planificación personalizada',
          'Equipo completo y equipamiento profesional el día del evento',
          `Cobertura garantizada en ${originCity.name}`,
        ]),
        'Reserva con 30% de adelanto. Saldo 15 días antes de la boda.',
        1,
      );
      insPkg.run(
        `pkg_demo_${created}_2`,
        provId,
        `Paquete Integral Premium`,
        'Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.',
        premiumPrice,
        JSON.stringify([
          'Todo lo incluido en el Paquete Esencial',
          'Supervisión dedicada de inicio a fin de la recepción',
          'Atención preferencial para pruebas y ajustes previos',
          'Soporte logístico en ciudades de cobertura',
        ]),
        'Incluye prueba previa coordinada con los novios o wedding planner.',
        2,
      );

      const addPrice = Math.max(250, Math.round(basePrice * 0.15));
      insAdd.run(
        `add_demo_${created}_1`,
        provId,
        'Hora adicional de servicio',
        'Extensión flexible durante la recepción según avance de la fiesta.',
        addPrice,
        1,
      );
      insAdd.run(
        `add_demo_${created}_2`,
        provId,
        'Traslado fuera de ciudad origen',
        'Viáticos y logística para atención en otras capitales regionales.',
        Math.round(addPrice * 1.4),
        2,
      );

      created++;
    });
  });

  db.exec('COMMIT');
  console.log(`DEMO_SEEDED: ${created} providers across ${categories.length} categories`);
} catch (err) {
  try { db.exec('ROLLBACK'); } catch {}
  console.error(err);
  process.exit(1);
}
