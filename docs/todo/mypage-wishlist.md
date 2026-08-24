# 마이페이지 위시리스트 화면

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-20
- **백엔드**: `GET /api/v1/wishes/folders`, `GET /api/v1/wishes/folders/{folderName}` 구현됨 (`api-spec.md` API 5·6)

---

## 현재 상태 — 코드는 있는데 쓰는 화면이 없습니다

`entities/wish`의 `WishFolder`/`getWishFolders`/`getWishesByFolder`/`useWishFolders`/`useWishesByFolder`가
**어떤 화면에서도 소비되지 않는 상태**로 들어가 있습니다.

데이터 모델은 확정됐습니다 — 저장은 **지역별 폴더**(시군구명 또는 "기본 위시리스트"), 폴더 응답에 `thumbnailUrl`(가장 최근 저장한 위시 이미지) 포함.

## 기획 시 다시 정해야 할 것

- **폴더별 UI로 갈지, flat 목록으로 갈지** — 저장은 폴더지만 UI는 flat일 가능성이 높습니다
  (전체 위시를 한 번에 주는 `GET /api/v1/wishes` 신설을 요청해 둔 상태 → [checklist/backend-pending.md](../checklist/backend-pending.md))
- 지도 표시 여부 — 응답에 `mapx`/`mapy`가 있습니다 → [map-library.md](map-library.md)

## 주의 — 위시 하트를 이 화면에 붙일 때

`WishlistButton`의 낙관적 업데이트는 목록 캐시(`tourismContentKeys.lists()`)만 갱신하므로,
위시 폴더 화면에서는 **하트를 눌러도 화면이 안 바뀝니다.**
→ [problem/wishlist-toggle-residual-risks.md](../problem/wishlist-toggle-residual-risks.md) 3번
