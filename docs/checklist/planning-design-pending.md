# 기획·디자인 확인 항목

- **최종 확인**: 2026-09-21 (B-11 해결 처리, 나머지는 코드 대조 후 변동 없음)
- 팀 회의에서 다시 논의하기로 한 **잠정 결정**은 별도 파일에 있습니다 → [team-review-pending.md](team-review-pending.md)
- 각 항목은 **답이 정해져야** 구현할 수 있습니다. 코드는 임시 동작으로 막아둔 상태입니다

---

## ~~B-1. 검색바 입력값 → API 파라미터 매핑 규칙~~ — 결정 완료 (2026-09-05)

`POST /api/v1/plans/generate` 요청 본문으로의 변환 규칙이 모두 정해졌고,
[features/generate-plan/lib/search-condition-mapper.ts](../../src/features/generate-plan/lib/search-condition-mapper.ts)에
구현했습니다.

| 프론트 스토어                 | API 파라미터              | 결정                                                     |
| ----------------------------- | ------------------------- | -------------------------------------------------------- |
| ~~`month` (`2026-08`)~~       | ~~`visitDate`~~           | **해당 월 1일** (2026-08-24, 콘텐츠 상세에 이미 적용)    |
| `month` + `stayType`          | `startDate`~`endDate`     | 시작일 = **해당 월 1일**, 종료일 = 시작일 + 숙박수 (T-1) |
| `ageGroups` (`50s-plus`)      | `ageGroups` (`10S`~`70S`) | `50s-plus` → **`50S`,`60S`,`70S`** (T-3)                 |
| `genderRatio`                 | —                         | **보내지 않음** — 요청 본문에 성별 필드가 없음 (T-4)     |
| `peopleCount` (UI 최대 `50+`) | `participantCount`        | 50 초과는 **50으로 전송**, 표기는 `50+` 유지 (T-2)       |

**전부 잠정 결정이라 팀 회의 안건으로 올려둡니다** → [team-review-pending.md](team-review-pending.md)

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

## ☐ B-8. 검색 조건 없이 일정설계 페이지에 들어왔을 때

**2026-09-05 정정**: 이전에는 "새로고침·URL 직접 입력·새 탭이면 스토어가 초기값으로 돌아간다"고
적혀 있었으나 **사실이 아닙니다.** `workshop-search-store`는 `persist`(localStorage
`workshop-search-storage`)를 쓰고 있어 그 경로에서도 조건이 유지됩니다.

실제로 조건이 비는 경우는 두 가지뿐입니다.

- **다른 사람에게 링크를 공유**했을 때 (받는 쪽 브라우저에는 저장된 값이 없음)
- 검색을 한 번도 안 한 **첫 방문자**가 URL로 바로 들어왔을 때

- **정해야 할 것**: 이때 무엇을 보여줄지 — `/`로 되돌려보낼지, 그 자리에서 조건을 다시 받을지
- **판단 기준**: 만든 일정 링크를 남에게 공유하는 게 이 서비스에서 흔한 행동인가?
  (흔하다면 확정 조건을 URL 쿼리로도 실어야 합니다. 입력 중 상태는 스토어에 그대로 두면 됩니다)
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

## ~~B-11. 적합도 그라데이션 색 토큰이 없습니다~~ — 해결됨 (2026-09-20)

