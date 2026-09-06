"use client";

import { useQuery } from "@tanstack/react-query";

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
