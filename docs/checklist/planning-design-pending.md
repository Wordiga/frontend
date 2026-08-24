# 기획·디자인 확인 항목

- **최종 확인**: 2026-08-20
- 각 항목은 **답이 정해져야** 구현할 수 있습니다. 코드는 임시 동작으로 막아둔 상태입니다

---

## ☐ B-1. 검색바 입력값 → API 파라미터 매핑 규칙

일정설계 페이지에서 쓸 값이라 아직 변환 코드를 넣지 않았습니다 → [todo/schedule-design-page.md](../todo/schedule-design-page.md)

| 프론트 스토어                          | API 파라미터                       | **정해야 할 것**                                           |
| -------------------------------------- | ---------------------------------- | ---------------------------------------------------------- |
| `month` (`2026-08`)                    | `visitDate` (`2026-08-20`)         | 월만 고른 경우 며칠로 보낼지 (1일 / 15일 / 사용자 재입력?) |
| `stayType` (`day-trip`/`1n2d`/`2n3d`)  | `startDate`~`endDate`              | 시작일을 어떻게 정할지                                     |
| `ageGroups` (`20s`, `50s-plus`)        | `ageGroups` (`20S`, `30S`)         | `50s-plus`에 대응하는 API 값                               |
| `genderRatio` (`male`/`female`/`even`) | `maleRatio`+`femaleRatio` (합 100) | "남성 많음"이 몇 %인지 (70/30? 60/40?)                     |
| `peopleCount` (UI 최대 `50+`)          | `participantCount` (1~100)         | `50+` 선택 시 서버로 보낼 값                               |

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

## ☐ B-7. `/login` 라우트 — 전용 페이지 vs 모달 통일

**404가 나고 있는 현재 문제**의 결정 항목입니다 → [problem/login-route-missing.md](../problem/login-route-missing.md)

- A안: `/login` 전용 페이지 신설
- B안: `/`로 보내고 로그인 모달 자동 오픈 (권장 — 로그인 UI가 이미 모달 하나뿐)

## ☐ B-8. 일정설계 페이지 URL이 단독으로 열렸을 때

검색 조건은 `workshop-search-store`(Zustand 모듈 싱글턴)에 있고, **메인화면에서 이동하는 정상 경로에서는 그대로 유지됩니다.**
다만 새로고침·URL 직접 입력·링크 공유로 진입하면 스토어가 초기값으로 돌아갑니다.

- **정해야 할 것**: 조건 없이 들어온 사용자에게 무엇을 보여줄지
  - `/`로 되돌려보낸다 → 지금 구조(스토어만)로 충분합니다
  - 그 자리에서 조건을 다시 받는다 / 링크 공유가 동작해야 한다 → 확정 조건을 URL 쿼리로도 실어야 합니다
- **판단 기준**: 만든 일정 링크를 남에게 공유하는 게 이 서비스에서 흔한 행동인가?
- 상세: [todo/schedule-design-page.md](../todo/schedule-design-page.md)
