"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import type {
  TourismContentDetailParams,
  TourismContentListParams,
} from "../model/types";

import {
  getSigunguList,
  getTourismCategories,
  getTourismContentDetail,
  getTourismContentList,
} from "./tourism-content-api";

/**
 * 쿼리 키 팩토리.
 * 목록은 파라미터 조합마다 캐시가 갈리므로, 부분 무효화가 가능하도록 계층을 둡니다.
 * (`invalidateQueries({ queryKey: tourismContentKeys.lists() })` → 모든 목록 무효화)
 */
export const tourismContentKeys = {
  all: ["tourism-contents"] as const,
  lists: () => [...tourismContentKeys.all, "list"] as const,
  list: (params: TourismContentListParams) =>
    [...tourismContentKeys.lists(), params] as const,
  /**
   * 추천 구획(`useTourismContentSection`, 무한 스크롤)도 `lists()` 하위에 둡니다.
   * `useToggleWishlist`의 낙관적 업데이트가 `tourismContentKeys.lists()` 전체를
   * 대상으로 캐시를 patch하는데(→ 그 파일 참고), 여기서 갈라놓으면 그 patch가
   * 이 캐시엔 안 닿아 추천 탭 카드·모달의 하트가 안 바뀝니다(실제로 겪었던
   * 회귀 — 반드시 `lists()` 하위 유지).
   */
  sections: () => [...tourismContentKeys.lists(), "section"] as const,
  section: (params: TourismContentListParams) =>
    [...tourismContentKeys.sections(), params] as const,
  details: () => [...tourismContentKeys.all, "detail"] as const,
  detail: (contentId: string, params: TourismContentDetailParams = {}) =>
    [...tourismContentKeys.details(), contentId, params] as const,
  sigungu: () => [...tourismContentKeys.all, "sigungu"] as const,
  categories: () => [...tourismContentKeys.all, "categories"] as const,
};

interface UseTourismContentListOptions {
  /** 예: 일정설계 화면에서 지금 보이지 않는 탭의 목록은 받아오지 않을 때 false. */
  enabled?: boolean;
}

export function useTourismContentList(
  params: TourismContentListParams = {},
  { enabled = true }: UseTourismContentListOptions = {},
) {
  return useQuery({
    queryKey: tourismContentKeys.list(params),
    queryFn: () => getTourismContentList(params),
    enabled,
  });
}

/** `/plan` 추천 탭 한 구획에 고정으로 쓸 페이지 크기. */
const RECOMMEND_SECTION_SIZE = 6;

/**
 * 추천 탭 한 구획의 최대 페이지 수(초기 1페이지 + "더보기" 4번 = 최대 30개).
 * 지도 마커가 무한정 늘어나는 걸 막기 위한 상한 — 백엔드에 더 있어도 여기서 끊습니다.
 */
const RECOMMEND_SECTION_MAX_PAGES = 5;

interface UseTourismContentSectionOptions {
  /** 예: 로그인해야만 켜지는 개인화 구획. */
  enabled?: boolean;
}

/**
 * 추천 탭 한 구획("더 많은 관광지 찾아보기") 전용 훅.
 *
 * 카테고리 탭의 `useTourismContentList`는 페이지 번호를 눌러 목록을 통째로
 * 교체하지만, 추천 구획은 "더보기"를 누를 때마다 같은 목록에 이어붙여야 해서
 * `useInfiniteQuery`로 각 페이지를 누적합니다. `size`는 6으로 고정합니다.
 */
export function useTourismContentSection(
  params: Omit<TourismContentListParams, "page" | "size"> = {},
  { enabled = true }: UseTourismContentSectionOptions = {},
) {
  return useInfiniteQuery({
    queryKey: tourismContentKeys.section(params),
    queryFn: ({ pageParam }) =>
      getTourismContentList({
        ...params,
        page: pageParam,
        size: RECOMMEND_SECTION_SIZE,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasNext && allPages.length < RECOMMEND_SECTION_MAX_PAGES
        ? lastPage.page + 1
        : undefined,
    enabled,
  });
}

interface UseTourismContentDetailOptions {
  /** 예: 날짜·인원이 아직 입력되지 않아 만족도 재조회가 필요 없을 때 false로 둡니다. */
  enabled?: boolean;
}

export function useTourismContentDetail(
  contentId: string,
  params: TourismContentDetailParams = {},
  { enabled = true }: UseTourismContentDetailOptions = {},
) {
  return useQuery({
    queryKey: tourismContentKeys.detail(contentId, params),
    queryFn: () => getTourismContentDetail(contentId, params),
    enabled,
  });
}

/** 16개 고정 목록이라 세션 동안은 다시 가져올 필요가 없어 staleTime을 길게 둡니다. */
export function useSigunguList() {
  return useQuery({
    queryKey: tourismContentKeys.sigungu(),
    queryFn: () => getSigunguList(),
    staleTime: Infinity,
  });
}

/**
 * 테마·카테고리 옵션. 일정설계 화면 상단 탭(테마)·하단 칩(카테고리)이 씁니다.
 * 고정 정책 목록이라 세션 동안은 다시 가져올 필요가 없어 staleTime을 길게 둡니다.
 */
export function useTourismCategories() {
  return useQuery({
    queryKey: tourismContentKeys.categories(),
    queryFn: () => getTourismCategories(),
    staleTime: Infinity,
  });
}
