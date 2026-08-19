"use client";

import { useEffect, useState } from "react";

/**
 * [임시] 값이 잠잠해질 때까지 기다렸다가 반영합니다.
 *
 * 스크롤 중에는 "보이는 카드" 집합이 프레임마다 바뀌는데,
 * 그때마다 지도 마커를 다시 그리고 bounds를 맞추면 화면이 심하게 튑니다.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
