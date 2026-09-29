# ✅ 백엔드: `type=PERSONALIZED` 목록에서 `isWished`가 항상 `false` — 해결됨

- **발견**: 2026-08-19 · **최종 확인**: 2026-08-20 · **해결 확인**: 2026-09-21
- **2026-09-17부터 실사용 중** — `/plan` 추천 탭의 로그인 전용 개인화 구획이
  `type=PERSONALIZED`를 호출합니다(기획이 버그를 감수하고 진행하기로 결정)
- **기록 위치**: 백엔드 GitHub 이슈
- **해결**: 백엔드 커밋 `9315847`(2026-09-18, "fix: 개인화 추천 위시 여부 반영")가
  `TourismContentService.getContentList()`의 `PERSONALIZED` 분기를 `POPULAR`/`SEASONAL`과
  같은 `enrichMemberData()`로 감싸도록 고쳤습니다 — `wishRepository`에서 로그인 회원의
  위시 목록을 조회해 `isWished`를 정확히 채웁니다. 아래 "코드로 확인한 원인" 절은
  당시 상태를 남겨두는 기록입니다.

---

## 내용

`GET /api/v1/tourism/contents`가 `type=PERSONALIZED` 분기를 탈 때 위시 조회 로직을 아예 건너뛰어,
로그인 상태에서도 모든 항목이 `isWished: false`로 내려옵니다.

`POPULAR`/`SEASONAL`은 정상입니다.

## 코드로 확인한 원인

`PersonalizedTourismContentService.buildContentDto()`
(`backend/src/main/java/com/wordiga/tourism/service/PersonalizedTourismContentService.java`)가
`TourismContentDto`를 만들 때 `wished`/`isWished` 필드를 아예 안 채웁니다 — 위시
조회(`wishRepository`) 자체를 안 씁니다. 반면 `POPULAR`/`SEASONAL`을 처리하는
`TourismContentService`는 177~182줄에서 로그인 회원의 위시 목록을 조회해 정확히
채웁니다. 그래서 **실 백엔드로 테스트하면 `PERSONALIZED` 구획만 새로고침 시 하트가
빈 상태로 돌아가고, 같은 화면의 `SEASONAL`/`POPULAR` 구획은 정상적으로 채워진
상태를 유지**합니다 — 같은 콘텐츠가 두 구획에 동시에 떠 있으면 새로고침 후
구획마다 하트 상태가 서로 달라 보일 수 있습니다.

## 실제로 터지고 있는 것

`/plan` 추천 탭 로그인 전용 개인화 구획(`widgets/plan-design/ui/plan-design-section.tsx`의
`personalized` 쿼리)이 이 타입을 호출합니다. 위시에 담아둔 콘텐츠인데도 그 구획에서는
**빈 하트로 보이고**, 사용자가 다시 누르면 이미 담긴 것을 또 담게 됩니다.

프론트는 목록 응답의 `isWished`를 유일한 출처로 삼고 있어([issue/2026-08-19-wishlist-cache-coherence.md](../issue/2026-08-19-wishlist-cache-coherence.md)),
프론트 쪽에서 우회할 방법이 없습니다.

## 할 일

- ~~백엔드 수정 배포 확인~~ → A-4 해결됨 ([done/2026-09-29-checklist-resolved.md](2026-09-29-checklist-resolved.md))
- ~~프론트 mock의 버그 재현 로직 제거~~ — `tourism-content-mock.ts`의
  `getMockTourismContentList()`가 `PERSONALIZED`일 때 `isWished`를 강제로 `false`로
  덮어쓰던 분기를 제거함(2026-09-21)
- 실 백엔드 연동 후 `/plan` 추천 탭 개인화 구획의 하트 표시 실기기 재확인은
  [plan-detail-handoff.md](../plan-detail-handoff.md) "실 API 재검증이 필요한 것" 목록으로 넘김
- `TourismListType`에는 `PERSONALIZED`가 이미 추가되어 있습니다
  ([types.ts](../../src/entities/tourism-content/model/types.ts))
