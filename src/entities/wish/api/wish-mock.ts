import { mockDelay } from "@/shared/api/mock/mock-delay";
import {
  findMockContent,
  SIGUNGU_LIST,
} from "@/shared/api/mock/tourism-catalog";
import { readMockWishes, writeMockWishes } from "@/shared/api/mock/wish-store";

import type { Wish, WishFolder, WishMutationRequest } from "../model/types";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 실 API처럼 등록/삭제가 있는 데이터라 새로고침해도 남아있어야 QA가 됩니다 —
 * localStorage에 위시 목록을 저장합니다(`shared/api/mock/wish-store.ts`).
 * 콘텐츠 스냅샷(제목·이미지·좌표 등)은 관광 콘텐츠 목과 같은 카탈로그
 * (`shared/api/mock/tourism-catalog.ts`)에서 가져와 화면 간 데이터가 어긋나지
 * 않게 합니다.
 *
 * 저장소 자체는 `shared/api/mock/wish-store.ts`에 있습니다 — 관광 콘텐츠 목이
 * 목록·상세의 `isWished`를 계산하려고 같은 저장소를 읽어야 하는데, entities는
 * 서로 import할 수 없어서입니다(FSD 단방향 규칙). 여기는 Wish 도메인 로직
 * (폴더 분류 등)만 담당합니다.
 *
 * ── 되돌리는 법 ─────────────────────────────────────────────
 *   `.env`에서 `NEXT_PUBLIC_USE_MOCK_API` 줄을 지운다 (이걸로 끝).
 *   완전히 걷어내려면: 이 파일과 `shared/api/mock/wish-store.ts` 삭제
 *   + `wish-api.ts`의 분기 4곳 제거
 * ────────────────────────────────────────────────────────────
 */

export function addMockWish(request: WishMutationRequest): Promise<Wish> {
  const wishes = readMockWishes();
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
    // 실 API의 `createdAt`은 `LocalDateTime`이라 밀리초·`Z` 없이
    // `"2026-07-28T15:20:00"` 형태로 옵니다 — `toISOString()`이 붙이는
    // `.423Z` 꼬리를 잘라 맞춥니다(plan-mock.ts·generate-plan-mock.ts와 동일 패턴).
    createdAt: new Date().toISOString().slice(0, 19),
  };

  writeMockWishes([wish, ...wishes]);
  return mockDelay(wish);
}

export function removeMockWish(request: WishMutationRequest): Promise<void> {
  writeMockWishes(
    readMockWishes().filter((wish) => wish.contentId !== request.contentId),
  );
  return mockDelay(undefined);
}

export function getMockWishFolders(): Promise<WishFolder[]> {
  const wishes = readMockWishes();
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
  const wishes = readMockWishes()
    .filter((wish) => wish.folderName === folderName)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return mockDelay(wishes);
}
