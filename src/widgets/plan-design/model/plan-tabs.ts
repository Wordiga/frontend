/**
 * 일정설계 화면 상단 탭.
 *
 * ⚠️ `contentTypeIds`는 **아직 조회에 그대로 쓸 수 없습니다.**
 * 목록 API(`GET /api/v1/tourism/contents`)의 `contentTypeId`는 단일 값이라
 * "관광지/체험"처럼 여러 타입을 묶은 탭을 한 번의 호출로 표현할 수 없습니다.
 * 아래 값은 관광타입 ID 기준의 **임시 묶음**이고, 기획에서 확정된 관련분류체계를
 * 받으면 이 표만 갈아끼우면 됩니다 — 화면·조회 코드는 건드릴 필요가 없습니다.
 *
 * 그때까지는 `getTabContentTypeId()`가 대표 타입 1개만 넘깁니다.
 */

export type PlanTabId = "RECOMMENDED" | "ATTRACTION" | "FOOD" | "STAY";

export interface PlanTab {
  id: PlanTabId;
  label: string;
  /**
   * 이 탭에 속하는 관광타입 ID. 배열의 **첫 번째가 대표 타입**입니다.
   * `RECOMMENDED`는 관광타입이 아니라 추천 점수 기준이라 비어 있습니다.
   */
  contentTypeIds: readonly string[];
}

export const PLAN_TABS: readonly PlanTab[] = [
  { id: "RECOMMENDED", label: "추천", contentTypeIds: [] },
  {
    id: "ATTRACTION",
    label: "관광지/체험",
    // 관광지 · 문화시설 · 축제공연행사 · 여행코스 · 레포츠 · 쇼핑
    contentTypeIds: ["12", "14", "15", "25", "28", "38"],
  },
  { id: "FOOD", label: "맛집/카페", contentTypeIds: ["39"] },
  { id: "STAY", label: "숙소", contentTypeIds: ["32"] },
];

export const DEFAULT_PLAN_TAB: PlanTabId = "RECOMMENDED";

/**
 * 탭 → 조회에 넘길 `contentTypeId`.
 *
 * 다중 타입을 못 보내는 동안의 임시 규칙입니다: 대표 타입 1개만 넘기고,
 * 추천 탭은 타입 필터 없이 전체를 봅니다. API가 다중 값을 받게 되면
 * 이 함수가 배열을 그대로 돌려주도록 바꾸면 됩니다.
 */
export function getTabContentTypeId(tabId: PlanTabId): string | undefined {
  return PLAN_TABS.find((tab) => tab.id === tabId)?.contentTypeIds[0];
}

/**
 * 관광타입 ID → 이 값이 속한 탭.
 *
 * 장바구니가 담긴 콘텐츠를 "관광지/체험 · 맛집/카페 · 숙소"로 묶어 보여줄 때 씁니다
 * (Figma node-id=1487-9828). 표에 없는 타입은 `RECOMMENDED`가 아니라 `ATTRACTION`으로
 * 묶습니다 — 추천 탭은 타입이 아니라 추천 점수 기준이라 콘텐츠 자체는 항상 다른 탭
 * 타입에도 속해 있고(`getTabContentTypeId`와 대칭), 여기서 `undefined`를 돌려주면
 * 장바구니에서 그 콘텐츠가 어느 그룹에도 안 보이게 됩니다.
 */
export function getPlanTabForContentType(contentTypeId: string): PlanTabId {
  const tab = PLAN_TABS.find(
    (tab) =>
      tab.id !== "RECOMMENDED" && tab.contentTypeIds.includes(contentTypeId),
  );

  return tab?.id ?? "ATTRACTION";
}
