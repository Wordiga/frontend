import { api } from "@/shared/api/instance";

import type {
  TourismContentDetailParams,
  TourismContentDetailResponse,
  TourismContentListParams,
  TourismContentListResponse,
} from "../model/types";

/**
 * 관광 콘텐츠 목록 조회 (api-spec.md 1)
 *
 * `GET /api/v1/tourism/contents` — 인증 불필요(비회원도 200)이지만,
 * 로그인 상태면 토큰을 보내야 응답의 `isWished`가 채워지므로 인증 헤더를 첨부합니다.
 */
export function getTourismContentList(params: TourismContentListParams = {}) {
  return api.get<TourismContentListResponse>("/api/v1/tourism/contents", {
    params: { ...params },
  });
}

/**
 * 관광 콘텐츠 통합 상세 조회 (api-spec.md 2)
 *
 * `GET /api/v1/tourism/contents/{contentId}` — 인증 불필요.
 * 목록 API와 달리 `isWished`를 내려주지 않습니다.
 */
export function getTourismContentDetail(
  contentId: string,
  params: TourismContentDetailParams = {},
) {
  return api.get<TourismContentDetailResponse>(
    `/api/v1/tourism/contents/${contentId}`,
    { params: { ...params }, auth: false },
  );
}
