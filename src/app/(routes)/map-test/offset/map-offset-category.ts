/**
 * [임시] 오프셋 페이지네이션 테스트 페이지의 카테고리 정의.
 *
 * 무한스크롤 버전(`../infinite-scroll/map-test-category.ts`)과 내용은 같습니다.
 * 두 테스트 페이지가 서로를 import하지 않도록 일부러 복제해 두었습니다.
 * (한쪽을 지워도 다른 쪽이 깨지지 않게 하려는 목적)
 *
 * api·mock·UI가 모두 참조하므로 아무 것도 import하지 않는 독립 파일로 둡니다.
 *
 * 주의: 실제 백엔드의 `contentTypeId`는 **단일 값**이라, 카테고리 하나가
 * 여러 contentTypeId에 걸치는 이 구조를 지금 API로는 한 번에 표현할 수 없습니다.
 * 실제 API로 되돌릴 때 백엔드에 다중 contentTypeId(또는 카테고리 파라미터)를 요청해야 합니다.
 */

export type MapOffsetCategoryId =
  "RECOMMENDED" | "ATTRACTION" | "FOOD" | "STAY";

export interface MapOffsetCategory {
  id: MapOffsetCategoryId;
  label: string;
  /**
   * 이 카테고리에 속하는 관광타입 ID.
   * `RECOMMENDED`는 타입이 아니라 추천 점수 기준이라 비어 있습니다.
   */
  contentTypeIds: readonly string[];
}

export const MAP_OFFSET_CATEGORIES: readonly MapOffsetCategory[] = [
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

/** `RECOMMENDED` 카테고리로 볼 최소 추천 점수. (0~100 중 상위 약 30%) */
export const RECOMMENDED_MIN_SCORE = 70;
