import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActivePage } from '../types';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenPublish: () => void;
  unreadNotifications: number;
}

const NAV_ITEMS: { id: ActivePage; label: string }[] = [
  { id: 'immobilier', label: 'Immobilier' },
  { id: 'residences', label: 'Résidences' },
  { id: 'automobile', label: 'Automobile' },
  { id: 'carte', label: 'Carte' },
  { id: 'espace', label: 'Espace' },
];

export function Header({ activePage, onNavigate, onOpenPublish, unreadNotifications }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#E6EBE8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1 : Wordmark unique */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-extrabold tracking-tight text-[#0B3D2E] hover:text-[#072B20] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          IVOIRE LOCATION
        </button>

        {/* Zone 2 : Navigation principale */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const label =
              item.id === 'espace' && unreadNotifications > 0
                ? `${item.label} (${unreadNotifications})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0B3D2E]'
                    : 'text-[#52635B] hover:text-[#0B3D2E]'
                }`}
              >
                {label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#EA580C]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3 : Action principale unique */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPublish}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Publier
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0B3D2E] hover:bg-[#F7F8F7] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile déroulant */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6EBE8] bg-white px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const label =
              item.id === 'espace' && unreadNotifications > 0
                ? `${item.label} (${unreadNotifications})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0B3D2E]/5 text-[#0B3D2E] font-semibold'
                    : 'text-[#52635B] hover:bg-[#F7F8F7] hover:text-[#0B3D2E]'
                }`}
              >
                {label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPublish();
              }}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
            >
              Publier une annonce
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
