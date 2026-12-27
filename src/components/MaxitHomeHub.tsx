import { useState } from 'react';
import {
  Home,
  Building2,
  Car,
  MapPin,
  PlusCircle,
  CalendarCheck,
  MessageSquare,
  Heart,
  ShieldCheck,
  Settings,
  Search,
  ChevronRight,
  Eye,
  EyeOff,
  Bell,
} from 'lucide-react';
import { CITIES } from '../data/seed';
import type { ActivePage, Booking, Conversation, Listing, ListingCategory, UserAccount } from '../types';
import type { DashboardTab } from './DashboardView';
import { formatCategoryLabel, formatFcfa, formatShortDate, formatUnitLabel } from '../lib/format';

interface MaxitHomeHubProps {
  currentUser: UserAccount;
  listings: Listing[];
  bookings: Booking[];
  conversations: Conversation[];
  favoriteCount: number;
  unreadNotifications: number;
  openReportsCount: number;
  pendingKycCount: number;
  searchQuery: string;
  selectedCity: string;
  favoritesOnly: boolean;
  liteMode: boolean;
  onSearchQueryChange: (q: string) => void;
  onCityChange: (city: string) => void;
  onToggleFavoritesOnly: () => void;
  onToggleLiteMode: () => void;
  onNavigate: (page: ActivePage) => void;
  onOpenDashboardTab: (tab: DashboardTab) => void;
  onOpenPublish: () => void;
  onSelectListing: (listing: Listing) => void;
  onScrollToCatalog: () => void;
  onQuickCategory: (category: 'all' | ListingCategory) => void;
}

