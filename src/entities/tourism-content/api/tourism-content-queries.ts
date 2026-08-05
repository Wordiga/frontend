"use client";

import { useQuery } from "@tanstack/react-query";

import type { TourismContentListParams } from "../model/types";

import { getTourismContentList } from "./tourism-content-api";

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
};

export function useTourismContentList(params: TourismContentListParams = {}) {
  return useQuery({
    queryKey: tourismContentKeys.list(params),
    queryFn: () => getTourismContentList(params),
  });
}
