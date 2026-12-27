export type ListingCategory = 'immobilier' | 'residences' | 'automobile';

export type BillingUnit = 'jour' | 'semaine' | 'mois';

export type UserRole = 'locataire' | 'proprietaire' | 'agence' | 'admin';

export type VerificationStatus = 'non_verifie' | 'en_attente' | 'verifie' | 'rejete';

export type PaymentMethod = 'Wave' | 'Orange Money' | 'MTN Money' | 'Moov Money' | 'Carte bancaire';

export type BookingStatus = 'en_attente' | 'confirmee' | 'annulee' | 'terminee';

export type ListingStatus = 'active' | 'pause' | 'suspendue';

export type ReportStatus = 'ouvert' | 'traite' | 'rejete';

export interface CityConfig {
  id: string;
  name: string;
  region: string;
  isLaunchCity: boolean;
  /** Coordonnées normalisées (%) sur la carte vectorielle Côte d'Ivoire */
  mapCiX: number;
  mapCiY: number;
  neighborhoods: string[];
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  city: string;
  verificationStatus: VerificationStatus;
  idDocType?: 'CNI' | 'Passeport' | 'RCCM';
  idDocNumber?: string;
  mandateNumber?: string;
  joinedAt: string;
  agencyPlan?: boolean;
}

export interface ListingSpecs {
  surface?: number;
  rooms?: number;
  bathrooms?: number;
  furnished?: boolean;
  capacity?: number;
  transmission?: 'Automatique' | 'Manuelle';
  fuel?: 'Essence' | 'Diesel' | 'Hybride';
  withDriver?: boolean;
  seats?: number;
  year?: number;
}

export interface Listing {
  id: string;
  title: string;
  category: ListingCategory;
  subType: string;
  city: string;
  neighborhood: string;
  priceFcfa: number;
  billingUnit: BillingUnit;
  description: string;
  images: string[];
  hasVideoTour: boolean;
  videoLabel?: string;
  amenities: string[];
  specs: ListingSpecs;
  ownerId: string;
  ownerName: string;
  ownerRole: 'proprietaire' | 'agence';
  ownerVerified: boolean;
  ownerPhone: string;
  availabilityLabel: string;
  isPremium: boolean;
  status: ListingStatus;
  /** Position normalisée (%) sur la carte Côte d'Ivoire */
  mapCiX: number;
  mapCiY: number;
  /** Position normalisée (%) sur la carte Grand Abidjan (si applicable) */
  mapAbjX?: number;
  mapAbjY?: number;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  reference: string;
  listingId: string;
  listingTitle: string;
  listingCategory: ListingCategory;
  listingCity: string;
  listingImage: string;
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  ownerId: string;
  ownerName: string;
  startDate: string;
  durationCount: number;
  billingUnit: BillingUnit;
  subtotalFcfa: number;
  serviceFeeFcfa: number;
  totalFcfa: number;
  paymentMethod: PaymentMethod;
  paymentPhone: string;
  status: BookingStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingCity: string;
  tenantId: string;
  tenantName: string;
  ownerId: string;
  ownerName: string;
  updatedAt: string;
  messages: Message[];
}

export interface Review {
  id: string;
  listingId: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface FraudReport {
  id: string;
  listingId: string;
  listingTitle: string;
  listingOwnerName: string;
  reporterName: string;
  reason: string;
  details: string;
  status: ReportStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  type: 'booking' | 'message' | 'security' | 'verification';
}

export interface AppState {
  currentUser: UserAccount;
  users: UserAccount[];
  listings: Listing[];
  bookings: Booking[];
  conversations: Conversation[];
  reviews: Review[];
  reports: FraudReport[];
  notifications: AppNotification[];
  favoriteIds: string[];
  liteMode: boolean;
}

export type ActivePage = 'home' | 'immobilier' | 'residences' | 'automobile' | 'carte' | 'espace';