export function MaxitHomeHub({
  currentUser,
  listings,
  bookings,
  conversations,
  favoriteCount,
  unreadNotifications,
  openReportsCount,
  pendingKycCount,
  searchQuery,
  selectedCity,
  favoritesOnly,
  liteMode,
  onSearchQueryChange,
  onCityChange,
  onToggleFavoritesOnly,
  onToggleLiteMode,
  onNavigate,
  onOpenDashboardTab,
  onOpenPublish,
  onSelectListing,
  onScrollToCatalog,
  onQuickCategory,
}: MaxitHomeHubProps) {
  const [hideAmounts, setHideAmounts] = useState(false);

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmee');
  const activeBookingsCount = bookings.filter((b) => b.status !== 'annulee').length;
  const totalConfirmedFcfa = confirmedBookings.reduce((sum, b) => sum + b.totalFcfa, 0);
  const featuredListings = listings.filter((l) => l.status === 'active' && l.isPremium).slice(0, 3);
  const adminCount = openReportsCount + pendingKycCount;

  const serviceTiles = [
    {
      id: 'maisons',
      label: 'Maisons',
      icon: Home,
      iconBg: 'bg-[#FFF0E6]',
      iconColor: 'text-[#EA580C]',
      onClick: () => {
        onQuickCategory('immobilier');
        onScrollToCatalog();
      },
    },
    {
      id: 'residences',
      label: 'Résidences',
      icon: Building2,
      iconBg: 'bg-[#E8F2EE]',
      iconColor: 'text-[#0B3D2E]',
      onClick: () => {
        onQuickCategory('residences');
        onScrollToCatalog();
      },
    },
    {
      id: 'voitures',
      label: 'Voitures',
      icon: Car,
      iconBg: 'bg-[#EEF1F0]',
      iconColor: 'text-[#111C18]',
      onClick: () => {
        onQuickCategory('automobile');
        onScrollToCatalog();
      },
    },
    {
      id: 'carte',
      label: 'Carte',
      icon: MapPin,
      iconBg: 'bg-[#FFF0E6]',
      iconColor: 'text-[#EA580C]',
      onClick: () => onNavigate('carte'),
    },
    {
      id: 'publier',
      label: 'Publier',
      icon: PlusCircle,
      iconBg: 'bg-[#EA580C]',
      iconColor: 'text-white',
      onClick: onOpenPublish,
    },
    {
      id: 'reservations',
      label: 'Réservations',
      icon: CalendarCheck,
      iconBg: 'bg-[#E8F2EE]',
      iconColor: 'text-[#0B3D2E]',
      count: activeBookingsCount > 0 ? activeBookingsCount : undefined,
      onClick: () => onOpenDashboardTab('reservations'),
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      iconBg: 'bg-[#E8F2EE]',
      iconColor: 'text-[#0B3D2E]',
      count: conversations.length > 0 ? conversations.length : undefined,
      onClick: () => onOpenDashboardTab('messagerie'),
    },
    {
      id: 'favoris',
      label: 'Favoris',
      icon: Heart,
      iconBg: favoritesOnly ? 'bg-[#EA580C]' : 'bg-[#FFF0E6]',
      iconColor: favoritesOnly ? 'text-white' : 'text-[#EA580C]',
      count: favoriteCount > 0 ? favoriteCount : undefined,
      onClick: () => {
        onToggleFavoritesOnly();
        window.setTimeout(onScrollToCatalog, 50);
      },
    },
  ];

  return (
    <section className="bg-[#F5F7F6] border-b border-[#E6EBE8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* 1. Bandeau de profil personnel ultra-lisible (façon Max it) */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onOpenDashboardTab('verification')}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0B3D2E] text-white font-display font-bold text-sm sm:text-base flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#072B20] transition-colors"
              aria-label="Ouvrir mon compte"
            >
              {initials || 'IL'}
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-extrabold text-[#111C18] tracking-tight truncate">
                Bonjour, {currentUser.name.split(' ')[0]}
              </h1>
              <p className="text-xs sm:text-sm text-[#52635B] truncate tabular-nums">
                {currentUser.phone} · {currentUser.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHideAmounts((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-white border border-[#DCE4DF] text-[#111C18] flex items-center justify-center hover:border-[#0B3D2E] transition-colors cursor-pointer"
              aria-label={hideAmounts ? 'Afficher les montants' : 'Masquer les montants'}
            >
              {hideAmounts ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onOpenDashboardTab('notifications')}
              className="relative w-10 h-10 rounded-full bg-white border border-[#DCE4DF] text-[#111C18] flex items-center justify-center hover:border-[#0B3D2E] transition-colors cursor-pointer"
              aria-label="Voir les notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EA580C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 2. Double carte signature (façon Max it : Orange Money + Ma ligne) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* Carte verte : Mes locations & paiements Mobile Money */}
          <div className="bg-[#0B3D2E] text-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-white/75">
                  Mes locations sécurisées
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                  {hideAmounts ? '•••••• FCFA' : formatFcfa(totalConfirmedFcfa)}
                </p>
                <p className="text-xs text-white/75 mt-1 tabular-nums">
                  {activeBookingsCount} réservation{activeBookingsCount > 1 ? 's' : ''} en cours · Wave, Orange, MTN, Moov
                </p>
              </div>
              <ShieldCheck className="w-6 h-6 text-[#F97316] shrink-0" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenDashboardTab('reservations')}
                className="px-4 py-2 text-xs sm:text-sm font-semibold bg-white text-[#0B3D2E] hover:bg-[#F1F4F2] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Voir mes réservations
              </button>
              <button
                type="button"
                onClick={() => onOpenDashboardTab('verification')}
                className="px-4 py-2 text-xs sm:text-sm font-medium bg-white/12 text-white hover:bg-white/20 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Vérifier mon compte
              </button>
            </div>
          </div>

          {/* Carte orange : Action rapide Propriétaire / Recherche / Admin */}
          <div className="bg-[#EA580C] text-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-white/85">
                  Espace propriétaires & agences
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                  {listings.filter((l) => l.status === 'active').length} biens en ligne
                </p>
                <p className="text-xs text-white/90 mt-1">
                  Abidjan · Bouaké · Yamoussoukro & 5 autres villes
                </p>
              </div>
              <PlusCircle className="w-6 h-6 text-white shrink-0" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenPublish}
                className="px-4 py-2 text-xs sm:text-sm font-semibold bg-white text-[#EA580C] hover:bg-[#FFF7ED] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Publier une annonce
              </button>
              <button
                type="button"
                onClick={() => onOpenDashboardTab('admin')}
                className="px-4 py-2 text-xs sm:text-sm font-medium bg-black/15 text-white hover:bg-black/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
                Administration{adminCount > 0 ? ` (${adminCount})` : ''}
              </button>
            </div>
          </div>
        </div>

        {/* 3. Barre de recherche directe et très visible */}
        <div className="bg-white border border-[#DCE4DF] rounded-2xl p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-[#7B8B83] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Rechercher un logement ou véhicule"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onScrollToCatalog();
                }}
                placeholder="Chercher une maison, résidence, SUV, Cocody, Zone 4..."
                className="w-full h-11 text-sm bg-[#F7F8F7] border border-[#DCE4DF] rounded-xl pl-10 pr-4 focus:bg-white focus:border-[#0B3D2E] outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Choisir une ville"
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="w-full h-11 text-sm font-medium bg-[#F7F8F7] border border-[#DCE4DF] rounded-xl px-3.5 focus:bg-white focus:border-[#0B3D2E] outline-none cursor-pointer"
              >
                <option value="Toutes">Toute la Côte d’Ivoire</option>
                {CITIES.map((city) => (
                  <option key={city.id} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="button"
                onClick={onScrollToCatalog}
                className="w-full h-11 px-4 text-sm font-bold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-xl transition-colors cursor-pointer"
              >
                Rechercher
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['Abidjan', 'Bouaké', 'Yamoussoukro', 'San-Pedro', 'Korhogo'] as const).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    onCityChange(city);
                    onScrollToCatalog();
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCity === city
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-[#F1F4F2] text-[#34463F] hover:bg-[#E5ECE8]'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52635B] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={liteMode}
                onChange={onToggleLiteMode}
                className="accent-[#0B3D2E]"
              />
              Mode léger
            </label>
          </div>
        </div>

        {/* 4. Grille Super-App « Mes services » (accès en 1 geste) */}
        <div className="bg-white border border-[#DCE4DF] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#111C18]">
              Mes services
            </h2>
            <button
              type="button"
              onClick={onScrollToCatalog}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer whitespace-nowrap"
            >
              Tout parcourir
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {serviceTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={tile.onClick}
                  className="group flex flex-col items-center text-center py-2.5 px-1 sm:p-3 rounded-2xl hover:bg-[#F5F7F6] transition-colors cursor-pointer"
                >
                  <div
                    className={`relative w-13 h-13 sm:w-16 sm:h-16 rounded-2xl ${tile.iconBg} ${tile.iconColor} flex items-center justify-center transition-transform duration-150 ${
                      liteMode ? '' : 'group-hover:scale-105'
                    }`}
                  >
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
                    {tile.count !== undefined && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#111C18] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {tile.count}
                      </span>
                    )}
                  </div>
                  <span className="font-display text-[12px] sm:text-sm font-bold text-[#111C18] mt-2 leading-tight">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Sélection « À la une » (offres recommandées façon carrousel Max it) */}
        {featuredListings.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#111C18]">
                Offres à la une
              </h2>
              <button
                type="button"
                onClick={onScrollToCatalog}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B3D2E] hover:underline cursor-pointer"
              >
                Voir le catalogue
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredListings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="group bg-white border border-[#DCE4DF] hover:border-[#0B3D2E]/40 rounded-2xl overflow-hidden flex items-center gap-3.5 p-2.5 text-left transition-all cursor-pointer"
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 rounded-xl object-cover bg-[#EEF1F0] shrink-0"
                  />
                  <div className="min-w-0 flex-1 pr-1">
                    <p className="text-[11px] font-medium text-[#52635B] truncate">
                      {formatCategoryLabel(item.category)} · {item.city}
                    </p>
                    <p className="font-display text-sm font-bold text-[#111C18] truncate mt-0.5 group-hover:text-[#0B3D2E]">
                      {item.title}
                    </p>
                    <p className="font-display text-sm font-extrabold text-[#EA580C] tabular-nums mt-1">
                      {formatFcfa(item.priceFcfa)}
                      <span className="text-[11px] font-medium text-[#52635B]">
                        {' '}/ {formatUnitLabel(item.billingUnit)}
                      </span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 6. Dernière activité compacte */}
        {bookings.length > 0 && (
          <div className="bg-white border border-[#DCE4DF] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#52635B]">
                Dernière réservation · {bookings[0].paymentMethod} · {formatShortDate(bookings[0].startDate)}
              </p>
              <p className="font-display text-sm font-bold text-[#111C18] truncate mt-0.5">
                {bookings[0].listingTitle} —{' '}
                <span className="text-[#0B3D2E] tabular-nums">
                  {hideAmounts ? '•••••• FCFA' : formatFcfa(bookings[0].totalFcfa)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenDashboardTab('reservations')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B3D2E] bg-[#F1F4F2] hover:bg-[#E5ECE8] rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              Suivre mes locations
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
