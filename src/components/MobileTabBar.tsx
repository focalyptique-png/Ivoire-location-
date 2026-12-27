import { Home, MapPin, PlusCircle, MessageSquare, User } from 'lucide-react';
import type { ActivePage } from '../types';
import type { DashboardTab } from './DashboardView';

interface MobileTabBarProps {
  activePage: ActivePage;
  activeTab: DashboardTab;
  unreadNotifications: number;
  onNavigate: (page: ActivePage) => void;
  onOpenDashboardTab: (tab: DashboardTab) => void;
  onOpenPublish: () => void;
}

export function MobileTabBar({
  activePage,
  activeTab,
  unreadNotifications,
  onNavigate,
  onOpenDashboardTab,
  onOpenPublish,
}: MobileTabBarProps) {
  const isHome = activePage === 'home';
  const isMap = activePage === 'carte';
  const isMessages = activePage === 'espace' && activeTab === 'messagerie';
  const isSpace = activePage === 'espace' && activeTab !== 'messagerie';

  return (
    <nav
      aria-label="Navigation mobile rapide"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white border-t border-[#E6EBE8] grid grid-cols-5 items-center"
    >
      <button
        type="button"
        onClick={() => {
          onNavigate('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
          isHome ? 'text-[#EA580C]' : 'text-[#52635B]'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Accueil</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onNavigate('carte');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
          isMap ? 'text-[#EA580C]' : 'text-[#52635B]'
        }`}
      >
        <MapPin className="w-5 h-5" />
        <span>Carte</span>
      </button>

      <button
        type="button"
        onClick={onOpenPublish}
        className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[#EA580C] cursor-pointer"
      >
        <PlusCircle className="w-6 h-6" />
        <span>Publier</span>
      </button>

      <button
        type="button"
        onClick={() => onOpenDashboardTab('messagerie')}
        className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
          isMessages ? 'text-[#EA580C]' : 'text-[#52635B]'
        }`}
      >
        <MessageSquare className="w-5 h-5" />
        <span>Messages</span>
        {unreadNotifications > 0 && (
          <span className="absolute top-0.5 right-3 min-w-[15px] h-[15px] px-1 rounded-full bg-[#EA580C] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
            {unreadNotifications}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => onOpenDashboardTab('reservations')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
          isSpace ? 'text-[#EA580C]' : 'text-[#52635B]'
        }`}
      >
        <User className="w-5 h-5" />
        <span>Espace</span>
      </button>
    </nav>
  );
}
