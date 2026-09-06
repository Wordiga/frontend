import type { TourismThemeCode } from "@/entities/tourism-content/model/types";

/**
 * 일정설계 화면 상단 탭.
 *
 * 2026-09-07부터 목록 API(`GET /api/v1/tourism/contents`)가 각 콘텐츠의
 * 화면 대분류 테마(`theme`)를 직접 내려줘서, 탭이 관광타입 ID를 임의로 묶던
 * 이전 방식(`contentTypeIds`)을 걷어내고 테마 코드로 바로 조회합니다.
 */

export type PlanTabId = "RECOMMENDED" | "ATTRACTION" | "FOOD" | "STAY";

export interface PlanTab {
  id: PlanTabId;
  label: string;
  /** `RECOMMENDED`는 테마가 아니라 추천 점수 기준이라 `null`. */
  themeCode: TourismThemeCode | null;
}

export const PLAN_TABS: readonly PlanTab[] = [
  { id: "RECOMMENDED", label: "추천", themeCode: null },
  {
    id: "ATTRACTION",
    label: "관광지/체험",
    themeCode: "ATTRACTION_EXPERIENCE",
  },
  { id: "FOOD", label: "맛집/카페", themeCode: "FOOD_CAFE" },
  { id: "STAY", label: "숙소", themeCode: "LODGING" },
];

export const DEFAULT_PLAN_TAB: PlanTabId = "RECOMMENDED";

/** 탭 → 조회에 넘길 `theme`. 추천 탭은 테마 필터 없이 전체를 봅니다. */
export function getTabThemeCode(
  tabId: PlanTabId,
): TourismThemeCode | undefined {
  return PLAN_TABS.find((tab) => tab.id === tabId)?.themeCode ?? undefined;
}

/**
 * 테마 코드 → 이 값이 속한 탭.
 *
 * 장바구니가 담긴 콘텐츠를 "관광지/체험 · 맛집/카페 · 숙소"로 묶어 보여줄 때 씁니다
 * (Figma node-id=1487-9828). 정책에 없는 테마(`null`)는 `RECOMMENDED`가 아니라
 * `ATTRACTION`으로 묶습니다 — 추천 탭은 테마가 아니라 추천 점수 기준이라 콘텐츠
 * 자체는 항상 다른 탭 테마에도 속해 있고(`getTabThemeCode`와 대칭), 여기서
 * `undefined`를 돌려주면 장바구니에서 그 콘텐츠가 어느 그룹에도 안 보이게 됩니다.
 */
export function getPlanTabForTheme(themeCode: string | null): PlanTabId {
  const tab = PLAN_TABS.find(
    (tab) => tab.id !== "RECOMMENDED" && tab.themeCode === themeCode,
  );

  return tab?.id ?? "ATTRACTION";
}
