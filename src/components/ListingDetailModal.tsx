import { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  MapPin,
  Heart,
  Star,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Play,
  Phone,
  Lock,
} from 'lucide-react';
import type {
  Booking,
  Listing,
  PaymentMethod,
  Review,
  UserAccount,
} from '../types';
import {
  PLATFORM_COMMISSION_RATE,
  formatCategoryLabel,
  formatFcfa,
  formatShortDate,
  formatUnitLabel,
} from '../lib/format';

interface ListingDetailModalProps {
  listing: Listing;
  reviews: Review[];
  currentUser: UserAccount;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (listingId: string) => void;
  onCreateBooking: (payload: {
    listing: Listing;
    startDate: string;
    durationCount: number;
    paymentMethod: PaymentMethod;
    paymentPhone: string;
  }) => Booking;
  onStartConversation: (listing: Listing, initialText: string) => void;
  onAddReview: (listingId: string, rating: number, comment: string) => void;
  onReportListing: (listing: Listing, reason: string, details: string) => void;
}

const PAYMENT_METHODS: { id: PaymentMethod; note: string }[] = [
  { id: 'Wave', note: 'Validation rapide par numéro Wave CI' },
  { id: 'Orange Money', note: 'Code de confirmation par SMS' },
  { id: 'MTN Money', note: 'Paiement mobile MTN MoMo' },
  { id: 'Moov Money', note: 'Paiement mobile Moov Africa' },
  { id: 'Carte bancaire', note: 'Visa / Mastercard sécurisé' },
];

const REPORT_REASONS = [
  'Prix anormalement bas / suspect',
  'Justificatif de propriété manquant',
  'Photos trompeuses ou copiées',
  'Demande d’avance hors plateforme',
  'Bien déjà loué / indisponible',
];

