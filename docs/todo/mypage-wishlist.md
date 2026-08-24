# 마이페이지 위시리스트 화면

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-24
- **백엔드**: `GET /api/v1/wishes`, `GET /api/v1/wishes/{folderName}` 구현됨 (`api-spec.md` API 5·6)

---

## 현재 상태 — 코드는 있는데 쓰는 화면이 없습니다

`entities/wish`의 `WishFolder`/`getWishFolders`/`getWishesByFolder`/`useWishFolders`/`useWishesByFolder`가
**어떤 화면에서도 소비되지 않는 상태**로 들어가 있습니다.

데이터 모델은 확정됐습니다 — 저장은 **지역별 폴더**(시군구명 또는 "기본 위시리스트"), 폴더 응답에 `thumbnailUrl`(가장 최근 저장한 위시 이미지) 포함.

## 결정 (2026-08-24) — 폴더별 UI

**시(시군구) 폴더로 먼저 분류하고, 폴더 내부에 콘텐츠가 나열되는 구조로 확정.** flat 목록이 아님.

- 기존 `GET /api/v1/wishes` + `GET /api/v1/wishes/{folderName}`로 그대로 구현 가능 — 전체 위시를 flat으로 반환하는 별도 엔드포인트 신설은 더 이상 필요하지 않음 → [checklist/backend-pending.md](../checklist/backend-pending.md) B-1 재확인 필요
- **주의**: `entities/wish/api/wish-api.ts`는 현재 없는 `/folders` 세그먼트를 포함한 `/api/v1/wishes/folders`·`/api/v1/wishes/folders/{folderName}`를 호출하고 있어 실제로는 404가 납니다. 이 화면에 연결하기 전에 먼저 고쳐야 합니다 → [problem/wish-folder-api-path-mismatch.md](../problem/wish-folder-api-path-mismatch.md)
- 지도 표시 여부 — 응답에 `mapx`/`mapy`가 있습니다 → [map-library.md](map-library.md) (카카오맵 사용 결정됨)
- 목업은 Figma로 전달 예정 — 폴더 목록/폴더 내부 상세 등 구체 레이아웃은 목업 확인 후 정리

## 주의 — 위시 하트를 이 화면에 붙일 때

`WishlistButton`의 낙관적 업데이트는 목록 캐시(`tourismContentKeys.lists()`)만 갱신하므로,
위시 폴더 화면에서는 **하트를 눌러도 화면이 안 바뀝니다.**
→ [problem/wishlist-toggle-residual-risks.md](../problem/wishlist-toggle-residual-risks.md) 3번
