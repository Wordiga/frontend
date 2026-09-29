# 일정설계 화면 — 작업 인수인계

- **작성**: 2026-09-06 (장바구니 구현 후 갱신) · **최종 갱신**: 2026-09-21 (헤더만 정정)
- **브랜치**: ~~`feat/generate-plan-slice`~~ → `develop`에 머지 완료
- **다음 작업**: ~~결과 화면(B-15)·"내 일정" 화면~~ → 둘 다 2026-09-07 완료. 이 화면의 이후
  변경(카테고리 스크롤 버튼, 숙소 탭 수용 인원 필터, 근처 축제, 적합도 그라데이션, 장소 추가/
  숙소 변경 모달 등)은 [plan-detail-handoff.md](plan-detail-handoff.md) §9~§11에 결과 화면과
  함께 기록하고 있습니다 — **현재 상태는 그쪽이 기준**, 이 문서는 화면 구조·개발 환경 전제
  참고용입니다. 아래 "0. 개발 환경" 표의 "전체 목 모드"는 2026-09 중순 이후 `.env`에서
  `NEXT_PUBLIC_USE_MOCK_API=false`로 꺼져 있고, `NEXT_PUBLIC_API_BASE_URL`은 개발 PC의
  Tailscale 주소를 가리킵니다(노트북에서 실 API를 쓰려면 PC가 켜져 있어야 함)

이 문서 하나만 읽고 이어받을 수 있게 썼습니다. 세부는 링크를 따라가세요.

---

## 0. 먼저 알아야 할 개발 환경 (중요)

| 항목        | 상태                                                                                                                                                                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 백엔드      | **AWS 배포본을 씁니다.** 로컬 Docker 안 띄웁니다 (`HANDOFF.md`의 docker compose 안내는 과거 기록)                                                                                 |
| CORS        | 로컬 → 배포 API는 `next.config.ts`의 `rewrites()` 프록시 경유 → [cors-dev-proxy-workaround.md](problem/cors-dev-proxy-workaround.md)                                              |
| 로그인      | 목 모드에서는 로그인 버튼 클릭 즉시 가짜 로그인. 목 모드가 아니면 배포 사이트에서 받은 토큰을 로컬 브라우저에 직접 넣어 씁니다(OAuth 리다이렉트가 로컬로 안 돌아와서 생긴 우회법) |
| 백엔드 전체 | **공공데이터포털 API 장애 + QA 대응 → 로그인 포함 전체 목 데이터 모드** → [backend-full-mock-mode.md](problem/backend-full-mock-mode.md)                                          |
| 카카오지도  | 정상 (목 모드와 무관)                                                                                                                                                             |

`.env`는 gitignore입니다. 목 모드를 쓰려면 아래 한 줄이 필요합니다(없으면 실 API를 부르고 실패합니다).

```
NEXT_PUBLIC_USE_MOCK_API=true
```

**`backend/docs`(api-spec.md 포함)에 outdated한 항목이 있습니다.** 명세를 그대로 믿지 말고
실응답과 대조하세요 → [stale-backend-api-doc.md](problem/stale-backend-api-doc.md)

---

## 1. 지금까지 만든 것

### 라우트 · 위젯

- `/plan` — 일정설계 화면 ([page.tsx](<../src/app/(routes)/plan/page.tsx>))
- `widgets/plan-design` — 화면 전체. 좌측 목록 + 우측 지도 2단
  - `plan-design-section.tsx` — 조립 + 상태(탭·지역·페이지·hover·선택)
  - `plan-design-header.tsx` — 시군구 필터 팝오버 + 탭 4개
  - `plan-design-content-list.tsx` — 2×3 카드 그리드 + 페이지네이션
  - `plan-design-recommend-section.tsx` — 추천 탭의 구획
  - `plan-design-map.tsx` / `-map-marker.tsx` — 마커·미리보기 카드
  - `plan-design-detail-modal.tsx` / `-detail-gallery.tsx` / `-detail-info.tsx` / `-fit-score.tsx` — 장소 상세 모달
  - `plan-cart-drawer.tsx` / `-cart-card.tsx` / `-cart-hydrator.tsx` — 장바구니(shadcn/base-ui Drawer)
