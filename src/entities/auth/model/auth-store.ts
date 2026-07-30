import { create } from "zustand";

import { tokenStorage } from "@/shared/lib/token-storage";

import { decodeJwtPayload } from "../lib/jwt";

import type { AuthUser } from "./types";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** localStorage 읽기는 클라이언트에서만 가능하므로, 첫 마운트 시 hydrate 전에는
   *  인증 여부를 알 수 없습니다. isHydrated로 "아직 판단 전"과 "비로그인"을 구분합니다. */
  isHydrated: boolean;
  login: (token: string) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isHydrated: false,

  login: (token: string) => {
    tokenStorage.set(token);
    const user = decodeJwtPayload<AuthUser>(token);
    set({ user, isAuthenticated: !!user });
  },

  logout: () => {
    tokenStorage.remove();
    set({ user: null, isAuthenticated: false });
  },

  hydrate: () => {
    const token = tokenStorage.get();
    const user = token ? decodeJwtPayload<AuthUser>(token) : null;
    set({ user, isAuthenticated: !!user, isHydrated: true });
  },
}));
