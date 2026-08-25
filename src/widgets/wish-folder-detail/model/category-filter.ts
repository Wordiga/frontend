/**
 * 폴더 상세 화면 상단 카테고리 탭. `contentTypeId` 기반으로 직접 그룹핑합니다
 * (백엔드가 별도 카테고리 그룹 코드를 내려주지 않음). 문화시설(14)·축제공연행사(15)·
 * 쇼핑(38)은 마땅한 탭이 없어 '전체'에서만 노출됩니다.
 */
export type WishCategoryFilter =
  "ALL" | "TOUR_EXPERIENCE" | "FOOD_CAFE" | "STAY";

export const CATEGORY_FILTERS: WishCategoryFilter[] = [
  "ALL",
  "TOUR_EXPERIENCE",
  "FOOD_CAFE",
  "STAY",
];

export const CATEGORY_FILTER_LABEL: Record<WishCategoryFilter, string> = {
  ALL: "전체",
  TOUR_EXPERIENCE: "관광지/체험",
  FOOD_CAFE: "맛집/카페",
  STAY: "숙소",
};

const CATEGORY_FILTER_CONTENT_TYPE_IDS: Record<
  Exclude<WishCategoryFilter, "ALL">,
  string[]
> = {
  TOUR_EXPERIENCE: ["12", "25", "28"],
  FOOD_CAFE: ["39"],
  STAY: ["32"],
};

export function matchesCategoryFilter(
  contentTypeId: string | null,
  filter: WishCategoryFilter,
) {
  if (filter === "ALL") return true;
  if (!contentTypeId) return false;
  return CATEGORY_FILTER_CONTENT_TYPE_IDS[filter].includes(contentTypeId);
}
