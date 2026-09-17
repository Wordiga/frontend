"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** 스크롤 헤더 높이 정도 아래를 "지금 보고 있는 구획"의 기준선으로 씁니다. */
const REFERENCE_LINE_PX = 200;

/**
 * 스크롤에 따라 화면 상단 부근에 걸린 추천 구획(개인화/계절/인기)을 추적합니다.
 * 지도가 세 구획을 한 번에 다 마커로 그리면 너무 많아져서, "지금 스크롤 중
 * 보이는 구획"만 지도에 표시하기 위한 용도입니다.
 *
 * `widgets/plan-detail`의 `useActiveDay`와 같은 기법(heading의
 * `getBoundingClientRect()`를 rAF로 스로틀해서 읽는 방식)입니다 — 두 위젯은
 * FSD상 서로 import할 수 없어(형제 슬라이스) 별도로 둡니다.
 */
export function useActiveRecommendSection<T extends string>(
  initialSectionId: T | null,
) {
  const [activeSectionId, setActiveSectionId] = useState<T | null>(
    initialSectionId,
  );
  const elementsRef = useRef(new Map<T, HTMLElement>());
  const rafRef = useRef<number | null>(null);

  const recompute = useCallback(() => {
    let bestId: T | null = null;
    let bestTop = -Infinity;

    for (const [id, element] of elementsRef.current) {
      const top = element.getBoundingClientRect().top;
      if (top > REFERENCE_LINE_PX) continue; // 아직 기준선 아래(안 지남)
      if (top > bestTop) {
        bestTop = top;
        bestId = id;
      }
    }

    if (bestId !== null) setActiveSectionId(bestId);
  }, []);

  const scheduleRecompute = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      recompute();
    });
  }, [recompute]);

  useEffect(() => {
    window.addEventListener("scroll", scheduleRecompute, { passive: true });
    window.addEventListener("resize", scheduleRecompute);
    scheduleRecompute();

    return () => {
      window.removeEventListener("scroll", scheduleRecompute);
      window.removeEventListener("resize", scheduleRecompute);
      // cleanup에서 rafRef를 null로 안 돌리면 StrictMode의 이중 cleanup 이후
      // scheduleRecompute의 "이미 예약됨" 가드가 영원히 막힘 (use-active-day.ts와
      // 같은 함정 — 반드시 같이 null 처리).
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [scheduleRecompute]);

  const registerSection = useCallback(
    (id: T) => (element: HTMLElement | null) => {
      if (element) elementsRef.current.set(id, element);
      else elementsRef.current.delete(id);
      scheduleRecompute();
    },
    [scheduleRecompute],
  );

  return { activeSectionId, registerSection };
}
