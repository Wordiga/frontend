# 지도 라이브러리 미도입

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-20
- **선택 필요**: 어떤 지도를 쓸지 정해지지 않았습니다

---

백엔드 API 6·7·9가 모두 `mapx`/`mapy`(경도/위도)를 내려주는데, 프론트에 이를 렌더링할 수단이 없습니다.

## 필요한 화면

- [마이페이지 위시리스트](mypage-wishlist.md) — 위시 콘텐츠 위치 표시
- [콘텐츠 상세](content-detail-screen.md) — 단일 위치 표시
- AI 일정 — 하루 동선 표시 ([ai-plan-proposal-frontend.md](ai-plan-proposal-frontend.md))

## 정해야 할 것

- 어떤 지도인가 (카카오 / 네이버 / 구글) — 국내 관광 데이터라 카카오·네이버가 자연스럽습니다
- API 키 발급·도메인 등록 주체
- SSR 대응 — Next.js App Router에서 지도 SDK는 클라이언트 전용이므로 `dynamic(..., { ssr: false })` 또는 `"use client"` 처리가 필요합니다
