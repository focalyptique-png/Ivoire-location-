import { useState } from 'react';
import { Heart, ShieldCheck, Star, Play, Building2, Car, Home } from 'lucide-react';
import type { Listing } from '../types';
import { formatCategoryLabel, formatFcfa, formatUnitLabel } from '../lib/format';

interface ListingCardProps {
  listing: Listing;
  isFavorite: boolean;
  liteMode: boolean;
  onSelect: (listing: Listing) => void;
  onToggleFavorite: (listingId: string) => void;
}

export function ListingCard({
  listing,
  isFavorite,
  liteMode,
  onSelect,
  onToggleFavorite,
}: ListingCardProps) {
  const [imgError, setImgError] = useState(false);

  const renderFallbackIcon = () => {
    if (listing.category === 'automobile') return <Car className="w-8 h-8 text-[#0B3D2E]/50" />;
    if (listing.category === 'residences') return <Building2 className="w-8 h-8 text-[#0B3D2E]/50" />;
    return <Home className="w-8 h-8 text-[#0B3D2E]/50" />;
  };

  const primarySpec =
    listing.category === 'automobile'
      ? `${listing.specs.transmission ?? 'Automatique'} · ${listing.specs.withDriver ? 'Avec chauffeur' : 'Sans chauffeur'}`
      : `${listing.specs.rooms ? `${listing.specs.rooms} pièces` : listing.subType}${listing.specs.surface ? ` · ${listing.specs.surface} m²` : ''}`;

  return (
    <article
      className={`group flex flex-col bg-white border border-[#E6EBE8] rounded-xl overflow-hidden transition-all duration-200 ${
        liteMode ? '' : 'hover:-translate-y-0.5 hover:border-[#0B3D2E]/30 hover:shadow-[0_12px_30px_rgba(11,61,46,0.08)]'
      }`}
    >
      {/* Zone visuelle 4:3 */}
      <div className="relative aspect-[4/3] w-full bg-[#F1F4F2] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="block w-full h-full text-left cursor-pointer"
          aria-label={`Voir l'annonce : ${listing.title}`}
        >
          {!imgError && listing.images[0] ? (
            <img
              src={listing.images[0]}
              alt={listing.title}
              referrerPolicy="no-referrer"
              loading={liteMode ? 'lazy' : 'eager'}
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-transform duration-300 ${
                liteMode ? '' : 'group-hover:scale-[1.03]'
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F1F4F2] to-[#E3EAE6] p-4 text-center">
              {renderFallbackIcon()}
              <span className="text-xs font-medium text-[#52635B]">{listing.subType}</span>
            </div>
          )}
        </button>

        {/* Bouton favori fonctionnel */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(listing.id);
          }}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isFavorite
              ? 'bg-white text-[#EA580C]'
              : 'bg-white/90 text-[#111C18] hover:bg-white hover:text-[#EA580C]'
          }`}
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        {/* Indicateur vidéo discret uniquement si disponible */}
        {listing.hasVideoTour && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-medium">
            <Play className="w-3 h-3 fill-current" />
            <span>Vidéo</span>
          </div>
        )}
      </div>

      {/* Contenu structuré sans badges pilules */}
      <button
        type="button"
        onClick={() => onSelect(listing)}
        className="flex-1 flex flex-col p-5 text-left cursor-pointer"
      >
        <div className="flex items-center gap-1.5 text-xs text-[#52635B] mb-2 truncate">
          <span>{formatCategoryLabel(listing.category)}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{listing.city}</span>
          {listing.isPremium && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#EA580C]">À la une</span>
            </>
          )}
        </div>

        <h3 className="font-display text-base font-semibold text-[#111C18] leading-snug line-clamp-2 mb-1.5 group-hover:text-[#0B3D2E] transition-colors">
          {listing.title}
        </h3>

        <p className="text-sm text-[#52635B] truncate mb-4">
          {listing.neighborhood} · {primarySpec}
        </p>

        <div className="mt-auto pt-3.5 border-t border-[#EDF1EE] flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-[17px] font-bold text-[#0B3D2E] tabular-nums leading-none">
              {formatFcfa(listing.priceFcfa)}
            </p>
            <p className="text-xs text-[#52635B] mt-1">
              par {formatUnitLabel(listing.billingUnit)}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <div className="flex items-center gap-1 text-xs font-medium text-[#111C18] tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#EA580C] fill-[#EA580C]" />
              <span>{listing.rating.toFixed(1)}</span>
            </div>
            {listing.ownerVerified ? (
              <span className="inline-flex items-center gap-1 text-xs text-[#0B3D2E] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Vérifié
              </span>
            ) : (
              <span className="text-xs text-[#7B8B83]">À vérifier</span>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}
