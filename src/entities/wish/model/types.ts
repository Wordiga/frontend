/**
 * 위시(위시리스트) 도메인 타입.
 * 필드명은 백엔드 `WishResponse` / `WishFolderResponse`를 그대로 따릅니다.
 * (api-spec.md 3~6)
 */

export interface Wish {
  id: number;
  contentId: string;
  contentTypeId: string | null;
  title: string;
  firstImage: string | null;
  addr1: string | null;
  mapx: number | null;
  mapy: number | null;
  lDongSignguCd: string | null;
  sigunguName: string | null;
  folderName: string;
  createdAt: string;
}

export interface WishFolder {
  folderName: string;
  lDongSignguCd: string | null;
  count: number;
  /** 폴더에서 가장 최근에 저장한 위시의 대표 이미지. */
  thumbnailUrl: string | null;
}

export interface WishMutationRequest {
  contentId: string;
}
