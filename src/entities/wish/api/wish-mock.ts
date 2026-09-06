import { mockDelay } from "@/shared/api/mock/mock-delay";
import {
  readMockStorage,
  writeMockStorage,
} from "@/shared/api/mock/mock-storage";
import {
  findMockContent,
  SIGUNGU_LIST,
} from "@/shared/api/mock/tourism-catalog";

import type { Wish, WishFolder, WishMutationRequest } from "../model/types";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 실 API처럼 등록/삭제가 있는 데이터라 새로고침해도 남아있어야 QA가 됩니다 —
 * localStorage에 위시 목록을 저장합니다(`shared/api/mock/mock-storage.ts`).
 * 콘텐츠 스냅샷(제목·이미지·좌표 등)은 관광 콘텐츠 목과 같은 카탈로그
 * (`shared/api/mock/tourism-catalog.ts`)에서 가져와 화면 간 데이터가 어긋나지
 * 않게 합니다.
 *
 * ── 되돌리는 법 ─────────────────────────────────────────────
 *   `.env`에서 `NEXT_PUBLIC_USE_MOCK_API` 줄을 지운다 (이걸로 끝).
 *   완전히 걷어내려면: 이 파일 삭제 + `wish-api.ts`의 분기 4곳 제거
 * ────────────────────────────────────────────────────────────
 */
export const WISH_MOCK_STORAGE_KEY = "wordiga-mock-wishes";

function readWishes(): Wish[] {
  return readMockStorage<Wish[]>(WISH_MOCK_STORAGE_KEY, []);
}

function writeWishes(wishes: Wish[]): void {
  writeMockStorage(WISH_MOCK_STORAGE_KEY, wishes);
}

export function addMockWish(request: WishMutationRequest): Promise<Wish> {
  const wishes = readWishes();
  const existing = wishes.find((wish) => wish.contentId === request.contentId);
  if (existing) return mockDelay(existing);

  const content = findMockContent(request.contentId);
  const lDongSignguCd = content?.lDongSignguCd ?? null;
  const sigunguName =
    SIGUNGU_LIST.find((area) => area.code === lDongSignguCd)?.name ?? null;
  const nextId = wishes.reduce((max, wish) => Math.max(max, wish.id), 0) + 1;

  const wish: Wish = {
    id: nextId,
    contentId: request.contentId,
    contentTypeId: content?.contentTypeId ?? null,
    title: content?.title ?? `콘텐츠 ${request.contentId}`,
    firstImage: content?.firstImage ?? null,
    addr1: content?.addr1 ?? null,
    mapx: content?.mapx ?? null,
    mapy: content?.mapy ?? null,
    lDongSignguCd,
    sigunguName,
    folderName: sigunguName ?? "위시리스트",
    createdAt: new Date().toISOString(),
  };

  writeWishes([wish, ...wishes]);
  return mockDelay(wish);
}

export function removeMockWish(request: WishMutationRequest): Promise<void> {
  writeWishes(
    readWishes().filter((wish) => wish.contentId !== request.contentId),
  );
  return mockDelay(undefined);
}

export function getMockWishFolders(): Promise<WishFolder[]> {
  const wishes = readWishes();
  const folders = new Map<string, WishFolder>();

  for (const wish of wishes) {
    const existing = folders.get(wish.folderName);
    if (existing) {
      existing.count += 1;
      continue;
    }
    folders.set(wish.folderName, {
      folderName: wish.folderName,
      lDongSignguCd: wish.lDongSignguCd,
      count: 1,
      thumbnailUrl: wish.firstImage,
    });
  }

  return mockDelay(
    Array.from(folders.values()).sort((a, b) =>
      a.folderName.localeCompare(b.folderName, "ko"),
    ),
  );
}

export function getMockWishesByFolder(folderName: string): Promise<Wish[]> {
  const wishes = readWishes()
    .filter((wish) => wish.folderName === folderName)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return mockDelay(wishes);
}
