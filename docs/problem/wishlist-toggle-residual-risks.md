# 🟡 위시 토글에 남은 리스크 3가지

- **발견**: 2026-08-19 · **최종 확인**: 2026-08-24
- **배경**: [issue/2026-08-19-wishlist-cache-coherence.md](../issue/2026-08-19-wishlist-cache-coherence.md) — 그 설계에서 **의도적으로 남긴** 것들입니다

---

## 1. 하트 연타 시 동시성 (실제 버그)

같은 콘텐츠를 빠르게 연속 클릭하면 요청 순서와 응답 순서가 어긋나 최종 상태가 뒤집힐 수 있습니다.
현재 코드에는 in-flight 요청을 취소하거나 마지막 요청만 채택하는 처리가 없습니다.

- 2026-08-05 이전부터 있던 문제이고, 캐시 재설계 범위에 포함하지 않았습니다.
- 고치려면 mutation을 콘텐츠별로 직렬화하거나(예: `mutationKey` + `scope`), 클릭을 디바운스해야 합니다.

## 2. `PERSONALIZED` 추천 순위가 즉시 갱신되지 않음 (의도한 트레이드오프)

`onSettled`에서 `tourismContentKeys`를 일부러 invalidate하지 않습니다.
위시 등록/삭제 시 백엔드가 개인화 추천 캐시를 지우므로(`WishService.evictUserPreferenceCache`),
여기서 목록을 다시 불러오면 **카드가 클릭 직후 눈앞에서 재정렬**됩니다.

- 지금 선택: 카드 안정성 > 추천 순위 즉시성
- 결과: 바뀐 추천 순위는 다음 자연스러운 refetch(페이지 재방문 등) 전까지 반영되지 않습니다
- 개인화 추천 화면이 생기면 이 판단을 다시 검토하세요

## 3. `features` → `entities` 역방향 결합

`useToggleWishlist`(features)가 `entities/tourism-content`의 쿼리키·응답 타입을 알아야 합니다.

- `WishlistButton`을 `tourismContentKeys` 기반이 아닌 화면(예: 위시 폴더 상세, 콘텐츠 상세)에 재사용하면 **이 캐시 패치는 아무 효과가 없습니다.**
- 그 화면을 만들 때 해당 화면의 쿼리키까지 갱신 대상에 넣거나, 위시 상태를 별도 캐시로 정규화하는 쪽으로 다시 설계해야 합니다.

**콘텐츠 상세 화면은 2026-08-24에 다른 방식으로 완화했습니다** — 당시엔 상세 조회 API 자체에 `isWished`가 없어(checklist/backend-pending.md A-5, 2026-09-14 해결됨) 캐시로 나타낼 서버값이 없었으므로, 캐시 패치 대신 `WishlistButton`에 `onToggled` 콜백을 추가해 화면의 로컬 상태를 직접 갱신하는 방식을 택했습니다. A-5가 해결돼 초기값은 이제 실제 서버값이지만, 이후 토글까지 캐시로 정규화할 필요는 여전히 없습니다 — 같은 콘텐츠가 상세 화면에 두 번 이상 동시에 뜨지 않기 때문입니다 → [wishlist-button.tsx](../../src/features/toggle-wishlist/ui/wishlist-button.tsx), [tourism-content-detail-header.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-header.tsx).

**위시 폴더 상세 화면은 2026-08-25에 해결했습니다** — `useToggleWishlist`/`WishlistButton`에 `folderName` 옵션을 추가해, 지정된 경우 unwish 시 `wishKeys.folder(folderName)` 캐시에서도 해당 항목을 낙관적으로 제거합니다. 두 화면(콘텐츠 상세 로컬 상태 / 위시 폴더 캐시 패치)이 서로 다른 메커니즘을 쓰지만 각자의 재현 조건(동일 콘텐츠 중복 렌더 없음)에서는 안전합니다 → [use-toggle-wishlist.ts](../../src/features/toggle-wishlist/model/use-toggle-wishlist.ts), [wish-folder-detail-card.tsx](../../src/widgets/wish-folder-detail/ui/wish-folder-detail-card.tsx). 1·2번은 여전히 미해결입니다.
