import { INITIAL_STATE } from '../data/seed';
import type { AppState } from '../types';

const STORAGE_KEY = 'ivoire_location_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.listings) || !parsed.currentUser) {
      return INITIAL_STATE;
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : INITIAL_STATE.favoriteIds,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_STATE.notifications,
      reports: Array.isArray(parsed.reports) ? parsed.reports : INITIAL_STATE.reports,
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : INITIAL_STATE.conversations,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : INITIAL_STATE.reviews,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : INITIAL_STATE.bookings,
      users: Array.isArray(parsed.users) ? parsed.users : INITIAL_STATE.users,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Stockage local indisponible ou plein : on garde l'état en mémoire
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
