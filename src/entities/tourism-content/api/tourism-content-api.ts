import { api } from "@/shared/api/instance";

import type {
  TourismContentListParams,
  TourismContentListResponse,
} from "../model/types";

/**
 * 관광 콘텐츠 목록 조회 (api-spec.md 1)
 *
 * `GET /api/v1/tourism/contents` — 인증 불필요.
 */
export function getTourismContentList(params: TourismContentListParams = {}) {
  return api.get<TourismContentListResponse>("/api/v1/tourism/contents", {
    auth: false,
    params: { ...params },
  });
}
