# 콘텐츠 상세 화면

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-20
- **백엔드**: 이미 구현됨 (`GET /api/v1/tourism/contents/{contentId}`, `api-spec.md` API 2)

---

## 현재 상태

`TourismContentCard`의 `onCardClick`이 어디에도 연결돼 있지 않습니다. 카드를 눌러도 아무 일이 없습니다.

## 백엔드가 주는 것

- 관광타입 8종별 소개정보 (관광지·문화시설·행사·여행코스·레포츠·숙박·쇼핑·음식점)
- 이미지, 소비지수, 계절사진, 만족도
- `mapx`/`mapy` (지도 표시용) → [map-library.md](map-library.md)

## 주의 — 위시 하트를 이 화면에 붙일 때

`WishlistButton`의 낙관적 업데이트는 **목록 캐시(`tourismContentKeys.lists()`)만** 갱신합니다.
상세 화면은 다른 쿼리키를 쓰므로 하트를 눌러도 상세 쪽 캐시는 안 바뀝니다.
→ [problem/wishlist-toggle-residual-risks.md](../problem/wishlist-toggle-residual-risks.md) 3번
