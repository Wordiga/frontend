# widgets끼리 import할 수 없는 문제 — 슬롯 주입 패턴

- **도입**: 2026-08-05 (그 이전 `loginTrigger`에서 먼저 사용)
- **관련 코드**: [main-header.tsx](../../src/widgets/main-header/ui/main-header.tsx), [layout.tsx](../../src/app/layout.tsx)

---

## 문제

`MainHeader`(widgets)는 `WorkshopSearchBar`(widgets)를 import할 수 없습니다.
FSD에서 **같은 레이어의 형제 슬라이스 import는 금지**이며, `eslint-plugin-boundaries`가 이를 강제합니다.

그런데 헤더 안에는 축소 검색바가 들어가야 합니다.

## 해결 — 슬롯을 뚫고, 조립은 상위 레이어에서

- `MainHeader`는 `searchSlot: ReactNode`만 받고 **표시 여부·애니메이션을 전혀 모릅니다**
- 실제 컴포넌트 주입은 상위 레이어인 `app/layout.tsx`가 수행합니다

```tsx
// app/layout.tsx
<MainHeader searchSlot={<HeaderWorkshopSearchBar />} />
```

- 표시 여부 판단은 주입된 `HeaderWorkshopSearchBar`가 스스로 합니다(→ [검색바 헤더 흡수](2026-08-05-search-bar-header-collapse.md))

같은 패턴을 이미 `loginTrigger`가 쓰고 있어, 헤더의 확장 지점은 전부 이 형태로 통일됐습니다.

## 같은 규칙이 부른 다른 결정

- **페이지 조립은 `app`에서**: `widgets`끼리 합칠 수 없으므로 히어로 검색바 + 캐러셀 2종의 조립은 `app/(routes)/(main)/page.tsx`가 담당합니다.
- **`features`는 `widgets`를 모른다**: 비로그인 하트 클릭 시 로그인 모달을 띄우는 것도 `features/toggle-wishlist`가 직접 하지 못하고, `onUnauthenticated` 콜백으로 상위에 위임합니다(→ [위시 API 계약 불일치](2026-08-05-wish-api-contract-mismatch.md)).

## 트레이드오프

주입받는 쪽(`MainHeader`)이 슬롯의 크기·위치를 모르므로, 레이아웃이 깨져도 헤더 코드만 봐서는 원인을 알 수 없습니다.
현재는 슬롯이 2개(로그인 트리거, 검색바)뿐이라 감당 가능하지만, 더 늘어나면 헤더가 "빈 상자"가 되어 오히려 추적이 어려워집니다.
