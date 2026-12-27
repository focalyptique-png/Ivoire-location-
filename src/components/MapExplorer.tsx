import { useMemo, useState } from 'react';
import { MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { CITIES } from '../data/seed';
import type { Listing, ListingCategory } from '../types';
import { formatCategoryLabel, formatFcfa, formatFcfaCompact, formatUnitLabel } from '../lib/format';

interface MapExplorerProps {
  listings: Listing[];
  onSelectListing: (listing: Listing) => void;
  selectedCityFilter: string;
  onCityFilterChange: (city: string) => void;
}

type MapScope = 'cote-divoire' | 'abidjan';

const ABIDJAN_DISTRICTS = [
  { name: 'Cocody Angré', x: 61, y: 15 },
  { name: 'Deux Plateaux', x: 52, y: 27 },
  { name: 'Cocody Riviera', x: 73, y: 34 },
  { name: 'Bingerville', x: 86, y: 40 },
  { name: 'Yopougon', x: 20, y: 45 },
  { name: 'Plateau', x: 43, y: 50 },
  { name: 'Treichville', x: 48, y: 63 },
  { name: 'Marcory Zone 4', x: 65, y: 69 },
  { name: 'Koumassi', x: 76, y: 74 },
];

export function MapExplorer({
  listings,
  onSelectListing,
  selectedCityFilter,
  onCityFilterChange,
}: MapExplorerProps) {
  const [scope, setScope] = useState<MapScope>(
    selectedCityFilter === 'Abidjan' ? 'abidjan' : 'cote-divoire'
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | ListingCategory>('all');
  const [activeListingId, setActiveListingId] = useState<string | null>(null);

  const activeListings = useMemo(() => {
    return listings.filter((item) => {
      if (item.status !== 'active') return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (scope === 'abidjan' && item.city !== 'Abidjan') return false;
      if (scope === 'cote-divoire' && selectedCityFilter && selectedCityFilter !== 'Toutes' && item.city !== selectedCityFilter) {
        return false;
      }
      return true;
    });
  }, [listings, categoryFilter, scope, selectedCityFilter]);

  const focusedListing = useMemo(() => {
    if (activeListingId) {
      const found = activeListings.find((l) => l.id === activeListingId);
      if (found) return found;
    }
    return activeListings[0] ?? null;
  }, [activeListings, activeListingId]);

  const getPinColor = (category: ListingCategory, isSelected: boolean) => {
    if (isSelected) return 'bg-[#EA580C] text-white border-[#EA580C] scale-110 z-30';
    if (category === 'automobile') return 'bg-[#111C18] text-white border-white/80 hover:bg-[#0B3D2E]';
    if (category === 'residences') return 'bg-[#14523E] text-white border-white/80 hover:bg-[#072B20]';
    return 'bg-[#0B3D2E] text-white border-white/80 hover:bg-[#072B20]';
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111C18]">
            Carte des biens disponibles
          </h1>
          <p className="text-[#52635B] mt-2 text-sm sm:text-base max-w-2xl">
            Localisez rapidement les maisons, résidences meublées et véhicules vérifiés par ville et commune. Optimisée pour rester rapide même avec une connexion limitée.
          </p>
        </div>

        {/* Sélecteur de vue géographique */}
        <div className="inline-flex items-center p-1 bg-[#F1F4F2] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setScope('cote-divoire')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              scope === 'cote-divoire'
                ? 'bg-white text-[#0B3D2E] shadow-xs'
                : 'text-[#52635B] hover:text-[#0B3D2E]'
            }`}
          >
            Toute la Côte d’Ivoire
          </button>
          <button
            type="button"
            onClick={() => {
              setScope('abidjan');
              onCityFilterChange('Abidjan');
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              scope === 'abidjan'
                ? 'bg-white text-[#0B3D2E] shadow-xs'
                : 'text-[#52635B] hover:text-[#0B3D2E]'
            }`}
          >
            Zoom Grand Abidjan
          </button>
        </div>
      </div>

      {/* Barre de filtres */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E6EBE8]">
        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'all', label: 'Toutes catégories' },
            { id: 'immobilier', label: 'Immobilier' },
            { id: 'residences', label: 'Résidences' },
            { id: 'automobile', label: 'Automobile' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                  : 'bg-white text-[#52635B] border-[#D7E0DB] hover:border-[#0B3D2E] hover:text-[#0B3D2E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {scope === 'cote-divoire' && (
          <div className="flex items-center gap-2">
            <label htmlFor="map-city-select" className="text-xs font-medium text-[#52635B]">
              Ville
            </label>
            <select
              id="map-city-select"
              value={selectedCityFilter || 'Toutes'}
              onChange={(e) => onCityFilterChange(e.target.value)}
              className="text-sm font-medium text-[#111C18] bg-white border border-[#D7E0DB] rounded-lg px-3 py-2 cursor-pointer"
            >
              <option value="Toutes">Toutes les villes</option>
              {CITIES.map((city) => (
                <option key={city.id} value={city.name}>
                  {city.name} {city.isLaunchCity ? '(Lancement prioritaire)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Grille Carte + Aperçu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative min-h-[480px] sm:min-h-[540px] rounded-xl bg-[#EDF2EF] border border-[#D7E0DB] overflow-hidden">
          {scope === 'cote-divoire' ? (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full"
              role="img"
              aria-label="Carte vectorielle de la Côte d'Ivoire avec biens à louer"
            >
              {/* Grille subtile */}
              <defs>
                <pattern id="ci-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#DCE4DF" strokeWidth="0.3" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#ci-grid)" />

              {/* Silhouette stylisée de la Côte d'Ivoire */}
              <path
                d="M 15 15 L 38 11 L 60 12 L 77 19 L 83 34 L 78 52 L 82 69 L 76 82 L 57 86 L 37 89 L 21 91 L 14 78 L 12 60 L 10 42 L 13 28 Z"
                fill="#FFFFFF"
                stroke="#0B3D2E"
                strokeWidth="0.7"
              />
              {/* Zone océan Atlantique */}
              <path
                d="M 10 92 Q 35 90, 58 88 T 95 83 L 100 100 L 0 100 Z"
                fill="#D4E5E2"
              />
              <text x="52" y="96" textAnchor="middle" fill="#416960" fontSize="2.7" fontWeight="600" letterSpacing="0.4">
                Océan Atlantique · Golfe de Guinée
              </text>

              {/* Axes routiers principaux */}
              <path d="M 67 82 L 48 60 L 52 46 L 45 18" fill="none" stroke="#CBD6D0" strokeWidth="0.6" strokeDasharray="1.5 1.2" />
              <path d="M 48 60 L 30 59 L 16 48" fill="none" stroke="#CBD6D0" strokeWidth="0.5" strokeDasharray="1.5 1.2" />
              <path d="M 67 82 L 37 70 L 28 86" fill="none" stroke="#CBD6D0" strokeWidth="0.5" strokeDasharray="1.5 1.2" />

              {/* Étiquettes villes */}
              {CITIES.map((city) => (
                <g key={city.id}>
                  <circle
                    cx={city.mapCiX}
                    cy={city.mapCiY}
                    r={city.isLaunchCity ? 1.1 : 0.75}
                    fill={city.isLaunchCity ? '#0B3D2E' : '#7B8B83'}
                  />
                  <text
                    x={city.mapCiX}
                    y={city.mapCiY + 3.8}
                    textAnchor="middle"
                    fill="#34463F"
                    fontSize={city.isLaunchCity ? '2.6' : '2.2'}
                    fontWeight={city.isLaunchCity ? '700' : '500'}
                  >
                    {city.name}
                  </text>
                </g>
              ))}
            </svg>
          ) : (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full"
              role="img"
              aria-label="Carte vectorielle du Grand Abidjan"
            >
              <rect width="100" height="100" fill="#F6F8F7" />
              {/* Zones urbaines nord & sud */}
              <path d="M 0 0 L 100 0 L 100 50 C 78 52, 62 46, 48 56 C 34 65, 18 55, 0 58 Z" fill="#FFFFFF" />
              <path d="M 0 70 C 20 68, 42 74, 58 64 C 74 54, 88 60, 100 56 L 100 100 L 0 100 Z" fill="#FFFFFF" />
              {/* Lagune Ébrié */}
              <path
                d="M 0 58 C 18 55, 34 65, 48 56 C 62 46, 78 52, 100 50 L 100 56 C 88 60, 74 54, 58 64 C 42 74, 20 68, 0 70 Z"
                fill="#CBE1DD"
              />
              <text x="27" y="63.5" fill="#2F5E55" fontSize="2.8" fontWeight="600">
                Lagune Ébrié
              </text>
              {/* Ponts principaux */}
              <line x1="44" y1="53" x2="47" y2="62" stroke="#B7C4BD" strokeWidth="0.9" />
              <line x1="57" y1="49" x2="62" y2="62" stroke="#B7C4BD" strokeWidth="0.9" />
              <line x1="72" y1="46" x2="73" y2="56" stroke="#B7C4BD" strokeWidth="0.9" />

              {ABIDJAN_DISTRICTS.map((district) => (
                <text
                  key={district.name}
                  x={district.x}
                  y={district.y + 4.5}
                  textAnchor="middle"
                  fill="#4B5D55"
                  fontSize="2.4"
                  fontWeight="600"
                >
                  {district.name}
                </text>
              ))}
            </svg>
          )}

          {/* Marqueurs interactifs FCFA */}
          {activeListings.map((item, idx) => {
            const x = scope === 'abidjan' ? (item.mapAbjX ?? 50) : item.mapCiX;
            const y = scope === 'abidjan' ? (item.mapAbjY ?? 50) : item.mapCiY;
            const offsetX = scope === 'cote-divoire' ? ((idx % 3) - 1) * 1.4 : 0;
            const offsetY = scope === 'cote-divoire' ? (Math.floor(idx / 3) % 2) * -2.2 : 0;
            const isSelected = focusedListing?.id === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveListingId(item.id)}
                style={{
                  left: `${Math.min(92, Math.max(8, x + offsetX))}%`,
                  top: `${Math.min(90, Math.max(8, y + offsetY))}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full border text-[11px] font-bold tabular-nums shadow-sm transition-transform cursor-pointer whitespace-nowrap ${getPinColor(
                  item.category,
                  isSelected
                )}`}
                aria-label={`${item.title} — ${formatFcfa(item.priceFcfa)}`}
              >
                {formatFcfaCompact(item.priceFcfa)}
              </button>
            );
          })}

          {/* Légende discrète */}
          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur border border-[#D7E0DB] rounded-lg px-3 py-2 text-xs text-[#52635B] flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0B3D2E]" />
              Immobilier
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#14523E]" />
              Résidences
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#111C18]" />
              Automobile
            </span>
          </div>
        </div>

        {/* Panneau latéral de prévisualisation */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {focusedListing ? (
            <div className="bg-white border border-[#E6EBE8] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-[#F1F4F2] overflow-hidden">
                <img
                  src={focusedListing.images[0]}
                  alt={focusedListing.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-1.5 text-xs text-[#52635B] mb-2">
                  <span>{formatCategoryLabel(focusedListing.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{focusedListing.neighborhood}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#111C18] leading-snug mb-2">
                  {focusedListing.title}
                </h2>
                <p className="text-sm text-[#52635B] line-clamp-3 mb-4 leading-relaxed">
                  {focusedListing.description}
                </p>

                <div className="flex items-center gap-2 text-xs text-[#0B3D2E] font-medium mb-4">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{focusedListing.city} — {focusedListing.neighborhood}</span>
                </div>

                {focusedListing.ownerVerified && (
                  <div className="flex items-center gap-1.5 text-xs text-[#0B3D2E] font-medium mb-5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Propriétaire vérifié · {focusedListing.ownerName}</span>
                  </div>
                )}

                <div className="mt-auto pt-4 border-t border-[#EDF1EE] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold text-[#0B3D2E] tabular-nums">
                      {formatFcfa(focusedListing.priceFcfa)}
                    </p>
                    <p className="text-xs text-[#52635B]">
                      par {formatUnitLabel(focusedListing.billingUnit)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectListing(focusedListing)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Consulter
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E6EBE8] rounded-xl p-8 text-center">
              <p className="font-display text-base font-semibold text-[#111C18]">
                Aucun bien sur cette zone
              </p>
              <p className="text-sm text-[#52635B] mt-2">
                Modifiez la catégorie ou sélectionnez « Toutes les villes » pour afficher les annonces disponibles.
              </p>
            </div>
          )}

          {/* Liste compacte des autres résultats sur la carte */}
          <div className="bg-white border border-[#E6EBE8] rounded-xl p-4 flex-1 max-h-[240px] overflow-y-auto">
            <p className="text-xs font-semibold text-[#52635B] mb-3">
              {activeListings.length} annonce{activeListings.length > 1 ? 's' : ''} localisée{activeListings.length > 1 ? 's' : ''}
            </p>
            <div className="divide-y divide-[#EDF1EE]">
              {activeListings.map((item) => {
                const isSelected = focusedListing?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveListingId(item.id)}
                    className={`w-full py-2.5 px-2 -mx-2 rounded-lg text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#0B3D2E]/5' : 'hover:bg-[#F7F8F7]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111C18] truncate">{item.title}</p>
                      <p className="text-xs text-[#52635B] truncate">
                        {item.city} · {item.neighborhood}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#0B3D2E] tabular-nums whitespace-nowrap shrink-0">
                      {formatFcfaCompact(item.priceFcfa)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
