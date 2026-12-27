import { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { CITIES, CURATED_IMAGES } from '../data/seed';
import type { BillingUnit, Listing, ListingCategory, UserAccount } from '../types';
import { formatCategoryLabel } from '../lib/format';

interface PublishModalProps {
  currentUser: UserAccount;
  onClose: () => void;
  onPublish: (listing: Omit<Listing, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'status'>) => void;
}

const SUBTYPES: Record<ListingCategory, string[]> = {
  immobilier: ['Maison', 'Villa', 'Studio & Appartement', 'Duplex'],
  residences: ['Résidence haut standing', 'Séjour professionnel', 'Hébergement vacances', 'Hôtel & suite'],
  automobile: ['Voiture personnelle', '4x4 & SUV', 'Berline', 'Voiture de luxe'],
};

export function PublishModal({ currentUser, onClose, onPublish }: PublishModalProps) {
  const [category, setCategory] = useState<ListingCategory>('immobilier');
  const [subType, setSubType] = useState(SUBTYPES.immobilier[0]);
  const [title, setTitle] = useState('');
  const [city, setCity] = useState(currentUser.city || 'Abidjan');
  const [neighborhood, setNeighborhood] = useState(CITIES[0].neighborhoods[0]);
  const [priceFcfa, setPriceFcfa] = useState('350000');
  const [billingUnit, setBillingUnit] = useState<BillingUnit>('mois');
  const [description, setDescription] = useState('');
  const [amenitiesText, setAmenitiesText] = useState('Climatisation, Parking privé, Sécurité 24h/24');
  const [selectedImage, setSelectedImage] = useState(CURATED_IMAGES[0].url);
  const [hasVideoTour, setHasVideoTour] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  // Détails spécifiques
  const [rooms, setRooms] = useState('3');
  const [surface, setSurface] = useState('120');
  const [transmission, setTransmission] = useState<'Automatique' | 'Manuelle'>('Automatique');
  const [withDriver, setWithDriver] = useState(false);
  const [seats, setSeats] = useState('5');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const selectedCityConfig = CITIES.find((c) => c.name === city) ?? CITIES[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCategoryChange = (next: ListingCategory) => {
    setCategory(next);
    setSubType(SUBTYPES[next][0]);
    setBillingUnit(next === 'immobilier' ? 'mois' : 'jour');
    const matched = CURATED_IMAGES.find((img) => img.category === next);
    if (matched) setSelectedImage(matched.url);
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    const cfg = CITIES.find((c) => c.name === nextCity);
    if (cfg && cfg.neighborhoods[0]) {
      setNeighborhood(cfg.neighborhoods[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsedPrice = Number(priceFcfa.replace(/\s/g, ''));
    if (title.trim().length < 5) {
      setError('Veuillez saisir un titre clair (au moins 5 caractères).');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 5000) {
      setError('Veuillez saisir un tarif valide en FCFA.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Ajoutez une brève description (au moins 15 caractères).');
      return;
    }

    const amenities = amenitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onPublish({
      title: title.trim(),
      category,
      subType,
      city,
      neighborhood: neighborhood.trim() || selectedCityConfig.neighborhoods[0],
      priceFcfa: parsedPrice,
      billingUnit,
      description: description.trim(),
      images: [selectedImage],
      hasVideoTour,
      videoLabel: hasVideoTour ? 'Présentation vidéo ajoutée' : undefined,
      amenities: amenities.length > 0 ? amenities : ['Disponible immédiatement'],
      specs:
        category === 'automobile'
          ? {
              transmission,
              fuel: 'Essence',
              withDriver,
              seats: Number(seats) || 5,
              year: 2025,
            }
          : {
              rooms: Number(rooms) || 3,
              surface: Number(surface) || 100,
              bathrooms: Math.max(1, (Number(rooms) || 2) - 1),
              furnished: category === 'residences',
            },
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerRole: currentUser.role === 'agence' ? 'agence' : 'proprietaire',
      ownerVerified: currentUser.verificationStatus === 'verifie',
      ownerPhone: currentUser.phone,
      availabilityLabel: 'Disponible immédiatement',
      isPremium,
      mapCiX: selectedCityConfig.mapCiX + (Math.random() * 4 - 2),
      mapCiY: selectedCityConfig.mapCiY + (Math.random() * 4 - 2),
      mapAbjX: city === 'Abidjan' ? 40 + Math.random() * 35 : undefined,
      mapAbjY: city === 'Abidjan' ? 25 + Math.random() * 40 : undefined,
    });

    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Publier une annonce"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-[700px] sm:rounded-2xl shadow-2xl overflow-hidden max-h-[100dvh] sm:max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#E6EBE8] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111C18]">
              Publier une annonce
            </h2>
            <p className="text-xs text-[#52635B]">
              Publication directe par {currentUser.name} · Devise FCFA
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-[#E6EBE8] flex items-center justify-center text-[#111C18] hover:bg-[#F7F8F7] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          {success ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#0B3D2E] mx-auto" />
              <h3 className="font-display text-xl font-bold text-[#111C18]">
                Annonce publiée avec succès
              </h3>
              <p className="text-sm text-[#52635B]">
                Votre bien est désormais visible dans le catalogue et sur la carte interactive.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Catégorie */}
              <div>
                <p className="text-xs font-semibold text-[#111C18] mb-2">Catégorie du bien</p>
                <div className="grid grid-cols-3 gap-2 p-1 bg-[#F1F4F2] rounded-lg">
                  {(['immobilier', 'residences', 'automobile'] as ListingCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryChange(cat)}
                      className={`py-2.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                        category === cat
                          ? 'bg-white text-[#0B3D2E] shadow-xs'
                          : 'text-[#52635B] hover:text-[#0B3D2E]'
                      }`}
                    >
                      {formatCategoryLabel(cat)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="pub-title" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                    Titre de l’annonce
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      category === 'automobile'
                        ? 'Ex : SUV 4x4 climatisé avec chauffeur'
                        : 'Ex : Appartement 3 pièces lumineux avec parking'
                    }
                    className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5 focus:border-[#0B3D2E] outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="pub-subtype" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                    Sous-catégorie
                  </label>
                  <select
                    id="pub-subtype"
                    value={subType}
                    onChange={(e) => setSubType(e.target.value)}
                    className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2.5"
                  >
                    {SUBTYPES[category].map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pub-city" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                    Ville
                  </label>
                  <select
                    id="pub-city"
                    value={city}
                    onChange={(e) => handleCityChange(e.target.value)}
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
                  <label htmlFor="pub-neighborhood" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                    Commune / Quartier
                  </label>
                  <select
                    id="pub-neighborhood"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2.5"
                  >
                    {selectedCityConfig.neighborhoods.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="pub-price" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                      Tarif (FCFA)
                    </label>
                    <input
                      id="pub-price"
                      type="number"
                      min={5000}
                      step={1000}
                      value={priceFcfa}
                      onChange={(e) => setPriceFcfa(e.target.value)}
                      className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2.5 tabular-nums"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-unit" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                      Période
                    </label>
                    <select
                      id="pub-unit"
                      value={billingUnit}
                      onChange={(e) => setBillingUnit(e.target.value as BillingUnit)}
                      className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2.5"
                    >
                      <option value="jour">Par jour</option>
                      <option value="semaine">Par semaine</option>
                      <option value="mois">Par mois</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Détails dynamiques */}
              {category === 'automobile' ? (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="pub-trans" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                      Transmission
                    </label>
                    <select
                      id="pub-trans"
                      value={transmission}
                      onChange={(e) => setTransmission(e.target.value as 'Automatique' | 'Manuelle')}
                      className="w-full text-sm bg-white border border-[#D7E0DB] rounded-lg px-3 py-2"
                    >
                      <option value="Automatique">Automatique</option>
                      <option value="Manuelle">Manuelle</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pub-seats" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                      Places
                    </label>
                    <input
                      id="pub-seats"
                      type="number"
                      min={2}
                      max={15}
                      value={seats}
                      onChange={(e) => setSeats(e.target.value)}
                      className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2 tabular-nums"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs font-medium text-[#111C18] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={withDriver}
                        onChange={(e) => setWithDriver(e.target.checked)}
                        className="accent-[#0B3D2E]"
                      />
                      Chauffeur inclus
                    </label>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pub-rooms" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                      Nombre de pièces
                    </label>
                    <input
                      id="pub-rooms"
                      type="number"
                      min={1}
                      max={15}
                      value={rooms}
                      onChange={(e) => setRooms(e.target.value)}
                      className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2 tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-surface" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                      Surface (m²)
                    </label>
                    <input
                      id="pub-surface"
                      type="number"
                      min={15}
                      max={2500}
                      value={surface}
                      onChange={(e) => setSurface(e.target.value)}
                      className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3 py-2 tabular-nums"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="pub-desc" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Description détaillée
                </label>
                <textarea
                  id="pub-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Précisez les conditions d'accès, la sécurité, les commodités et la disponibilité..."
                  className="w-full text-sm border border-[#D7E0DB] rounded-lg p-3 focus:border-[#0B3D2E] outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="pub-amenities" className="block text-xs font-semibold text-[#111C18] mb-1.5">
                  Équipements (séparés par des virgules)
                </label>
                <input
                  id="pub-amenities"
                  type="text"
                  value={amenitiesText}
                  onChange={(e) => setAmenitiesText(e.target.value)}
                  className="w-full text-sm border border-[#D7E0DB] rounded-lg px-3.5 py-2.5"
                />
              </div>

              {/* Choix du visuel */}
              <div>
                <p className="text-xs font-semibold text-[#111C18] mb-2">
                  Visuel principal de l’annonce
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {CURATED_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setSelectedImage(img.url)}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        selectedImage === img.url
                          ? 'border-[#EA580C]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                      title={img.label}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-[#111C18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasVideoTour}
                    onChange={(e) => setHasVideoTour(e.target.checked)}
                    className="accent-[#0B3D2E]"
                  />
                  Ajouter une visite vidéo
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-[#111C18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPremium}
                    onChange={(e) => setIsPremium(e.target.checked)}
                    className="accent-[#EA580C]"
                  />
                  Mise en avant Premium (+10 000 FCFA / 15 j)
                </label>
              </div>

              {error && (
                <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}

              <div className="pt-3 border-t border-[#E6EBE8] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#52635B] hover:text-[#111C18] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
                >
                  Publier maintenant
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
