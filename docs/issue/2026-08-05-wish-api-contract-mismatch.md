# 위시 API 호출이 명세와 완전히 다름 — entities/wish 신설

- **해결**: 2026-08-05 (`5c2d0b9` entities/wish 신설 및 위시 토글 훅 전환)
- **관련 코드**: `src/entities/wish/`, [use-toggle-wishlist.ts](../../src/features/toggle-wishlist/model/use-toggle-wishlist.ts)
- **후속**: [위시 캐시 일관성](2026-08-19-wishlist-cache-coherence.md)

---

## 기존

```ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function toggleWishlistRequest(spotId: string, next: boolean) {
  const res = await fetch(`${API_BASE_URL}/api/wishlist/${spotId}`, {
    method: next ? "POST" : "DELETE",
    credentials: "include",
  });
  return res.json() as Promise<{ spotId: string; isWishlisted: boolean }>;
}
```

## 문제점

명세와 어긋나는 지점이 5개였습니다.

| 항목          | 기존 코드                       | 명세(API 3·4)                                         |
| ------------- | ------------------------------- | ----------------------------------------------------- |
| 경로          | `/api/wishlist/{spotId}`        | `/api/v1/wishes`                                      |
| 파라미터 위치 | path parameter                  | request **body** `{ contentId }`                      |
| 인증          | `credentials: "include"` (쿠키) | `Authorization: Bearer`                               |
| 호출 방식     | `fetch` 직접 호출               | `shared/api/instance.ts` 경유 (CLAUDE.md 규칙 4 위반) |
| 응답          | `{ spotId, isWishlisted }` 가정 | POST는 `WishResponse` 전체, DELETE는 빈 200           |

즉 이 코드로는 **위시 등록/삭제가 전혀 동작하지 않습니다.** `fetch`를 직접 부르므로 토큰 첨부와 401 공통 처리도 전부 건너뜁니다.

## 배치도 잘못돼 있었다 — features → entities

위시 데이터는 카드·상세·마이페이지 등 여러 화면에서 재사용되므로, CLAUDE.md 기준상 `features`가 아니라 `entities`에 있어야 합니다.
`features/toggle-wishlist`는 **"토글이라는 사용자 행동"만** 담당하도록 분리했습니다.

| 파일                                | 내용                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `entities/wish/model/types.ts`      | `Wish`, `WishFolder`, `WishMutationRequest` — 백엔드 `WishResponse`/`WishFolderResponse` 필드명 그대로 |
| `entities/wish/api/wish-api.ts`     | `addWish`(API 3), `removeWish`(API 4), `getWishFolders`(API 5), `getWishesByFolder`(API 6)             |
| `entities/wish/api/wish-queries.ts` | `wishKeys` 팩토리, `useWishFolders`, `useWishesByFolder`                                               |

`getWishesByFolder`는 폴더명이 한글(`아산시`)이므로 `encodeURIComponent`로 감쌌습니다.
기존 `features/toggle-wishlist/api/wishlist-api.ts`는 삭제했습니다.

## 위시 폴더 코드의 보류·해제 (2026-08-05)

한때 "위시가 북마크형인지 폴더형인지 결정 전"이라 `WishFolder`/`getWishFolders`/`getWishesByFolder`/`useWishFolders`/`useWishesByFolder`를 커밋에서 제외했었습니다.
기획 논의로 **저장 구조는 지역별 폴더로 최종 확정**되어(백엔드 `WishFolderResponse.folderName` = 시군구명 또는 "기본 위시리스트") 다시 포함했습니다.
이때 프론트 타입에 없던 `thumbnailUrl`(폴더에서 가장 최근 저장한 위시 이미지)도 추가했습니다.

> 이 코드는 아직 **어떤 화면에서도 소비되지 않습니다** → [todo/mypage-wishlist.md](../todo/mypage-wishlist.md)

## 비로그인 사용자 처리 — 콜백으로 위임

로그인 여부를 확인하지 않고 요청을 보내면, 비로그인 하트 클릭이
`401` → `instance.ts` 공통 처리 → `window.location.href = "/login"` → **404** 로 이어집니다.

메인화면은 비회원도 볼 수 있는 공개 화면이라 이 경로를 반드시 막아야 했습니다.

```ts
const toggle = () => {
  if (!isAuthenticated) {
    onUnauthenticated?.();
    return;
  }
  mutate(!isWishlisted);
};
```

로그인 유도 UI는 상위 레이어가 결정하도록 콜백에 위임했습니다(`features`는 `widgets`를 import할 수 없음 → [FSD 슬롯 주입](2026-08-05-fsd-slot-injection.md)).
`WishlistButton`도 `spotId` → `contentId`로 바꾸고, 선택 상태를 스크린리더에 알리도록 `aria-pressed`를 추가했습니다.

> `/login` 404 자체는 여전히 살아 있는 문제입니다 → [problem/login-route-missing.md](../problem/login-route-missing.md)
