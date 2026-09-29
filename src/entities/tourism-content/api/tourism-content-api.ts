import { api } from "@/shared/api/instance";
import { env } from "@/shared/config/env";

import type {
  SigunguArea,
  ThemeCategoryGroup,
  TourismContentDetailParams,
  TourismContentDetailResponse,
  TourismContentListParams,
  TourismContentListResponse,
  TourismFestivalsParams,
  TourismPlacesParams,
} from "../model/types";

// ⚠️ [임시] 백엔드 전체 목 모드 동안만 쓰는 임시 경로입니다.
// 복구되면 `.env`의 NEXT_PUBLIC_USE_MOCK_API를 지우면 되고,
// 완전히 걷어낼 때는 이 import와 아래 분기 7곳을 지우세요.
// → docs/problem/backend-full-mock-mode.md
import {
  getMockSigunguList,
  getMockTourismCategories,
  getMockTourismContentDetail,
  getMockTourismContentList,
  getMockTourismFestivals,
  getMockTourismPlaces,
} from "./tourism-content-mock";

/**
 * 관광 콘텐츠 목록 조회 (api-spec.md 1)
 *
 * `GET /api/v1/tourism/contents` — 인증 불필요(비회원도 200)이지만,
 * 로그인 상태면 토큰을 보내야 응답의 `isWished`가 채워지므로 인증 헤더를 첨부합니다.
 */
export function getTourismContentList(params: TourismContentListParams = {}) {
  if (env.useMockApi) return getMockTourismContentList(params);

  return api.get<TourismContentListResponse>("/api/v1/tourism/contents", {
    params: { ...params },
    optionalAuth: true,
  });
}

/**
 * 일정 편집 "장소 추가" 목록 조회 (api-spec.md "일정 편집 장소 목록 조회", 백엔드 PR #53)
 *
 * `GET /api/v1/tourism/contents/places` — 축제·숙소를 서버가 항상 제외합니다.
 * 편집 페이지에서 숙소는 "변경"으로만 교체하는 설계라(`use-plan-edit.ts`의
 * `replaceAccommodation`), 이 목록에 숙소가 섞여 "장소 추가"로 두 번째 숙소를
 * 담을 수 있게 되면 `PUT /plans/{planId}/contents`가 뒤늦게 400으로 거부합니다.
 */
export function getTourismPlaces(params: TourismPlacesParams = {}) {
  if (env.useMockApi) return getMockTourismPlaces(params);

  return api.get<TourismContentListResponse>(
    "/api/v1/tourism/contents/places",
    {
      params: { ...params },
      optionalAuth: true,
    },
  );
}

/**
 * 관광 콘텐츠 통합 상세 조회 (api-spec.md 2)
 *
 * `GET /api/v1/tourism/contents/{contentId}` — 인증 불필요(비회원도 200)이지만,
 * 로그인 상태면 토큰을 보내야 응답의 `isWished`가 채워지므로 인증 헤더를 첨부합니다
 * (checklist/backend-pending.md A-5 해결됨).
 */
export function getTourismContentDetail(
  contentId: string,
  params: TourismContentDetailParams = {},
) {
  if (env.useMockApi) return getMockTourismContentDetail(contentId, params);

  return api.get<TourismContentDetailResponse>(
    `/api/v1/tourism/contents/${contentId}`,
    { params: { ...params }, optionalAuth: true },
  );
}

/** 백엔드 KTO 응답 캐시(`CacheConfig`, 6시간)와 같은 주기로 맞춥니다. */
const DETAIL_METADATA_REVALIDATE_SECONDS = 60 * 60 * 6;

/**
 * 검색엔진·링크 미리보기용 메타데이터(`generateMetadata`)에서만 쓰는 상세 조회.
 *
 * 같은 엔드포인트지만 두 가지가 다릅니다.
 * - **항상 비로그인**: 제목·설명·대표 이미지만 쓰므로 `isWished`가 필요 없고, 사용자별
 *   응답이 섞이지 않아야 서버에서 공유 캐시로 둘 수 있습니다.
 * - **Next 데이터 캐시 6시간**: 백엔드 상세 조회는 캐시가 없는 관광사진 검색(KTO)을
 *   매번 부르므로, 조회마다 호출하면 KTO 한도를 그만큼 더 씁니다. 캐시하면 장소별로
 *   6시간에 한 번만 백엔드에 갑니다.
 *
 * 화면 표시용 조회는 기존 `getTourismContentDetail`(로그인 토큰 첨부)을 그대로 씁니다.
 */
export function getTourismContentDetailForMetadata(contentId: string) {
  if (env.useMockApi) return getMockTourismContentDetail(contentId, {});

  return api.get<TourismContentDetailResponse>(
    `/api/v1/tourism/contents/${contentId}`,
    {
      auth: false,
      cache: "force-cache",
      next: { revalidate: DETAIL_METADATA_REVALIDATE_SECONDS },
    },
  );
}

/**
 * 축제·행사 목록 조회 (api-spec.md "축제·행사 목록 조회")
 *
 * `GET /api/v1/tourism/contents/festivals` — 인증 불필요. `visitMonth`는 필수이며,
 * 없으면 백엔드가 400을 반환하므로 호출 전에 값이 있는지 반드시 확인해야 합니다.
 */
export function getTourismFestivals(params: TourismFestivalsParams) {
  if (env.useMockApi) return getMockTourismFestivals(params);

  return api.get<TourismContentListResponse>(
    "/api/v1/tourism/contents/festivals",
    { params: { ...params }, optionalAuth: true },
  );
}

/**
 * 충청남도 시군구 목록 조회 (api-spec.md "충청남도 시군구 목록 조회")
 *
 * `GET /api/v1/tourism/contents/sigungu` — 인증 불필요. `lDongSignguCd` →
 * 시군구명 표시용 (예: 콘텐츠 상세 화면 제목 아래 지역명).
 */
export function getSigunguList() {
  if (env.useMockApi) return getMockSigunguList();

  return api.get<SigunguArea[]>("/api/v1/tourism/contents/sigungu", {
    auth: false,
  });
}

/**
 * 관광 테마·카테고리 목록 조회 (api-spec.md "관광 테마·카테고리 목록 조회")
 *
 * `GET /api/v1/tourism/categories` — 인증 불필요. 일정설계 화면 상단 탭(테마,
 * 단일 선택)·하단 칩(카테고리, 다중 선택) 옵션을 채웁니다.
 */
export function getTourismCategories() {
  if (env.useMockApi) return getMockTourismCategories();

  return api.get<ThemeCategoryGroup[]>("/api/v1/tourism/categories", {
    auth: false,
  });
}
