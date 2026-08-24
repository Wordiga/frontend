# 메인화면 구현 기록 (2026-08-05)

> `done/` — 해결됐고 앞으로 참고할 일이 없는 기록입니다. 현재 구조는 코드가 더 정확합니다.
> 설계 판단이 남아 있는 부분은 [issue/](../issue/)로 따로 뺐습니다.

커밋: `6960ebf`(메인화면 구현), `c459637`(Build9 피드백 UI 보정)

---

## 화면 구성

```
┌─ MainHeader (sticky, 전 라우트 공통) ─────────────────────────┐
│  Wordiga      [축소 검색바 ⇠ 스크롤 시 등장]      내 일정 / 로그인 │
└──────────────────────────────────────────────────────────────┘
   h1  충청남도 워크숍 일정을 만들어 보세요
       [ 날짜 | 인원 | 검색하기 ]        ← HeroWorkshopSearchBar
   ─────────────────────────────────────────────────────────
   h2  지금 떠나기 좋은 곳                 ← type=SEASONAL
   h2  요즘 인기 있는 콘텐츠                ← type=POPULAR
```

문구는 백엔드 추천 로직에 맞춰 작성했습니다.
SEASONAL은 "작년 동월 관광 서비스 수요" 기준이라 *시기*를, POPULAR는 "소비 강도 60% + 체류 강도 40%" 기준이라 *소비·체류*를 설명에 반영했습니다.

## 신규 파일

| 파일                                                                       | 역할                                                                              |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `app/(routes)/(main)/page.tsx`                                             | 히어로 + 캐러셀 2개 조립, 로그인 모달 `open` 상태 소유 (보일러플레이트 전면 교체) |
| `widgets/tourism-content-carousel/ui/tourism-content-carousel-section.tsx` | "문구 + 캐러셀" 한 덩어리. 데이터 조회까지 담당해 페이지를 얇게 유지              |
| `widgets/workshop-search-bar/ui/hero-workshop-search-bar.tsx`              | 히어로 검색바. 자신이 헤더 아래로 사라졌는지 감지                                 |
| `widgets/workshop-search-bar/ui/header-workshop-search-bar.tsx`            | 헤더 축소 검색바. 선택값 요약 표시                                                |
| `widgets/workshop-search-bar/model/search-bar-collapse-store.ts`           | `isCollapsed`만 담는 Zustand 스토어                                               |
| `widgets/workshop-search-bar/model/labels.ts`                              | `formatMonthLabel`/`getDateLabel`/`getPeopleLabel` — 히어로·헤더 공유             |

`TourismContentCarouselSection`의 상태별 렌더링: **로딩** 스켈레톤 4장 → **에러** 백엔드 `message` 우선(`getApiErrorMessage`) → **빈 결과** 안내 → **정상** 캐러셀.
관광 API는 외부 공공 API 장애 시 빈 배열을 반환할 수 있어(`TOURISM_API_UNAVAILABLE`) 빈 상태를 별도 처리했습니다.

## 수정 파일

| 파일                                                               | 내용                                                                                          |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `app/layout.tsx`                                                   | `searchSlot={<HeaderWorkshopSearchBar />}` 주입, `metadata`를 `Create Next App` → `Wordiga`로 |
| `widgets/main-header/ui/main-header.tsx`                           | `searchSlot?: ReactNode` prop 추가                                                            |
| `widgets/workshop-search-bar/ui/workshop-search-bar.tsx`           | 인라인 라벨 로직 → `model/labels.ts`                                                          |
| `widgets/auth-modal/ui/login-modal.tsx`                            | `children`(트리거)을 optional로 — `open`/`onOpenChange`로만 제어하기 위해                     |
| `widgets/tourism-content-carousel/ui/tourism-content-carousel.tsx` | 타입 교체, `onUnauthenticatedWish` 전달, `key`를 `contentId`로                                |

## 사용 API

**`GET /api/v1/tourism/contents`** (인증 불필요) — 캐러셀 2개가 `type`만 달리해 각각 호출.
`visitDate` 미전달(백엔드가 오늘 사용), `size` 기본값 20.
`page`/`hasNext`는 메인화면에서 페이지네이션을 안 해 사용하지 않습니다.
캐싱은 `QueryProvider` 기본값 — `staleTime` 1분, `retry` 1회, 창 포커스 refetch 없음.

**`POST`/`DELETE /api/v1/wishes`** (인증 필수) — 카드 하트 클릭 시. 비로그인은 요청 없이 로그인 모달.

**호출하지 않는 것**: 검색하기 버튼, 카드 클릭 상세 이동, 헤더 "내 일정" (전부 화면 미기획 → [todo/](../todo/))

## 의존성

`motion@12.43.0` (`pnpm add motion`). `framer-motion`이 아니라 `motion` 패키지, 클라이언트에서는 `motion/react`로 import.

## 검증

| 항목                    | 결과                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `npx tsc --noEmit`      | 통과                                                                                 |
| `npx eslint src`        | 통과 (사전 존재 경고 2건 제외 → [todo/minor-cleanups.md](../todo/minor-cleanups.md)) |
| Storybook 스토리 테스트 | 8개 파일 / 23개 테스트 통과                                                          |
| 화면 렌더링             | CTA·검색바·섹션 2종·에러 상태 정상                                                   |
| 헤더 흡수 애니메이션    | 스크롤 시 등장, 최상단 복귀 시 퇴장 확인                                             |
| 축소 검색바 정렬        | 콘텐츠 영역 기준 정확히 중앙(스크롤바 폭 반영)                                       |
| 라디오 버튼             | 미선택 유지 → 선택 → 전환 정상, 콘솔 경고 0건                                        |

`npx next build`는 `/login/callback`의 기존 이슈로 실패합니다 → [problem/production-build-fails.md](../problem/production-build-fails.md)
