/**
 * [임시] 오프셋 페이지네이션 테스트 페이지의 데이터 진입점.
 *
 * **지금은 백엔드를 호출하지 않고 `map-offset-mock.ts`의 목 데이터를 씁니다.**
 * TourAPI 일일 한도(1000건) 때문인데, 프론트 목록 요청 1건이 업스트림 12건을 불러서
 * 여러 명이 페이지를 넘겨보기만 해도 하루치가 소진됩니다.
 * 이 브랜치는 팀 비교 테스트용이라 **백엔드 없이 바로 뜨는 쪽**을 기본으로 둡니다.
 *
 * ── 실제 백엔드로 되돌리는 방법 ────────────────────────────────
 *   1. 아래 `[실제 API]` 주석 블록을 전부 해제
 *   2. 같은 이름의 목 위임 함수를 삭제
 *   3. 백엔드 기동: `backend/`에서
 *      `docker compose -f docker-compose.dev.yml up -d --build`
 * ──────────────────────────────────────────────────────────
 */
// [실제 API]
// import { api } from "@/shared/api/instance";

// [실제 API]
// import { getTourismContentList as getTourismContentListFromApi } from "@/entities/tourism-content/api/tourism-content-api";
import type {
  TourismContentListParams,
  TourismContentListResponse,
} from "@/entities/tourism-content/model/types";

import type { MapOffsetCategoryId } from "./map-offset-category";
import {
  fetchMockSigunguList,
  fetchMockTourismContentList,
} from "./map-offset-mock";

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

/** 충청남도 시군구 목록. */
export function getSigunguList(): Promise<Sigungu[]> {
  return fetchMockSigunguList();
}

// [실제 API] 충청남도 시군구 목록. 인증 불필요.
// export function getSigunguList() {
//   return api.get<Sigungu[]>("/api/v1/tourism/contents/sigungu", {
//     auth: false,
//   });
// }

/** 관광 콘텐츠 목록. */
export function getTourismContentList(
  params: MapOffsetListParams = {},
): Promise<TourismContentListResponse> {
  return fetchMockTourismContentList(params);
}

// [실제 API] 관광 콘텐츠 목록. entities의 호출을 그대로 재사용했습니다.
// `category`는 백엔드에 없는 파라미터라 rest에서 떨어뜨립니다.
// (그래서 실제 API 모드에서는 카테고리 필터가 결과에 영향을 주지 않습니다)
// export function getTourismContentList({
//   category,
//   ...params
// }: MapOffsetListParams = {}) {
//   return getTourismContentListFromApi(params);
// }
