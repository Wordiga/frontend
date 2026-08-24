# 지도 라이브러리

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-24
- **결정 완료(2026-08-24)**: 카카오맵 사용. `test/kakao-map-offset`·`test/kakao-map-compare` 브랜치(`src/app/(routes)/map-test-offset/`)의 오프셋 페이지네이션 목록 연동 방식을 참고해 구현

---

백엔드 API 6·7·9가 모두 `mapx`/`mapy`(경도/위도)를 내려주는데, 프론트에 이를 렌더링할 수단이 없습니다.

## 필요한 화면

- [마이페이지 위시리스트](mypage-wishlist.md) — 위시 콘텐츠 위치 표시
- [콘텐츠 상세](tourism-content-detail-followups.md) — 단일 위치 표시. 화면 자체는 구현됨, 지도만 남음
- AI 일정 — 하루 동선 표시 ([ai-plan-proposal-frontend.md](ai-plan-proposal-frontend.md))

## 참고할 기존 프로토타입

`map-test-offset` 테스트 라우트에 카카오맵 SDK 연동·마커·시군구 필터·오프셋 페이지네이션이 이미 구현돼 있습니다 (`kakao-map.tsx`, `kakao-map-sdk.ts`, `sigungu-filter.tsx`, `marker-icon.ts`, `map-offset-api.ts`, `map-offset-queries.ts`). 아직 `develop`에는 병합되지 않은 테스트 브랜치이므로, 실제 화면에 붙일 때는 이 패턴을 옮겨오는 작업이 필요합니다.

## 남은 것

- API 키 발급·도메인 등록 주체
- SSR 대응 — Next.js App Router에서 지도 SDK는 클라이언트 전용이므로 `dynamic(..., { ssr: false })` 또는 `"use client"` 처리가 필요합니다 (프로토타입에서 이미 이렇게 처리했는지 확인 필요)
