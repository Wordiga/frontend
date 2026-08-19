"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

// 백엔드 대신 목 데이터를 씁니다. 이유와 복구 방법은 map-test-api.ts 상단 참고.
import { getSigunguList, getTourismContentList } from "./map-test-api";
import type { MapTestCategoryId } from "./map-test-category";

/** 무한스크롤 동작을 눈으로 확인하기 좋게 한 페이지를 작게 잡습니다. */
export const PAGE_SIZE = 12;

/** 임시 페이지 전용 쿼리 키. 기존 `tourismContentKeys`와 캐시가 섞이지 않도록 분리합니다. */
const mapTestKeys = {
  sigungu: ["map-test", "sigungu"] as const,
  contents: (
    lDongSignguCd: string | null,
    category: MapTestCategoryId | null,
  ) => ["map-test", "contents", lDongSignguCd, category] as const,
};

export function useSigunguList() {
  return useQuery({
    queryKey: mapTestKeys.sigungu,
    queryFn: getSigunguList,
    // 백엔드에 하드코딩된 고정 목록이라 다시 받아올 이유가 없습니다.
    staleTime: Infinity,
  });
}

/**
 * 시군구 + 카테고리로 필터링된 관광 콘텐츠 무한스크롤.
 *
 * 목록 API가 `hasNext`를 주므로 그걸로 다음 페이지 유무를 판단합니다.
 * (`lDongSignguCd`가 null이면 충남 전체, `category`가 null이면 전체 카테고리)
 */
export function useTourismContentsInfinite(
  lDongSignguCd: string | null,
  category: MapTestCategoryId | null,
) {
  return useInfiniteQuery({
    queryKey: mapTestKeys.contents(lDongSignguCd, category),
    queryFn: ({ pageParam }) =>
      getTourismContentList({
        lDongSignguCd: lDongSignguCd ?? undefined,
        category,
        page: pageParam,
        size: PAGE_SIZE,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? lastPage.page + 1 : undefined,
  });
}
