"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** 스크롤 헤더(추후 sticky) 높이 정도 아래를 "지금 보고 있는 줄"의 기준선으로 씁니다. */
const REFERENCE_LINE_PX = 120;

/**
 * 스크롤에 따라 화면 상단 부근에 걸린 일자를 추적합니다(지도 일자 포커싱용,
 * Figma "스크롤 시 N일차로 포커싱").
 *
 * `IntersectionObserver`로 좁은 트리거 밴드를 두는 방식은 마지막 일자 근처에서
 * **문서 길이가 짧아 그 밴드까지 스크롤할 여백 자체가 없는 경우**(콘텐츠가 적은
 * 2~3일 일정처럼 마지막 섹션이 화면 바닥에 붙어 더 못 올라가는 경우) 마지막
 * 일자가 영영 활성화되지 않는 문제가 있어, 대신 "기준선보다 위에 있는 heading 중
 * 가장 아래(=가장 최근에 지난)"를 직접 계산합니다. 스크롤마다 각 heading의
 * `getBoundingClientRect()`만 읽는 가벼운 계산이라 `requestAnimationFrame`으로
 * 묶어 스크롤 이벤트를 써도 괜찮습니다.
 *
 * `registerDay(dayNumber)`가 반환하는 콜백을 각 일자 heading에 `ref`로 답니다.
 */
export function useActiveDay(dayNumbers: number[]) {
  const [activeDay, setActiveDay] = useState(dayNumbers[0] ?? 1);
  const elementsRef = useRef(new Map<number, HTMLElement>());
  const rafRef = useRef<number | null>(null);

  const recompute = useCallback(() => {
    let bestDayNumber: number | null = null;
    let bestTop = -Infinity;

    for (const [dayNumber, element] of elementsRef.current) {
      const top = element.getBoundingClientRect().top;
      if (top > REFERENCE_LINE_PX) continue; // 아직 기준선 아래(안 지남)
      if (top > bestTop) {
        bestTop = top;
        bestDayNumber = dayNumber;
      }
    }

    if (bestDayNumber !== null) setActiveDay(bestDayNumber);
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
      // `cancelAnimationFrame`만 부르고 `rafRef.current`를 null로 되돌리지
      // 않으면, `scheduleRecompute`의 "이미 예약됨" 가드(`!== null`)가 취소된
      // 요청 id를 계속 "아직 대기 중"으로 착각해 그 뒤로는 영원히 새 프레임을
      // 예약하지 않습니다 — React StrictMode가 마운트 직후 이 클린업을 한
      // 번 더 부르는 개발 모드에서 실제로 재현됨(스크롤해도 활성 일자가 전혀
      // 안 바뀌는 버그의 원인이었습니다).
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [scheduleRecompute]);

  const registerDay = useCallback(
    (dayNumber: number) => (element: HTMLElement | null) => {
      if (element) elementsRef.current.set(dayNumber, element);
      else elementsRef.current.delete(dayNumber);
    },
    [],
  );

  return { activeDay, registerDay };
}
