"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** 스크롤 헤더(추후 sticky) 높이 정도 아래를 "지금 보고 있는 줄"의 기준선으로 씁니다. */
const REFERENCE_LINE_PX = 120;

/**
 * 스크롤에 따라 화면 상단 부근에 걸린 일자를 추적합니다(지도 일자 포커싱용,
 * Figma "스크롤 시 N일차로 포커싱").
 *
 * ⚠️ `IntersectionObserver`가 아니라 각 heading의 문서 좌표를 직접 계산합니다 —
 * 콘텐츠가 적어 문서 길이가 짧은 일정(마지막~중간 일자)은 스크롤을 끝까지
 * 해도 트리거 지점에 못 미쳐 영영 활성화되지 않는 경우가 있어서, 트리거
 * 간격이 실제 스크롤 가능 범위(`maxScrollTop`)를 넘어서면 전체 간격을 그
 * 범위 안으로 비례 축소합니다(`scale`) — 그래야 콘텐츠 적은 중간 일자도
 * 자기 몫의 활성화 구간을 갖습니다. 여백이 충분하면 축소율이 1이라 평소와
 * 동일하게 동작합니다.
 *
 * `registerDay(dayNumber)`가 반환하는 콜백을 각 일자 heading에 `ref`로 답니다.
 */
export function useActiveDay(dayNumbers: number[]) {
  const [activeDay, setActiveDay] = useState(dayNumbers[0] ?? 1);
  const elementsRef = useRef(new Map<number, HTMLElement>());
  const rafRef = useRef<number | null>(null);

  const recompute = useCallback(() => {
    const scrollY = window.scrollY;
    const entries = [...elementsRef.current.entries()]
      .map(([dayNumber, element]) => ({
        dayNumber,
        // heading의 "문서 좌표"(스크롤과 무관한 절대 위치) — 뷰포트 기준
        // top은 스크롤할 때마다 바뀌므로 현재 scrollY를 더해 고정 좌표로
        // 바꿉니다.
        docTop: element.getBoundingClientRect().top + scrollY,
      }))
      .sort((a, b) => a.docTop - b.docTop);

    if (entries.length === 0) return;

    const [first, ...rest] = entries;
    if (rest.length === 0) {
      setActiveDay(first.dayNumber);
      return;
    }

    // `scrollY`(서브픽셀)가 정수인 `scrollHeight`/`innerHeight` 계산치보다
    // 반올림 오차만큼 못 미칠 수 있어, 끝까지 스크롤해도 마지막 트리거를
    // 못 만족하는 걸 막기 위한 여유분입니다.
    const EDGE_EPSILON_PX = 2;
    const maxScrollTop = Math.max(
      0,
      document.documentElement.scrollHeight -
        window.innerHeight -
        EDGE_EPSILON_PX,
    );
    const naturalTriggers = rest.map((day) => day.docTop - REFERENCE_LINE_PX);
    const lastNatural = naturalTriggers[naturalTriggers.length - 1];
    const scale =
      lastNatural > maxScrollTop && lastNatural > 0
        ? maxScrollTop / lastNatural
        : 1;

    let bestDayNumber = first.dayNumber;
    for (let i = 0; i < rest.length; i++) {
      if (scrollY >= naturalTriggers[i] * scale) {
        bestDayNumber = rest[i].dayNumber;
      }
    }

    setActiveDay(bestDayNumber);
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
      // ⚠️ null로 되돌리지 않으면 `scheduleRecompute`의 "이미 예약됨" 가드가
      // 취소된 id를 계속 대기 중으로 착각해 이후 새 프레임을 영영 예약 안 함
      // (StrictMode가 마운트 직후 cleanup을 한 번 더 불러 재현됨).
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
