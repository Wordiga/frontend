/**
 * 관광 콘텐츠 도메인 타입.
 *
 * 필드명은 백엔드 응답(`TourismContentDto`)을 그대로 따릅니다.
 * (api-spec.md "1. 관광 콘텐츠 목록 조회" 기준. 임의로 이름을 바꾸지 않습니다)
 */

/** 메인 화면 구역. `POPULAR`(인기) / `SEASONAL`(시기별). */
export type TourismListType = "POPULAR" | "SEASONAL";

/** 관광타입 ID → 한글 라벨. (tourism-content-api.md의 contentTypeId 표) */
export const CONTENT_TYPE_LABEL: Record<string, string> = {
  "12": "관광지",
  "14": "문화시설",
  "15": "축제공연행사",
  "25": "여행코스",
  "28": "레포츠",
  "32": "숙박",
  "38": "쇼핑",
  "39": "음식점",
};

export interface TourismContentSummary {
  contentId: string;
  contentTypeId: string;
  title: string;
  addr1: string | null;
  firstImage: string | null;
  lDongSignguCd: string | null;
  mapx: number | null;
  mapy: number | null;
  /** 카테고리명. 백엔드 DTO에는 있으나 api-spec.md 응답 표에는 누락되어 있어 optional로 둡니다. */
  categoryName?: string | null;
  recommendationScore: number;
  /** 현재 로그인 회원의 위시 등록 여부. 비회원은 항상 `false`입니다. */
  isWished: boolean;
}

export interface TourismContentListResponse {
  items: TourismContentSummary[];
  page: number;
  size: number;
  hasNext: boolean;
}

export interface TourismContentListParams {
  type?: TourismListType;
  /** 계절 정렬 기준 방문일 (`YYYY-MM-DD`). 없으면 백엔드가 오늘을 사용합니다. */
  visitDate?: string;
  keyword?: string;
  contentTypeId?: string;
  lDongSignguCd?: string;
  page?: number;
  /** 1~50. 기본 20. */
  size?: number;
}
