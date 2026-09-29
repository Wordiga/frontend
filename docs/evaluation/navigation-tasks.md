# 탐색 비용 실험 — 고정 과제 목록

"신규 합류자가 코드를 얼마나 빨리 이해하는가"를 재기 위한 과제입니다. 구조를 바꾼 뒤나 N년 후에도 **같은 과제를 같은 방식으로** 다시 돌려 비교합니다.

## 방법

- 과제마다 맥락 없는 **새 Explore 에이전트 세션을 3개씩** 띄웁니다(2026-09-28부터. 1회 측정은 같은 코드에서도 도구 호출이 2배까지 흔들렸습니다). 프롬프트는 과제 문장 그대로 쓰고, "답이 되는 파일 경로를 적고, 연 파일 수를 보고하라"만 덧붙입니다.
- 기록 항목: 정답 횟수(3회 중), 도구 호출 수의 평균과 범위. 도구 호출 수는 에이전트의 자기 보고가 아니라 완료 알림의 `tool_uses` 값을 씁니다.
- 모델은 매번 같은 것을 씁니다(기준선은 `sonnet`). 사람 대상 실험을 할 때도 같은 과제를 그대로 씁니다.
- 한계: AI 에이전트는 grep이 빨라서, 폴더 구조보다 파일·식별자 이름의 영향을 더 크게 받습니다. 사람을 대상으로 한 결과와는 절대값이 다르므로 **추이 비교용**으로만 씁니다.

## 과제와 정답

| #   | 과제                                                                  | 정답(핵심 파일)                                                                                                                             |
| --- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 일정 설계에 담을 수 있는 장소의 최대 개수는 어디서 바꾸나?            | `entities/plan-draft/model/plan-limits.ts` (기준선: `shared/config/plan-limits.ts`)                                                         |
| 2   | 위시(찜) 추가/삭제 API는 어디서 호출하나?                             | `entities/wish/api/wish-api.ts` (훅: `features/toggle-wishlist/model/use-toggle-wishlist.ts`)                                               |
| 3   | API가 401을 반환하면 어떻게 처리되나?                                 | `shared/api/instance.ts`                                                                                                                    |
| 4   | 메인 화면의 "최근 담고 있던 일정" 배너는 어디서 렌더링하나?           | `entities/plan-draft/ui/plan-draft-shortcut-banner.tsx` (기준선: `app/(routes)/(main)/page.tsx`의 `CartShortcutBanner`)                     |
| 5   | 메인에서 고른 검색조건(월·인원)은 일정설계 화면에 어떻게 전달되나?    | `entities/plan-draft/model/workshop-search-store.ts` → `app/(routes)/plan/page.tsx` (기준선: 스토어가 `widgets/workshop-search-bar/model/`) |
| 6   | 관광지 상세의 "이 장소로 일정 설계하기" 버튼은 무엇을 하나?           | `app/(routes)/contents/[contentId]/content-detail-page.tsx` (장바구니 추가 후 `/plan` 이동), 스토어: `plan-cart-store.ts`                   |
| 7   | 회원탈퇴 성공 후 로그아웃은 어디서 처리하나?                          | `widgets/account-overview/model/use-withdraw-account.ts`                                                                                    |
| 8   | 일정 상세 지도의 날씨 배지는 어디서 데이터를 가져오나?                | `widgets/plan-detail/ui/plan-detail-map-weather-badge.tsx` + `entities/weather/api/`                                                        |
| 9   | 목(mock) 모드는 어떻게 켜고, 목 모드에서 만든 일정은 어디에 저장되나? | `shared/config/env.ts`(`useMockApi`), `shared/api/mock/plan-store.ts`                                                                       |
| 10  | 헤더 안의 축소 검색바는 어디서 헤더에 끼워 넣나?                      | `app/layout.tsx` (`searchSlot`)                                                                                                             |

> 정답 경로는 개선 후(2026-09-28, 커밋 `758e552`) 기준이고, 괄호 안은 기준선(`7c279d0`) 경로입니다. 파일을 옮기면 이 표도 함께 고칩니다.
