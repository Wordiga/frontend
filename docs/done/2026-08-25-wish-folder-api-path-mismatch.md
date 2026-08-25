# 🔴 위시 폴더 조회 프론트 코드가 없는 경로를 호출함

> `done/` — 닫힌 항목입니다. **다시 열지 않기 위해** 남깁니다.
> **해결 (2026-08-25)**: `/wishlist` 화면을 붙이면서 [wish-api.ts](../../src/entities/wish/api/wish-api.ts)의 `/folders` 세그먼트를 제거했습니다.

- **발견**: 2026-08-24 (콘텐츠 상세 화면 작업 중 `api-spec.md`·백엔드 컨트롤러 대조하다 발견)
- **영향**: 지금은 없음 — 이 코드를 쓰는 화면이 아직 없습니다. 화면을 붙이는 순간 전부 404가 납니다.

---

## 내용

[wish-api.ts](../../src/entities/wish/api/wish-api.ts)의 `getWishFolders`/`getWishesByFolder`가 호출하는 경로:

- `GET /api/v1/wishes/folders`
- `GET /api/v1/wishes/folders/{folderName}`

실제 백엔드 `WishController`([WishController.java](../../../backend/src/main/java/com/wordiga/wish/controller/WishController.java))의 매핑:

- `GET /api/v1/wishes` (`getWishFolders`)
- `GET /api/v1/wishes/{folderName}` (`getWishesByFolder`)

`/folders` 세그먼트가 없습니다. `api-spec.md`(API 5·6)도 세그먼트 없는 경로로 적혀 있어 — 프론트 코드만 어긋나 있습니다.

## 할 일

마이페이지 위시리스트 화면을 만들 때(`docs/todo/mypage-wishlist.md`) `wish-api.ts`의 두 경로에서 `/folders` 세그먼트를 제거하세요.
