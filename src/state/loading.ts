import { create } from 'zustand';

/**
 * Download progress of the 3D room (GLB + Draco decoder), fed by three's
 * DefaultLoadingManager inside the lazily loaded scene chunk.
 */
interface LoadingState {
  /** 0–100 */
  progress: number;
  active: boolean;
  errors: number;
}

export const useLoading = create<LoadingState>()(() => ({ progress: 0, active: true, errors: 0 }));
