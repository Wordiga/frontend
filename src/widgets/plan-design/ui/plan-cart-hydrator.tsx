"use client";

import { useEffect } from "react";

import { usePlanCartStore } from "@/entities/tourism-content/model/plan-cart-store";

/**
 * 앱 진입 시(RootLayout) 한 번 렌더링해서 localStorage에 저장된 장바구니를
 * Zustand 스토어로 읽어들입니다. 화면에는 아무것도 그리지 않습니다.
 * (`workshop-search-hydrator.tsx`와 동일한 패턴)
 */
export function PlanCartHydrator() {
  useEffect(() => {
    usePlanCartStore.persist.rehydrate();
  }, []);

  return null;
}
