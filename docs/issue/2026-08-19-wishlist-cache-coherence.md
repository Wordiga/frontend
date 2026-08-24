# 위시 하트가 화면 여러 곳에서 따로 노는 문제

- **발생·해결**: 2026-08-05 1차 → 2026-08-19 재설계
- **관련 코드**: [use-toggle-wishlist.ts](../../src/features/toggle-wishlist/model/use-toggle-wishlist.ts), [wishlist-button.tsx](../../src/features/toggle-wishlist/ui/wishlist-button.tsx), [tourism-content-carousel.tsx](../../src/widgets/tourism-content-carousel/ui/tourism-content-carousel.tsx)
- **남은 리스크**: [problem/wishlist-toggle-residual-risks.md](../problem/wishlist-toggle-residual-risks.md)

> 이 문제는 **두 번 고쳤습니다.** 1차 수정이 왜 실패했는지가 2차 설계의 근거라 함께 남깁니다.

---

## 1차 (2026-08-05) — 서버 캐시 낙관적 업데이트가 조용히 무력화됨

### 기존

```ts
queryClient.setQueryData(["tourism-contents"], (old: any) =>
  old?.map((spot: any) =>
    spot.id === spotId ? { ...spot, isWishlisted: next } : spot,
  ),
);
```

### 문제점

- 목록 응답은 배열이 아니라 `{ items: [...] }`이므로 `old?.map`은 항상 `undefined` 반환 → **캐시를 통째로 날립니다.**
- `spot.id`는 존재하지 않는 필드입니다(`contentId`).
- 쿼리키가 `["tourism-contents"]`로 하드코딩돼 실제 키 팩토리와 어긋납니다.
- `any` 캐스팅 때문에 위 문제들이 전부 타입 검사에서 걸러지지 않았습니다.

### 당시 판단 (→ 이게 2차의 원인이 됨)

"서버가 위시 여부를 안 주니 서버 캐시를 낙관적으로 조작할 수 없다"고 결론내고, 낙관적 상태를 **훅의 로컬 `useState`** 로 옮겼습니다.

```ts
const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
```

이 전제 자체가 틀렸습니다 — 백엔드 `TourismContentDto`에는 처음부터 `isWished`가 있었고,
프론트가 (a) 타입에 필드를 선언하지 않아 읽지 않았고 (b) 목록 호출을 `{ auth: false }`로 고정해
로그인 상태에서도 인증 헤더가 빠져 서버가 항상 비회원 취급(`isWished: false`)으로 응답하고 있었습니다.
→ 타입에 `isWished: boolean` 추가 + 인증 헤더 정상 첨부로 먼저 바로잡았습니다(2026-08-19, `774ec8e`).

---

## 2차 (2026-08-19) — 인스턴스마다 독립된 로컬 상태

### 문제점

같은 `contentId`가 화면에 여러 번 렌더링될 수 있습니다(예: "지금 떠나기 좋은 곳"과 "요즘 인기 있는 콘텐츠"에 같은 콘텐츠가 동시 노출).
`WishlistButton` → `useToggleWishlist`는 **인스턴스마다 독립된 `useState`** 를 가지므로, 하나를 클릭해 하트를 채워도 다른 인스턴스는 빈 하트로 남습니다.

게다가 `onSettled`가 무효화하는 `wishKeys.all`은 마이페이지 위시 폴더용 쿼리이고,
`isWished`의 실제 출처인 `tourismContentKeys` 캐시는 무효화 대상이 아니어서 서버 확정 이후에도 스스로 맞춰질 방법이 없었습니다.

근본 원인은 서버 상태(`isWished`)가 정규화되지 않은 채 컴포넌트별 로컬 상태로 **중복 저장**되어 캐시 일관성이 깨진 것입니다.
같은 문제를 다루는 문서: React ["Avoid duplication in state"](https://react.dev/learn/choosing-the-state-structure#avoid-duplication-in-state), Redux ["Normalizing State Shape"](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape).

### 개선방안

로컬 상태 대신 **`tourismContentKeys` 목록 캐시를 유일한 출처(single source of truth)로** 삼습니다.
모든 `WishlistButton`은 부모(`TourismContentCarouselSection`)가 `useTourismContentList`로 구독하는 같은 캐시의 `isWished`를 prop으로 받으므로,
캐시 한 번 고치면 구독 중인 모든 인스턴스가 자동으로 리렌더링됩니다.

1차의 실패를 반복하지 않기 위해 지킨 것:

- 하드코딩된 키 대신 실제 키 팩토리 `tourismContentKeys.lists()` 사용
- `any` 대신 `setQueriesData<TourismContentListResponse>` 제네릭으로 `.items` 배열 구조를 컴파일 타임에 강제
- 진행 중인 refetch가 낙관적 값을 덮어쓰지 않도록 `onMutate`에서 `cancelQueries` 선행
- 여러 캐시를 동시에 건드리므로 롤백용으로 영향받은 캐시 전체를 스냅샷

### 수정내용

```ts
onMutate: async (next) => {
  await queryClient.cancelQueries({ queryKey: tourismContentKeys.lists() });

  const snapshots = queryClient.getQueriesData<TourismContentListResponse>({
    queryKey: tourismContentKeys.lists(),
  });

  queryClient.setQueriesData<TourismContentListResponse>(
    { queryKey: tourismContentKeys.lists() },
    (old) =>
      old && {
        ...old,
        items: old.items.map((item) =>
          item.contentId === contentId ? { ...item, isWished: next } : item,
        ),
      },
  );

  return { snapshots };
},
onError: (_error, _next, context) => {
  context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
},
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: wishKeys.all }); // tourismContentKeys는 의도적으로 제외
},
```

`useToggleWishlist`는 더 이상 `isWishlisted`/`initialWishlisted`를 다루지 않습니다.
`toggle(current: boolean)`로 현재 값을 호출부에서 받아 반전시키고, `WishlistButton`은 매 렌더 최신값인 `isWished` prop을 그대로 표시에 씁니다.

### `tourismContentKeys`를 invalidate하지 않은 이유

위시 등록/삭제 시 백엔드가 개인화 추천 캐시도 지웁니다(`WishService.evictUserPreferenceCache`).
여기서 목록을 다시 불러오면 `PERSONALIZED` 목록이 **클릭 직후 재정렬**될 수 있습니다.
"카드가 눈앞에서 튀는 것"과 "추천 순위 즉시성"은 트레이드오프 관계이고, 전자를 택했습니다.
