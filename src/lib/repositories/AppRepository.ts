import { AppState } from '@/types';

/**
 * Repository interface for application state persistence.
 * Future implementations can swap LocalStorageRepository for APIRepository
 * without modifying UI components.
 */
export interface IAppRepository {
  load(): AppState;
  save(state: AppState): void;
  reset(): AppState;
  exportJson(state: AppState): string;
  importJson(json: string): AppState;
}
