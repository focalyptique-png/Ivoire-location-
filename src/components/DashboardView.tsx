import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Send,
  Trash2,
  PauseCircle,
  PlayCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { CITIES, REVENUE_MODEL } from '../data/seed';
import type {
  AppNotification,
  Booking,
  Conversation,
  FraudReport,
  Listing,
  UserAccount,
  UserRole,
} from '../types';
import {
  formatCategoryLabel,
  formatFcfa,
  formatShortDate,
  formatTime,
  formatUnitLabel,
  formatVerificationLabel,
} from '../lib/format';

export type DashboardTab =
  | 'reservations'
  | 'messagerie'
  | 'annonces'
  | 'verification'
  | 'notifications'
  | 'admin';

interface DashboardViewProps {
  initialTab?: DashboardTab;
  currentUser: UserAccount;
  users: UserAccount[];
  listings: Listing[];
  bookings: Booking[];
  conversations: Conversation[];
  reports: FraudReport[];
  notifications: AppNotification[];
  onSwitchRole: (role: UserRole) => void;
  onUpdateProfile: (patch: Partial<UserAccount>) => void;
  onOpenPublish: () => void;
  onCancelBooking: (bookingId: string) => void;
  onConfirmBooking: (bookingId: string) => void;
  onSendMessage: (conversationId: string, text: string) => void;
  onToggleListingStatus: (listingId: string, nextStatus: 'active' | 'pause' | 'suspendue') => void;
  onToggleListingPremium: (listingId: string) => void;
  onDeleteListing: (listingId: string) => void;
  onMarkAllNotificationsRead: () => void;
  onAdminVerifyUser: (userId: string, approved: boolean) => void;
  onAdminResolveReport: (reportId: string, action: 'suspendre' | 'rejeter') => void;
  onSelectListing: (listing: Listing) => void;
}

const ROLE_OPTIONS: { id: UserRole; label: string }[] = [
  { id: 'locataire', label: 'Locataire' },
  { id: 'proprietaire', label: 'Propriétaire' },
  { id: 'agence', label: 'Agence' },
  { id: 'admin', label: 'Administrateur' },
];

