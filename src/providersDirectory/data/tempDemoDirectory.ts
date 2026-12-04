// Archivo temporal de pruebas para visualizacion estatica (Vercel) cuando no existe backend PHP/SQLite.
// Eliminar junto con --remove antes de subir a produccion.
import type {
  DirectoryCategory,
  DirectoryCity,
  PaginationInfo,
  ProviderListFilters,
  ProviderProfile,
  PublicProviderSummary,
} from '../types';

export const TEMP_DEMO_CATEGORIES: DirectoryCategory[] = [
  {
    "id": "cat_locacion-y-banquete",
    "name": "Locación & Banquete",
    "slug": "locacion-y-banquete",
    "description": null,
    "sort_order": 1,
    "is_active": 1
  },
  {
    "id": "cat_fotografia-y-video",
    "name": "Fotografía & Video",
    "slug": "fotografia-y-video",
    "description": null,
    "sort_order": 2,
    "is_active": 1
  },
  {
    "id": "cat_musica-y-iluminacion",
    "name": "Música & Iluminación",
    "slug": "musica-y-iluminacion",
    "description": null,
    "sort_order": 3,
    "is_active": 1
  },
  {
    "id": "cat_orquesta-y-dj",
    "name": "Orquesta & DJ",
    "slug": "orquesta-y-dj",
    "description": null,
    "sort_order": 4,
    "is_active": 1
  },
  {
    "id": "cat_floristeria-y-decoracion",
    "name": "Floristería & Decoración",
    "slug": "floristeria-y-decoracion",
    "description": null,
    "sort_order": 5,
    "is_active": 1
  },
  {
    "id": "cat_decoracion-y-mobiliario",
    "name": "Decoración & Mobiliario",
    "slug": "decoracion-y-mobiliario",
    "description": null,
    "sort_order": 6,
    "is_active": 1
  },
  {
    "id": "cat_wedding-planner",
    "name": "Wedding Planner",
    "slug": "wedding-planner",
    "description": null,
    "sort_order": 7,
    "is_active": 1
  },
  {
    "id": "cat_hora-loca-y-shows",
    "name": "Hora Loca & Shows",
    "slug": "hora-loca-y-shows",
    "description": null,
    "sort_order": 8,
    "is_active": 1
  },
  {
    "id": "cat_vestuario-y-belleza",
    "name": "Vestuario & Belleza",
    "slug": "vestuario-y-belleza",
    "description": null,
    "sort_order": 9,
    "is_active": 1
  },
  {
    "id": "cat_maquillaje-y-peinado",
    "name": "Maquillaje & Peinado",
    "slug": "maquillaje-y-peinado",
    "description": null,
    "sort_order": 10,
    "is_active": 1
  },
  {
    "id": "cat_banqueteria-y-bebidas",
    "name": "Banquetería & Bebidas",
    "slug": "banqueteria-y-bebidas",
    "description": null,
    "sort_order": 11,
    "is_active": 1
  },
  {
    "id": "cat_pasteleria-y-mesa-de-dulces",
    "name": "Pastelería & Mesa de Dulces",
    "slug": "pasteleria-y-mesa-de-dulces",
    "description": null,
    "sort_order": 12,
    "is_active": 1
  },
  {
    "id": "cat_papeleria-y-recuerdos",
    "name": "Papelería & Recuerdos",
    "slug": "papeleria-y-recuerdos",
    "description": null,
    "sort_order": 13,
    "is_active": 1
  },
  {
    "id": "cat_transporte-y-movilidad",
    "name": "Transporte & Movilidad",
    "slug": "transporte-y-movilidad",
    "description": null,
    "sort_order": 14,
    "is_active": 1
  },
  {
    "id": "cat_joyeria-y-alianzas",
    "name": "Joyería & Alianzas",
    "slug": "joyeria-y-alianzas",
    "description": null,
    "sort_order": 15,
    "is_active": 1
  },
  {
    "id": "cat_coordinacion-y-protocolo",
    "name": "Coordinación & Protocolo",
    "slug": "coordinacion-y-protocolo",
    "description": null,
    "sort_order": 16,
    "is_active": 1
  },
  {
    "id": "cat_otros-servicios",
    "name": "Otros Servicios",
    "slug": "otros-servicios",
    "description": null,
    "sort_order": 17,
    "is_active": 1
  }
];

export const TEMP_DEMO_CITIES: DirectoryCity[] = [
  {
    "id": "city_abancay",
    "name": "Abancay",
    "region": "Apurímac",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_arequipa",
    "name": "Arequipa",
    "region": "Arequipa",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_ayacucho",
    "name": "Ayacucho",
    "region": "Ayacucho",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_cajamarca",
    "name": "Cajamarca",
    "region": "Cajamarca",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_callao",
    "name": "Callao",
    "region": "Callao",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_cerro-de-pasco",
    "name": "Cerro de Pasco",
    "region": "Pasco",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_chachapoyas",
    "name": "Chachapoyas",
    "region": "Amazonas",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_chiclayo",
    "name": "Chiclayo",
    "region": "Lambayeque",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_cusco",
    "name": "Cusco",
    "region": "Cusco",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_huacho",
    "name": "Huacho",
    "region": "Lima Región",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_huancavelica",
    "name": "Huancavelica",
    "region": "Huancavelica",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_huancayo",
    "name": "Huancayo",
    "region": "Junín",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_huaraz",
    "name": "Huaraz",
    "region": "Áncash",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_huanuco",
    "name": "Huánuco",
    "region": "Huánuco",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_ica",
    "name": "Ica",
    "region": "Ica",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_iquitos",
    "name": "Iquitos",
    "region": "Loreto",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_lima",
    "name": "Lima",
    "region": "Lima Metropolitana",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_moquegua",
    "name": "Moquegua",
    "region": "Moquegua",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_moyobamba",
    "name": "Moyobamba",
    "region": "San Martín",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_piura",
    "name": "Piura",
    "region": "Piura",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_pucallpa",
    "name": "Pucallpa",
    "region": "Ucayali",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_puerto-maldonado",
    "name": "Puerto Maldonado",
    "region": "Madre de Dios",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_puno",
    "name": "Puno",
    "region": "Puno",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_tacna",
    "name": "Tacna",
    "region": "Tacna",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_trujillo",
    "name": "Trujillo",
    "region": "La Libertad",
    "country": "Perú",
    "is_active": 1
  },
  {
    "id": "city_tumbes",
    "name": "Tumbes",
    "region": "Tumbes",
    "country": "Perú",
    "is_active": 1
  }
];

