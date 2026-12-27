import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AuthUserDTO } from '../services';

export type AuthSessionStatus = 'checking' | 'authenticated' | 'unauthenticated';

interface AuthStoreState {
  user: AuthUserDTO | null;
  isAuthenticated: boolean;
  isSessionVerified: boolean;
  authStatus: AuthSessionStatus;
  recoveryEmail: string;
  isOtpVerified: boolean;
  authNotice: string | null;
  setUser: (user: AuthUserDTO) => void;
  clearAuth: () => void;
  markSessionVerified: () => void;
  setRecoveryEmail: (email: string) => void;
  setOtpVerified: (verified: boolean) => void;
  setAuthNotice: (notice: string | null) => void;
  resetRecovery: () => void;
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isSessionVerified: false,
      authStatus: 'checking',
      recoveryEmail: '',
      isOtpVerified: false,
      authNotice: null,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: true,
          isSessionVerified: true,
          authStatus: 'authenticated',
          isOtpVerified: false,
          authNotice: null,
        }),

      clearAuth: () =>
        set({
          user: null,
          isAuthenticated: false,
          isSessionVerified: true,
          authStatus: 'unauthenticated',
        }),

      markSessionVerified: () =>
        set((state) => ({
          isSessionVerified: true,
          authStatus: state.user ? 'authenticated' : 'unauthenticated',
        })),

      setRecoveryEmail: (email) =>
        set({
          recoveryEmail: email,
          isOtpVerified: false,
        }),

      setOtpVerified: (verified) => set({ isOtpVerified: verified }),
      setAuthNotice: (notice) => set({ authNotice: notice }),
      resetRecovery: () => set({ isOtpVerified: false }),
    }),
    {
      name: 'pattersync-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
      merge: (persistedState, currentState) => {
        const rawUser = (persistedState as { user?: AuthUserDTO | null } | undefined)?.user ?? null;
        const user =
          rawUser && typeof rawUser.id === 'string' && typeof rawUser.email === 'string'
            ? rawUser
            : null;
        return {
          ...currentState,
          user,
          isAuthenticated: user !== null,
          authStatus: user !== null ? 'authenticated' : 'checking',
        };
      },
    },
  ),
);
