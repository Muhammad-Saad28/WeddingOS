import { AppState } from '@/types';
import { SEED_DATA } from '@/data/seed/seedData';
import { IAppRepository } from './AppRepository';

const STORAGE_KEY = 'weddingos_v2_state';

export class LocalStorageRepository implements IAppRepository {
  load(): AppState {
    if (typeof window === 'undefined') {
      return structuredClone(SEED_DATA);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = structuredClone(SEED_DATA);
        this.save(initial);
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.businesses)) {
        const fallback = structuredClone(SEED_DATA);
        this.save(fallback);
        return fallback;
      }
      return {
        ...structuredClone(SEED_DATA),
        ...parsed,
      };
    } catch {
      const fallback = structuredClone(SEED_DATA);
      this.save(fallback);
      return fallback;
    }
  }

  save(state: AppState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist state to localStorage:', err);
    }
  }

  reset(): AppState {
    const fresh = structuredClone(SEED_DATA);
    this.save(fresh);
    return fresh;
  }

  exportJson(state: AppState): string {
    return JSON.stringify(state, null, 2);
  }

  importJson(json: string): AppState {
    const parsed = JSON.parse(json) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.businesses)) {
      throw new Error('Invalid backup JSON structure.');
    }
    const merged: AppState = {
      ...structuredClone(SEED_DATA),
      ...parsed,
    };
    this.save(merged);
    return merged;
  }
}

export const appRepository = new LocalStorageRepository();
