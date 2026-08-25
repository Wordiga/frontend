"use client";

import { useEffect } from "react";

import { useSearchBarCollapseStore } from "../model/search-bar-collapse-store";

/**
 * 히어로 검색바가 없는 화면(콘텐츠 상세 등)에서 헤더의 축소형 검색바
 * (`HeaderWorkshopSearchBar`)를 마운트된 동안 항상 펼쳐진 상태로 고정합니다.
 * `HeroWorkshopSearchBar`가 스크롤로 자동 전환하는 것과 달리, 이 컴포넌트는
 * 화면 진입 시 강제로 켜고 벗어나면 되돌립니다. 화면에는 아무것도 그리지 않습니다.
 */
export function HeaderSearchBarPin() {
  const setCollapsed = useSearchBarCollapseStore((state) => state.setCollapsed);

  useEffect(() => {
    setCollapsed(true);
    return () => setCollapsed(false);
  }, [setCollapsed]);

  return null;
}
