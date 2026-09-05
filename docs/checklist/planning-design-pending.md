# 기획·디자인 확인 항목

- **최종 확인**: 2026-09-05
- 각 항목은 **답이 정해져야** 구현할 수 있습니다. 코드는 임시 동작으로 막아둔 상태입니다

---

## ☐ B-1. 검색바 입력값 → API 파라미터 매핑 규칙

일정설계 페이지에서 쓸 값이라 아직 변환 코드를 넣지 않았습니다 → [todo/schedule-design-page.md](../todo/schedule-design-page.md)

| 프론트 스토어                          | API 파라미터                       | **정해야 할 것**                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ~~`month` (`2026-08`)~~                | ~~`visitDate` (`2026-08-20`)`~~    | **결정(2026-08-24): 해당 월 1일로 고정.** 콘텐츠 상세 화면의 만족도 조회에 이미 적용 → [tourism-content-detail-section.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-section.tsx) 소비처는 [contents/[contentId]/page.tsx](<../../src/app/(routes)/contents/[contentId]/page.tsx>). 일정설계 페이지의 `POST /api/v1/plans/generate`에도 같은 규칙을 쓰면 됩니다 |
| `stayType` (`day-trip`/`1n2d`/`2n3d`)  | `startDate`~`endDate`              | 시작일을 어떻게 정할지                                                                                                                                                                                                                                                                                                                                                                    |
| `ageGroups` (`20s`, `50s-plus`)        | `ageGroups` (`20S`, `30S`)         | `50s-plus`에 대응하는 API 값                                                                                                                                                                                                                                                                                                                                                              |
| `genderRatio` (`male`/`female`/`even`) | `maleRatio`+`femaleRatio` (합 100) | "남성 많음"이 몇 %인지 (70/30? 60/40?)                                                                                                                                                                                                                                                                                                                                                    |
| `peopleCount` (UI 최대 `50+`)          | `participantCount` (1~100)         | `50+` 선택 시 서버로 보낼 값                                                                                                                                                                                                                                                                                                                                                              |

## ☐ B-2. 비로그인 사용자가 하트를 눌렀을 때

- **현재 동작(임시 결정)**: 로그인 모달을 띄웁니다
- **정해야 할 것**: 로그인 성공 후, 원래 누르려던 콘텐츠를 **자동으로 위시에 담을지**
- **관련 코드**: [page.tsx](<../../src/app/(routes)/(main)/page.tsx>)

## ☐ B-3. 시기별 추천이 검색바의 월 선택을 따라가야 하는가

`GET /api/v1/tourism/contents?type=SEASONAL`은 `visitDate`를 받습니다.

- **현재 동작**: 넘기지 않아 **오늘 기준**으로 추천합니다
- **정해야 할 것**: 사용자가 검색바에서 "2026년 11월"을 고르면 캐러셀도 11월 기준으로 바뀌어야 하는지

## ☐ B-4. 헤더 축소 검색바의 좁은 화면 대응

- **현재 동작**: 로고·네비게이션과 겹칠 수 있어 `lg`(1024px) 이상에서만 노출합니다
- **필요**: 태블릿/모바일 헤더 디자인
- **관련 코드**: [header-workshop-search-bar.tsx](../../src/widgets/workshop-search-bar/ui/header-workshop-search-bar.tsx)

## ☐ B-5. 축소 검색바를 클릭하면?

- **현재 동작**: 맨 위로 부드럽게 스크롤합니다
- **정해야 할 것**: Airbnb처럼 헤더에서 바로 펼쳐 편집하는 방식이 필요한지 (구현 난이도 차이가 큽니다)

## ☐ B-6. 로딩·에러 상태 디자인

- **현재 동작**: 캐러셀 스켈레톤 4장 + 에러 문구를 임시 스타일로 넣었습니다
- **필요**: 디자인 확정
- **관련 코드**: [tourism-content-carousel-section.tsx](../../src/widgets/tourism-content-carousel/ui/tourism-content-carousel-section.tsx)

## ☐ B-8. 일정설계 페이지 URL이 단독으로 열렸을 때

검색 조건은 `workshop-search-store`(Zustand 모듈 싱글턴)에 있고, **메인화면에서 이동하는 정상 경로에서는 그대로 유지됩니다.**
다만 새로고침·URL 직접 입력·링크 공유로 진입하면 스토어가 초기값으로 돌아갑니다.

- **정해야 할 것**: 조건 없이 들어온 사용자에게 무엇을 보여줄지
  - `/`로 되돌려보낸다 → 지금 구조(스토어만)로 충분합니다
  - 그 자리에서 조건을 다시 받는다 / 링크 공유가 동작해야 한다 → 확정 조건을 URL 쿼리로도 실어야 합니다
- **판단 기준**: 만든 일정 링크를 남에게 공유하는 게 이 서비스에서 흔한 행동인가?
- 상세: [todo/schedule-design-page.md](../todo/schedule-design-page.md)

## ☐ B-9. 콘텐츠 상세 화면 인원수 입력이 만족도에 영향을 주지 않음

`api-spec.md` a71e639(2026-09-02) 갱신으로 상세 조회(`GET /api/v1/tourism/contents/{contentId}`)의
`participantCount`는 만족도(`satisfaction`) 점수에 전혀 반영되지 않고, 숙박 콘텐츠의
`capacitySatisfied` 계산에만 쓰인다는 점이 명시되었습니다. 만족도는 `visitDate`·`ageGroups`로만 달라집니다.

- **현재 프론트 동작**: [contents/[contentId]/page.tsx](<../../src/app/(routes)/contents/[contentId]/page.tsx>)의
  `WorkshopSearchCard`가 날짜와 인원수를 함께 입력받아야 만족도 조회를 활성화하지만(`hasSearchInput`),
  실제로 조회에는 날짜만 보냅니다. 인원수는 게이트 조건으로만 쓰이고 결과에는 영향이 없습니다
  (dead parameter라 이번에 조회 호출에서 제거함 — [problem/stale-backend-api-doc.md](../problem/stale-backend-api-doc.md)와
  같은 패턴 재발 방지 차원).
- **정해야 할 것**: 인원수 입력을 이 화면에 계속 둘지, 두더라도 만족도가 아닌 다른 용도(예: 숙박
  콘텐츠의 `capacitySatisfied` 안내)로 쓸지, 아니면 만족도 조회는 날짜만으로 충분하다고 보고 인원수
  입력 자체를 없앨지 기획 확인 필요
- UI 문구/레이아웃 변경은 보류. 코드는 실제 동작(인원수 미반영)에 맞게 정정 완료

## ☐ B-10. 계정 관리(회원탈퇴) 화면 기획·디자인

`DELETE /api/v1/me`(회원탈퇴, api-spec.md 17) API는 준비됐지만(`features/delete-account`) 이걸 노출할 화면이 없어 실제 탈퇴 버튼은 아직 어디에도 붙이지 않았습니다. 로그아웃은 [main-header.tsx](../../src/widgets/main-header/ui/main-header.tsx)에 바로 연결했지만(별도 UI 결정이 필요 없는 단순 동작), 탈퇴는 확인 절차가 있어야 하는 화면이라 보류합니다.

- **정해야 할 것**: 계정 관리가 별도 페이지인지 헤더 드롭다운인지, 탈퇴 확인 UX(모달/재입력 등)
- **관련 코드**: [use-delete-account.ts](../../src/features/delete-account/model/use-delete-account.ts) — 화면이 정해지면 이 훅을 가져다 붙이기만 하면 됩니다
