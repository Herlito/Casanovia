import { Wedding, WeddingSettings, SystemUser, Guest, TimelineMilestone, BudgetItem, WeddingTask, VendorItem, WeddingTable, TokensPaymentConfig } from '../types';

export const initialGuests: Guest[] = [];
export const initialTimeline: TimelineMilestone[] = [];
export const initialBudget: BudgetItem[] = [];

export const initialWeddingSettings: WeddingSettings = {
  eventType: 'Boda',
  coupleNames: 'Erika & Yemar',
  brideName: 'Erika',
  groomName: 'Yemar',
  weddingDate: '2026-11-28',
  weddingTime: '17:00',
  locationSummary: 'Lima, Perú',
  hasVirtualInvitation: true,
  hasReligiousCeremony: true,
  ceremonyVenue: {
    name: 'Iglesia San Francisco',
    address: 'Centro de Lima',
    time: '17:00',
    googleMapsUrl: '',
    wazeUrl: '',
    notes: ''
  },
  receptionVenue: {
    name: 'Hacienda Villa',
    address: 'Chorrillos, Lima',
    time: '19:00',
    googleMapsUrl: '',
    wazeUrl: '',
    notes: ''
  },
  additionalVenues: [],
  customGuestRoles: [],
  dressCodeStyle: 'Formal Elegante',
  dressCodeDescription: 'Traje oscuro para caballeros, vestido largo para damas.',
  suggestedColors: [],
  forbiddenColorsNote: 'Blanco reservado exclusivamente para la novia.',
  bankDetails: {
    bankName: '',
    accountHolder: '',
    clabe: '',
    accountNumber: '',
    concept: ''
  },
  showGiftRegistry: true,
  showWishesWall: true,
  giftRegistries: [],
  generalContactEmail: '',
  generalContactPhone: '',
  romanticQuote: 'Juntos para siempre.',
  rsvpDeadline: '2026-11-01',
  countryCurrency: 'PE'
};

export const initialDefaultWedding: Wedding = {
  id: '1128-erikayemar',
  slug: '1128-erikayemar',
  coupleNames: 'Erika & Yemar',
  weddingDate: '2026-11-28',
  locationSummary: 'Lima, Perú',
  status: 'planning',
  settings: initialWeddingSettings,
  guests: initialGuests,
  timeline: initialTimeline,
  budget: initialBudget,
  tasks: [],
  tables: [],
  vendors: [],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z'
};

export const initialWeddingsList: Wedding[] = [initialDefaultWedding];
export const initialJuanJuanaWedding: Wedding = initialDefaultWedding;
export const initialErikaWedding: Wedding = initialDefaultWedding;

export const INITIAL_SYSTEM_USERS: SystemUser[] = [
  {
    id: 'user-herly-lizarazo',
    username: 'Herly Lizarazo',
    clave: '00448157',
    level: 1,
    roleTitle: 'Director de Bodas & Protocolo (Nivel 1 - Super Admin)',
    isSystemDefault: true,
    assignedWeddingIds: ['1128-erikayemar'],
    createdWeddingIds: ['1128-erikayemar'],
    createdAt: '2026-01-01T00:00:00Z'
  }
];

export const generateMasterTasksForWedding = (): WeddingTask[] => [];
export const initialVendors: VendorItem[] = [];
export const initialTables: WeddingTable[] = [];
export const INITIAL_TOKENS_PAYMENT_CONFIG: Partial<TokensPaymentConfig> = {};

