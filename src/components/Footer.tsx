import type { ActivePage } from '../types';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  onSelectCity: (city: string) => void;
  onOpenPublish: () => void;
}

const FOOTER_CITIES = ['Abidjan', 'Bouaké', 'Yamoussoukro', 'San-Pedro', 'Korhogo', 'Daloa', 'Man', 'Gagnoa'];

export function Footer({ onNavigate, onSelectCity, onOpenPublish }: FooterProps) {
  return (
    <footer className="bg-[#0B3D2E] text-white border-t border-[#072B20]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <p className="font-display text-xl font-extrabold tracking-tight text-white">
              IVOIRE LOCATION
            </p>
            <p className="text-sm text-white/80 leading-relaxed max-w-xs">
              Le logement et la mobilité à portée de main. Plateforme de mise en relation vérifiée pour l’immobilier, les résidences meublées et les véhicules en Côte d’Ivoire.
            </p>
            <p className="text-xs text-white/65">
              Paiements pris en charge : Wave · Orange Money · MTN Money · Moov Money · Carte bancaire
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Services</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('immobilier');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Immobilier
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('residences');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Résidences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('automobile');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Automobile
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('carte');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Carte interactive
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Villes couvertes</h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-white/75">
              {FOOTER_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => onSelectCity(city)}
                  className="text-left hover:text-white transition-colors cursor-pointer"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Propriétaires & agences</h3>
            <p className="text-sm text-white/75 leading-relaxed">
              Publiez vos biens après vérification d’identité ou de mandat pour inspirer confiance aux locataires.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenPublish}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
              >
                Publier un bien
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('espace');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 text-sm font-medium text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                Mon espace
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/65">
          <p>© 2026 IVOIRE LOCATION. Tous droits réservés. Devise officielle : Franc CFA (FCFA).</p>
          <p>Plateforme pensée pour Abidjan, Bouaké, Yamoussoukro et toutes les régions de Côte d’Ivoire.</p>
        </div>
      </div>
    </footer>
  );
}
