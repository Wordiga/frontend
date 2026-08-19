"use client";

import { useQuery } from "@tanstack/react-query";

import { getSigunguList, getTourismContentList } from "./map-offset-api";
import type { MapOffsetCategoryId } from "./map-offset-category";

/**
 * 한 페이지에 담을 콘텐츠 수.
 *
 * 백엔드 기본값은 20이지만, 이 화면은 좌측 2열 카드 그리드(8행)에 딱 떨어지도록
 * 16으로 호출합니다. 지도에 뜨는 마커도 이 페이지의 콘텐츠 16개와 1:1로 대응합니다.
 */
export const PAGE_SIZE = 16;

/** 임시 페이지 전용 쿼리 키. 기존 `tourismContentKeys`와 캐시가 섞이지 않도록 분리합니다. */
const mapOffsetKeys = {
  sigungu: ["map-offset", "sigungu"] as const,
  contents: (
    lDongSignguCd: string | null,
    category: MapOffsetCategoryId | null,
    page: number,
  ) => ["map-offset", "contents", lDongSignguCd, category, page] as const,
};

export function useSigunguList() {
  return useQuery({
    queryKey: mapOffsetKeys.sigungu,
    queryFn: getSigunguList,
    // 백엔드에 하드코딩된 고정 목록이라 다시 받아올 이유가 없습니다.
    staleTime: Infinity,
  });
}

/**
 * 시군구 + 카테고리로 필터링된 관광 콘텐츠 **한 페이지**.
 *
 * 무한스크롤(`useInfiniteQuery`)과 달리 페이지마다 독립된 쿼리 키를 씁니다.
 * 이미 본 페이지로 되돌아가면 캐시에서 즉시 나오고, 마커도 그 페이지 것만 그립니다.
 *
 * (`lDongSignguCd`가 null이면 충남 전체, `category`가 null이면 전체 카테고리)
 */
export function useTourismContentsPage(
  lDongSignguCd: string | null,
  category: MapOffsetCategoryId | null,
  page: number,
) {
  return useQuery({
    queryKey: mapOffsetKeys.contents(lDongSignguCd, category, page),
    queryFn: () =>
      getTourismContentList({
        lDongSignguCd: lDongSignguCd ?? undefined,
        category,
        page,
        size: PAGE_SIZE,
      }),
    /**
     * **페이지를 넘길 때만** 이전 결과를 유지합니다.
     *
     * 페이지 이동은 같은 목록 안의 이동이라 화면이 비면 깜빡임으로 보이지만,
     * 필터를 바꾸는 건 목록 자체가 달라지는 것이라 이전 지역의 카드/마커가
     * 남아 있으면 오히려 잘못된 상태로 읽힙니다. 그래서 필터가 바뀌면
     * placeholder를 버리고 로딩 상태로 돌아갑니다.
     */
    placeholderData: (previousData, previousQuery) => {
      const previousKey = previousQuery?.queryKey;
      if (!previousKey) return undefined;

      const isSameFilter =
        previousKey[2] === lDongSignguCd && previousKey[3] === category;
      return isSameFilter ? previousData : undefined;
    },
  });
}
