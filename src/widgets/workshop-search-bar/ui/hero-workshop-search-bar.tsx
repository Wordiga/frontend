"use client";

import { useEffect, useRef } from "react";
import { useInView } from "motion/react";

import { useSearchBarCollapseStore } from "../model/search-bar-collapse-store";

import { WorkshopSearchBar } from "./workshop-search-bar";

/**
 * 헤더 높이(h-16 = 64px)에 여유분을 더한 값.
 * 검색바가 헤더에 완전히 가려지기 직전에 헤더 검색바가 나타나도록 조금 앞당깁니다.
 */
const COLLAPSE_OFFSET = "-88px 0px 0px 0px";

interface HeroWorkshopSearchBarProps {
  onSearch?: () => void;
}

/**
 * 히어로 영역의 검색바.
 *
 * 스크롤로 헤더 아래에 가려지면 `search-bar-collapse-store`에 알려,
 * 헤더의 축소형 검색바(`HeaderWorkshopSearchBar`)가 대신 나타나도록 합니다.
 * 스크롤 프레임마다 레이아웃을 읽지 않도록 IntersectionObserver 기반의
 * `useInView`를 사용합니다.
 */
export function HeroWorkshopSearchBar({
  onSearch,
}: HeroWorkshopSearchBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const setCollapsed = useSearchBarCollapseStore((state) => state.setCollapsed);
  const isVisible = useInView(ref, { margin: COLLAPSE_OFFSET });

  useEffect(() => {
    setCollapsed(!isVisible);
  }, [isVisible, setCollapsed]);

  // 이 화면을 벗어나면 헤더의 검색바도 함께 사라져야 합니다.
  useEffect(() => () => setCollapsed(false), [setCollapsed]);

  return (
    <div ref={ref} className="flex justify-center">
      <WorkshopSearchBar onSearch={onSearch} />
    </div>
  );
}
