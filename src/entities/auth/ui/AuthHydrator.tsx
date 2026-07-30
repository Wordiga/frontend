"use client";

import { useEffect } from "react";

import { useAuthStore } from "../model/auth.store";

/**
 * 앱 진입 시(RootLayout) 한 번 렌더링해서 localStorage의 토큰을
 * Zustand 스토어로 읽어들입니다. 화면에는 아무것도 그리지 않습니다.
 */
export function AuthHydrator() {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return null;
}
