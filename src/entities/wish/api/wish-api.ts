import { api } from "@/shared/api/instance";

import type { Wish, WishFolder, WishMutationRequest } from "../model/types";

/**
 * 위시 등록 (api-spec.md 3)
 *
 * `POST /api/v1/wishes` — 인증 필수.
 * 콘텐츠 정보는 서버가 관광공사에서 조회하므로 `contentId`만 보냅니다.
 * 이미 등록된 콘텐츠면 새 행을 만들지 않고 기존 위시를 그대로 돌려줍니다.
 */
export function addWish(request: WishMutationRequest) {
  return api.post<Wish>("/api/v1/wishes", request);
}

/**
 * 위시 삭제 (api-spec.md 4)
 *
 * `DELETE /api/v1/wishes` — 인증 필수. 본문이 없는 200 OK를 반환합니다.
 */
export function removeWish(request: WishMutationRequest) {
  return api.delete<void>("/api/v1/wishes", request);
}

/**
 * 위시 지역 폴더 목록 조회 (api-spec.md 5)
 *
 * `GET /api/v1/wishes/folders` — 인증 필수.
 */
export function getWishFolders() {
  return api.get<WishFolder[]>("/api/v1/wishes/folders");
}

/**
 * 폴더별 위시 목록 조회 (api-spec.md 6)
 *
 * `GET /api/v1/wishes/folders/{folderName}` — 인증 필수.
 */
export function getWishesByFolder(folderName: string) {
  return api.get<Wish[]>(
    `/api/v1/wishes/folders/${encodeURIComponent(folderName)}`,
  );
}
