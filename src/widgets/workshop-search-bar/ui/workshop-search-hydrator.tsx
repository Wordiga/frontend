"use client";

import { useEffect } from "react";

import { useWorkshopSearchStore } from "../model/workshop-search-store";

/**
 * 앱 진입 시(RootLayout) 한 번 렌더링해서 localStorage에 저장된 검색 조건을
 * Zustand 스토어로 읽어들입니다. 화면에는 아무것도 그리지 않습니다.
 * (`entities/auth/ui/auth-hydrator.tsx`와 동일한 패턴)
 */
export function WorkshopSearchHydrator() {
  useEffect(() => {
    useWorkshopSearchStore.persist.rehydrate();
  }, []);

  return null;
}