export function DashboardView({
  initialTab = 'reservations',
  currentUser,
  users,
  listings,
  bookings,
  conversations,
  reports,
  notifications,
  onSwitchRole,
  onUpdateProfile,
  onOpenPublish,
  onCancelBooking,
  onConfirmBooking,
  onSendMessage,
  onToggleListingStatus,
  onToggleListingPremium,
  onDeleteListing,
  onMarkAllNotificationsRead,
  onAdminVerifyUser,
  onAdminResolveReport,
  onSelectListing,
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id ?? '');
  const [chatDraft, setChatDraft] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Formulaire Profil & Vérification KYC
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profilePhone, setProfilePhone] = useState(currentUser.phone);
  const [profileCity, setProfileCity] = useState(currentUser.city);
  const [docType, setDocType] = useState<'CNI' | 'Passeport' | 'RCCM'>(currentUser.idDocType ?? 'CNI');
  const [docNumber, setDocNumber] = useState(currentUser.idDocNumber ?? '');
  const [mandateNumber, setMandateNumber] = useState(currentUser.mandateNumber ?? '');
  const [kycSaved, setKycSaved] = useState(false);

  const activeConv = useMemo(() => {
    return conversations.find((c) => c.id === selectedConvId) ?? conversations[0] ?? null;
  }, [conversations, selectedConvId]);

  const userListings = useMemo(() => {
    if (currentUser.role === 'admin') return listings;
    return listings.filter((l) => l.ownerId === currentUser.id || l.ownerName === currentUser.name);
  }, [listings, currentUser]);

  const pendingUsers = useMemo(
    () => users.filter((u) => u.verificationStatus === 'en_attente'),
    [users]
  );

  const openReports = useMemo(
    () => reports.filter((r) => r.status === 'ouvert'),
    [reports]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const confirmedVolume = useMemo(
    () => bookings.filter((b) => b.status === 'confirmee').reduce((sum, b) => sum + b.totalFcfa, 0),
    [bookings]
  );

  const estimatedMonthlyRevenue = useMemo(
    () => REVENUE_MODEL.reduce((sum, s) => sum + s.estimatedMonthlyFcfa, 0),
    []
  );

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !chatDraft.trim()) return;
    onSendMessage(activeConv.id, chatDraft.trim());
    setChatDraft('');
  };

  const handleKycSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: profileName.trim() || currentUser.name,
      phone: profilePhone.trim() || currentUser.phone,
      city: profileCity,
      idDocType: docType,
      idDocNumber: docNumber.trim(),
      mandateNumber: mandateNumber.trim(),
      verificationStatus: docNumber.trim() ? 'en_attente' : currentUser.verificationStatus,
    });
    setKycSaved(true);
    setTimeout(() => setKycSaved(false), 3000);
  };

  const tabs: { id: DashboardTab; label: string; count?: number }[] = [
    { id: 'reservations', label: 'Réservations', count: bookings.length },
    { id: 'messagerie', label: 'Messagerie', count: conversations.length },
    { id: 'annonces', label: 'Annonces', count: userListings.length },
    { id: 'verification', label: 'Compte & KYC' },
    { id: 'notifications', label: 'Notifications', count: unreadCount > 0 ? unreadCount : undefined },
    { id: 'admin', label: 'Administration', count: openReports.length + pendingUsers.length > 0 ? openReports.length + pendingUsers.length : undefined },
  ];

  const getBookingStatusLabel = (status: Booking['status']) => {
    switch (status) {
      case 'confirmee':
        return { label: 'Confirmée', cls: 'text-[#0B3D2E]' };
      case 'en_attente':
        return { label: 'En attente', cls: 'text-[#B45309]' };
      case 'annulee':
        return { label: 'Annulée', cls: 'text-[#B91C1C]' };
      default:
        return { label: 'Terminée', cls: 'text-[#52635B]' };
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      {/* En-tête Espace utilisateur + sélecteur de profil */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E6EBE8]">
        <div>
          <p className="text-xs font-medium text-[#52635B] mb-1">
            {currentUser.city} · {formatVerificationLabel(currentUser.verificationStatus)}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111C18]">
            Bonjour, {currentUser.name}
          </h1>
          <p className="text-sm text-[#52635B] mt-1.5">
            Gérez vos réservations, vos échanges directs, la vérification d’identité et la modération de la plateforme.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-[#F1F4F2] rounded-lg">
            {ROLE_OPTIONS.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  onSwitchRole(role.id);
                  if (role.id === 'admin') setActiveTab('admin');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  currentUser.role === role.id
                    ? 'bg-white text-[#0B3D2E] shadow-xs'
                    : 'text-[#52635B] hover:text-[#0B3D2E]'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenPublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Publier
          </button>
        </div>
      </div>

      {/* Onglets de navigation */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-[#E6EBE8] mb-8">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-[#0B3D2E] font-semibold' : 'text-[#52635B] hover:text-[#0B3D2E]'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 text-xs tabular-nums text-[#EA580C] font-semibold">
                  {tab.count}
                </span>
              )}
              {isActive && <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#EA580C]" />}
            </button>
          );
        })}
      </div>

      {/* Contenu de l'onglet Réservations */}
      {activeTab === 'reservations' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-10 text-center">
              <p className="font-display text-base font-semibold text-[#111C18]">
                Aucune réservation enregistrée
              </p>
              <p className="text-sm text-[#52635B] mt-1">
                Parcourez le catalogue pour effectuer votre première demande sécurisée en FCFA.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E6EBE8] border-y border-[#E6EBE8]">
              {bookings.map((bk) => {
                const st = getBookingStatusLabel(bk.status);
                return (
                  <div
                    key={bk.id}
                    className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <img
                        src={bk.listingImage}
                        alt={bk.listingTitle}
                        referrerPolicy="no-referrer"
                        className="w-20 h-16 rounded-lg object-cover bg-[#F1F4F2] shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs text-[#52635B] tabular-nums">
                          {bk.reference} · {bk.listingCity} · {formatCategoryLabel(bk.listingCategory)}
                        </p>
                        <h3 className="font-display text-base font-semibold text-[#111C18] truncate">
                          {bk.listingTitle}
                        </h3>
                        <p className="text-xs text-[#52635B]">
                          Début {formatShortDate(bk.startDate)} · {bk.durationCount}{' '}
                          {formatUnitLabel(bk.billingUnit, bk.durationCount > 1)} · {bk.paymentMethod}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-5 shrink-0">
                      <div className="text-left md:text-right">
                        <p className="font-display text-base font-bold text-[#0B3D2E] tabular-nums">
                          {formatFcfa(bk.totalFcfa)}
                        </p>
                        <p className={`text-xs font-semibold ${st.cls}`}>{st.label}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {bk.status === 'en_attente' && (
                          <button
                            type="button"
                            onClick={() => onConfirmBooking(bk.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-lg cursor-pointer"
                          >
                            Confirmer
                          </button>
                        )}
                        {bk.status !== 'annulee' && (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(bk.id)}
                            className="px-3 py-1.5 text-xs font-medium text-[#9A3412] border border-[#FED7AA] hover:bg-[#FFF7ED] rounded-lg cursor-pointer"
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Contenu de l'onglet Messagerie */}
      {activeTab === 'messagerie' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E6EBE8] rounded-xl overflow-hidden bg-white min-h-[460px]">
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E6EBE8] divide-y divide-[#EDF1EE] max-h-[460px] overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-sm text-[#52635B]">
                Aucune conversation en cours.
              </div>
            ) : (
              conversations.map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                const isSelected = activeConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#0B3D2E]/5' : 'hover:bg-[#F7F8F7]'
                    }`}
                  >
                    <p className="text-xs text-[#52635B] truncate mb-0.5">
                      {conv.listingCity} · {conv.ownerName}
                    </p>
                    <p className="font-display text-sm font-semibold text-[#111C18] truncate">
                      {conv.listingTitle}
                    </p>
                    {lastMsg && (
                      <p className="text-xs text-[#52635B] truncate mt-1">{lastMsg.text}</p>
                    )}
                  </button>
                );
              })
            )}
          </aside>

          <div className="lg:col-span-8 flex flex-col">
            {activeConv ? (
              <>
                <div className="px-5 py-4 border-b border-[#E6EBE8]">
                  <h3 className="font-display text-sm font-bold text-[#111C18]">
                    {activeConv.listingTitle}
                  </h3>
                  <p className="text-xs text-[#52635B]">
                    Échange direct entre {activeConv.tenantName} et {activeConv.ownerName}
                  </p>
                </div>

                <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[340px]">
                  {activeConv.messages.map((msg) => {
                    const isMine = msg.senderId === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-[#0B3D2E] text-white'
                              : 'bg-[#F1F4F2] text-[#111C18]'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[11px] text-[#7B8B83] mt-1 tabular-nums">
                          {msg.senderName} · {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleChatSubmit}
                  className="p-4 border-t border-[#E6EBE8] flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder="Écrire votre message..."
                    className="flex-1 text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5 focus:border-[#0B3D2E] outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Envoyer
                  </button>
                </form>
              </>
            ) : (
              <div className="p-10 text-center text-sm text-[#52635B] my-auto">
                Sélectionnez un échange ou contactez un propriétaire depuis une fiche d’annonce.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contenu de l'onglet Mes annonces */}
      {activeTab === 'annonces' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#52635B]">
              {userListings.length} annonce{userListings.length > 1 ? 's' : ''} gérée{userListings.length > 1 ? 's' : ''}
            </p>
            <button
              type="button"
              onClick={onOpenPublish}
              className="text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer"
            >
              + Ajouter une annonce
            </button>
          </div>

          {userListings.length === 0 ? (
            <div className="bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-base font-semibold text-[#111C18]">
                Vous n’avez pas encore publié d’annonce sous ce profil
              </p>
              <p className="text-sm text-[#52635B]">
                Publiez un bien immobilier, une résidence ou un véhicule, ou passez sur le profil « Agence » ou « Administrateur ».
              </p>
              <button
                type="button"
                onClick={onOpenPublish}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
              >
                Publier mon premier bien
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E6EBE8] rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F7F8F7] text-xs font-semibold text-[#52635B] border-b border-[#E6EBE8]">
                  <tr>
                    <th className="py-3 px-4">Bien</th>
                    <th className="py-3 px-4">Ville</th>
                    <th className="py-3 px-4">Tarif</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1EE]">
                  {userListings.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F7F8F7]/60">
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => onSelectListing(item)}
                          className="font-semibold text-[#111C18] hover:text-[#0B3D2E] text-left cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <p className="text-xs text-[#52635B]">
                          {formatCategoryLabel(item.category)} {item.isPremium ? '· Premium' : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#52635B] whitespace-nowrap">{item.city}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#0B3D2E] tabular-nums whitespace-nowrap">
                        {formatFcfa(item.priceFcfa)} / {formatUnitLabel(item.billingUnit)}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                        {item.status === 'active'
                          ? 'Active'
                          : item.status === 'pause'
                          ? 'En pause'
                          : 'Suspendue'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleListingPremium(item.id)}
                            className="px-2.5 py-1.5 text-xs font-medium border border-[#D7E0DB] rounded-md text-[#0B3D2E] hover:border-[#0B3D2E] whitespace-nowrap cursor-pointer"
                          >
                            {item.isPremium ? 'Retirer une' : 'Mettre à la une'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleListingStatus(item.id, item.status === 'active' ? 'pause' : 'active')
                            }
                            className="p-1.5 text-[#52635B] hover:text-[#0B3D2E] cursor-pointer"
                            aria-label={item.status === 'active' ? 'Mettre en pause' : 'Réactiver'}
                          >
                            {item.status === 'active' ? (
                              <PauseCircle className="w-4 h-4" />
                            ) : (
                              <PlayCircle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteListing(item.id)}
                            className="p-1.5 text-[#9A3412] hover:text-[#7C2D12] cursor-pointer"
                            aria-label="Supprimer l'annonce"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Contenu de l'onglet Compte & Vérification */}
      {activeTab === 'verification' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleKycSubmit} className="lg:col-span-7 space-y-5 bg-white border border-[#E6EBE8] rounded-xl p-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#111C18]">
                Identité & justificatifs de propriété
              </h2>
              <p className="text-sm text-[#52635B] mt-1">
                Renseignez votre numéro de téléphone ivoirien et vos références de pièce d’identité ou mandat pour obtenir le statut vérifié.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="kyc-name" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Nom complet / Raison sociale
                </label>
                <input
                  id="kyc-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="kyc-phone" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Téléphone (+225)
                </label>
                <input
                  id="kyc-phone"
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="kyc-city" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Ville principale
                </label>
                <select
                  id="kyc-city"
                  value={profileCity}
                  onChange={(e) => setProfileCity(e.target.value)}
                  className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2.5"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="kyc-doctype" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Type de justificatif
                </label>
                <select
                  id="kyc-doctype"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as 'CNI' | 'Passeport' | 'RCCM')}
                  className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2.5"
                >
                  <option value="CNI">Carte Nationale d’Identité (CNI)</option>
                  <option value="Passeport">Passeport</option>
                  <option value="RCCM">Registre de commerce (RCCM)</option>
                </select>
              </div>
              <div>
                <label htmlFor="kyc-docnum" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Numéro de pièce
                </label>
                <input
                  id="kyc-docnum"
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  placeholder="Ex : CI-004982311"
                  className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="kyc-mandate" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Référence titre / mandat (optionnel)
                </label>
                <input
                  id="kyc-mandate"
                  type="text"
                  value={mandateNumber}
                  onChange={(e) => setMandateNumber(e.target.value)}
                  placeholder="Ex : MDT-2026-042"
                  className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5 tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-lg cursor-pointer"
              >
                Enregistrer et soumettre
              </button>
              {kycSaved && (
                <span className="text-xs font-semibold text-[#0B3D2E]">
                  Profil mis à jour.
                </span>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#0B3D2E]">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="font-display text-base font-bold">
                  Statut : {formatVerificationLabel(currentUser.verificationStatus)}
                </h3>
              </div>
              <p className="text-sm text-[#52635B] leading-relaxed">
                La confiance est au cœur d’IVOIRE LOCATION. Les dossiers soumis sont examinés dans l’onglet Administration afin de limiter fortement les fausses annonces et les demandes d’avances frauduleuses.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Contenu de l'onglet Notifications */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#52635B]">
              {unreadCount} notification{unreadCount > 1 ? 's' : ''} non lue{unreadCount > 1 ? 's' : ''}
            </p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllNotificationsRead}
                className="text-xs font-semibold text-[#0B3D2E] hover:underline cursor-pointer"
              >
                Tout marquer comme lu
              </button>
            )}
          </div>

          <div className="divide-y divide-[#E6EBE8] border-y border-[#E6EBE8]">
            {notifications.map((notif) => (
              <div key={notif.id} className={`py-4 flex items-start justify-between gap-4 ${notif.read ? 'opacity-75' : ''}`}>
                <div>
                  <p className="text-sm font-semibold text-[#111C18]">
                    {notif.title} {!notif.read && <span className="text-[#EA580C] ml-1 text-xs">· Nouveau</span>}
                  </p>
                  <p className="text-sm text-[#52635B] mt-0.5">{notif.body}</p>
                </div>
                <span className="text-xs text-[#7B8B83] whitespace-nowrap shrink-0 tabular-nums">
                  {formatShortDate(notif.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contenu de l'onglet Administration */}
      {activeTab === 'admin' && (
        <div className="space-y-10">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E6EBE8] rounded-xl p-5">
              <p className="text-xs text-[#52635B]">Annonces actives</p>
              <p className="font-display text-2xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
                {listings.filter((l) => l.status === 'active').length}
              </p>
            </div>
            <div className="bg-white border border-[#E6EBE8] rounded-xl p-5">
              <p className="text-xs text-[#52635B]">Comptes enregistrés</p>
              <p className="font-display text-2xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
                {users.length}
              </p>
            </div>
            <div className="bg-white border border-[#E6EBE8] rounded-xl p-5">
              <p className="text-xs text-[#52635B]">Volume confirmé</p>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
                {formatFcfa(confirmedVolume)}
              </p>
            </div>
            <div className="bg-white border border-[#E6EBE8] rounded-xl p-5">
              <p className="text-xs text-[#52635B]">Signalements ouverts</p>
              <p className="font-display text-2xl font-extrabold text-[#EA580C] mt-1 tabular-nums">
                {openReports.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* File KYC propriétaires */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111C18]">
                Vérification des propriétaires ({pendingUsers.length})
              </h2>
              {pendingUsers.length === 0 ? (
                <p className="text-sm text-[#52635B] bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-5">
                  Tous les dossiers d’identité ont été traités.
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingUsers.map((u) => (
                    <div key={u.id} className="bg-white border border-[#E6EBE8] rounded-xl p-4 space-y-3">
                      <div>
                        <p className="font-display text-sm font-bold text-[#111C18]">
                          {u.name} · {u.city}
                        </p>
                        <p className="text-xs text-[#52635B] tabular-nums mt-0.5">
                          {u.idDocType ?? 'CNI'} : {u.idDocNumber ?? 'Non renseigné'}
                          {u.mandateNumber ? ` · Mandat : ${u.mandateNumber}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAdminVerifyUser(u.id, true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-lg cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Valider le dossier
                        </button>
                        <button
                          type="button"
                          onClick={() => onAdminVerifyUser(u.id, false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#9A3412] border border-[#FED7AA] hover:bg-[#FFF7ED] rounded-lg cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Refuser
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modération signalements anti-fraude */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111C18]">
                Signalements d’annonces suspectes ({reports.length})
              </h2>
              {reports.length === 0 ? (
                <p className="text-sm text-[#52635B] bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-5">
                  Aucun signalement en cours.
                </p>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div key={rep.id} className="bg-white border border-[#E6EBE8] rounded-xl p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#111C18] truncate flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0" />
                            {rep.listingTitle}
                          </p>
                          <p className="text-xs text-[#52635B] mt-0.5">
                            {rep.reason} · Signalé par {rep.reporterName}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#52635B] shrink-0">
                          {rep.status === 'ouvert' ? 'Ouvert' : rep.status === 'traite' ? 'Suspendu' : 'Classé'}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A5A53] leading-relaxed">{rep.details}</p>

                      {rep.status === 'ouvert' && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onAdminResolveReport(rep.id, 'suspendre')}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                          >
                            Suspendre l’annonce
                          </button>
                          <button
                            type="button"
                            onClick={() => onAdminResolveReport(rep.id, 'rejeter')}
                            className="px-3 py-1.5 text-xs font-medium text-[#52635B] border border-[#D7E0DB] hover:border-[#0B3D2E] rounded-lg cursor-pointer"
                          >
                            Classer sans suite
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Modèle économique (5 sources de revenus) */}
          <div className="space-y-4 pt-6 border-t border-[#E6EBE8]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#111C18]">
                  Projection des 5 sources de revenus
                </h2>
                <p className="text-sm text-[#52635B]">
                  Modèle économique cible mensuel à l’échelle Abidjan, Bouaké et Yamoussoukro.
                </p>
              </div>
              <p className="font-display text-lg font-extrabold text-[#0B3D2E] tabular-nums">
                {formatFcfa(estimatedMonthlyRevenue)} / mois
              </p>
            </div>

            <div className="overflow-x-auto border border-[#E6EBE8] rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F7F8F7] text-xs font-semibold text-[#52635B] border-b border-[#E6EBE8]">
                  <tr>
                    <th className="py-3 px-4">Source de revenus</th>
                    <th className="py-3 px-4">Principe</th>
                    <th className="py-3 px-4">Tarification</th>
                    <th className="py-3 px-4 text-right">Estimation mensuelle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1EE]">
                  {REVENUE_MODEL.map((stream) => (
                    <tr key={stream.title}>
                      <td className="py-3.5 px-4 font-semibold text-[#111C18] whitespace-nowrap">
                        {stream.title}
                      </td>
                      <td className="py-3.5 px-4 text-[#52635B]">{stream.description}</td>
                      <td className="py-3.5 px-4 text-[#111C18] whitespace-nowrap tabular-nums">
                        {stream.metric}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#0B3D2E] whitespace-nowrap tabular-nums">
                        {formatFcfa(stream.estimatedMonthlyFcfa)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