- 메인화면 "검색하기" → `/plan`으로 연결됨

### 공통으로 내린 것

- `shared/lib/use-kakao-map.ts`, `use-kakao-map-markers.tsx`, `use-map-anchor-position.ts`,
  `shared/ui/map-zoom-controls.tsx` — 카카오지도 공통. **위시 폴더 상세 화면도 이걸 씁니다**
- `shared/lib/use-is-out-of-view.ts` — 모달의 스크롤 헤더·푸터 등장 판단
- `entities/tourism-content/ui/tourism-content-gallery-lightbox.tsx` — 라이트박스
  (widgets끼리 import 불가라 entities로 옮김. 콘텐츠 상세 화면과 공유)
- `entities/tourism-content/lib/intro-display.ts` — **관광타입별 상세정보 규칙 전부**
- `entities/tourism-content/lib/region-name.ts` — `lDongSignguCd`가 null이라 주소에서 시군구명 추출
- `features/generate-plan/` — `POST /api/v1/plans/generate` 호출 + 검색조건 매퍼 (**UI 없음**)

### 확정된 기획 결정 (코드에 반영됨)

- 시작일 = 해당 월 1일 / 인원 50 초과는 50으로 전송 / `50s-plus` → `50S,60S,70S` /
  성별은 요청 필드가 없어 전송 안 함 → [team-review-pending.md](checklist/team-review-pending.md)
- 관광타입 8종 상세정보 배치·라벨 접힘 정책 → [planning-design-pending.md](checklist/planning-design-pending.md) B-14
- 전화번호는 `common.tel` (없으면 `infoCenter` 폴백, 한 줄만)

---

## 2. 장바구니 (shadcn/base-ui drawer) — 구현 완료 (2026-09-06)

Figma 목업(node-id=1487-9828 담김/1487-9776 빈 상태/1655-18723·18881 스크롤 고정/
1701-13644·13661 카드) 받아서 구현했습니다.

- **저장**: `entities/plan-draft/model/plan-cart-store.ts`(2026-09-07 `widgets/plan-design` → `entities/tourism-content`, 2026-09-28 `entities/plan-draft`로 이동) — zustand persist(localStorage,
  `plan-cart-storage`). **로그인/비로그인 서버 장바구니로 전환 예정** →
  [todo/cart-storage-migration.md](todo/cart-storage-migration.md) (기획이 준 계획을
  그대로 기록해 둠. 백엔드 반영 후 이 문서 보고 스토어 내부만 바꾸면 됨)
- **최대 개수**: 10개 (`MAX_CART_CONTENT_COUNT`, `entities/plan-draft/model/plan-limits.ts`).
  2026-09-13 백엔드 문서(1~10개)에 맞춰 25 → 10으로 확정 → [team-review-pending.md](checklist/team-review-pending.md) T-7
- **담기/빼기**: 상세 모달의 "일정에 장소 담기" 버튼(`plan-design-detail-modal.tsx`)이 토글.
  이미 담은 상태의 버튼 모양은 목업에 없어 임의로 정함 → [planning-design-pending.md](checklist/planning-design-pending.md) B-16
- **생성 연결**: `toGeneratePlanRequest` + `useGeneratePlan()` 연결 완료. 비로그인 시 로그인
  모달(결정된 대로). **생성 성공 후 보여줄 "내 일정" 화면이 없어** drawer 안에서 간단한
  완료 안내로 끝냅니다 → [planning-design-pending.md](checklist/planning-design-pending.md) B-15

### 보류 중인 것

- **좌측 탭(카테고리)** — 백엔드 응답 수정 진행 중이라 보류. 지금은 대표 `contentTypeId`
  1개만 보냅니다. 관련분류체계를 받으면 `widgets/plan-design/model/plan-tabs.ts` 표만 교체
- **상세분류 칩**(카테고리1~4) — 헤더에 자리 안 잡음
- **예상 혼잡도 차트** — 데이터 없어서 제외 (checklist B-13)

---

