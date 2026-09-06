import { readMockStorage, writeMockStorage } from "./mock-storage";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 위시 저장소 자체를 shared에 둔 이유: 관광 콘텐츠 목(`tourism-content-mock.ts`)이
 * 목록·상세 응답의 `isWished`를 계산하려면 이 저장소를 읽어야 하는데, entities는
 * 서로 import할 수 없습니다(FSD 단방향 규칙). `entities/wish/api/wish-mock.ts`도
 * 같은 저장소를 씁니다 — 위시 CRUD 자체(폴더 분류 등 Wish 도메인 로직)는 여전히
 * 그쪽 책임이고, 여기는 저장 위치와 "이 콘텐츠가 위시됐는가"만 담당합니다.
 */
export interface MockWishRecord {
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

export const WISH_MOCK_STORAGE_KEY = "wordiga-mock-wishes";

export function readMockWishes(): MockWishRecord[] {
  return readMockStorage<MockWishRecord[]>(WISH_MOCK_STORAGE_KEY, []);
}

export function writeMockWishes(wishes: MockWishRecord[]): void {
  writeMockStorage(WISH_MOCK_STORAGE_KEY, wishes);
}

/** 목록·상세 목의 `isWished` 계산용. 로그인 여부는 호출부가 따로 확인하세요. */
export function isMockContentWished(contentId: string): boolean {
  return readMockWishes().some((wish) => wish.contentId === contentId);
}
