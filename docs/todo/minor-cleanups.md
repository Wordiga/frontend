# 자잘한 정리 항목

- **최종 확인**: 2026-09-21 (6·7번 추가, 1~5번은 변동 없음)

---

## 1. `layout.tsx`의 미사용 폰트 변수

[layout.tsx](../../src/app/layout.tsx)에 `geistSans`/`geistMono`가 선언만 되고 쓰이지 않습니다(실제 적용 폰트는 `pretendard`).
create-next-app 보일러플레이트의 잔재입니다. **lint 경고 2건의 원인**이기도 합니다.

- 의도한 게 아니라면 import까지 함께 제거

## 2. `image-with-fallback.tsx`의 `onLoadingComplete` deprecated

[image-with-fallback.tsx](../../src/shared/ui/image-with-fallback/image-with-fallback.tsx)의 `onLoadingComplete`는 Next.js가 deprecated 처리했고 `onLoad` 사용을 권고합니다.

- 테스트 실행 시 경고가 출력됩니다
- Next 메이저 업그레이드에서 제거될 수 있으니 그 전에 `onLoad`로 교체

## 3. `env.frontendUrl` 미사용

[env.ts](../../src/shared/config/env.ts)에 `frontendUrl`이 선언만 되어 있고 어디서도 참조되지 않습니다.

- OIDC 리다이렉트용으로 넣어둔 값으로 보입니다. 쓸 곳이 없으면 제거, 쓸 예정이면 어디서 쓸지 주석으로 남기세요

## 4. reduced motion 전역 처리

축소 검색바는 `useReducedMotion()`으로 개별 대응했습니다([issue/2026-08-05-search-bar-header-collapse.md](../issue/2026-08-05-search-bar-header-collapse.md)).
애니메이션이 늘어나면 컴포넌트마다 반복하지 말고 `<MotionConfig reducedMotion="user">`로 전역 처리하세요.

## 5. `ContentCost` 타입이 `entities/plan`·`entities/tourism-content`에 중복 선언돼 있음

[entities/plan/model/types.ts](../../src/entities/plan/model/types.ts)와
[entities/tourism-content/model/types.ts](../../src/entities/tourism-content/model/types.ts)에
구조가 동일한 `ContentCost` 인터페이스가 각각 따로 선언돼 있습니다(2026-09-17 백엔드
`cost` 객체 추가 대응 — `shared/api/mock/plan-store.ts`·`tourism-catalog.ts`가 entity
타입을 손수 복제하는 것과 같은 이유로, `shared`가 `entities`를 import할 수 없어 지금은
의도적으로 중복을 허용했습니다).

- 필드가 하나라도 갈라지면(예: 백엔드가 `cost`에 필드를 추가) 두 파일을 따로 고쳐야 합니다.
- 나중에 타입 전용 공유 지점이 필요해지면(예: `shared/types/` 신설) 재검토하세요 — 지금은
  사용처가 둘뿐이라 정리 부담보다 중복 비용이 더 작습니다.

## 6. `pnpm lint` 경고 12건 (2026-09-21, `develop` `d649da4` 기준 — 0 errors)

9/20~21 UI 정리 커밋에서 아이콘·상수를 갈아끼우며 남은 미사용 import가 대부분입니다.
전부 삭제만 하면 되는 것들이라 다음 코드 작업에 끼워 넣으세요.

| 파일                                                                              | 경고                                                                                                                                                     |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/sd-tokens-config.mjs:2`                                                  | `expandTypesMap` 미사용                                                                                                                                  |
| `app/layout.tsx:23,28`                                                            | `geistSans`/`geistMono` 미사용 (위 1번과 동일)                                                                                                           |
| `entities/tourism-content/api/tourism-content-mock.ts:202`                        | `_params` 미사용                                                                                                                                         |
| `entities/tourism-content/ui/tourism-content-card.tsx:2`                          | `Banknote` 미사용                                                                                                                                        |
| `widgets/plan-detail/ui/plan-detail-add-content-modal.tsx:26`                     | `MAX_CONTENTS_PER_DAY` 미사용 (3ae6818에서 상한 로직이 `use-plan-edit.ts`로 옮겨가며 남음)                                                               |
| `widgets/plan-detail/ui/plan-detail-card.tsx:4,43`                                | `TimeIcon`·`timeRangeLabel` 미사용                                                                                                                       |
| `widgets/plan-detail/ui/plan-detail-card.tsx:85`, `plan-detail-edit-card.tsx:118` | `<img>` 대신 `next/image` 권고 (썸네일 — 외부 도메인이라 `remotePatterns` 설정이 필요해 의도적 `<img>`일 수 있음, 확인 후 eslint-disable 주석 또는 교체) |
| `widgets/plan-detail/ui/plan-detail-header.tsx:11`                                | `CONTENT_TYPE_LABEL` 미사용                                                                                                                              |
| `widgets/plan-detail/ui/plan-detail-proposal-button.tsx:1`                        | `Sparkles` 미사용 (`ai_1.svg`로 교체된 잔재)                                                                                                             |

## 7. 코드 주석이 해결된 체크리스트 항목을 아직 "미해결"로 가리킴

- [plan-design-content-list.tsx](../../src/widgets/plan-design/ui/plan-design-content-list.tsx)
  `FitScore` docstring: "zinc-900 단색으로 표시 → B-11" — 실제 코드는 이미 `brand-lv2→lv3`
  그라데이션(B-11 해결됨, 2026-09-20). 주석만 갱신
- [plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx)
  캠핑 클라이언트 필터 주석("일반 목록 API엔 이 둘을 뺄 파라미터가 없어") — 백엔드
  PR #54로 캠핑은 서버가 제외하므로, [checklist/backend-pending.md](../checklist/backend-pending.md)
  C-4 정리 때 주석과 필터를 같이 손볼 것