export const TEMP_DEMO_PROVIDERS: ProviderProfile[] = [
  {
    "id": "prov_demo_musica_y_iluminaci_4",
    "businessName": "Acústica Bodas Perú",
    "categoryId": "cat_musica-y-iluminacion",
    "categoryName": "Música & Iluminación",
    "contactPerson": "Renata Guzmán",
    "phone": "+51 940204071",
    "email": "contacto.acusticabodasperu@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Ensamble acústico en vivo para cóctel y cena más refuerzo sonoro inalámbrico para discursos.",
    "originCityId": "city_huancayo",
    "originCityName": "Huancayo",
    "coverageCities": [
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      },
      {
        "id": "city_ica",
        "name": "Ica"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_11_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/acusticabodasperu"
      },
      {
        "id": "soc_demo_11_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/acusticabodasperu"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_11_1",
        "providerId": "prov_demo_musica_y_iluminaci_4",
        "name": "Paquete Esencial · Música",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2900,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huancayo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_11_2",
        "providerId": "prov_demo_musica_y_iluminaci_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 4205,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_11_1",
        "providerId": "prov_demo_musica_y_iluminaci_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 435,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_11_2",
        "providerId": "prov_demo_musica_y_iluminaci_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 609,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_banqueteria_y_bebi_3",
    "businessName": "Alquimia Barra Libre",
    "categoryId": "cat_banqueteria-y-bebidas",
    "categoryName": "Banquetería & Bebidas",
    "contactPerson": "Andrés Cárdenas",
    "phone": "+51 941002714",
    "email": "contacto.alquimiabarralibre@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Barra móvil iluminada con coctelería de autor, pisco sour de maracuyá, chilcanos y bartenders show.",
    "originCityId": "city_lima",
    "originCityName": "Lima",
    "coverageCities": [
      {
        "id": "city_lima",
        "name": "Lima"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      },
      {
        "id": "city_tumbes",
        "name": "Tumbes"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_42_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/alquimiabarralibre"
      },
      {
        "id": "soc_demo_42_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/alquimiabarralibre"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_42_1",
        "providerId": "prov_demo_banqueteria_y_bebi_3",
        "name": "Paquete Esencial · Banquetería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1950,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Lima"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_42_2",
        "providerId": "prov_demo_banqueteria_y_bebi_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2828,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_42_1",
        "providerId": "prov_demo_banqueteria_y_bebi_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 293,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_42_2",
        "providerId": "prov_demo_banqueteria_y_bebi_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 410,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_wedding_planner_1",
    "businessName": "Atelier Bodas & Detalles",
    "categoryId": "cat_wedding-planner",
    "categoryName": "Wedding Planner",
    "contactPerson": "Fiorella Romero",
    "phone": "+51 940600000",
    "email": "contacto.atelierbodasdetalles@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Planificación integral de principio a fin, gestión de presupuesto, curaduría de proveedores y dirección del día B.",
    "originCityId": "city_trujillo",
    "originCityName": "Trujillo",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_24_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/atelierbodasdetalles"
      },
      {
        "id": "soc_demo_24_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/atelierbodasdetalles"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_24_1",
        "providerId": "prov_demo_wedding_planner_1",
        "name": "Paquete Esencial · Wedding Planner",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 7500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Trujillo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_24_2",
        "providerId": "prov_demo_wedding_planner_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 10875,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_24_1",
        "providerId": "prov_demo_wedding_planner_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 1125,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_24_2",
        "providerId": "prov_demo_wedding_planner_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1575,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_maquillaje_y_peina_3",
    "businessName": "Atelier Cabello & Piel",
    "categoryId": "cat_maquillaje-y-peinado",
    "categoryName": "Maquillaje & Peinado",
    "contactPerson": "Paola Espinoza",
    "phone": "+51 940902714",
    "email": "contacto.ateliercabellopiel@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Equipos móviles para atender simultáneamente a la novia, mamá de la novia y damas de honor.",
    "originCityId": "city_huaraz",
    "originCityName": "Huaraz",
    "coverageCities": [
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      },
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_38_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/ateliercabellopiel"
      },
      {
        "id": "soc_demo_38_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/ateliercabellopiel"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_38_1",
        "providerId": "prov_demo_maquillaje_y_peina_3",
        "name": "Paquete Esencial · Maquillaje",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1150,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huaraz"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_38_2",
        "providerId": "prov_demo_maquillaje_y_peina_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1668,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_38_1",
        "providerId": "prov_demo_maquillaje_y_peina_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_38_2",
        "providerId": "prov_demo_maquillaje_y_peina_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_decoracion_y_mobil_2",
    "businessName": "Atelier Deco Casa",
    "categoryId": "cat_decoracion-y-mobiliario",
    "categoryName": "Decoración & Mobiliario",
    "contactPerson": "Andrea Villanueva",
    "phone": "+51 940501357",
    "email": "contacto.atelierdecocasa@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Concepto integral de ambientación, toldos arquitectónicos, tarimas enteladas y vajilla dorada.",
    "originCityId": "city_puerto-maldonado",
    "originCityName": "Puerto Maldonado",
    "coverageCities": [
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_21_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/atelierdecocasa"
      },
      {
        "id": "soc_demo_21_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/atelierdecocasa"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_21_1",
        "providerId": "prov_demo_decoracion_y_mobil_2",
        "name": "Paquete Esencial · Decoración",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 6200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Puerto Maldonado"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_21_2",
        "providerId": "prov_demo_decoracion_y_mobil_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 8990,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_21_1",
        "providerId": "prov_demo_decoracion_y_mobil_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 930,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_21_2",
        "providerId": "prov_demo_decoracion_y_mobil_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1302,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_joyeria_y_alianzas_2",
    "businessName": "Atelier Diamante Sur",
    "categoryId": "cat_joyeria-y-alianzas",
    "categoryName": "Joyería & Alianzas",
    "contactPerson": "Mauricio Vela",
    "phone": "+51 941401357",
    "email": "contacto.atelierdiamantesur@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Anillos de compromiso, alianzas confort fit en oro rosa, blanco o amarillo y arras nupciales.",
    "originCityId": "city_cerro-de-pasco",
    "originCityName": "Cerro de Pasco",
    "coverageCities": [
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_ica",
        "name": "Ica"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_57_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/atelierdiamantesur"
      },
      {
        "id": "soc_demo_57_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/atelierdiamantesur"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_57_1",
        "providerId": "prov_demo_joyeria_y_alianzas_2",
        "name": "Paquete Esencial · Joyería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cerro de Pasco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_57_2",
        "providerId": "prov_demo_joyeria_y_alianzas_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 5075,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_57_1",
        "providerId": "prov_demo_joyeria_y_alianzas_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 525,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_57_2",
        "providerId": "prov_demo_joyeria_y_alianzas_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 735,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_pasteleria_y_mesa__2",
    "businessName": "Atelier Dulcería Fina",
    "categoryId": "cat_pasteleria-y-mesa-de-dulces",
    "categoryName": "Pastelería & Mesa de Dulces",
    "contactPerson": "Verónica Prado",
    "phone": "+51 941101357",
    "email": "contacto.atelierdulceriafina@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Mesas de dulces temáticas con macarons, trufas belgas, alfajores de almendra y montaje completo.",
    "originCityId": "city_piura",
    "originCityName": "Piura",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_45_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/atelierdulceriafina"
      },
      {
        "id": "soc_demo_45_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/atelierdulceriafina"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_45_1",
        "providerId": "prov_demo_pasteleria_y_mesa__2",
        "name": "Paquete Esencial · Pastelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1900,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Piura"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_45_2",
        "providerId": "prov_demo_pasteleria_y_mesa__2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2755,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_45_1",
        "providerId": "prov_demo_pasteleria_y_mesa__2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 285,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_45_2",
        "providerId": "prov_demo_pasteleria_y_mesa__2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 399,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_fotografia_y_video_1",
    "businessName": "Atelier Luz & Grano",
    "categoryId": "cat_fotografia-y-video",
    "categoryName": "Fotografía & Video",
    "contactPerson": "Sebastián Quiroz",
    "phone": "+51 940100000",
    "email": "contacto.atelierluzgrano@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Fotografía documental y cinematografía editorial en 4K con enfoque natural y atemporal para bodas destino.",
    "originCityId": "city_callao",
    "originCityName": "Callao",
    "coverageCities": [
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_4_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/atelierluzgrano"
      },
      {
        "id": "soc_demo_4_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/atelierluzgrano"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_4_1",
        "providerId": "prov_demo_fotografia_y_video_1",
        "name": "Paquete Esencial · Fotografía",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Callao"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_4_2",
        "providerId": "prov_demo_fotografia_y_video_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 6090,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_4_1",
        "providerId": "prov_demo_fotografia_y_video_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 630,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_4_2",
        "providerId": "prov_demo_fotografia_y_video_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 882,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_vestuario_y_bellez_3",
    "businessName": "Atelier Marfil Bridal",
    "categoryId": "cat_vestuario-y-belleza",
    "categoryName": "Vestuario & Belleza",
    "contactPerson": "Daniela Alarcón",
    "phone": "+51 940802714",
    "email": "contacto.ateliermarfilbridal@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Colección nupcial romántica, velos catedral bordados a mano y tocados artesanales.",
    "originCityId": "city_cusco",
    "originCityName": "Cusco",
    "coverageCities": [
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_34_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/ateliermarfilbridal"
      },
      {
        "id": "soc_demo_34_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/ateliermarfilbridal"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_34_1",
        "providerId": "prov_demo_vestuario_y_bellez_3",
        "name": "Paquete Esencial · Vestuario",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cusco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_34_2",
        "providerId": "prov_demo_vestuario_y_bellez_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 5510,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_34_1",
        "providerId": "prov_demo_vestuario_y_bellez_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 570,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_34_2",
        "providerId": "prov_demo_vestuario_y_bellez_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 798,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_musica_y_iluminaci_3",
    "businessName": "Aura Sound & Lighting",
    "categoryId": "cat_musica-y-iluminacion",
    "categoryName": "Música & Iluminación",
    "contactPerson": "Felipe Cabrera",
    "phone": "+51 940202714",
    "email": "contacto.aurasoundlighting@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Iluminación vintage con guirnaldas de focos Edison, cabezas móviles beam y sonorización completa.",
    "originCityId": "city_huancavelica",
    "originCityName": "Huancavelica",
    "coverageCities": [
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      },
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_10_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/aurasoundlighting"
      },
      {
        "id": "soc_demo_10_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/aurasoundlighting"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_10_1",
        "providerId": "prov_demo_musica_y_iluminaci_3",
        "name": "Paquete Esencial · Música",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3900,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huancavelica"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_10_2",
        "providerId": "prov_demo_musica_y_iluminaci_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 5655,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_10_1",
        "providerId": "prov_demo_musica_y_iluminaci_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 585,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_10_2",
        "providerId": "prov_demo_musica_y_iluminaci_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 819,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_orquesta_y_dj_4",
    "businessName": "Beat & Vinyl Collective",
    "categoryId": "cat_orquesta-y-dj",
    "categoryName": "Orquesta & DJ",
    "contactPerson": "Joaquín Risco",
    "phone": "+51 940304071",
    "email": "contacto.beatvinylcollective@demo-casanovia.pe",
    "logoUrl": "",
    "description": "DJ set híbrido con saxofonista y percusionista en vivo para recepciones modernas.",
    "originCityId": "city_iquitos",
    "originCityName": "Iquitos",
    "coverageCities": [
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_15_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/beatvinylcollective"
      },
      {
        "id": "soc_demo_15_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/beatvinylcollective"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_15_1",
        "providerId": "prov_demo_orquesta_y_dj_4",
        "name": "Paquete Esencial · Orquesta",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3100,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Iquitos"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_15_2",
        "providerId": "prov_demo_orquesta_y_dj_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 4495,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_15_1",
        "providerId": "prov_demo_orquesta_y_dj_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 465,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_15_2",
        "providerId": "prov_demo_orquesta_y_dj_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 651,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_floristeria_y_deco_1",
    "businessName": "Botánica Rosa Silvestre",
    "categoryId": "cat_floristeria-y-decoracion",
    "categoryName": "Floristería & Decoración",
    "contactPerson": "Jimena Castañeda",
    "phone": "+51 940400000",
    "email": "contacto.botanicarosasilvestre@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Arreglos florales orgánicos con rosas de jardín, ranúnculos, follaje de estación y arcos ceremoniales.",
    "originCityId": "city_lima",
    "originCityName": "Lima",
    "coverageCities": [
      {
        "id": "city_lima",
        "name": "Lima"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      },
      {
        "id": "city_tumbes",
        "name": "Tumbes"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_16_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/botanicarosasilvestre"
      },
      {
        "id": "soc_demo_16_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/botanicarosasilvestre"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_16_1",
        "providerId": "prov_demo_floristeria_y_deco_1",
        "name": "Paquete Esencial · Floristería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 5200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Lima"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_16_2",
        "providerId": "prov_demo_floristeria_y_deco_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 7540,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_16_1",
        "providerId": "prov_demo_floristeria_y_deco_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 780,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_16_2",
        "providerId": "prov_demo_floristeria_y_deco_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1092,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_fotografia_y_video_4",
    "businessName": "Bruma Cine Bodas",
    "categoryId": "cat_fotografia-y-video",
    "categoryName": "Fotografía & Video",
    "contactPerson": "Daniela Rosales",
    "phone": "+51 940104071",
    "email": "contacto.brumacinebodas@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Películas de boda con audio profesional de votos, sesiones preboda y archivo en alta resolución.",
    "originCityId": "city_chiclayo",
    "originCityName": "Chiclayo",
    "coverageCities": [
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      },
      {
        "id": "city_lima",
        "name": "Lima"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_7_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/brumacinebodas"
      },
      {
        "id": "soc_demo_7_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/brumacinebodas"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_7_1",
        "providerId": "prov_demo_fotografia_y_video_4",
        "name": "Paquete Esencial · Fotografía",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Chiclayo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_7_2",
        "providerId": "prov_demo_fotografia_y_video_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 4640,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_7_1",
        "providerId": "prov_demo_fotografia_y_video_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 480,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_7_2",
        "providerId": "prov_demo_fotografia_y_video_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 672,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_otros_servicios_1",
    "businessName": "Cabina 360° & Espejo Mágico",
    "categoryId": "cat_otros-servicios",
    "categoryName": "Otros Servicios",
    "contactPerson": "Kevin Santamaría",
    "phone": "+51 941600000",
    "email": "contacto.cabina360espejomagico@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Estación de video 360° slow motion y cabina espejo táctil con impresión instantánea ilimitada.",
    "originCityId": "city_huaraz",
    "originCityName": "Huaraz",
    "coverageCities": [
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      },
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_64_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/cabina360espejomagico"
      },
      {
        "id": "soc_demo_64_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/cabina360espejomagico"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_64_1",
        "providerId": "prov_demo_otros_servicios_1",
        "name": "Paquete Esencial · Otros Servicios",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1150,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huaraz"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_64_2",
        "providerId": "prov_demo_otros_servicios_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1668,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_64_1",
        "providerId": "prov_demo_otros_servicios_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_64_2",
        "providerId": "prov_demo_otros_servicios_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_pasteleria_y_mesa__3",
    "businessName": "Cacao & Vainilla Studio",
    "categoryId": "cat_pasteleria-y-mesa-de-dulces",
    "categoryName": "Pastelería & Mesa de Dulces",
    "contactPerson": "Lorena Vásquez",
    "phone": "+51 941102714",
    "email": "contacto.cacaovainillastudio@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Pastelería artesanal semi-naked cake, mini postres en copa y opciones veganas o sin gluten.",
    "originCityId": "city_pucallpa",
    "originCityName": "Pucallpa",
    "coverageCities": [
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_46_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/cacaovainillastudio"
      },
      {
        "id": "soc_demo_46_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/cacaovainillastudio"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_46_1",
        "providerId": "prov_demo_pasteleria_y_mesa__3",
        "name": "Paquete Esencial · Pastelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1400,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Pucallpa"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_46_2",
        "providerId": "prov_demo_pasteleria_y_mesa__3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2030,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_46_1",
        "providerId": "prov_demo_pasteleria_y_mesa__3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_46_2",
        "providerId": "prov_demo_pasteleria_y_mesa__3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_maquillaje_y_peina_4",
    "businessName": "Camila Vero Beauty",
    "categoryId": "cat_maquillaje-y-peinado",
    "categoryName": "Maquillaje & Peinado",
    "contactPerson": "Camila Verástegui",
    "phone": "+51 940904071",
    "email": "contacto.camilaverobeauty@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Preparación dermatológica pre-maquillaje, ondas Hollywood y fijación profesional de 16 horas.",
    "originCityId": "city_huanuco",
    "originCityName": "Huánuco",
    "coverageCities": [
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      },
      {
        "id": "city_lima",
        "name": "Lima"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_39_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/camilaverobeauty"
      },
      {
        "id": "soc_demo_39_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/camilaverobeauty"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_39_1",
        "providerId": "prov_demo_maquillaje_y_peina_4",
        "name": "Paquete Esencial · Maquillaje",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1450,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huánuco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_39_2",
        "providerId": "prov_demo_maquillaje_y_peina_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2103,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_39_1",
        "providerId": "prov_demo_maquillaje_y_peina_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_39_2",
        "providerId": "prov_demo_maquillaje_y_peina_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_hora_loca_y_shows_1",
    "businessName": "Carnaval & Fantasía Show",
    "categoryId": "cat_hora-loca-y-shows",
    "categoryName": "Hora Loca & Shows",
    "contactPerson": "Diego Zúñiga",
    "phone": "+51 940700000",
    "email": "contacto.carnavalfantasiashow@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Elenco temático con zanqueros LED, tambores batucada, personajes de época y cotillón premium.",
    "originCityId": "city_ayacucho",
    "originCityName": "Ayacucho",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_28_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/carnavalfantasiashow"
      },
      {
        "id": "soc_demo_28_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/carnavalfantasiashow"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_28_1",
        "providerId": "prov_demo_hora_loca_y_shows_1",
        "name": "Paquete Esencial · Hora Loca",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Ayacucho"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_28_2",
        "providerId": "prov_demo_hora_loca_y_shows_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3190,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_28_1",
        "providerId": "prov_demo_hora_loca_y_shows_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 330,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_28_2",
        "providerId": "prov_demo_hora_loca_y_shows_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 462,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_wedding_planner_3",
    "businessName": "Carolina Paz Weddings",
    "categoryId": "cat_wedding-planner",
    "categoryName": "Wedding Planner",
    "contactPerson": "Carolina Paz",
    "phone": "+51 940602714",
    "email": "contacto.carolinapazweddings@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Especialistas en bodas destino en Cusco, Arequipa, Lima y playas del norte con atención bilingüe.",
    "originCityId": "city_abancay",
    "originCityName": "Abancay",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_huacho",
        "name": "Huacho"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_26_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/carolinapazweddings"
      },
      {
        "id": "soc_demo_26_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/carolinapazweddings"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_26_1",
        "providerId": "prov_demo_wedding_planner_3",
        "name": "Paquete Esencial · Wedding Planner",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 8200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Abancay"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_26_2",
        "providerId": "prov_demo_wedding_planner_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 11890,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_26_1",
        "providerId": "prov_demo_wedding_planner_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 1230,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_26_2",
        "providerId": "prov_demo_wedding_planner_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1722,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_decoracion_y_mobil_3",
    "businessName": "Carpas & Lounges del Sur",
    "categoryId": "cat_decoracion-y-mobiliario",
    "categoryName": "Decoración & Mobiliario",
    "contactPerson": "Mauricio León",
    "phone": "+51 940502714",
    "email": "contacto.carpasloungesdelsur@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Toldos estructurales transparentes, pisos entablados y mobiliario en rattan natural.",
    "originCityId": "city_puno",
    "originCityName": "Puno",
    "coverageCities": [
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      },
      {
        "id": "city_tumbes",
        "name": "Tumbes"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_22_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/carpasloungesdelsur"
      },
      {
        "id": "soc_demo_22_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/carpasloungesdelsur"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_22_1",
        "providerId": "prov_demo_decoracion_y_mobil_3",
        "name": "Paquete Esencial · Decoración",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 5500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Puno"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_22_2",
        "providerId": "prov_demo_decoracion_y_mobil_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 7975,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_22_1",
        "providerId": "prov_demo_decoracion_y_mobil_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 825,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_22_2",
        "providerId": "prov_demo_decoracion_y_mobil_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1155,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_transporte_y_movil_4",
    "businessName": "Carruajes & Estilo Eventos",
    "categoryId": "cat_transporte-y-movilidad",
    "categoryName": "Transporte & Movilidad",
    "contactPerson": "Jorge Arévalo",
    "phone": "+51 941304071",
    "email": "contacto.carruajesestiloeventos@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Movilidad nupcial con cobertura en ceremonia, sesión de fotos y llegada a la recepción.",
    "originCityId": "city_cajamarca",
    "originCityName": "Cajamarca",
    "coverageCities": [
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_55_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/carruajesestiloeventos"
      },
      {
        "id": "soc_demo_55_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/carruajesestiloeventos"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_55_1",
        "providerId": "prov_demo_transporte_y_movil_4",
        "name": "Paquete Esencial · Transporte",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1100,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cajamarca"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_55_2",
        "providerId": "prov_demo_transporte_y_movil_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1595,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_55_1",
        "providerId": "prov_demo_transporte_y_movil_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_55_2",
        "providerId": "prov_demo_transporte_y_movil_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_pasteleria_y_mesa__4",
    "businessName": "Casa Azúcar & Arte",
    "categoryId": "cat_pasteleria-y-mesa-de-dulces",
    "categoryName": "Pastelería & Mesa de Dulces",
    "contactPerson": "Estefanía Quispe",
    "phone": "+51 941104071",
    "email": "contacto.casaazucararte@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Torta monumental con flores de azúcar hechas a mano y barra de postres tradicionales peruanos.",
    "originCityId": "city_puerto-maldonado",
    "originCityName": "Puerto Maldonado",
    "coverageCities": [
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_47_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/casaazucararte"
      },
      {
        "id": "soc_demo_47_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/casaazucararte"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_47_1",
        "providerId": "prov_demo_pasteleria_y_mesa__4",
        "name": "Paquete Esencial · Pastelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2100,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Puerto Maldonado"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_47_2",
        "providerId": "prov_demo_pasteleria_y_mesa__4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3045,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_47_1",
        "providerId": "prov_demo_pasteleria_y_mesa__4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 315,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_47_2",
        "providerId": "prov_demo_pasteleria_y_mesa__4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 441,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_joyeria_y_alianzas_3",
    "businessName": "Casa Joyera San Marcos",
    "categoryId": "cat_joyeria-y-alianzas",
    "categoryName": "Joyería & Alianzas",
    "contactPerson": "Patricio Navarro",
    "phone": "+51 941402714",
    "email": "contacto.casajoyerasanmarcos@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Diseño personalizado 3D de alianzas matrimoniales con mantenimiento gratuito anual.",
    "originCityId": "city_chachapoyas",
    "originCityName": "Chachapoyas",
    "coverageCities": [
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_huacho",
        "name": "Huacho"
      },
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_58_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/casajoyerasanmarcos"
      },
      {
        "id": "soc_demo_58_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/casajoyerasanmarcos"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_58_1",
        "providerId": "prov_demo_joyeria_y_alianzas_3",
        "name": "Paquete Esencial · Joyería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Chachapoyas"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_58_2",
        "providerId": "prov_demo_joyeria_y_alianzas_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3190,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_58_1",
        "providerId": "prov_demo_joyeria_y_alianzas_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 330,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_58_2",
        "providerId": "prov_demo_joyeria_y_alianzas_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 462,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_vestuario_y_bellez_4",
    "businessName": "Casa Novia & Etiqueta",
    "categoryId": "cat_vestuario-y-belleza",
    "categoryName": "Vestuario & Belleza",
    "contactPerson": "Roxana Campos",
    "phone": "+51 940804071",
    "email": "contacto.casanoviaetiqueta@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Alquiler y venta de vestidos de estreno, ajustes de sastrería y asesoría de imagen integral.",
    "originCityId": "city_huacho",
    "originCityName": "Huacho",
    "coverageCities": [
      {
        "id": "city_huacho",
        "name": "Huacho"
      },
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_35_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/casanoviaetiqueta"
      },
      {
        "id": "soc_demo_35_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/casanoviaetiqueta"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_35_1",
        "providerId": "prov_demo_vestuario_y_bellez_4",
        "name": "Paquete Esencial · Vestuario",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2900,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huacho"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_35_2",
        "providerId": "prov_demo_vestuario_y_bellez_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 4205,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_35_1",
        "providerId": "prov_demo_vestuario_y_bellez_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 435,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_35_2",
        "providerId": "prov_demo_vestuario_y_bellez_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 609,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_locacion_y_banquet_4",
    "businessName": "Casa Quinta San Sebastián",
    "categoryId": "cat_locacion-y-banquete",
    "categoryName": "Locación & Banquete",
    "contactPerson": "Mateo Villalobos",
    "phone": "+51 940004071",
    "email": "contacto.casaquintasansebastian@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Espacio íntimo con jardines para ceremonia civil al aire libre y salón techado climatizado.",
    "originCityId": "city_cajamarca",
    "originCityName": "Cajamarca",
    "coverageCities": [
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_3_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/casaquintasansebastian"
      },
      {
        "id": "soc_demo_3_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/casaquintasansebastian"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_3_1",
        "providerId": "prov_demo_locacion_y_banquet_4",
        "name": "Paquete Esencial · Locación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 9800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cajamarca"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_3_2",
        "providerId": "prov_demo_locacion_y_banquet_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 14210,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_3_1",
        "providerId": "prov_demo_locacion_y_banquet_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 1470,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_3_2",
        "providerId": "prov_demo_locacion_y_banquet_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 2058,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_transporte_y_movil_1",
    "businessName": "Clásicos de Colección Perú",
    "categoryId": "cat_transporte-y-movilidad",
    "categoryName": "Transporte & Movilidad",
    "contactPerson": "Ricardo Barreto",
    "phone": "+51 941300000",
    "email": "contacto.clasicosdecoleccionper@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Autos clásicos convertibles restaurados con chofer de etiqueta y decoración floral en el capó.",
    "originCityId": "city_abancay",
    "originCityName": "Abancay",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_huacho",
        "name": "Huacho"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_52_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/clasicosdecoleccionper"
      },
      {
        "id": "soc_demo_52_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/clasicosdecoleccionper"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_52_1",
        "providerId": "prov_demo_transporte_y_movil_1",
        "name": "Paquete Esencial · Transporte",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Abancay"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_52_2",
        "providerId": "prov_demo_transporte_y_movil_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1740,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_52_1",
        "providerId": "prov_demo_transporte_y_movil_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_52_2",
        "providerId": "prov_demo_transporte_y_movil_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_wedding_planner_2",
    "businessName": "Círculo Nupcial Perú",
    "categoryId": "cat_wedding-planner",
    "categoryName": "Wedding Planner",
    "contactPerson": "Alejandra Miranda",
    "phone": "+51 940601357",
    "email": "contacto.circulonupcialperu@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Organización personalizada, diseño de cronograma minuto a minuto y coordinación de hasta 3 asistentes.",
    "originCityId": "city_tumbes",
    "originCityName": "Tumbes",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_tumbes",
        "name": "Tumbes"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_25_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/circulonupcialperu"
      },
      {
        "id": "soc_demo_25_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/circulonupcialperu"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_25_1",
        "providerId": "prov_demo_wedding_planner_2",
        "name": "Paquete Esencial · Wedding Planner",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 5800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Tumbes"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_25_2",
        "providerId": "prov_demo_wedding_planner_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 8410,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_25_1",
        "providerId": "prov_demo_wedding_planner_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 870,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_25_2",
        "providerId": "prov_demo_wedding_planner_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1218,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_orquesta_y_dj_2",
    "businessName": "DJ Nico Montalvo",
    "categoryId": "cat_orquesta-y-dj",
    "categoryName": "Orquesta & DJ",
    "contactPerson": "Nicolás Montalvo",
    "phone": "+51 940301357",
    "email": "contacto.djnicomontalvo@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Cabina de lujo, mezclas en vivo personalizadas por bloques musicales y coordinación de momentos clave.",
    "originCityId": "city_huanuco",
    "originCityName": "Huánuco",
    "coverageCities": [
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      },
      {
        "id": "city_lima",
        "name": "Lima"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_13_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/djnicomontalvo"
      },
      {
        "id": "soc_demo_13_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/djnicomontalvo"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_13_1",
        "providerId": "prov_demo_orquesta_y_dj_2",
        "name": "Paquete Esencial · Orquesta",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2600,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huánuco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_13_2",
        "providerId": "prov_demo_orquesta_y_dj_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3770,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_13_1",
        "providerId": "prov_demo_orquesta_y_dj_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 390,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_13_2",
        "providerId": "prov_demo_orquesta_y_dj_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 546,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_pasteleria_y_mesa__1",
    "businessName": "Dulce Marfil Tortas",
    "categoryId": "cat_pasteleria-y-mesa-de-dulces",
    "categoryName": "Pastelería & Mesa de Dulces",
    "contactPerson": "Beatriz Montoya",
    "phone": "+51 941100000",
    "email": "contacto.dulcemarfiltortas@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Tortas de boda de varios pisos en fondant o buttercream floral con rellenos gourmet personalizados.",
    "originCityId": "city_moyobamba",
    "originCityName": "Moyobamba",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_44_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/dulcemarfiltortas"
      },
      {
        "id": "soc_demo_44_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/dulcemarfiltortas"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_44_1",
        "providerId": "prov_demo_pasteleria_y_mesa__1",
        "name": "Paquete Esencial · Pastelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1650,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Moyobamba"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_44_2",
        "providerId": "prov_demo_pasteleria_y_mesa__1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2393,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_44_1",
        "providerId": "prov_demo_pasteleria_y_mesa__1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_44_2",
        "providerId": "prov_demo_pasteleria_y_mesa__1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_coordinacion_y_pro_2",
    "businessName": "Equipo Día Perfecto",
    "categoryId": "cat_coordinacion-y-protocolo",
    "categoryName": "Coordinación & Protocolo",
    "contactPerson": "Luis Miguel Pardo",
    "phone": "+51 941501357",
    "email": "contacto.equipodiaperfecto@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Coordinadora líder y dos asistentes con intercomunicadores desde el montaje hasta el cierre de fiesta.",
    "originCityId": "city_huacho",
    "originCityName": "Huacho",
    "coverageCities": [
      {
        "id": "city_huacho",
        "name": "Huacho"
      },
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_61_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/equipodiaperfecto"
      },
      {
        "id": "soc_demo_61_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/equipodiaperfecto"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_61_1",
        "providerId": "prov_demo_coordinacion_y_pro_2",
        "name": "Paquete Esencial · Coordinación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huacho"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_61_2",
        "providerId": "prov_demo_coordinacion_y_pro_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2175,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_61_1",
        "providerId": "prov_demo_coordinacion_y_pro_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_61_2",
        "providerId": "prov_demo_coordinacion_y_pro_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_maquillaje_y_peina_1",
    "businessName": "Estudio Brillo Nupcial",
    "categoryId": "cat_maquillaje-y-peinado",
    "categoryName": "Maquillaje & Peinado",
    "contactPerson": "Stephany Morales",
    "phone": "+51 940900000",
    "email": "contacto.estudiobrillonupcial@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Maquillaje aerográfico de larga duración resistente a lágrimas y peinado con prueba previa incluida.",
    "originCityId": "city_huancavelica",
    "originCityName": "Huancavelica",
    "coverageCities": [
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      },
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_36_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/estudiobrillonupcial"
      },
      {
        "id": "soc_demo_36_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/estudiobrillonupcial"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_36_1",
        "providerId": "prov_demo_maquillaje_y_peina_1",
        "name": "Paquete Esencial · Maquillaje",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1350,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huancavelica"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_36_2",
        "providerId": "prov_demo_maquillaje_y_peina_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1958,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_36_1",
        "providerId": "prov_demo_maquillaje_y_peina_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_36_2",
        "providerId": "prov_demo_maquillaje_y_peina_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_wedding_planner_4",
    "businessName": "Estudio Sí Acepto",
    "categoryId": "cat_wedding-planner",
    "categoryName": "Wedding Planner",
    "contactPerson": "Melissa Herrera",
    "phone": "+51 940604071",
    "email": "contacto.estudiosiacepto@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Asesoría parcial, auditoría de contratos, ensayos de ceremonia y producción completa el día de la boda.",
    "originCityId": "city_arequipa",
    "originCityName": "Arequipa",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_27_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/estudiosiacepto"
      },
      {
        "id": "soc_demo_27_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/estudiosiacepto"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_27_1",
        "providerId": "prov_demo_wedding_planner_4",
        "name": "Paquete Esencial · Wedding Planner",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4600,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Arequipa"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_27_2",
        "providerId": "prov_demo_wedding_planner_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 6670,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_27_1",
        "providerId": "prov_demo_wedding_planner_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 690,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_27_2",
        "providerId": "prov_demo_wedding_planner_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 966,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_fotografia_y_video_3",
    "businessName": "Estudio Álvaro & Co.",
    "categoryId": "cat_fotografia-y-video",
    "categoryName": "Fotografía & Video",
    "contactPerson": "Álvaro Chávez",
    "phone": "+51 940102714",
    "email": "contacto.estudioalvaroco@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Relato visual fine-art con fotolibro artesanal italiano y tráiler cinematográfico en 72 horas.",
    "originCityId": "city_chachapoyas",
    "originCityName": "Chachapoyas",
    "coverageCities": [
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_huacho",
        "name": "Huacho"
      },
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_6_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/estudioalvaroco"
      },
      {
        "id": "soc_demo_6_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/estudioalvaroco"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_6_1",
        "providerId": "prov_demo_fotografia_y_video_3",
        "name": "Paquete Esencial · Fotografía",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 5400,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Chachapoyas"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_6_2",
        "providerId": "prov_demo_fotografia_y_video_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 7830,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_6_1",
        "providerId": "prov_demo_fotografia_y_video_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 810,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_6_2",
        "providerId": "prov_demo_fotografia_y_video_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1134,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_locacion_y_banquet_2",
    "businessName": "Finca Santa Elena Boutique",
    "categoryId": "cat_locacion-y-banquete",
    "categoryName": "Locación & Banquete",
    "contactPerson": "Rodrigo Salvatierra",
    "phone": "+51 940001357",
    "email": "contacto.fincasantaelenaboutiqu@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Arquitectura republicana restaurada con patio empedrado, pérgola iluminada y cocina de autor peruana.",
    "originCityId": "city_arequipa",
    "originCityName": "Arequipa",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_1_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/fincasantaelenaboutiqu"
      },
      {
        "id": "soc_demo_1_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/fincasantaelenaboutiqu"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_1_1",
        "providerId": "prov_demo_locacion_y_banquet_2",
        "name": "Paquete Esencial · Locación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 11800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Arequipa"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_1_2",
        "providerId": "prov_demo_locacion_y_banquet_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 17110,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_1_1",
        "providerId": "prov_demo_locacion_y_banquet_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 1770,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_1_2",
        "providerId": "prov_demo_locacion_y_banquet_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 2478,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_banqueteria_y_bebi_4",
    "businessName": "Fuego & Brasa Eventos",
    "categoryId": "cat_banqueteria-y-bebidas",
    "categoryName": "Banquetería & Bebidas",
    "contactPerson": "Chef Martín Roldán",
    "phone": "+51 941004071",
    "email": "contacto.fuegobrasaeventos@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Estaciones gastronómicas campestres, cilindro gourmet, quesos y fiambres artesanales.",
    "originCityId": "city_moquegua",
    "originCityName": "Moquegua",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_43_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/fuegobrasaeventos"
      },
      {
        "id": "soc_demo_43_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/fuegobrasaeventos"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_43_1",
        "providerId": "prov_demo_banqueteria_y_bebi_4",
        "name": "Paquete Esencial · Banquetería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 140,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Moquegua"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_43_2",
        "providerId": "prov_demo_banqueteria_y_bebi_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 203,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_43_1",
        "providerId": "prov_demo_banqueteria_y_bebi_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_43_2",
        "providerId": "prov_demo_banqueteria_y_bebi_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_otros_servicios_4",
    "businessName": "Fuegos Fríos & Humo Bajo",
    "categoryId": "cat_otros-servicios",
    "categoryName": "Otros Servicios",
    "contactPerson": "Marco Antonio Silva",
    "phone": "+51 941604071",
    "email": "contacto.fuegosfrioshumobajo@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Efectos especiales seguros para interiores: piso de nubes para el vals y chispas frías sincronizadas.",
    "originCityId": "city_iquitos",
    "originCityName": "Iquitos",
    "coverageCities": [
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_67_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/fuegosfrioshumobajo"
      },
      {
        "id": "soc_demo_67_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/fuegosfrioshumobajo"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_67_1",
        "providerId": "prov_demo_otros_servicios_4",
        "name": "Paquete Esencial · Otros Servicios",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1300,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Iquitos"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_67_2",
        "providerId": "prov_demo_otros_servicios_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1885,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_67_1",
        "providerId": "prov_demo_otros_servicios_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_67_2",
        "providerId": "prov_demo_otros_servicios_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_locacion_y_banquet_1",
    "businessName": "Hacienda Los Olivos del Valle",
    "categoryId": "cat_locacion-y-banquete",
    "categoryName": "Locación & Banquete",
    "contactPerson": "Valeria Mendoza",
    "phone": "+51 940000000",
    "email": "contacto.haciendalosolivosdelva@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Casona campestre rodeada de jardines centenarios, salón vidriado y banquete de autor para bodas hasta 300 invitados.",
    "originCityId": "city_abancay",
    "originCityName": "Abancay",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_huacho",
        "name": "Huacho"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_0_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/haciendalosolivosdelva"
      },
      {
        "id": "soc_demo_0_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/haciendalosolivosdelva"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_0_1",
        "providerId": "prov_demo_locacion_y_banquet_1",
        "name": "Paquete Esencial · Locación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 14500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Abancay"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_0_2",
        "providerId": "prov_demo_locacion_y_banquet_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 21025,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_0_1",
        "providerId": "prov_demo_locacion_y_banquet_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 2175,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_0_2",
        "providerId": "prov_demo_locacion_y_banquet_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 3045,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_floristeria_y_deco_3",
    "businessName": "Jardín de Magnolia",
    "categoryId": "cat_floristeria-y-decoracion",
    "categoryName": "Floristería & Decoración",
    "contactPerson": "Sofía Lozada",
    "phone": "+51 940402714",
    "email": "contacto.jardindemagnolia@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Instalaciones colgantes florales, altares botánicos y diseño cromático a medida.",
    "originCityId": "city_moyobamba",
    "originCityName": "Moyobamba",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_18_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/jardindemagnolia"
      },
      {
        "id": "soc_demo_18_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/jardindemagnolia"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_18_1",
        "providerId": "prov_demo_floristeria_y_deco_3",
        "name": "Paquete Esencial · Floristería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 6400,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Moyobamba"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_18_2",
        "providerId": "prov_demo_floristeria_y_deco_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 9280,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_18_1",
        "providerId": "prov_demo_floristeria_y_deco_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 960,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_18_2",
        "providerId": "prov_demo_floristeria_y_deco_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1344,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_hora_loca_y_shows_2",
    "businessName": "La Comparsa Imperial",
    "categoryId": "cat_hora-loca-y-shows",
    "categoryName": "Hora Loca & Shows",
    "contactPerson": "Karla Ríos",
    "phone": "+51 940701357",
    "email": "contacto.lacomparsaimperial@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Show coreográfico de hora loca neón, robots luminosos y cañones de confeti biodegradable.",
    "originCityId": "city_cajamarca",
    "originCityName": "Cajamarca",
    "coverageCities": [
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_29_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/lacomparsaimperial"
      },
      {
        "id": "soc_demo_29_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/lacomparsaimperial"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_29_1",
        "providerId": "prov_demo_hora_loca_y_shows_2",
        "name": "Paquete Esencial · Hora Loca",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1900,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cajamarca"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_29_2",
        "providerId": "prov_demo_hora_loca_y_shows_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2755,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_29_1",
        "providerId": "prov_demo_hora_loca_y_shows_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 285,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_29_2",
        "providerId": "prov_demo_hora_loca_y_shows_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 399,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_papeleria_y_recuer_4",
    "businessName": "Lacre & Lino Papelería",
    "categoryId": "cat_papeleria-y-recuerdos",
    "categoryName": "Papelería & Recuerdos",
    "contactPerson": "Fabiola Sotelo",
    "phone": "+51 941204071",
    "email": "contacto.lacrelinopapeleria@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Diseño gráfico nupcial exclusivo, sobres forrados botánicos y kits anti-resaca personalizados.",
    "originCityId": "city_tumbes",
    "originCityName": "Tumbes",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_tumbes",
        "name": "Tumbes"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_51_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/lacrelinopapeleria"
      },
      {
        "id": "soc_demo_51_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/lacrelinopapeleria"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_51_1",
        "providerId": "prov_demo_papeleria_y_recuer_4",
        "name": "Paquete Esencial · Papelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 780,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Tumbes"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_51_2",
        "providerId": "prov_demo_papeleria_y_recuer_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1131,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_51_1",
        "providerId": "prov_demo_papeleria_y_recuer_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_51_2",
        "providerId": "prov_demo_papeleria_y_recuer_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_maquillaje_y_peina_2",
    "businessName": "Luciana Makeup Artist",
    "categoryId": "cat_maquillaje-y-peinado",
    "categoryName": "Maquillaje & Peinado",
    "contactPerson": "Luciana Bustamante",
    "phone": "+51 940901357",
    "email": "contacto.lucianamakeupartist@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Look luminoso editorial para novias, colocación profesional de velo y retoque antes de la recepción.",
    "originCityId": "city_huancayo",
    "originCityName": "Huancayo",
    "coverageCities": [
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      },
      {
        "id": "city_ica",
        "name": "Ica"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_37_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/lucianamakeupartist"
      },
      {
        "id": "soc_demo_37_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/lucianamakeupartist"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_37_1",
        "providerId": "prov_demo_maquillaje_y_peina_2",
        "name": "Paquete Esencial · Maquillaje",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1600,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huancayo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_37_2",
        "providerId": "prov_demo_maquillaje_y_peina_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2320,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_37_1",
        "providerId": "prov_demo_maquillaje_y_peina_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_37_2",
        "providerId": "prov_demo_maquillaje_y_peina_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_transporte_y_movil_3",
    "businessName": "Lujo Nupcial Motors",
    "categoryId": "cat_transporte-y-movilidad",
    "categoryName": "Transporte & Movilidad",
    "contactPerson": "Carlos Peña",
    "phone": "+51 941302714",
    "email": "contacto.lujonupcialmotors@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Sedanes ejecutivos y SUV de alta gama para los novios con brindis a bordo y ruta fotográfica.",
    "originCityId": "city_ayacucho",
    "originCityName": "Ayacucho",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_54_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/lujonupcialmotors"
      },
      {
        "id": "soc_demo_54_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/lujonupcialmotors"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_54_1",
        "providerId": "prov_demo_transporte_y_movil_3",
        "name": "Paquete Esencial · Transporte",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1450,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Ayacucho"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_54_2",
        "providerId": "prov_demo_transporte_y_movil_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2103,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_54_1",
        "providerId": "prov_demo_transporte_y_movil_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_54_2",
        "providerId": "prov_demo_transporte_y_movil_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_musica_y_iluminaci_1",
    "businessName": "Lumen Pro Escenarios",
    "categoryId": "cat_musica-y-iluminacion",
    "categoryName": "Música & Iluminación",
    "contactPerson": "Giancarlo Torres",
    "phone": "+51 940200000",
    "email": "contacto.lumenproescenarios@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Diseño lumínico arquitectónico, pistas LED personalizadas, audio line-array y ambientación cálida.",
    "originCityId": "city_cusco",
    "originCityName": "Cusco",
    "coverageCities": [
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_8_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/lumenproescenarios"
      },
      {
        "id": "soc_demo_8_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/lumenproescenarios"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_8_1",
        "providerId": "prov_demo_musica_y_iluminaci_1",
        "name": "Paquete Esencial · Música",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cusco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_8_2",
        "providerId": "prov_demo_musica_y_iluminaci_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 6960,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_8_1",
        "providerId": "prov_demo_musica_y_iluminaci_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 720,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_8_2",
        "providerId": "prov_demo_musica_y_iluminaci_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1008,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_coordinacion_y_pro_3",
    "businessName": "Maestra de Ceremonias Liz",
    "categoryId": "cat_coordinacion-y-protocolo",
    "categoryName": "Coordinación & Protocolo",
    "contactPerson": "Lizbeth Cueva",
    "phone": "+51 941502714",
    "email": "contacto.maestradeceremoniasliz@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Conducción elegante de ceremonia simbólica, guión personalizado de historia de amor y protocolo.",
    "originCityId": "city_huancavelica",
    "originCityName": "Huancavelica",
    "coverageCities": [
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      },
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_62_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/maestradeceremoniasliz"
      },
      {
        "id": "soc_demo_62_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/maestradeceremoniasliz"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_62_1",
        "providerId": "prov_demo_coordinacion_y_pro_3",
        "name": "Paquete Esencial · Coordinación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huancavelica"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_62_2",
        "providerId": "prov_demo_coordinacion_y_pro_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1740,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_62_1",
        "providerId": "prov_demo_coordinacion_y_pro_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_62_2",
        "providerId": "prov_demo_coordinacion_y_pro_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_vestuario_y_bellez_1",
    "businessName": "Maison Blanche Novias",
    "categoryId": "cat_vestuario-y-belleza",
    "categoryName": "Vestuario & Belleza",
    "contactPerson": "Ximena Polar",
    "phone": "+51 940800000",
    "email": "contacto.maisonblanchenovias@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Vestidos de novia de alta costura, confección a medida en encaje francés y pruebas personalizadas.",
    "originCityId": "city_chachapoyas",
    "originCityName": "Chachapoyas",
    "coverageCities": [
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_huacho",
        "name": "Huacho"
      },
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_32_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/maisonblanchenovias"
      },
      {
        "id": "soc_demo_32_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/maisonblanchenovias"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_32_1",
        "providerId": "prov_demo_vestuario_y_bellez_1",
        "name": "Paquete Esencial · Vestuario",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Chachapoyas"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_32_2",
        "providerId": "prov_demo_vestuario_y_bellez_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 6525,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_32_1",
        "providerId": "prov_demo_vestuario_y_bellez_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 675,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_32_2",
        "providerId": "prov_demo_vestuario_y_bellez_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 945,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_decoracion_y_mobil_1",
    "businessName": "Mesa & Estilo Alquiler",
    "categoryId": "cat_decoracion-y-mobiliario",
    "categoryName": "Decoración & Mobiliario",
    "contactPerson": "Fernando Aguilar",
    "phone": "+51 940500000",
    "email": "contacto.mesaestiloalquiler@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Mobiliario de tendencia: sillas Crossback, mesas de madera parota, salas lounge y barras capitonadas.",
    "originCityId": "city_pucallpa",
    "originCityName": "Pucallpa",
    "coverageCities": [
      {
        "id": "city_cajamarca",
        "name": "Cajamarca"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_20_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/mesaestiloalquiler"
      },
      {
        "id": "soc_demo_20_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/mesaestiloalquiler"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_20_1",
        "providerId": "prov_demo_decoracion_y_mobil_1",
        "name": "Paquete Esencial · Decoración",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4900,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Pucallpa"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_20_2",
        "providerId": "prov_demo_decoracion_y_mobil_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 7105,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_20_1",
        "providerId": "prov_demo_decoracion_y_mobil_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 735,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_20_2",
        "providerId": "prov_demo_decoracion_y_mobil_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1029,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_banqueteria_y_bebi_2",
    "businessName": "Mesa Alta Banquetes",
    "categoryId": "cat_banqueteria-y-bebidas",
    "categoryName": "Banquetería & Bebidas",
    "contactPerson": "Chef Mariana Tello",
    "phone": "+51 941001357",
    "email": "contacto.mesaaltabanquetes@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Banquete completo con bocaditos calientes, plato servido, trasnoche y mozos uniformados.",
    "originCityId": "city_iquitos",
    "originCityName": "Iquitos",
    "coverageCities": [
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_41_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/mesaaltabanquetes"
      },
      {
        "id": "soc_demo_41_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/mesaaltabanquetes"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_41_1",
        "providerId": "prov_demo_banqueteria_y_bebi_2",
        "name": "Paquete Esencial · Banquetería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 155,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Iquitos"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_41_2",
        "providerId": "prov_demo_banqueteria_y_bebi_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 225,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_41_1",
        "providerId": "prov_demo_banqueteria_y_bebi_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_41_2",
        "providerId": "prov_demo_banqueteria_y_bebi_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_locacion_y_banquet_3",
    "businessName": "Mirador Villa Blanca",
    "categoryId": "cat_locacion-y-banquete",
    "categoryName": "Locación & Banquete",
    "contactPerson": "Camila Paredes",
    "phone": "+51 940002714",
    "email": "contacto.miradorvillablanca@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Salón panorámico con vista al valle, pista de mármol y servicio integral de menaje y catering premium.",
    "originCityId": "city_ayacucho",
    "originCityName": "Ayacucho",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_2_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/miradorvillablanca"
      },
      {
        "id": "soc_demo_2_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/miradorvillablanca"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_2_1",
        "providerId": "prov_demo_locacion_y_banquet_3",
        "name": "Paquete Esencial · Locación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 16200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Ayacucho"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_2_2",
        "providerId": "prov_demo_locacion_y_banquet_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 23490,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_2_1",
        "providerId": "prov_demo_locacion_y_banquet_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 2430,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_2_2",
        "providerId": "prov_demo_locacion_y_banquet_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 3402,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_decoracion_y_mobil_4",
    "businessName": "Mármol & Lino Eventos",
    "categoryId": "cat_decoracion-y-mobiliario",
    "categoryName": "Decoración & Mobiliario",
    "contactPerson": "Claudia Cáceres",
    "phone": "+51 940504071",
    "email": "contacto.marmollinoeventos@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Mantelería en lino belga, copas talladas, bajoplatos artesanales y señalética en acrílico.",
    "originCityId": "city_tacna",
    "originCityName": "Tacna",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_23_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/marmollinoeventos"
      },
      {
        "id": "soc_demo_23_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/marmollinoeventos"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_23_1",
        "providerId": "prov_demo_decoracion_y_mobil_4",
        "name": "Paquete Esencial · Decoración",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4300,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Tacna"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_23_2",
        "providerId": "prov_demo_decoracion_y_mobil_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 6235,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_23_1",
        "providerId": "prov_demo_decoracion_y_mobil_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 645,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_23_2",
        "providerId": "prov_demo_decoracion_y_mobil_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 903,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_otros_servicios_2",
    "businessName": "Nanny Kids Club Bodas",
    "categoryId": "cat_otros-servicios",
    "categoryName": "Otros Servicios",
    "contactPerson": "Cecilia Paredes",
    "phone": "+51 941601357",
    "email": "contacto.nannykidsclubbodas@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Zona infantil segura dentro de la boda con cuidadoras tituladas, juegos didácticos y mini carpa.",
    "originCityId": "city_huanuco",
    "originCityName": "Huánuco",
    "coverageCities": [
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      },
      {
        "id": "city_lima",
        "name": "Lima"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_65_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/nannykidsclubbodas"
      },
      {
        "id": "soc_demo_65_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/nannykidsclubbodas"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_65_1",
        "providerId": "prov_demo_otros_servicios_2",
        "name": "Paquete Esencial · Otros Servicios",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 980,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huánuco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_65_2",
        "providerId": "prov_demo_otros_servicios_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1421,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_65_1",
        "providerId": "prov_demo_otros_servicios_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_65_2",
        "providerId": "prov_demo_otros_servicios_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_fotografia_y_video_2",
    "businessName": "Norteño Visual Studio",
    "categoryId": "cat_fotografia-y-video",
    "categoryName": "Fotografía & Video",
    "contactPerson": "Lucía Benavides",
    "phone": "+51 940101357",
    "email": "contacto.nortenovisualstudio@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Cobertura completa desde getting ready hasta fiesta con doble cámara, dron FPV y galería digital privada.",
    "originCityId": "city_cerro-de-pasco",
    "originCityName": "Cerro de Pasco",
    "coverageCities": [
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_ica",
        "name": "Ica"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_5_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/nortenovisualstudio"
      },
      {
        "id": "soc_demo_5_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/nortenovisualstudio"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_5_1",
        "providerId": "prov_demo_fotografia_y_video_2",
        "name": "Paquete Esencial · Fotografía",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3600,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cerro de Pasco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_5_2",
        "providerId": "prov_demo_fotografia_y_video_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 5220,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_5_1",
        "providerId": "prov_demo_fotografia_y_video_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 540,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_5_2",
        "providerId": "prov_demo_fotografia_y_video_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 756,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_joyeria_y_alianzas_1",
    "businessName": "Orfebrería Oro & Destino",
    "categoryId": "cat_joyeria-y-alianzas",
    "categoryName": "Joyería & Alianzas",
    "contactPerson": "Maestra Elena Suárez",
    "phone": "+51 941400000",
    "email": "contacto.orfebreriaorodestino@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Aros de matrimonio en oro 18k hechos a medida con grabado láser interior y certificado de autenticidad.",
    "originCityId": "city_callao",
    "originCityName": "Callao",
    "coverageCities": [
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_56_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/orfebreriaorodestino"
      },
      {
        "id": "soc_demo_56_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/orfebreriaorodestino"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_56_1",
        "providerId": "prov_demo_joyeria_y_alianzas_1",
        "name": "Paquete Esencial · Joyería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Callao"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_56_2",
        "providerId": "prov_demo_joyeria_y_alianzas_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 4060,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_56_1",
        "providerId": "prov_demo_joyeria_y_alianzas_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 420,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_56_2",
        "providerId": "prov_demo_joyeria_y_alianzas_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 588,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_orquesta_y_dj_1",
    "businessName": "Orquesta La Gran Gala",
    "categoryId": "cat_orquesta-y-dj",
    "categoryName": "Orquesta & DJ",
    "contactPerson": "Ernesto Delgado",
    "phone": "+51 940300000",
    "email": "contacto.orquestalagrangala@demo-casanovia.pe",
    "logoUrl": "",
    "description": "12 músicos en escena con repertorio bailable de salsa, cumbia, rock clásico, merengue y pachanga.",
    "originCityId": "city_huaraz",
    "originCityName": "Huaraz",
    "coverageCities": [
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      },
      {
        "id": "city_iquitos",
        "name": "Iquitos"
      },
      {
        "id": "city_puerto-maldonado",
        "name": "Puerto Maldonado"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_12_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/orquestalagrangala"
      },
      {
        "id": "soc_demo_12_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/orquestalagrangala"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_12_1",
        "providerId": "prov_demo_orquesta_y_dj_1",
        "name": "Paquete Esencial · Orquesta",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 6500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huaraz"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_12_2",
        "providerId": "prov_demo_orquesta_y_dj_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 9425,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_12_1",
        "providerId": "prov_demo_orquesta_y_dj_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 975,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_12_2",
        "providerId": "prov_demo_orquesta_y_dj_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1365,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_otros_servicios_3",
    "businessName": "Pintura en Vivo Atelier",
    "categoryId": "cat_otros-servicios",
    "categoryName": "Otros Servicios",
    "contactPerson": "Artista Valeria Cruz",
    "phone": "+51 941602714",
    "email": "contacto.pinturaenvivoatelier@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Cuadro al óleo pintado en vivo durante la ceremonia o primer baile como recuerdo único para los novios.",
    "originCityId": "city_ica",
    "originCityName": "Ica",
    "coverageCities": [
      {
        "id": "city_ica",
        "name": "Ica"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_66_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/pinturaenvivoatelier"
      },
      {
        "id": "soc_demo_66_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/pinturaenvivoatelier"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_66_1",
        "providerId": "prov_demo_otros_servicios_3",
        "name": "Paquete Esencial · Otros Servicios",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2200,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Ica"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_66_2",
        "providerId": "prov_demo_otros_servicios_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3190,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_66_1",
        "providerId": "prov_demo_otros_servicios_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 330,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_66_2",
        "providerId": "prov_demo_otros_servicios_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 462,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_joyeria_y_alianzas_4",
    "businessName": "Plata & Oro Filigrana",
    "categoryId": "cat_joyeria-y-alianzas",
    "categoryName": "Joyería & Alianzas",
    "contactPerson": "Rosa María Díaz",
    "phone": "+51 941404071",
    "email": "contacto.plataorofiligrana@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Alianzas artesanales, gemelos para el novio y accesorios en perlas cultivadas para la novia.",
    "originCityId": "city_chiclayo",
    "originCityName": "Chiclayo",
    "coverageCities": [
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      },
      {
        "id": "city_lima",
        "name": "Lima"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_59_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/plataorofiligrana"
      },
      {
        "id": "soc_demo_59_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/plataorofiligrana"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_59_1",
        "providerId": "prov_demo_joyeria_y_alianzas_4",
        "name": "Paquete Esencial · Joyería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1950,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Chiclayo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_59_2",
        "providerId": "prov_demo_joyeria_y_alianzas_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2828,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_59_1",
        "providerId": "prov_demo_joyeria_y_alianzas_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 293,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_59_2",
        "providerId": "prov_demo_joyeria_y_alianzas_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 410,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_papeleria_y_recuer_1",
    "businessName": "Prensa & Papel Atelier",
    "categoryId": "cat_papeleria-y-recuerdos",
    "categoryName": "Papelería & Recuerdos",
    "contactPerson": "María Gracia Pezet",
    "phone": "+51 941200000",
    "email": "contacto.prensapapelatelier@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Invitaciones impresas en papel algodón con sello de lacre, caligrafía y menús personalizados.",
    "originCityId": "city_puno",
    "originCityName": "Puno",
    "coverageCities": [
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      },
      {
        "id": "city_tumbes",
        "name": "Tumbes"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_48_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/prensapapelatelier"
      },
      {
        "id": "soc_demo_48_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/prensapapelatelier"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_48_1",
        "providerId": "prov_demo_papeleria_y_recuer_1",
        "name": "Paquete Esencial · Papelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 950,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Puno"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_48_2",
        "providerId": "prov_demo_papeleria_y_recuer_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1378,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_48_1",
        "providerId": "prov_demo_papeleria_y_recuer_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_48_2",
        "providerId": "prov_demo_papeleria_y_recuer_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_coordinacion_y_pro_1",
    "businessName": "Protocolo Maestro Perú",
    "categoryId": "cat_coordinacion-y-protocolo",
    "categoryName": "Coordinación & Protocolo",
    "contactPerson": "Giselle Alzamora",
    "phone": "+51 941500000",
    "email": "contacto.protocolomaestroperu@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Dirección exclusiva del día de la boda, recepción de proveedores, control de tiempos y protocolo de ingreso.",
    "originCityId": "city_cusco",
    "originCityName": "Cusco",
    "coverageCities": [
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_60_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/protocolomaestroperu"
      },
      {
        "id": "soc_demo_60_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/protocolomaestroperu"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_60_1",
        "providerId": "prov_demo_coordinacion_y_pro_1",
        "name": "Paquete Esencial · Coordinación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cusco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_60_2",
        "providerId": "prov_demo_coordinacion_y_pro_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2610,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_60_1",
        "providerId": "prov_demo_coordinacion_y_pro_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 270,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_60_2",
        "providerId": "prov_demo_coordinacion_y_pro_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 378,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_banqueteria_y_bebi_1",
    "businessName": "Sabores del Perú Catering",
    "categoryId": "cat_banqueteria-y-bebidas",
    "categoryName": "Banquetería & Bebidas",
    "contactPerson": "Chef Ignacio Zapata",
    "phone": "+51 941000000",
    "email": "contacto.saboresdelperucatering@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Menú gourmet de 3 tiempos fusionando cocina criolla contemporánea y estación de ceviches en vivo (precio por persona).",
    "originCityId": "city_ica",
    "originCityName": "Ica",
    "coverageCities": [
      {
        "id": "city_ica",
        "name": "Ica"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_40_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/saboresdelperucatering"
      },
      {
        "id": "soc_demo_40_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/saboresdelperucatering"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_40_1",
        "providerId": "prov_demo_banqueteria_y_bebi_1",
        "name": "Paquete Esencial · Banquetería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 180,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Ica"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_40_2",
        "providerId": "prov_demo_banqueteria_y_bebi_1",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 261,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_40_1",
        "providerId": "prov_demo_banqueteria_y_bebi_1",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_40_2",
        "providerId": "prov_demo_banqueteria_y_bebi_1",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_vestuario_y_bellez_2",
    "businessName": "Sastrería Don Vittore",
    "categoryId": "cat_vestuario-y-belleza",
    "categoryName": "Vestuario & Belleza",
    "contactPerson": "Víctor Hugo Flores",
    "phone": "+51 940801357",
    "email": "contacto.sastreriadonvittore@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Ternos y smokings italianos a medida para el novio, padrinos y cortejo masculino.",
    "originCityId": "city_chiclayo",
    "originCityName": "Chiclayo",
    "coverageCities": [
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      },
      {
        "id": "city_lima",
        "name": "Lima"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_33_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/sastreriadonvittore"
      },
      {
        "id": "soc_demo_33_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/sastreriadonvittore"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_33_1",
        "providerId": "prov_demo_vestuario_y_bellez_2",
        "name": "Paquete Esencial · Vestuario",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2400,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Chiclayo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_33_2",
        "providerId": "prov_demo_vestuario_y_bellez_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3480,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_33_1",
        "providerId": "prov_demo_vestuario_y_bellez_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 360,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_33_2",
        "providerId": "prov_demo_vestuario_y_bellez_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 504,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_hora_loca_y_shows_4",
    "businessName": "Show Espejo & Gala",
    "categoryId": "cat_hora-loca-y-shows",
    "categoryName": "Hora Loca & Shows",
    "contactPerson": "Natalia Córdova",
    "phone": "+51 940704071",
    "email": "contacto.showespejogala@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Animación artística de alto impacto con bailarines de espejos, violín eléctrico y chisperos.",
    "originCityId": "city_cerro-de-pasco",
    "originCityName": "Cerro de Pasco",
    "coverageCities": [
      {
        "id": "city_cerro-de-pasco",
        "name": "Cerro de Pasco"
      },
      {
        "id": "city_cusco",
        "name": "Cusco"
      },
      {
        "id": "city_ica",
        "name": "Ica"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_31_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/showespejogala"
      },
      {
        "id": "soc_demo_31_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/showespejogala"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_31_1",
        "providerId": "prov_demo_hora_loca_y_shows_4",
        "name": "Paquete Esencial · Hora Loca",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Cerro de Pasco"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_31_2",
        "providerId": "prov_demo_hora_loca_y_shows_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 4060,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_31_1",
        "providerId": "prov_demo_hora_loca_y_shows_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 420,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_31_2",
        "providerId": "prov_demo_hora_loca_y_shows_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 588,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_musica_y_iluminaci_2",
    "businessName": "Sinfonía & Cuarteto Clásico",
    "categoryId": "cat_musica-y-iluminacion",
    "categoryName": "Música & Iluminación",
    "contactPerson": "Mariana Ugarte",
    "phone": "+51 940201357",
    "email": "contacto.sinfoniacuartetoclasic@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Cuarteto de cuerdas, arpa y soprano para ceremonias religiosas, civiles y cóctel de recepción.",
    "originCityId": "city_huacho",
    "originCityName": "Huacho",
    "coverageCities": [
      {
        "id": "city_huacho",
        "name": "Huacho"
      },
      {
        "id": "city_huaraz",
        "name": "Huaraz"
      },
      {
        "id": "city_moyobamba",
        "name": "Moyobamba"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_9_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/sinfoniacuartetoclasic"
      },
      {
        "id": "soc_demo_9_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/sinfoniacuartetoclasic"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_9_1",
        "providerId": "prov_demo_musica_y_iluminaci_2",
        "name": "Paquete Esencial · Música",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2400,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huacho"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_9_2",
        "providerId": "prov_demo_musica_y_iluminaci_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3480,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_9_1",
        "providerId": "prov_demo_musica_y_iluminaci_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 360,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_9_2",
        "providerId": "prov_demo_musica_y_iluminaci_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 504,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_orquesta_y_dj_3",
    "businessName": "Sonora Élite Band",
    "categoryId": "cat_orquesta-y-dj",
    "categoryName": "Orquesta & DJ",
    "contactPerson": "Patricia Arce",
    "phone": "+51 940302714",
    "email": "contacto.sonoraeliteband@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Banda crossover con cantantes en vivo, sección de vientos y animación elegante sin interrupciones.",
    "originCityId": "city_ica",
    "originCityName": "Ica",
    "coverageCities": [
      {
        "id": "city_ica",
        "name": "Ica"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_14_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/sonoraeliteband"
      },
      {
        "id": "soc_demo_14_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/sonoraeliteband"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_14_1",
        "providerId": "prov_demo_orquesta_y_dj_3",
        "name": "Paquete Esencial · Orquesta",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 5800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Ica"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_14_2",
        "providerId": "prov_demo_orquesta_y_dj_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 8410,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_14_1",
        "providerId": "prov_demo_orquesta_y_dj_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 870,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_14_2",
        "providerId": "prov_demo_orquesta_y_dj_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 1218,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_coordinacion_y_pro_4",
    "businessName": "Staff & Anfitrionas Gala",
    "categoryId": "cat_coordinacion-y-protocolo",
    "categoryName": "Coordinación & Protocolo",
    "contactPerson": "Sandra Huamán",
    "phone": "+51 941504071",
    "email": "contacto.staffanfitrionasgala@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Registro de invitados en recepción, asignación de mesas en tiempo real y asistencia a adultos mayores.",
    "originCityId": "city_huancayo",
    "originCityName": "Huancayo",
    "coverageCities": [
      {
        "id": "city_huancayo",
        "name": "Huancayo"
      },
      {
        "id": "city_ica",
        "name": "Ica"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_63_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/staffanfitrionasgala"
      },
      {
        "id": "soc_demo_63_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/staffanfitrionasgala"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_63_1",
        "providerId": "prov_demo_coordinacion_y_pro_4",
        "name": "Paquete Esencial · Coordinación",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1400,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Huancayo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_63_2",
        "providerId": "prov_demo_coordinacion_y_pro_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 2030,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_63_1",
        "providerId": "prov_demo_coordinacion_y_pro_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_63_2",
        "providerId": "prov_demo_coordinacion_y_pro_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_papeleria_y_recuer_2",
    "businessName": "Taller Detalles con Alma",
    "categoryId": "cat_papeleria-y-recuerdos",
    "categoryName": "Papelería & Recuerdos",
    "contactPerson": "Claudia Reyna",
    "phone": "+51 941201357",
    "email": "contacto.tallerdetallesconalma@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Recuerdos para invitados: velas aromáticas, botellitas de pisco grabadas y pantuflas bordadas.",
    "originCityId": "city_tacna",
    "originCityName": "Tacna",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_chachapoyas",
        "name": "Chachapoyas"
      },
      {
        "id": "city_tacna",
        "name": "Tacna"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_49_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/tallerdetallesconalma"
      },
      {
        "id": "soc_demo_49_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/tallerdetallesconalma"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_49_1",
        "providerId": "prov_demo_papeleria_y_recuer_2",
        "name": "Paquete Esencial · Papelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 850,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Tacna"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_49_2",
        "providerId": "prov_demo_papeleria_y_recuer_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1233,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_49_1",
        "providerId": "prov_demo_papeleria_y_recuer_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_49_2",
        "providerId": "prov_demo_papeleria_y_recuer_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_floristeria_y_deco_2",
    "businessName": "Taller Floral Alhelí",
    "categoryId": "cat_floristeria-y-decoracion",
    "categoryName": "Floristería & Decoración",
    "contactPerson": "Gabriela Núñez",
    "phone": "+51 940401357",
    "email": "contacto.tallerfloralalheli@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Ramos de novia artesanales, centros de mesa elevados, pasillos florales y boutonnieres.",
    "originCityId": "city_moquegua",
    "originCityName": "Moquegua",
    "coverageCities": [
      {
        "id": "city_abancay",
        "name": "Abancay"
      },
      {
        "id": "city_moquegua",
        "name": "Moquegua"
      },
      {
        "id": "city_pucallpa",
        "name": "Pucallpa"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_17_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/tallerfloralalheli"
      },
      {
        "id": "soc_demo_17_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/tallerfloralalheli"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_17_1",
        "providerId": "prov_demo_floristeria_y_deco_2",
        "name": "Paquete Esencial · Floristería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 3800,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Moquegua"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_17_2",
        "providerId": "prov_demo_floristeria_y_deco_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 5510,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_17_1",
        "providerId": "prov_demo_floristeria_y_deco_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 570,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_17_2",
        "providerId": "prov_demo_floristeria_y_deco_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 798,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_hora_loca_y_shows_3",
    "businessName": "Tambores del Alba",
    "categoryId": "cat_hora-loca-y-shows",
    "categoryName": "Hora Loca & Shows",
    "contactPerson": "Bruno Santillán",
    "phone": "+51 940702714",
    "email": "contacto.tamboresdelalba@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Batucada en vivo con bailarines, fuego frío para primer baile y activación temática peruana.",
    "originCityId": "city_callao",
    "originCityName": "Callao",
    "coverageCities": [
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_huanuco",
        "name": "Huánuco"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_30_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/tamboresdelalba"
      },
      {
        "id": "soc_demo_30_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/tamboresdelalba"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_30_1",
        "providerId": "prov_demo_hora_loca_y_shows_3",
        "name": "Paquete Esencial · Hora Loca",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 2500,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Callao"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_30_2",
        "providerId": "prov_demo_hora_loca_y_shows_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 3625,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_30_1",
        "providerId": "prov_demo_hora_loca_y_shows_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 375,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_30_2",
        "providerId": "prov_demo_hora_loca_y_shows_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 525,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_papeleria_y_recuer_3",
    "businessName": "Tinta Dorada Studio",
    "categoryId": "cat_papeleria-y-recuerdos",
    "categoryName": "Papelería & Recuerdos",
    "contactPerson": "Hugo Benites",
    "phone": "+51 941202714",
    "email": "contacto.tintadoradastudio@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Papelería completa del evento: seating chart en espejo, numeradores de mesa y misales.",
    "originCityId": "city_trujillo",
    "originCityName": "Trujillo",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_chiclayo",
        "name": "Chiclayo"
      },
      {
        "id": "city_trujillo",
        "name": "Trujillo"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_50_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/tintadoradastudio"
      },
      {
        "id": "soc_demo_50_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/tintadoradastudio"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_50_1",
        "providerId": "prov_demo_papeleria_y_recuer_3",
        "name": "Paquete Esencial · Papelería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 1100,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Trujillo"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_50_2",
        "providerId": "prov_demo_papeleria_y_recuer_3",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1595,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_50_1",
        "providerId": "prov_demo_papeleria_y_recuer_3",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_50_2",
        "providerId": "prov_demo_papeleria_y_recuer_3",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_transporte_y_movil_2",
    "businessName": "Vans Ejecutivas VIP",
    "categoryId": "cat_transporte-y-movilidad",
    "categoryName": "Transporte & Movilidad",
    "contactPerson": "Óscar Medina",
    "phone": "+51 941301357",
    "email": "contacto.vansejecutivasvip@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Traslado puntual para invitados y familiares en vans Mercedes Sprinter con aire acondicionado.",
    "originCityId": "city_arequipa",
    "originCityName": "Arequipa",
    "coverageCities": [
      {
        "id": "city_arequipa",
        "name": "Arequipa"
      },
      {
        "id": "city_callao",
        "name": "Callao"
      },
      {
        "id": "city_huancavelica",
        "name": "Huancavelica"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_53_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/vansejecutivasvip"
      },
      {
        "id": "soc_demo_53_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/vansejecutivasvip"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_53_1",
        "providerId": "prov_demo_transporte_y_movil_2",
        "name": "Paquete Esencial · Transporte",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 950,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Arequipa"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_53_2",
        "providerId": "prov_demo_transporte_y_movil_2",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 1378,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_53_1",
        "providerId": "prov_demo_transporte_y_movil_2",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 250,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_53_2",
        "providerId": "prov_demo_transporte_y_movil_2",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 350,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  },
  {
    "id": "prov_demo_floristeria_y_deco_4",
    "businessName": "Verbena Estudio Floral",
    "categoryId": "cat_floristeria-y-decoracion",
    "categoryName": "Floristería & Decoración",
    "contactPerson": "Paula Salazar",
    "phone": "+51 940404071",
    "email": "contacto.verbenaestudiofloral@demo-casanovia.pe",
    "logoUrl": "",
    "description": "Decoración floral sostenible con flores locales seleccionadas y velas flotantes.",
    "originCityId": "city_piura",
    "originCityName": "Piura",
    "coverageCities": [
      {
        "id": "city_ayacucho",
        "name": "Ayacucho"
      },
      {
        "id": "city_piura",
        "name": "Piura"
      },
      {
        "id": "city_puno",
        "name": "Puno"
      }
    ],
    "socialLinks": [
      {
        "id": "soc_demo_19_1",
        "networkName": "Instagram",
        "url": "https://instagram.com/verbenaestudiofloral"
      },
      {
        "id": "soc_demo_19_2",
        "networkName": "Facebook",
        "url": "https://facebook.com/verbenaestudiofloral"
      }
    ],
    "packages": [
      {
        "id": "pkg_demo_19_1",
        "providerId": "prov_demo_floristeria_y_deco_4",
        "name": "Paquete Esencial · Floristería",
        "description": "Propuesta base ideal para ceremonias íntimas o recepciones de hasta 120 invitados.",
        "photoUrl": "",
        "price": 4100,
        "currency": "PEN",
        "includedServices": [
          "Reunión previa de planificación personalizada",
          "Equipo completo y equipamiento profesional el día del evento",
          "Cobertura garantizada en Piura"
        ],
        "conditions": "Reserva con 30% de adelanto. Saldo 15 días antes de la boda.",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "pkg_demo_19_2",
        "providerId": "prov_demo_floristeria_y_deco_4",
        "name": "Paquete Integral Premium",
        "description": "Cobertura extendida con detalles de autor, equipo ampliado y prioridad de agenda.",
        "photoUrl": "",
        "price": 5945,
        "currency": "PEN",
        "includedServices": [
          "Todo lo incluido en el Paquete Esencial",
          "Supervisión dedicada de inicio a fin de la recepción",
          "Atención preferencial para pruebas y ajustes previos",
          "Soporte logístico en ciudades de cobertura"
        ],
        "conditions": "Incluye prueba previa coordinada con los novios o wedding planner.",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "additionals": [
      {
        "id": "add_demo_19_1",
        "providerId": "prov_demo_floristeria_y_deco_4",
        "name": "Hora adicional de servicio",
        "description": "Extensión flexible durante la recepción según avance de la fiesta.",
        "price": 615,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 1,
        "isPublished": true
      },
      {
        "id": "add_demo_19_2",
        "providerId": "prov_demo_floristeria_y_deco_4",
        "name": "Traslado fuera de ciudad origen",
        "description": "Viáticos y logística para atención en otras capitales regionales.",
        "price": 861,
        "currency": "PEN",
        "photoUrl": "",
        "sortOrder": 2,
        "isPublished": true
      }
    ],
    "status": "active",
    "isPublished": true,
    "profileCompleted": true
  }
];

const normQueryText = (val: string) =>
  String(val || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export function queryTempDemoDirectory(filters: ProviderListFilters = {}): {
  success: true;
  providers: PublicProviderSummary[];
  categoryCounts: Record<string, number>;
  totalActive: number;
  pagination: PaginationInfo;
} {
  const categoryCounts: Record<string, number> = {};
  for (const p of TEMP_DEMO_PROVIDERS) {
    if (p.categoryId) categoryCounts[p.categoryId] = (categoryCounts[p.categoryId] || 0) + 1;
  }
  let list = [...TEMP_DEMO_PROVIDERS];
  if (filters.categoryId) list = list.filter((p) => p.categoryId === filters.categoryId);
  if (filters.originCityId) list = list.filter((p) => p.originCityId === filters.originCityId);
  if (filters.coverageCityId) {
    const cityRef = TEMP_DEMO_CITIES.find((c) => c.id === filters.coverageCityId);
    const cityNorm = normQueryText(cityRef?.name || filters.coverageCityId.replace(/^city_/, ''));
    list = list.filter(
      (p) =>
        p.originCityId === filters.coverageCityId ||
        (cityNorm !== '' && normQueryText(p.originCityName) === cityNorm) ||
        p.coverageCities.some(
          (c) => c.id === filters.coverageCityId || (cityNorm !== '' && normQueryText(c.name) === cityNorm),
        ),
    );
  }
  if (filters.search) {
    const tokens = normQueryText(filters.search).split(/\s+/).filter(Boolean);
    if (tokens.length > 0) {
      list = list.filter((p) => {
        const haystack = normQueryText(
          [
            p.businessName,
            p.categoryName,
            p.originCityName,
            p.coverageCities.map((c) => c.name).join(' '),
            p.description,
          ].join(' '),
        );
        return tokens.every((tk) => haystack.includes(tk));
      });
    }
  }
  const sortBy = filters.sortBy || 'business_name';
  const dir = filters.sortDir === 'DESC' ? -1 : 1;
  list.sort((a, b) => {
    if (sortBy === 'origin_city_name') return a.originCityName.localeCompare(b.originCityName) * dir;
    return a.businessName.localeCompare(b.businessName) * dir;
  });
  const page = Math.max(1, filters.page || 1);
  const limit = Math.max(1, filters.limit || 24);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const slice = list.slice((safePage - 1) * limit, safePage * limit);
  const providers: PublicProviderSummary[] = slice.map((p) => {
    const priced = p.packages.filter((pk) => pk.price !== null).sort((a, b) => (a.price || 0) - (b.price || 0));
    return {
      id: p.id,
      businessName: p.businessName,
      categoryId: p.categoryId,
      categoryName: p.categoryName,
      contactPerson: p.contactPerson,
      phone: p.phone,
      email: p.email,
      logoUrl: p.logoUrl,
      description: p.description,
      originCityId: p.originCityId,
      originCityName: p.originCityName,
      coverageCities: p.coverageCities,
      packagesCount: p.packages.length,
      additionalsCount: p.additionals.length,
      minPrice: priced[0]?.price ?? null,
      minCurrency: priced[0]?.currency || 'PEN',
    };
  });
  return {
    success: true,
    providers,
    categoryCounts,
    totalActive: TEMP_DEMO_PROVIDERS.length,
    pagination: {
      total,
      page: safePage,
      limit,
      totalPages,
    },
  };
}
