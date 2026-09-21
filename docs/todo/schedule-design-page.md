# 일정설계 페이지

- **확인**: 2026-08-05 · **최종 확인**: 2026-09-21 — **화면 구현 완료(2026-09-07 `develop` 머지)**. 이 문서는 기록용이며 현재 상태·구조는 [plan-design-handoff.md](../plan-design-handoff.md), 결과 화면은 [plan-detail-handoff.md](../plan-detail-handoff.md)를 보세요
- **결정 완료(2026-09-05)**: 검색 조건 → API 파라미터 매핑. 팀 회의 재논의 대상은 [checklist/team-review-pending.md](../checklist/team-review-pending.md)
- 메인화면에서 날짜·인원을 넣고 "검색하기"를 누르면 나오는 화면입니다. 취소된
  "검색 결과 목록"(1번)의 필터링·목록 기능도 여기로 흡수됐습니다 → [search-result-list.md](search-result-list.md)

---

## 2026-09-05 정정 — 이전 문서가 틀렸던 부분

이 문서에는 코드와 맞지 않는 서술이 두 군데 있었습니다. 둘 다 **지금은 사실이 아닙니다.**

| 이전 서술                                                              | 실제                                                                                                                                                               |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "`index.ts`가 UI 컴포넌트 3개만 export하고 스토어는 내보내지 않습니다" | [index.ts](../../src/widgets/workshop-search-bar/index.ts)가 이미 `useWorkshopSearchStore`를 export합니다                                                          |
| "새로고침·URL 직접 입력·새 탭이면 스토어가 초기값으로 돌아갑니다"      | 스토어가 `persist`(localStorage `workshop-search-storage`)로 바뀌어 **유지됩니다** → [store](../../src/widgets/workshop-search-bar/model/workshop-search-store.ts) |

## 검색 조건은 어떻게 전달되나 — 이미 됩니다

`workshop-search-store`는 `zustand/middleware`의 `persist`를 씁니다.
`skipHydration: true` + `WorkshopSearchHydrator`가 마운트 후 명시적으로 rehydrate하는 구조입니다
(SSR hydration mismatch 회피).

| 진입 경로                      | 검색 조건                         |
| ------------------------------ | --------------------------------- |
| 메인화면에서 "검색하기" 클릭   | ✅ 유지됨                         |
| 새로고침(F5)                   | ✅ 유지됨 (localStorage)          |
| URL 직접 입력 · 북마크 · 새 탭 | ✅ 유지됨 (localStorage)          |
| **다른 사람에게 링크 공유**    | ❌ 비어 있음 (그 사람의 브라우저) |

남은 결정은 **링크 공유** 한 가지뿐입니다 → [checklist/planning-design-pending.md](../checklist/planning-design-pending.md) B-8.
스토어에 값이 없을 때 무엇을 보여줄지는 어차피 정의해야 하고(첫 방문자도 같은 상태),
공유가 필요해지면 그때 "입력 중 상태는 스토어, 확정 조건은 URL 쿼리"로 나누면 됩니다.

## 검색 조건 → 요청 본문 변환 — 구현 완료 (⚠️ 아래 표는 2026-09-12 계약 변경 전 기준)

**2026-09-12 백엔드 계약 대변경으로 `startDate`/`endDate`가 폐지되고 `visitMonth`(`YYYY-MM`) +
`stayDays`(체류 일수 = 박 수 + 1)로 바뀌었습니다** → [plan-detail-handoff.md](../plan-detail-handoff.md) §8,
[issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md). 현재 규칙은
[search-condition-mapper.ts](../../src/features/generate-plan/lib/search-condition-mapper.ts)
상단 상수·주석이 기준이고, 아래 표의 `startDate`/`endDate`/`stayNights` 행은 낡은 값입니다.
제목 자동 생성 규칙도 `{시군구} {yy년 MM월}`(중복 시 순번)로 바뀌었습니다.

[features/generate-plan/lib/search-condition-mapper.ts](../../src/features/generate-plan/lib/search-condition-mapper.ts)
가 담당합니다. 변환 규칙은 전부 그 파일 상단의 상수·표에 모여 있어 규칙이 바뀌면 거기만 고치면 됩니다.

| 검색바 값           | 요청 본문                  | 규칙                                                    |
| ------------------- | -------------------------- | ------------------------------------------------------- |
| `month` (`2026-08`) | `startDate` (`2026-08-01`) | **해당 월 1일** (콘텐츠 상세의 `visitDate` 규칙과 동일) |
| `stayType`          | `endDate`, `stayNights`    | `day-trip`=0박, `1n2d`=1박, `2n3d`=2박                  |
| `peopleCount`       | `participantCount`         | 50 초과는 **50으로 보냄** (표기는 `50+` 유지)           |
| `ageGroups`         | `ageGroups` (`10S`~`70S`)  | `50s-plus` → `50S`,`60S`,`70S`                          |
| `genderRatio`       | —                          | **보내지 않음** (요청 본문에 성별 필드가 없음)          |

- `visitMonth`는 `startDate`에서 파생돼 중복 전송하지 않습니다(백엔드가 `startDate`의 월을 씁니다).
- `title`도 생략합니다 — 백엔드가 `{시군구} {MMdd}`로 자동 생성합니다.
- 위 결정 중 **T-1(시작일)·T-2(인원 하한)·T-3(연령 매핑)·T-4(성별)** 는 팀 회의에 올릴 항목입니다
  → [checklist/team-review-pending.md](../checklist/team-review-pending.md)

## ~~남은 것~~ — 전부 완료 (2026-09-21 정정, 아래는 2026-09-05 시점 기록)

- ~~**화면 기획·디자인** — Figma 목업 + 상세 지시 대기 중~~ → 목업 도착 후 전체 구현 완료(2026-09-07)
- **목록·필터링** — `TourismContentListParams`는 확장 완료(`capacitySatisfied`·`participantCount`·`ageGroups`).
  페이지네이션은 목록 API가 총 개수를 안 줘서 번호 매기기가 불가능합니다 → [checklist/backend-pending.md](../checklist/backend-pending.md) A-6
- **장바구니 UI** — 콘텐츠 선택(최대 10개, **배열 순서 = 우선순위**). Figma에 해당 UI가 있어 그때 구현
- **로그인 게이트** — `POST /plans/generate`는 인증 필수. 비로그인 상태로 생성을 누르면 **로그인 모달**을 띄웁니다(기존 패턴과 동일)
- **전용 로딩 화면** — AI 응답 타임아웃이 45초라 일반 스피너로는 부족. Figma에 전용 화면 있음
- **생성된 일정 화면** → [ai-plan-proposal-frontend.md](ai-plan-proposal-frontend.md)

~~`handleSearch`([page.tsx](<../../src/app/(routes)/(main)/page.tsx>))는 아직 비어 있습니다~~ → `/plan`으로 이동하도록 연결됨. 목록·번호 페이지네이션(A-6 해결)·장바구니·로딩 화면·로그인 게이트·결과 화면 모두 구현 완료.