export function ListingDetailModal({
  listing,
  reviews,
  currentUser,
  isFavorite,
  onClose,
  onToggleFavorite,
  onCreateBooking,
  onStartConversation,
  onAddReview,
  onReportListing,
}: ListingDetailModalProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [showVideoPreview, setShowVideoPreview] = useState(false);

  // Réservation
  const [startDate, setStartDate] = useState('2026-12-30');
  const [durationCount, setDurationCount] = useState(listing.billingUnit === 'mois' ? 1 : 3);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Wave');
  const [paymentPhone, setPaymentPhone] = useState(currentUser.phone || '+225 07 ');
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Message rapide
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageDraft, setMessageDraft] = useState(
    `Bonjour, je suis intéressé(e) par « ${listing.title} ». Est-il disponible aux dates souhaitées ?`
  );

  // Avis
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Signalement fraude
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const subtotal = listing.priceFcfa * durationCount;
  const serviceFee = Math.round(subtotal * PLATFORM_COMMISSION_RATE);
  const total = subtotal + serviceFee;

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    if (!startDate) {
      setBookingError('Veuillez choisir une date de début.');
      return;
    }
    if (durationCount < 1) {
      setBookingError('La durée doit être d’au moins 1 unité.');
      return;
    }
    if (paymentMethod !== 'Carte bancaire' && paymentPhone.replace(/\D/g, '').length < 8) {
      setBookingError('Veuillez renseigner un numéro Mobile Money ivoirien valide.');
      return;
    }

    const created = onCreateBooking({
      listing,
      startDate,
      durationCount,
      paymentMethod,
      paymentPhone: paymentMethod === 'Carte bancaire' ? 'Carte bancaire' : paymentPhone,
    });
    setConfirmedBooking(created);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = messageDraft.trim();
    if (!clean) return;
    onStartConversation(listing, clean);
    setShowMessageBox(false);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = reviewComment.trim();
    if (clean.length < 5) return;
    onAddReview(listing.id, reviewRating, clean);
    setReviewComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3500);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    onReportListing(listing, reportReason, reportDetails.trim());
    setReportDetails('');
    setReportSubmitted(true);
    setTimeout(() => {
      setShowReportForm(false);
      setReportSubmitted(false);
    }, 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full sm:max-w-[1040px] sm:rounded-2xl shadow-2xl overflow-hidden max-h-[100dvh] sm:max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barre supérieure de la fiche */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E6EBE8] px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#52635B] truncate">
              {formatCategoryLabel(listing.category)} · {listing.city} · {listing.neighborhood}
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#111C18] truncate">
              {listing.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(listing.id)}
              className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-[#EA580C]/40 bg-[#EA580C]/5 text-[#EA580C]'
                  : 'border-[#E6EBE8] text-[#52635B] hover:text-[#EA580C]'
              }`}
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-lg border border-[#E6EBE8] text-[#111C18] hover:bg-[#F7F8F7] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Fermer la fiche"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Corps scrollable en 2 colonnes */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Colonne gauche : Visuels, description, propriétaire, avis */}
            <div className="lg:col-span-7 space-y-8">
              {/* Galerie photo + vidéo */}
              <div className="space-y-3">
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#F1F4F2]">
                  {showVideoPreview && listing.hasVideoTour ? (
                    <div className="w-full h-full bg-[#0B3D2E] text-white flex flex-col items-center justify-center p-6 text-center">
                      <Play className="w-12 h-12 text-[#EA580C] mb-3" />
                      <p className="font-display text-lg font-bold">
                        {listing.videoLabel ?? 'Visite vidéo du bien'}
                      </p>
                      <p className="text-sm text-white/80 mt-2 max-w-md">
                        Aperçu vidéo compressé pour limiter la consommation de données mobiles sur les réseaux 3G/4G en Côte d’Ivoire.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowVideoPreview(false)}
                        className="mt-5 px-4 py-2 text-xs font-semibold bg-white text-[#0B3D2E] rounded-lg hover:bg-[#F7F8F7] cursor-pointer"
                      >
                        Revenir aux photos
                      </button>
                    </div>
                  ) : (
                    <img
                      src={listing.images[selectedImageIdx] ?? listing.images[0]}
                      alt={listing.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {listing.images.map((img, i) => (
                    <button
                      key={`${listing.id}-img-${i}`}
                      type="button"
                      onClick={() => {
                        setShowVideoPreview(false);
                        setSelectedImageIdx(i);
                      }}
                      className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        !showVideoPreview && selectedImageIdx === i
                          ? 'border-[#EA580C]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Vue ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  {listing.hasVideoTour && (
                    <button
                      type="button"
                      onClick={() => setShowVideoPreview(true)}
                      className={`h-14 px-4 rounded-lg border-2 shrink-0 inline-flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                        showVideoPreview
                          ? 'border-[#EA580C] bg-[#0B3D2E] text-white'
                          : 'border-[#E6EBE8] bg-[#F7F8F7] text-[#0B3D2E] hover:border-[#0B3D2E]'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      Visite vidéo
                    </button>
                  )}
                </div>
              </div>

              {/* Description & Caractéristiques */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#52635B]">
                  <span className="inline-flex items-center gap-1.5 text-[#111C18] font-medium">
                    <MapPin className="w-4 h-4 text-[#0B3D2E]" />
                    {listing.neighborhood}, {listing.city}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{listing.availabilityLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#111C18] font-medium tabular-nums">
                    <Star className="w-4 h-4 text-[#EA580C] fill-[#EA580C]" />
                    {listing.rating.toFixed(1)} ({reviews.length} avis)
                  </span>
                </div>

                <p className="text-[15px] text-[#32423B] leading-relaxed">
                  {listing.description}
                </p>

                {/* Fiche technique structurée */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-[#E6EBE8]">
                  <div>
                    <p className="text-xs text-[#52635B]">Type</p>
                    <p className="text-sm font-semibold text-[#111C18] mt-0.5">{listing.subType}</p>
                  </div>
                  {listing.specs.surface && (
                    <div>
                      <p className="text-xs text-[#52635B]">Surface</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5 tabular-nums">{listing.specs.surface} m²</p>
                    </div>
                  )}
                  {listing.specs.rooms && (
                    <div>
                      <p className="text-xs text-[#52635B]">Pièces</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5 tabular-nums">{listing.specs.rooms} pièces</p>
                    </div>
                  )}
                  {listing.specs.bathrooms && (
                    <div>
                      <p className="text-xs text-[#52635B]">Salles d’eau</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5 tabular-nums">{listing.specs.bathrooms}</p>
                    </div>
                  )}
                  {listing.specs.transmission && (
                    <div>
                      <p className="text-xs text-[#52635B]">Boîte</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5">{listing.specs.transmission}</p>
                    </div>
                  )}
                  {listing.specs.fuel && (
                    <div>
                      <p className="text-xs text-[#52635B]">Carburant</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5">{listing.specs.fuel}</p>
                    </div>
                  )}
                  {listing.specs.seats && (
                    <div>
                      <p className="text-xs text-[#52635B]">Places</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5 tabular-nums">{listing.specs.seats} places</p>
                    </div>
                  )}
                  {listing.category === 'automobile' && (
                    <div>
                      <p className="text-xs text-[#52635B]">Service</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5">
                        {listing.specs.withDriver ? 'Avec chauffeur' : 'Sans chauffeur'}
                      </p>
                    </div>
                  )}
                  {listing.specs.year && (
                    <div>
                      <p className="text-xs text-[#52635B]">Année</p>
                      <p className="text-sm font-semibold text-[#111C18] mt-0.5 tabular-nums">{listing.specs.year}</p>
                    </div>
                  )}
                </div>

                {/* Équipements en texte sobre */}
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#111C18] mb-2">
                    Équipements et services inclus
                  </h3>
                  <p className="text-sm text-[#52635B] leading-relaxed">
                    {listing.amenities.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Carte Propriétaire / Agence */}
              <div className="bg-[#F7F8F7] border border-[#E6EBE8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-base font-bold text-[#111C18]">
                      {listing.ownerName}
                    </p>
                    {listing.ownerVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B3D2E]">
                        <ShieldCheck className="w-4 h-4" />
                        Vérifié
                      </span>
                    ) : (
                      <span className="text-xs text-[#7B8B83]">Dossier en cours de contrôle</span>
                    )}
                  </div>
                  <p className="text-xs text-[#52635B]">
                    {listing.ownerRole === 'agence' ? 'Agence partenaire agréée' : 'Propriétaire particulier'} · <span className="tabular-nums">{listing.ownerPhone}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowMessageBox((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B3D2E] bg-white border border-[#D7E0DB] hover:border-[#0B3D2E] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Contacter
                  </button>
                  <a
                    href={`tel:${listing.ownerPhone.replace(/\s/g, '')}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D7E0DB] bg-white text-[#0B3D2E] hover:border-[#0B3D2E] transition-colors"
                    aria-label="Appeler le propriétaire"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {showMessageBox && (
                <form onSubmit={handleSendMessage} className="bg-white border border-[#0B3D2E]/25 rounded-xl p-4 space-y-3">
                  <label htmlFor="quick-msg" className="block text-sm font-semibold text-[#111C18]">
                    Envoyer un message direct à {listing.ownerName}
                  </label>
                  <textarea
                    id="quick-msg"
                    rows={3}
                    value={messageDraft}
                    onChange={(e) => setMessageDraft(e.target.value)}
                    className="w-full text-sm border border-[#D7E0DB] rounded-lg p-3 focus:border-[#0B3D2E] outline-none"
                    placeholder="Posez vos questions sur la visite, le bail ou la disponibilité..."
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMessageBox(false)}
                      className="px-3.5 py-2 text-xs font-medium text-[#52635B] hover:text-[#111C18] cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-lg transition-colors cursor-pointer"
                    >
                      Envoyer le message
                    </button>
                  </div>
                </form>
              )}

              {/* Avis & Évaluations */}
              <div className="space-y-4 pt-2 border-t border-[#E6EBE8]">
                <h3 className="font-display text-lg font-bold text-[#111C18]">
                  Avis des locataires ({reviews.length})
                </h3>

                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-[#52635B]">
                      Aucun avis publié pour le moment. Partagez votre retour après votre visite ou location.
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev.id} className="pb-4 border-b border-[#EDF1EE] last:border-b-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-semibold text-[#111C18]">{rev.authorName}</span>
                          <span className="text-xs text-[#52635B] tabular-nums">
                            {rev.rating}/5 · {formatShortDate(rev.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-[#4A5A53] leading-relaxed">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Formulaire ajout d'avis */}
                <form onSubmit={handleReviewSubmit} className="pt-2 space-y-3">
                  <p className="text-sm font-semibold text-[#111C18]">Laisser une évaluation</p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer"
                        aria-label={`Noter ${star} sur 5`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating
                              ? 'text-[#EA580C] fill-[#EA580C]'
                              : 'text-[#CBD6D0]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Décrivez votre expérience (qualité du bien, accueil, fiabilité)..."
                    className="w-full text-sm border border-[#D7E0DB] rounded-lg p-3 focus:border-[#0B3D2E] outline-none"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3D2E] hover:bg-[#072B20] rounded-lg transition-colors cursor-pointer"
                    >
                      Publier mon avis
                    </button>
                    {reviewSubmitted && (
                      <span className="text-xs font-medium text-[#0B3D2E]">
                        Merci, votre avis a été enregistré.
                      </span>
                    )}
                  </div>
                </form>
              </div>

              {/* Lutte anti-arnaques : signalement */}
              <div className="pt-4 border-t border-[#E6EBE8]">
                <button
                  type="button"
                  onClick={() => setShowReportForm((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#9A3412] hover:text-[#7C2D12] cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Signaler une annonce suspecte
                </button>

                {showReportForm && (
                  <form onSubmit={handleReportSubmit} className="mt-3 bg-[#FFF7ED] border border-[#FED7AA] rounded-xl p-4 space-y-3">
                    {reportSubmitted ? (
                      <p className="text-sm font-medium text-[#0B3D2E] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Signalement transmis à l’équipe de modération.
                      </p>
                    ) : (
                      <>
                        <label htmlFor="report-reason" className="block text-xs font-semibold text-[#111C18]">
                          Motif du signalement
                        </label>
                        <select
                          id="report-reason"
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                          className="w-full text-sm bg-white border border-[#FDBA74] rounded-lg px-3 py-2"
                        >
                          {REPORT_REASONS.map((reason) => (
                            <option key={reason} value={reason}>
                              {reason}
                            </option>
                          ))}
                        </select>
                        <textarea
                          rows={2}
                          value={reportDetails}
                          onChange={(e) => setReportDetails(e.target.value)}
                          placeholder="Expliquez brièvement ce qui vous semble anormal..."
                          className="w-full text-sm bg-white border border-[#FDBA74] rounded-lg p-3"
                          required
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowReportForm(false)}
                            className="px-3 py-1.5 text-xs text-[#52635B] cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                          >
                            Envoyer le signalement
                          </button>
                        </div>
                      </>
                    )}
                  </form>
                )}
              </div>
            </div>

            {/* Colonne droite : Module de réservation et paiement Mobile Money */}
            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <div className="bg-white border border-[#D7E0DB] rounded-xl p-5 sm:p-6 shadow-[0_10px_28px_rgba(11,61,46,0.06)]">
                <div className="pb-4 mb-5 border-b border-[#EDF1EE] flex items-baseline justify-between gap-2">
                  <div>
                    <p className="font-display text-2xl font-extrabold text-[#0B3D2E] tabular-nums">
                      {formatFcfa(listing.priceFcfa)}
                    </p>
                    <p className="text-xs text-[#52635B] mt-0.5">
                      par {formatUnitLabel(listing.billingUnit)}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#0B3D2E]">
                    Paiement sécurisé
                  </span>
                </div>

                {confirmedBooking ? (
                  <div className="space-y-4 py-2">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#0B3D2E] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#111C18]">
                          Demande enregistrée
                        </h3>
                        <p className="text-sm text-[#52635B] mt-1">
                          Référence <strong className="text-[#0B3D2E] tabular-nums">{confirmedBooking.reference}</strong>. Votre réservation et le reçu Mobile Money sont disponibles dans votre espace.
                        </p>
                      </div>
                    </div>

                    <div className="bg-[#F7F8F7] rounded-lg p-4 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#52635B]">Début</span>
                        <span className="font-medium text-[#111C18] tabular-nums">
                          {formatShortDate(confirmedBooking.startDate)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#52635B]">Durée</span>
                        <span className="font-medium text-[#111C18] tabular-nums">
                          {confirmedBooking.durationCount} {formatUnitLabel(confirmedBooking.billingUnit, confirmedBooking.durationCount > 1)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#52635B]">Moyen de paiement</span>
                        <span className="font-medium text-[#111C18]">
                          {confirmedBooking.paymentMethod}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#E6EBE8] font-bold text-[#0B3D2E]">
                        <span>Montant total</span>
                        <span className="tabular-nums">{formatFcfa(confirmedBooking.totalFcfa)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="w-full py-2.5 text-sm font-semibold text-[#0B3D2E] border border-[#D7E0DB] hover:border-[#0B3D2E] rounded-lg transition-colors cursor-pointer"
                    >
                      Effectuer une autre demande
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="bk-date" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                          Date de début
                        </label>
                        <input
                          id="bk-date"
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2.5 tabular-nums focus:border-[#0B3D2E] outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bk-duration" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                          Nombre de {formatUnitLabel(listing.billingUnit, true)}
                        </label>
                        <input
                          id="bk-duration"
                          type="number"
                          min={1}
                          max={24}
                          value={durationCount}
                          onChange={(e) => setDurationCount(Math.max(1, Number(e.target.value) || 1))}
                          className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2.5 tabular-nums focus:border-[#0B3D2E] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="bk-payment" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                        Moyen de paiement local
                      </label>
                      <select
                        id="bk-payment"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2.5 focus:border-[#0B3D2E] outline-none cursor-pointer"
                      >
                        {PAYMENT_METHODS.map((pm) => (
                          <option key={pm.id} value={pm.id}>
                            {pm.id} — {pm.note}
                          </option>
                        ))}
                      </select>
                    </div>

                    {paymentMethod !== 'Carte bancaire' && (
                      <div>
                        <label htmlFor="bk-phone" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                          Numéro {paymentMethod} (+225)
                        </label>
                        <input
                          id="bk-phone"
                          type="tel"
                          value={paymentPhone}
                          onChange={(e) => setPaymentPhone(e.target.value)}
                          placeholder="+225 07 00 00 00 00"
                          className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2.5 tabular-nums focus:border-[#0B3D2E] outline-none"
                        />
                      </div>
                    )}

                    {/* Détail tarifaire transparent */}
                    <div className="bg-[#F7F8F7] rounded-lg p-4 space-y-2 text-sm">
                      <div className="flex justify-between text-[#52635B]">
                        <span className="tabular-nums">
                          {formatFcfa(listing.priceFcfa)} × {durationCount} {formatUnitLabel(listing.billingUnit, durationCount > 1)}
                        </span>
                        <span className="tabular-nums text-[#111C18] font-medium">
                          {formatFcfa(subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#52635B]">
                        <span>Protection transaction (5 %)</span>
                        <span className="tabular-nums text-[#111C18] font-medium">
                          {formatFcfa(serviceFee)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2.5 border-t border-[#E6EBE8] font-bold text-[#0B3D2E]">
                        <span>Total à régler</span>
                        <span className="tabular-nums">{formatFcfa(total)}</span>
                      </div>
                    </div>

                    {bookingError && (
                      <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                        {bookingError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
                    >
                      Confirmer la réservation
                    </button>

                    <p className="flex items-start gap-2 text-[11px] text-[#52635B] leading-relaxed">
                      <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B3D2E]" />
                      Simulation de paiement sécurisé en mode local : aucune transaction bancaire réelle n’est débitée.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
