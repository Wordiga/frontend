# 자잘한 정리 항목

- **최종 확인**: 2026-09-29 (`develop` `3bc6af9` 기준 코드·`pnpm lint` 대조)
- **2026-09-29 정리**: 예전 1번(`layout.tsx` 미사용 geist 폰트)·2번(`onLoadingComplete` deprecated)·
  3번(`env.frontendUrl` 미사용 — 지금은 `shared/config/site.ts`의 `SITE_URL`이 씀)은 코드에서
  이미 해소돼 지웠습니다. 번호는 남은 항목 기준으로 다시 매겼습니다

---

## 1. reduced motion 전역 처리

축소 검색바는 `useReducedMotion()`으로 개별 대응했습니다([issue/2026-08-05-search-bar-header-collapse.md](../issue/2026-08-05-search-bar-header-collapse.md)).
지금 `motion/react`를 쓰는 컴포넌트가 8개로 늘었는데, reduced motion을 처리하는 곳은 여전히
[header-workshop-search-bar.tsx](../../src/widgets/workshop-search-bar/ui/header-workshop-search-bar.tsx) 하나뿐입니다.
컴포넌트마다 반복하지 말고 `<MotionConfig reducedMotion="user">`로 전역 처리하세요.

## 2. `ContentCost` 타입이 `entities/plan`·`entities/tourism-content`에 중복 선언돼 있음

[entities/plan/model/types.ts](../../src/entities/plan/model/types.ts)와
[entities/tourism-content/model/types.ts](../../src/entities/tourism-content/model/types.ts)에
구조가 동일한 `ContentCost` 인터페이스가 각각 따로 선언돼 있습니다(2026-09-17 백엔드
`cost` 객체 추가 대응 — `shared/api/mock/plan-store.ts`·`tourism-catalog.ts`가 entity
타입을 손수 복제하는 것과 같은 이유로, `shared`가 `entities`를 import할 수 없어 지금은
의도적으로 중복을 허용했습니다).

- 필드가 하나라도 갈라지면(예: 백엔드가 `cost`에 필드를 추가) 두 파일을 따로 고쳐야 합니다.
- `@x` 파일(CLAUDE.md "Entity-to-entity exception")로 한쪽 타입을 다른 쪽이 가져다 쓰는 방법이
  생겼으니, 다음에 이 타입을 건드릴 때 그쪽으로 합치는 것을 검토하세요.

## 3. `pnpm lint` 경고 14건 (2026-09-29, 0 errors)

대부분 아이콘·UI를 주석 처리하거나 갈아끼우며 남은 미사용 import입니다. 삭제만 하면 되는 것은
다음 코드 작업에 끼워 넣으세요.

| 파일                                                                                  | 경고                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities/tourism-content/api/tourism-content-mock.ts:202`                            | `_params` 미사용                                                                                                                                                                         |
| `entities/tourism-content/ui/tourism-content-card.tsx:2,5,46`                         | `Banknote`·`TimeIcon`·`durationMinutes` 미사용 — "관람 N분 소요" 줄이 주석 처리된 잔재. **백엔드 A-2/B-2 결론 전까지 지우지 말 것** ([backend-pending](../checklist/backend-pending.md)) |
| `features/auth-login/model/use-oauth.ts:19,23`                                        | `window.location.href`로 내부 경로 이동 — 목 로그인 분기. OAuth 실제 경로(외부 리다이렉트)와 모양을 맞추려던 것인지 확인 후 `router.push` 교체 또는 disable 주석                         |
| `widgets/plan-detail/ui/plan-detail-card.tsx:5,52`                                    | `TimeIcon`·`timeRangeLabel` 미사용                                                                                                                                                       |
| `widgets/plan-detail/ui/plan-detail-card.tsx:96,125`, `plan-detail-edit-card.tsx:135` | `<img>` 대신 `next/image` 권고 (썸네일 — 외부 도메인이라 `remotePatterns` 설정이 필요해 의도적 `<img>`일 수 있음, 확인 후 eslint-disable 주석 또는 교체)                                 |
| `widgets/plan-detail/ui/plan-detail-header.tsx:11`                                    | `CONTENT_TYPE_LABEL` 미사용                                                                                                                                                              |
| `widgets/plan-detail/ui/plan-detail-proposal-button.tsx:1`                            | `Sparkles` 미사용 (`ai_1.svg`로 교체된 잔재)                                                                                                                                             |

## 4. 코드 주석이 해결된 항목을 아직 "미해결"로 가리킴

- [plan-design-content-list.tsx](../../src/widgets/plan-design/ui/plan-design-content-list.tsx)
  `FitScore` docstring: "zinc-900 단색으로 표시합니다 → B-11" — 실제 코드는 이미 `brand-lv2→lv3`
  그라데이션(B-11 해결됨, 2026-09-20). 주석만 갱신
- 2026-09-29 문서 정리로 옮긴 파일을 가리키던 주석 5곳은 새 경로(`docs/done/...`)로 고쳤습니다