`tokens.css`에 `--color-brand-lv2`(#00aeff)·`--color-brand-lv3`(#5f42ff)가 들어와,
`FitScore`가 `bg-gradient-to-r from-brand-lv2 to-brand-lv3 bg-clip-text`로 그라데이션
텍스트를 표시합니다(`8758ed7` "적합도 텍스트 브랜드 컬러 적용"). 장소추가/숙소변경
모달의 "워크샵 적합도 N%"(2026-09-18, §10)도 같은 토큰을 씁니다.

- **남은 잔재**: `FitScore` 위 docstring이 아직 "zinc-900 단색으로 표시 → B-11" 이라고
  적혀 있음 → [todo/minor-cleanups.md](../todo/minor-cleanups.md) 7번
- **관련 코드**: [plan-design-content-list.tsx](../../src/widgets/plan-design/ui/plan-design-content-list.tsx)의 `FitScore`

## ✅ B-12. 일정설계 "추천" 탭의 구획 구성 (해결됨)

기획이 문구·구성을 확정함:

- `SEASONAL` → `` `방문하시는 ${월}월의 ${지역} 관광지` ``(지역 필터 없으면 "충남").
  `월`은 검색바에서 고른 방문 월(`searchCondition.month`) 기준 — 오늘 날짜가 아닙니다.
  검색바를 안 거치고 `/plan`에 직접 들어와 `month`가 없으면만 오늘 날짜의 월로 대신
  ([resolveVisitMonth](../../src/entities/tourism-content/lib/visit-month.ts))
- `POPULAR` → `` `${지역}의 가장 인기있는 관광지` ``
- 로그인 시 맨 앞에 `PERSONALIZED` 구획 추가 → `` `${닉네임}님이 좋아하실 것 같은 관광지` ``
  (`type=PERSONALIZED`의 `isWished` 항상 `false` 버그는 2026-09-18 백엔드 커밋
  `9315847`로 해결됨 → [problem/personalized-iswished-backend-bug.md](../problem/personalized-iswished-backend-bug.md))
- "더 많은 관광지 찾아보기" 버튼은 이제 다른 탭으로 이동하지 않고, 같은 구획에 6개씩
  이어붙입니다(`useTourismContentSection`, `useInfiniteQuery`)
- **관련 코드**: [plan-design-section.tsx](../../src/widgets/plan-design/ui/plan-design-section.tsx)의
  `recommendSections`, [tourism-content-queries.ts](../../src/entities/tourism-content/api/tourism-content-queries.ts)의
  `useTourismContentSection`

## ☐ B-13. 장소 상세 모달의 "예상 혼잡도" 차트 — 데이터 없음

스크롤 목업(Figma node-id=1861-17359) 하단에 시간대별 방문량 꿨은꽑선 차트와
요일 토글이 있지만, `api-spec.md`에 해당 데이터가 없습니다
(혼잡·congestion·시간대·요일 전부 확인). 상세 응답의 `monthlyWeather`는 월별 기후라 다릅니다.

- **결정(2026-09-05)**: 이번 구현 범위에서 **제외**. 모달에 해당 구획을 넣지 않았습니다
- **정해야 할 것**: 백엔드가 시간대·요일별 혼잡도를 줄 계획이 있는지.
  없다면 목업에서 그 구획을 뺄야 합니다
- **관련 코드**: [plan-design-detail-modal.tsx](../../src/widgets/plan-design/ui/plan-design-detail-modal.tsx)

## ~~B-14. 상세정보 줄의 문구·접힘 기준~~ — 결정 완료 (2026-09-06)

기획이 타입별 모달 세부구성과 라벨 접힘/펼침 정책을 주어 반영했습니다.
규칙은 [intro-display.ts](../../src/entities/tourism-content/lib/intro-display.ts) 한 파일에 모여 있습니다.

다음 세 가지를 추가로 확정받았습니다:

| 항목               | 결정                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| 전화번호 출처      | **`common.tel` 사용.** `tel`이 비면 `infoCenter`로 폴백하고, 둘 다 있으면 한 줄만 보입니다(같은 번호가 두 번 나오지 않게) |
| 행사·축제(15) 배치 | 현재 구현 유지 — 기본 배치 + 행사 기간·장소를 앞에 남김                                                                   |
| 휴무일 "휴무" 부착 | 현재 구현 유지 — 원문에 휴무/휴관/휴점/휴업이 없으면 "휴무"를 붙입니다                                                    |

**단, 문자열 파싱 가정은 아직 실데이터로 검증되지 않았습니다** — 관광공사 API 장애로
목 데이터로만 확인했습니다. 복구 직후 아래를 다시 확인하세요
(→ [problem/backend-full-mock-mode.md](../problem/backend-full-mock-mode.md)):

1. `<br>`로 줄이 나뉘고 **첫 줄이 요약, 나머지가 펼침 내용**이다
2. 요금은 한 줄 안에서 `/`로 갈린다
3. 주차가 `가능(최초 60분 무료)`처럼 붙어 온다
4. 휴게시간·입장마감 줄을 `휴게|브레이크|라스트오더|입장 마감|주문 마감`으로 판별한다
5. 홈페이지가 `<a href="...">인스타그램</a>` 앵커로 온다
6. `연중무휴|연중개방|없음|무휴`를 연중무휴로 본다

## ~~B-15. 일정 생성 성공 후 결과를 보여줄 화면이 없음~~ — 해결됨 (착수, 2026-09-07)

일정생성 결과 화면(`/plans/[planId]`) 착수와 함께 해결했습니다. 생성 성공 시 장바구니를
비우고 즉시 그 화면으로 이동합니다(drawer 안 완료 안내는 제거).

- **관련 코드**: [plan-cart-drawer.tsx](../../src/widgets/plan-design/ui/plan-cart-drawer.tsx),
  [plan-detail-section.tsx](../../src/widgets/plan-detail/ui/plan-detail-section.tsx)
- **남은 것**: 결과 화면 자체는 Phase 0~4(레이아웃·카드 4 states·미트볼 이름수정)까지
  구현된 상태입니다. 나머지 phase는 `docs/plan-detail-handoff.md` 참고

## ☐ B-16. 이미 담은 장소를 상세 모달에서 다시 눌렀을 때의 버튼 모양

Figma 목업(node-id=1861-17359 등)에는 "일정에 장소 담기" 버튼의 **비활성(자리만 잡음)** 상태만
있고, 이미 담은 상태의 버튼 모양(라벨·색)은 없습니다.

- **현재 프론트 동작**: 이미 담겨 있으면 `secondary` variant + "담았어요"로 바뀌고,
  다시 누르면 장바구니에서 뺍니다(토글). 최대 개수(`MAX_SELECTED_CONTENT_COUNT`)에
  닿으면 새로 담는 것만 버튼을 비활성화하고 안내 문구를 보여줍니다
- **관련 코드**: [plan-design-detail-modal.tsx](../../src/widgets/plan-design/ui/plan-design-detail-modal.tsx)의 `addToPlanButton`

## ☐ B-17. 일정생성 결과 화면 미트볼 패널의 "이미지로 저장하기"/"파일로 저장하기"가 무엇을 하는지

Figma 목업(node-id=1761-16179)에는 "이름 수정하기" 외에 "이미지로 저장하기"·"파일로
저장하기" 메뉴 항목이 있지만, 대응하는 백엔드 API가 없고 지시서에도 설명이 없습니다.

- **정해야 할 것**: 무엇을 이미지/파일로 저장하는지(현재 화면 캡처? 일정 요약 카드?),
  파일 형식(PNG? PDF? 이미 있는 AI 제안서 DOCX와는 다른 것인지)
- **현재 프론트 동작**: 두 항목 모두 비활성 상태로 자리만 잡아둠(`disabled`)
- **관련 코드**: [plan-detail-title-menu.tsx](../../src/widgets/plan-detail/ui/plan-detail-title-menu.tsx)

## ~~B-18. 일정생성 결과 화면 편집 모드의 "시간 입력"(카드별 수동 시간 지정)~~ — 범위 제외 (2026-09-07)

Phase 6~7(편집 모드·드래그 순서 변경) 작업 중 Figma 주석에서 카드마다 시간을 수동으로
입력/수정하는 인터랙션을 발견했습니다. 원본 지시서(`일정생성 페이지 작업.txt`) 본문에는
이 기능이 설명돼 있지 않고, `PUT /api/v1/plans/{planId}/contents` 요청 바디도
`{days: [{dayNumber, contentIds}]}`뿐이라 시간 값을 보낼 필드 자체가 없었습니다
(api-spec.md 11).

- **결정**: 기획 확인 결과 이번 범위에서 **구현하지 않음**. 카드 시간은 서버가 내려주는
  `startTime` 그대로 표시만 합니다
- **관련 코드**: [plan-detail-edit-card.tsx](../../src/widgets/plan-detail/ui/plan-detail-edit-card.tsx),
  [use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts)

## ☐ B-19. 토큰에 없는 색과 대비 부족 (2026-09-28 평가에서 발견)

[프로젝트 평가 기준선](../evaluation/2026-09-28-baseline.md)의 토큰 준수·접근성 측정에서 나온 항목입니다.
코드는 디자인을 임의로 바꾸지 않도록 그대로 두었습니다. 디자이너가 토큰을 정해주면 교체합니다.

| 항목                      | 현재 값                                                                                       | 쓰는 곳                                                                                                                                                                                                                                | 정해야 할 것                              |
| ------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 안내(info) 박스 배경·글자 | `#E4F5FD` / `#3193CD` (하드코딩)                                                              | [plan-cart-drawer.tsx](../../src/widgets/plan-design/ui/plan-cart-drawer.tsx), [plan-detail-proposal-viewer.tsx](../../src/widgets/plan-detail/ui/plan-detail-proposal-viewer.tsx)                                                     | `info` 계열 색 토큰 추가 여부             |
| 링크·강조 파랑            | Tailwind 기본 `text-blue-600`                                                                 | [tourism-content-detail-info.tsx](../../src/entities/tourism-content/ui/tourism-content-detail-info.tsx)(홈페이지 링크), [plan-detail-map-weather-badge.tsx](../../src/widgets/plan-detail/ui/plan-detail-map-weather-badge.tsx)(강수) | 위 `info` 토큰과 같은 색을 쓸지           |
| 카카오 노랑               | `#FEE500` (하드코딩)                                                                          | [kakao-auth-button.tsx](../../src/features/auth-login/ui/kakao-auth-button.tsx), [account-social-login-section.tsx](../../src/widgets/account-overview/ui/account-social-login-section.tsx)                                            | 외부 브랜드 색이라 토큰화할지 예외로 둘지 |
| **푸터 문구 대비**        | `zinc-400` on `zinc-50` = **2.45:1** (WCAG AA 기준 4.5:1 미달, Lighthouse 유일한 접근성 실패) | [main-footer.tsx](../../src/widgets/main-footer/ui/main-footer.tsx)                                                                                                                                                                    | 더 진한 글자색(`zinc-500` 이상) 사용 여부 |

그 밖에 `[Npx]` 임의값이 약 40곳 있습니다(대부분 Figma 수치 그대로). 간격 토큰에 없는 값인지 한 번 대조가 필요합니다.
전체 목록은 `node scripts/metrics/structure-metrics.mjs`의 `tokens.arbitraryValueList`로 볼 수 있습니다.
