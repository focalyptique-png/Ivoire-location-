import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, ArrowRight, Check } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ListingCard } from './components/ListingCard';
import { MapExplorer } from './components/MapExplorer';
import { ListingDetailModal } from './components/ListingDetailModal';
import { PublishModal } from './components/PublishModal';
import { DashboardView, type DashboardTab } from './components/DashboardView';
import { MaxitHomeHub } from './components/MaxitHomeHub';
import { MobileTabBar } from './components/MobileTabBar';
import { IMG_HERO_VILLA } from './data/seed';
import {
  PLATFORM_COMMISSION_RATE,
  createReference,
  formatCategoryLabel,
  formatFcfa,
} from './lib/format';
import { generateId, loadAppState, saveAppState } from './lib/store';
import type {
  ActivePage,
  AppState,
  Booking,
  Listing,
  ListingCategory,
  PaymentMethod,
  UserAccount,
  UserRole,
} from './types';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('reservations');

  // Filtres catalogue
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Toutes');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ListingCategory>('all');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [driverFilter, setDriverFilter] = useState<'all' | 'avec' | 'sans'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  // Modales et notifications éphémères
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const selectedListing = useMemo(
    () => state.listings.find((l) => l.id === selectedListingId) ?? null,
    [state.listings, selectedListingId]
  );

  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    if (page === 'immobilier' || page === 'residences' || page === 'automobile') {
      setSelectedCategory(page);
    } else if (page === 'home') {
      setSelectedCategory('all');
    }
  };

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const budgetVal = Number(maxBudget.replace(/\s/g, ''));

    return state.listings
      .filter((item) => {
        if (item.status !== 'active') return false;
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
        if (selectedCity !== 'Toutes' && item.city !== selectedCity) return false;
        if (verifiedOnly && !item.ownerVerified) return false;
        if (favoritesOnly && !state.favoriteIds.includes(item.id)) return false;
        if (Number.isFinite(budgetVal) && budgetVal > 0 && item.priceFcfa > budgetVal) return false;
        if (selectedCategory === 'automobile' && driverFilter !== 'all') {
          if (driverFilter === 'avec' && !item.specs.withDriver) return false;
          if (driverFilter === 'sans' && item.specs.withDriver) return false;
        }
        if (query) {
          const hay = `${item.title} ${item.city} ${item.neighborhood} ${item.subType} ${item.description}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceFcfa - b.priceFcfa;
        if (sortBy === 'price-desc') return b.priceFcfa - a.priceFcfa;
        if (sortBy === 'rating') return b.rating - a.rating;
        // Par défaut : annonces à la une puis vérifiées
        if (a.isPremium !== b.isPremium) return a.isPremium ? -1 : 1;
        if (a.ownerVerified !== b.ownerVerified) return a.ownerVerified ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [state.listings, state.favoriteIds, searchQuery, selectedCategory, selectedCity, verifiedOnly, favoritesOnly, maxBudget, driverFilter, sortBy]);

  const handleToggleFavorite = (listingId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(listingId);
      const nextFavs = exists
        ? prev.favoriteIds.filter((id) => id !== listingId)
        : [...prev.favoriteIds, listingId];
      return { ...prev, favoriteIds: nextFavs };
    });
  };

  const handleCreateBooking = ({
    listing,
    startDate,
    durationCount,
    paymentMethod,
    paymentPhone,
  }: {
    listing: Listing;
    startDate: string;
    durationCount: number;
    paymentMethod: PaymentMethod;
    paymentPhone: string;
  }): Booking => {
    const subtotalFcfa = listing.priceFcfa * durationCount;
    const serviceFeeFcfa = Math.round(subtotalFcfa * PLATFORM_COMMISSION_RATE);
    const booking: Booking = {
      id: generateId('bk'),
      reference: createReference('IVL'),
      listingId: listing.id,
      listingTitle: listing.title,
      listingCategory: listing.category,
      listingCity: listing.city,
      listingImage: listing.images[0] ?? IMG_HERO_VILLA,
      tenantId: state.currentUser.id,
      tenantName: state.currentUser.name,
      tenantPhone: state.currentUser.phone,
      ownerId: listing.ownerId,
      ownerName: listing.ownerName,
      startDate,
      durationCount,
      billingUnit: listing.billingUnit,
      subtotalFcfa,
      serviceFeeFcfa,
      totalFcfa: subtotalFcfa + serviceFeeFcfa,
      paymentMethod,
      paymentPhone,
      status: 'confirmee',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
      notifications: [
        {
          id: generateId('notif'),
          title: 'Réservation confirmée',
          body: `${listing.title} (${booking.reference}) — ${formatFcfa(booking.totalFcfa)} via ${paymentMethod}.`,
          createdAt: new Date().toISOString(),
          read: false,
          type: 'booking',
        },
        ...prev.notifications,
      ],
    }));

    showToast(`Réservation ${booking.reference} confirmée via ${paymentMethod}.`);
    return booking;
  };

  const handleStartConversation = (listing: Listing, initialText: string) => {
    setState((prev) => {
      const existing = prev.conversations.find(
        (c) => c.listingId === listing.id && c.tenantId === prev.currentUser.id
      );
      const newMsg = {
        id: generateId('msg'),
        senderId: prev.currentUser.id,
        senderName: prev.currentUser.name,
        text: initialText,
        createdAt: new Date().toISOString(),
      };

      const updatedConversations = existing
        ? prev.conversations.map((c) =>
            c.id === existing.id
              ? { ...c, updatedAt: newMsg.createdAt, messages: [...c.messages, newMsg] }
              : c
          )
        : [
            {
              id: generateId('conv'),
              listingId: listing.id,
              listingTitle: listing.title,
              listingCity: listing.city,
              tenantId: prev.currentUser.id,
              tenantName: prev.currentUser.name,
              ownerId: listing.ownerId,
              ownerName: listing.ownerName,
              updatedAt: newMsg.createdAt,
              messages: [newMsg],
            },
            ...prev.conversations,
          ];

      return {
        ...prev,
        conversations: updatedConversations,
        notifications: [
          {
            id: generateId('notif'),
            title: 'Message envoyé',
            body: `Votre message pour « ${listing.title} » a été transmis à ${listing.ownerName}.`,
            createdAt: new Date().toISOString(),
            read: false,
            type: 'message',
          },
          ...prev.notifications,
        ],
      };
    });

    setSelectedListingId(null);
    setDashboardTab('messagerie');
    setActivePage('espace');
    showToast('Message envoyé. Ouverture de la messagerie.');
  };

  const handleSendMessageInThread = (conversationId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              updatedAt: new Date().toISOString(),
              messages: [
                ...c.messages,
                {
                  id: generateId('msg'),
                  senderId: prev.currentUser.id,
                  senderName: prev.currentUser.name,
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : c
      ),
    }));
  };

  const handleAddReview = (listingId: string, rating: number, comment: string) => {
    setState((prev) => {
      const nextReviews = [
        {
          id: generateId('rev'),
          listingId,
          authorId: prev.currentUser.id,
          authorName: prev.currentUser.name,
          rating,
          comment,
          createdAt: new Date().toISOString(),
        },
        ...prev.reviews,
      ];
      const listingReviews = nextReviews.filter((r) => r.listingId === listingId);
      const avg =
        listingReviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, listingReviews.length);

      return {
        ...prev,
        reviews: nextReviews,
        listings: prev.listings.map((l) =>
          l.id === listingId
            ? { ...l, rating: Number(avg.toFixed(1)), reviewCount: listingReviews.length }
            : l
        ),
      };
    });
    showToast('Votre évaluation a bien été publiée.');
  };

  const handleReportListing = (listing: Listing, reason: string, details: string) => {
    setState((prev) => ({
      ...prev,
      reports: [
        {
          id: generateId('rep'),
          listingId: listing.id,
          listingTitle: listing.title,
          listingOwnerName: listing.ownerName,
          reporterName: prev.currentUser.name,
          reason,
          details,
          status: 'ouvert',
          createdAt: new Date().toISOString(),
        },
        ...prev.reports,
      ],
      notifications: [
        {
          id: generateId('notif'),
          title: 'Signalement enregistré',
          body: `L’annonce « ${listing.title} » a été transmise à la modération.`,
          createdAt: new Date().toISOString(),
          read: false,
          type: 'security',
        },
        ...prev.notifications,
      ],
    }));
    showToast('Signalement envoyé à la modération.');
  };

  const handlePublishListing = (
    payload: Omit<Listing, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'status'>
  ) => {
    const newListing: Listing = {
      ...payload,
      id: generateId('lst'),
      status: 'active',
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      listings: [newListing, ...prev.listings],
      notifications: [
        {
          id: generateId('notif'),
          title: 'Nouvelle annonce publiée',
          body: `« ${newListing.title} » est en ligne dans la ville de ${newListing.city}.`,
          createdAt: new Date().toISOString(),
          read: false,
          type: 'verification',
        },
        ...prev.notifications,
      ],
    }));
    showToast('Votre annonce est en ligne.');
  };

  const handleSwitchRole = (role: UserRole) => {
    setState((prev) => {
      const nextUser: UserAccount =
        role === 'agence'
          ? prev.users.find((u) => u.id === 'owner-lagune') ?? { ...prev.currentUser, role }
          : role === 'proprietaire'
          ? prev.users.find((u) => u.id === 'owner-diabate') ?? { ...prev.currentUser, role }
          : role === 'admin'
          ? {
              ...prev.currentUser,
              id: 'admin-ivoire',
              name: 'Équipe Modération CI',
              role: 'admin',
              verificationStatus: 'verifie',
            }
          : prev.users.find((u) => u.id === 'user-locataire-1') ?? { ...prev.currentUser, role };
      return { ...prev, currentUser: nextUser };
    });
  };

  const handleUpdateProfile = (patch: Partial<UserAccount>) => {
    setState((prev) => {
      const updatedUser = { ...prev.currentUser, ...patch };
      const exists = prev.users.some((u) => u.id === updatedUser.id);
      const nextUsers = exists
        ? prev.users.map((u) => (u.id === updatedUser.id ? updatedUser : u))
        : [updatedUser, ...prev.users];
      return { ...prev, currentUser: updatedUser, users: nextUsers };
    });
    showToast('Profil et justificatifs enregistrés.');
  };

  const handleAdminVerifyUser = (userId: string, approved: boolean) => {
    setState((prev) => {
      const targetUser = prev.users.find((u) => u.id === userId);
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? { ...u, verificationStatus: approved ? 'verifie' : 'rejete' }
            : u
        ),
        listings: prev.listings.map((l) =>
          l.ownerId === userId ? { ...l, ownerVerified: approved } : l
        ),
        notifications: [
          {
            id: generateId('notif'),
            title: approved ? 'Propriétaire vérifié' : 'Dossier refusé',
            body: `Le compte de ${targetUser?.name ?? 'utilisateur'} a été ${
              approved ? 'validé' : 'refusé'
            } par la modération.`,
            createdAt: new Date().toISOString(),
            read: false,
            type: 'verification',
          },
          ...prev.notifications,
        ],
      };
    });
    showToast(approved ? 'Identité validée et annonces certifiées.' : 'Dossier refusé.');
  };

  const handleAdminResolveReport = (reportId: string, action: 'suspendre' | 'rejeter') => {
    setState((prev) => {
      const report = prev.reports.find((r) => r.id === reportId);
      return {
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId
            ? { ...r, status: action === 'suspendre' ? 'traite' : 'rejete' }
            : r
        ),
        listings:
          action === 'suspendre' && report
            ? prev.listings.map((l) =>
                l.id === report.listingId ? { ...l, status: 'suspendue' } : l
              )
            : prev.listings,
      };
    });
    showToast(action === 'suspendre' ? 'Annonce suspendue par sécurité.' : 'Signalement classé.');
  };

  const handleSelectCityFromFooter = (city: string) => {
    setSelectedCity(city);
    setSelectedCategory('all');
    setActivePage('home');
    window.setTimeout(() => {
      document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const openDashboardTab = (tab: DashboardTab) => {
    setDashboardTab(tab);
    setActivePage('espace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToCatalog = () => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCity('Toutes');
    setMaxBudget('');
    setVerifiedOnly(false);
    setFavoritesOnly(false);
    setDriverFilter('all');
    if (activePage === 'home') setSelectedCategory('all');
  };

  const isCatalogPage =
    activePage === 'immobilier' || activePage === 'residences' || activePage === 'automobile';

  const catalogHeading =
    activePage === 'immobilier'
      ? 'Location immobilière'
      : activePage === 'residences'
      ? 'Résidences meublées & séjours'
      : activePage === 'automobile'
      ? 'Location de véhicules'
      : 'Annonces disponibles en Côte d’Ivoire';

  const catalogSubtitle =
    activePage === 'immobilier'
      ? 'Maisons, villas, studios et appartements à louer au mois ou à la semaine avec propriétaires identifiés.'
      : activePage === 'residences'
      ? 'Résidences haut standing, hébergements pour vacances et séjours professionnels prêts à vivre.'
      : activePage === 'automobile'
      ? 'Voitures personnelles, berlines, 4x4 et véhicules de luxe disponibles avec ou sans chauffeur.'
      : 'Recherchez et filtrez les biens vérifiés à Abidjan, Bouaké, Yamoussoukro et dans toutes les régions.';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111C18] pb-14 md:pb-0">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenPublish={() => setPublishOpen(true)}
        unreadNotifications={unreadNotifications}
      />

      {/* Toast discret de confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0B3D2E] text-white text-sm font-medium px-4 py-3 rounded-lg shadow-lg flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[#F97316] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1">
        {activePage === 'carte' ? (
          <MapExplorer
            listings={state.listings}
            onSelectListing={(listing) => setSelectedListingId(listing.id)}
            selectedCityFilter={selectedCity}
            onCityFilterChange={setSelectedCity}
          />
        ) : activePage === 'espace' ? (
          <DashboardView
            initialTab={dashboardTab}
            currentUser={state.currentUser}
            users={state.users}
            listings={state.listings}
            bookings={state.bookings}
            conversations={state.conversations}
            reports={state.reports}
            notifications={state.notifications}
            onSwitchRole={handleSwitchRole}
            onUpdateProfile={handleUpdateProfile}
            onOpenPublish={() => setPublishOpen(true)}
            onCancelBooking={(id) => {
              setState((prev) => ({
                ...prev,
                bookings: prev.bookings.map((b) =>
                  b.id === id ? { ...b, status: 'annulee' } : b
                ),
              }));
              showToast('Réservation annulée.');
            }}
            onConfirmBooking={(id) => {
              setState((prev) => ({
                ...prev,
                bookings: prev.bookings.map((b) =>
                  b.id === id ? { ...b, status: 'confirmee' } : b
                ),
              }));
              showToast('Réservation confirmée.');
            }}
            onSendMessage={handleSendMessageInThread}
            onToggleListingStatus={(id, nextStatus) => {
              setState((prev) => ({
                ...prev,
                listings: prev.listings.map((l) =>
                  l.id === id ? { ...l, status: nextStatus } : l
                ),
              }));
              showToast(nextStatus === 'active' ? 'Annonce réactivée.' : 'Annonce mise en pause.');
            }}
            onToggleListingPremium={(id) => {
              setState((prev) => ({
                ...prev,
                listings: prev.listings.map((l) =>
                  l.id === id ? { ...l, isPremium: !l.isPremium } : l
                ),
              }));
              showToast('Visibilité de l’annonce mise à jour.');
            }}
            onDeleteListing={(id) => {
              setState((prev) => ({
                ...prev,
                listings: prev.listings.filter((l) => l.id !== id),
              }));
              showToast('Annonce supprimée.');
            }}
            onMarkAllNotificationsRead={() => {
              setState((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) => ({ ...n, read: true })),
              }));
            }}
            onAdminVerifyUser={handleAdminVerifyUser}
            onAdminResolveReport={handleAdminResolveReport}
            onSelectListing={(listing) => setSelectedListingId(listing.id)}
          />
        ) : (
          <>
            {/* Accueil super-app façon Max it d'Orange (uniquement sur l'accueil) */}
            {!isCatalogPage && (
              <MaxitHomeHub
                currentUser={state.currentUser}
                listings={state.listings}
                bookings={state.bookings}
                conversations={state.conversations}
                favoriteCount={state.favoriteIds.length}
                unreadNotifications={unreadNotifications}
                openReportsCount={state.reports.filter((r) => r.status === 'ouvert').length}
                pendingKycCount={state.users.filter((u) => u.verificationStatus === 'en_attente').length}
                searchQuery={searchQuery}
                selectedCity={selectedCity}
                favoritesOnly={favoritesOnly}
                liteMode={state.liteMode}
                onSearchQueryChange={setSearchQuery}
                onCityChange={setSelectedCity}
                onToggleFavoritesOnly={() => {
                  setFavoritesOnly((prev) => !prev);
                }}
                onToggleLiteMode={() =>
                  setState((prev) => ({ ...prev, liteMode: !prev.liteMode }))
                }
                onNavigate={handleNavigate}
                onOpenDashboardTab={openDashboardTab}
                onOpenPublish={() => setPublishOpen(true)}
                onSelectListing={(item) => setSelectedListingId(item.id)}
                onScrollToCatalog={scrollToCatalog}
                onQuickCategory={(cat) => setSelectedCategory(cat)}
              />
            )}

            {/* Catalogue filtrable */}
            <section id="catalogue" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6EBE8]">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111C18]">
                    {favoritesOnly ? 'Vos annonces sauvegardées' : catalogHeading}
                  </h2>
                  <p className="text-sm text-[#52635B] mt-1.5 max-w-2xl">
                    {catalogSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-[#52635B] tabular-nums whitespace-nowrap">
                    {filteredListings.length} résultat{filteredListings.length > 1 ? 's' : ''}
                  </span>
                  <select
                    aria-label="Trier les annonces"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')
                    }
                    className="text-xs sm:text-sm font-medium bg-white border border-[#D7E0DB] rounded-lg px-3 py-2 cursor-pointer"
                  >
                    <option value="featured">Pertinence & vérifiés</option>
                    <option value="price-asc">Prix croissant</option>
                    <option value="price-desc">Prix décroissant</option>
                    <option value="rating">Meilleures notes</option>
                  </select>
                </div>
              </div>

              {/* Onglets rapides de catégorie (directement accessibles) */}
              {!isCatalogPage && (
                <div className="flex flex-wrap items-center gap-2 pt-5">
                  {([
                    { id: 'all', label: 'Tout voir' },
                    { id: 'immobilier', label: 'Maisons & appartements' },
                    { id: 'residences', label: 'Résidences meublées' },
                    { id: 'automobile', label: 'Voitures & 4x4' },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedCategory(tab.id)}
                      className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        selectedCategory === tab.id
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-[#F1F4F2] text-[#0B3D2E] hover:bg-[#E5ECE8]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Barre de filtres interactifs */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div className="flex flex-wrap items-center gap-2">
                  {(['Toutes', 'Abidjan', 'Bouaké', 'Yamoussoukro', 'San-Pedro', 'Korhogo'] as const).map(
                    (city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          selectedCity === city
                            ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                            : 'bg-white text-[#52635B] border-[#D7E0DB] hover:border-[#0B3D2E] hover:text-[#0B3D2E]'
                        }`}
                      >
                        {city === 'Toutes' ? 'Toutes villes' : city}
                      </button>
                    )
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {selectedCategory === 'automobile' && (
                    <select
                      aria-label="Option chauffeur"
                      value={driverFilter}
                      onChange={(e) => setDriverFilter(e.target.value as 'all' | 'avec' | 'sans')}
                      className="text-xs font-medium bg-white border border-[#D7E0DB] rounded-lg px-3 py-2 cursor-pointer"
                    >
                      <option value="all">Avec ou sans chauffeur</option>
                      <option value="avec">Avec chauffeur</option>
                      <option value="sans">Sans chauffeur</option>
                    </select>
                  )}

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B3D2E] cursor-pointer select-none whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={(e) => setVerifiedOnly(e.target.checked)}
                      className="accent-[#0B3D2E]"
                    />
                    Vérifiés uniquement
                  </label>

                  {(searchQuery || selectedCity !== 'Toutes' || maxBudget || verifiedOnly || favoritesOnly || driverFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs font-semibold text-[#EA580C] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>

              {/* Grille uniforme 3 colonnes */}
              {filteredListings.length === 0 ? (
                <div className="bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-12 text-center space-y-3 mt-2">
                  <p className="font-display text-lg font-bold text-[#111C18]">
                    Aucune annonce ne correspond à ces critères
                  </p>
                  <p className="text-sm text-[#52635B]">
                    Élargissez la ville, le budget ou la rubrique{' '}
                    {selectedCategory !== 'all' ? formatCategoryLabel(selectedCategory) : ''}.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-lg cursor-pointer"
                  >
                    Afficher toutes les annonces
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
                  {filteredListings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isFavorite={state.favoriteIds.includes(listing.id)}
                      liteMode={state.liteMode}
                      onSelect={(item) => setSelectedListingId(item.id)}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Section Confiance & Lutte anti-arnaques (accueil uniquement) */}
            {!isCatalogPage && (
              <section className="border-t border-[#E6EBE8] bg-[#F7F8F7]">
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    <div className="lg:col-span-5 space-y-3">
                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3D2E]">
                        <ShieldCheck className="w-5 h-5" />
                        Engagement confiance
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111C18] balance-text">
                        Pensé pour éliminer les arnaques et les déplacements inutiles.
                      </h2>
                      <p className="text-sm sm:text-base text-[#4A5A53] leading-relaxed">
                        Notre priorité au lancement sur Abidjan, Bouaké et Yamoussoukro est la fiabilité des annonces avant l’ouverture progressive aux autres villes.
                      </p>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDashboardTab('verification');
                            handleNavigate('espace');
                          }}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer"
                        >
                          Vérifier mon compte propriétaire
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111C18]">
                          01. Identité & mandats contrôlés
                        </h3>
                        <p className="text-sm text-[#52635B] mt-1.5 leading-relaxed">
                          Chaque propriétaire ou agence soumet sa CNI, son passeport ou son RCCM et son justificatif de mandat avant certification.
                        </p>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111C18]">
                          02. Paiements locaux transparents
                        </h3>
                        <p className="text-sm text-[#52635B] mt-1.5 leading-relaxed">
                          Réservez en FCFA via Wave, Orange Money, MTN Money, Moov Money ou carte bancaire avec détail clair de la commission.
                        </p>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111C18]">
                          03. Messagerie & visite directe
                        </h3>
                        <p className="text-sm text-[#52635B] mt-1.5 leading-relaxed">
                          Échangez directement avec le bailleur pour planifier la visite et confirmer les conditions sans multiplication d’intermédiaires.
                        </p>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111C18]">
                          04. Signalement & modération active
                        </h3>
                        <p className="text-sm text-[#52635B] mt-1.5 leading-relaxed">
                          Tout utilisateur peut signaler une annonce suspecte. L’équipe de modération peut la suspendre immédiatement depuis son tableau de bord.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCity={handleSelectCityFromFooter}
        onOpenPublish={() => setPublishOpen(true)}
      />

      <MobileTabBar
        activePage={activePage}
        activeTab={dashboardTab}
        unreadNotifications={unreadNotifications}
        onNavigate={handleNavigate}
        onOpenDashboardTab={openDashboardTab}
        onOpenPublish={() => setPublishOpen(true)}
      />

      {/* Modale Fiche Détaillée */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          reviews={state.reviews.filter((r) => r.listingId === selectedListing.id)}
          currentUser={state.currentUser}
          isFavorite={state.favoriteIds.includes(selectedListing.id)}
          onClose={() => setSelectedListingId(null)}
          onToggleFavorite={handleToggleFavorite}
          onCreateBooking={handleCreateBooking}
          onStartConversation={handleStartConversation}
          onAddReview={handleAddReview}
          onReportListing={handleReportListing}
        />
      )}

      {/* Modale Publication d'annonce */}
      {publishOpen && (
        <PublishModal
          currentUser={state.currentUser}
          onClose={() => setPublishOpen(false)}
          onPublish={handlePublishListing}
        />
      )}
    </div>
  );
}
