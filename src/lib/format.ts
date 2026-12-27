import type { BillingUnit, ListingCategory, VerificationStatus } from '../types';

export const PLATFORM_COMMISSION_RATE = 0.05;

export function formatFcfa(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR').replace(/\u202f/g, ' ')} FCFA`;
}

export function formatFcfaCompact(amount: number): string {
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1);
    return `${val.replace('.', ',')}M F`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k F`;
  }
  return `${amount} F`;
}

export function formatUnitLabel(unit: BillingUnit, plural = false): string {
  if (unit === 'jour') return plural ? 'jours' : 'jour';
  if (unit === 'semaine') return plural ? 'semaines' : 'semaine';
  return 'mois';
}

export function formatCategoryLabel(category: ListingCategory): string {
  if (category === 'immobilier') return 'Immobilier';
  if (category === 'residences') return 'Résidences';
  return 'Automobile';
}

export function formatVerificationLabel(status: VerificationStatus): string {
  switch (status) {
    case 'verifie':
      return 'Identité vérifiée';
    case 'en_attente':
      return 'Vérification en cours';
    case 'rejete':
      return 'Justificatif refusé';
    default:
      return 'Non vérifié';
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function createReference(prefix = 'IVL'): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${suffix}`;
}

export function normalizeCiPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+225')) return digits;
  const clean = digits.replace(/^0+/, '');
  return `+225 ${digits.length === 10 ? digits : clean}`;
}
