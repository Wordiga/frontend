/**
 * [임시] 오프셋 페이지네이션 테스트 페이지의 데이터 진입점.
 *
 * 지금은 실제 백엔드(`/api/v1/tourism/contents`)를 호출합니다.
 *
 * ── 목 데이터로 바꾸는 방법 ────────────────────────────────
 * TourAPI 일일 한도(1000건) 때문에 검증을 반복하면 하루치가 소진됩니다.
 * 그럴 때는 아래 `[목 데이터]` 주석 블록을 해제하고 같은 이름의 실제 호출 함수를
 * 주석 처리하세요. (`map-offset-mock.ts`가 그대로 대체합니다)
 * ──────────────────────────────────────────────────────────
 */
import { api } from "@/shared/api/instance";

import { getTourismContentList as getTourismContentListFromApi } from "@/entities/tourism-content/api/tourism-content-api";
import type { TourismContentListParams } from "@/entities/tourism-content/model/types";

import type { MapOffsetCategoryId } from "./map-offset-category";
// [목 데이터]
// import type { TourismContentListResponse } from "@/entities/tourism-content/model/types";
// import {
//   fetchMockSigunguList,
//   fetchMockTourismContentList,
// } from "./map-offset-mock";

/** `GET /api/v1/tourism/contents/sigungu` 응답 항목 (백엔드 `SigunguResponse`). */
export interface Sigungu {
  /** 법정동 시군구 코드. 목록 API의 `lDongSignguCd`로 그대로 넘깁니다. */
  code: string;
  name: string;
}

/**
 * 목록 조회 파라미터.
 *
 * 백엔드 스펙(`TourismContentListParams`)에 `category`를 얹었습니다.
 * 실제 API에는 없는 값이라, 카테고리 → `contentTypeId` 변환은 아직 못 넘깁니다.
 * (지금 백엔드는 `contentTypeId`가 단일 값이라 "관광지/체험"처럼 여러 타입을 묶은
 *  카테고리는 한 번의 호출로 표현할 수 없습니다 — 백엔드 협의 필요)
 */
export interface MapOffsetListParams extends TourismContentListParams {
  category?: MapOffsetCategoryId | null;
}

/** 충청남도 시군구 목록. 인증 불필요. */
export function getSigunguList() {
  return api.get<Sigungu[]>("/api/v1/tourism/contents/sigungu", {
    auth: false,
  });
}

/**
 * 관광 콘텐츠 목록. entities의 호출을 그대로 재사용했습니다.
 *
 * `category`는 백엔드에 없는 파라미터라 여기서 떨어뜨립니다.
 * (그래서 지금은 카테고리 필터가 실제 API 결과에 영향을 주지 않습니다 — 위 주석 참고)
 */
export function getTourismContentList({
  // rest에서 빼내는 것 자체가 목적이라 본문에서 쓰이지 않습니다.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  category,
  ...params
}: MapOffsetListParams = {}) {
  return getTourismContentListFromApi(params);
}

// [목 데이터]
// export function getSigunguList(): Promise<Sigungu[]> {
//   return fetchMockSigunguList();
// }
//
// export function getTourismContentList(
//   params: MapOffsetListParams = {},
// ): Promise<TourismContentListResponse> {
//   return fetchMockTourismContentList(params);
// }