## 3. 코드 만질 때 조심할 것 (실제로 당한 것들)

- **`next/image`는 `next.config.ts`의 `remotePatterns`에 없는 호스트에서 렌더 중 예외를 던집니다.**
  `ImageWithFallback`의 `onError` 폴백까지 못 가고 **페이지가 통째로 죽습니다.**
  목 이미지도 허용된 호스트(`tong.visitkorea.or.kr`)를 써야 합니다
- **`AnimatePresence`의 자식에 `key`를 주면** 값이 바뀔 때마다 이전 요소가 exit를 기다리며
  살아남아 **모달이 쌓입니다.** 내용만 바뀌는 경우엔 key를 주지 말고, 대신 스크롤 위치를 리셋하세요
- **마커 배열은 `useMemo`로** 넘기세요. 매 렌더 새 배열이면 마커를 계속 다시 만듭니다
- **`react-hooks/set-state-in-effect`가 에러입니다.** 파생 값은 effect+setState 말고 `useMemo`로
- 지도는 컨테이너 크기가 나중에 바뀌어도 스스로 다시 안 그립니다 →
  `use-kakao-map.ts`가 `ResizeObserver`로 `relayout()`을 겁니다
- **gitignore된 파일**: `docs/todo/roadmap.md`(개인 메모), `.env`. 스크립트로 건드리다 날리면
  git으로 복구가 안 됩니다

### 테스트

- 테스트는 Storybook 스토리 = 테스트입니다. `npx vitest run --project=storybook`
- ~~`main-header` 스토리 3건은 원래 실패합니다~~ — 2026-09-07 `afad17d`로 고쳐졌습니다
  → [done/2026-09-07-main-header-story-router-mock.md](done/2026-09-07-main-header-story-router-mock.md)

---

## 4. 답을 기다리는 것

### 기획·디자인

| 항목                        | 상태                                        |
| --------------------------- | ------------------------------------------- |
| 적합도 그라데이션 색 토큰   | 없어서 zinc-900 단색으로 표시 중 (B-11)     |
| 지도 마커 아이콘 SVG        | lucide 임시                                 |
| 추천 탭 구획 제목·연결 목록 | 목업 문구 + SEASONAL/POPULAR 임시 짝 (B-12) |
| "이 지역에서 검색"          | 백엔드 미지원이라 비활성 버튼 (T-6)         |

### 백엔드

`checklist/backend-pending.md`와 `checklist/team-review-pending.md`에 전부 있습니다. 큰 것만:

- 목록 응답에 **총 개수 없음** → 페이지네이션 번호를 확인된 범위까지만 그림 (A-6)
- **`contentTypeId` 단일 값** → "관광지/체험" 6개 타입 묶음을 한 번에 못 부름
- **`lDongSignguCd` 항상 null** (A-7)
- 참가 인원이 UI는 2명부터, API는 10명–50명이라 **2명–9명은 400**입니다 (T-2)
- 성별 비율을 받는 요청 필드가 없음 (T-4)

### 🔴 API 복구되면 가장 먼저 할 일

**관광타입 8종의 상세 응답을 하나씩 뽑아 `intro-display.ts`의 필드 목록·파싱 가정과 대조하세요.**
지금은 목 데이터로만 검증돼 있고, 명세 자체가 낡을 수 있다는 게 확인된 상태입니다.
확인할 가정 6가지는 [planning-design-pending.md](checklist/planning-design-pending.md) B-14에 있습니다.

---

## 5. 커밋되지 않은 파일

브랜치에 안 들어간 로컬 변경이 있습니다. **직접 만드신 파일이라 건드리지 않았습니다.**

```
 M docs/README.md
 M next.config.ts                        (CORS 프록시 rewrites)
?? docs/problem/cors-dev-proxy-workaround.md
?? docs/tourism-content-display-fields.md  (모달 필드 결정 문서 — 구현 근거)
```

`tourism-content-display-fields.md`의 "구현 참고" 항목 중 **`intro` 타입 미선언**과
**`images[].alt` → `imageName` 교체**는 이번에 처리됐으니 두 줄 지우셔도 됩니다.
