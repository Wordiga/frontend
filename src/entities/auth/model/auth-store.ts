import { create } from "zustand";

import { tokenStorage } from "@/shared/lib/token-storage";

interface AuthState {
  isAuthenticated: boolean;
  /** localStorage 읽기는 클라이언트에서만 가능하므로, 첫 마운트 시 hydrate 전에는
   *  인증 여부를 알 수 없습니다. isHydrated로 "아직 판단 전"과 "비로그인"을 구분합니다. */
  isHydrated: boolean;
  login: (token: string) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isHydrated: false,

  login: (token: string) => {
    tokenStorage.set(token);
    set({ isAuthenticated: true });
  },

  logout: () => {
    tokenStorage.remove();
    set({ isAuthenticated: false });
  },

  hydrate: () => {
    set({ isAuthenticated: !!tokenStorage.get(), isHydrated: true });
  },
}));
