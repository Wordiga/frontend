# 옛 TODO 항목 4건이 이미 사실이 아니었던 건 (2026-08-19 점검)

> `done/` — 닫힌 항목입니다. **다시 열지 않기 위해** 남깁니다.

프론트 `develop`(`9621363`) 기준으로 옛 `TODO.md` 전 항목을 코드와 대조한 결과,
4건이 **이미 해결됐거나 처음부터 틀린 내용**으로 2주간(2026-08-05 이후) 방치돼 있었습니다.

---

## A-1. "목록 응답에 위시 여부가 없다" → 처음부터 있었습니다

`GET /api/v1/tourism/contents` 응답에는 애초에 `isWished: boolean`(`TourismContentDto.isWished`)이 있었습니다.
백엔드에 새로 요청할 일이 아니라, 프론트가 두 가지를 놓치고 있었을 뿐입니다.

1. `TourismContentSummary` 타입에 `isWished` 필드가 선언돼 있지 않아 응답이 와도 읽지 않음
2. `getTourismContentList`가 `{ auth: false }`로 고정 호출돼 로그인 상태에서도 인증 헤더가 빠짐 → 서버가 항상 비회원 취급(`isWished: false`)

→ 타입 추가 + 인증 헤더 첨부로 해결(`774ec8e`). 후속 동기화 문제는 [issue/2026-08-19-wishlist-cache-coherence.md](../issue/2026-08-19-wishlist-cache-coherence.md)

## A-4. "자체 JWT payload 스펙 미확정" → 접근 자체가 바뀌었습니다

작성 당시엔 `AuthUser`(`sub`/`email`/`nickname`/`picture`)가 "Provider ID Token과 동일할 것"이라는 **가정**으로 짜여 있었습니다.
이후 `fix/auth-profile-api`(2026-08-05, `97032e0`)로 JWT를 디코딩해 claim을 추측하는 대신
로그인 후 `GET /api/v1/me`를 호출해 백엔드 `MemberProfileResponse`를 그대로 받도록 바꿨습니다.

현재 타입은 `MemberProfile { memberId, email, nickname, profileImage, provider }` — 백엔드 응답 필드명 그대로, 가정 없음.

## C-4 · C-6. "AI 일정·제안서는 백엔드도 아직 Todo" → 전부 구현돼 있었습니다

`PlanController`(`/api/v1/plans`)와 `ProposalService`를 직접 확인한 결과,
일정 생성·조회·수정·콘텐츠 수정·삭제와 제안서 생성·조회·삭제(DOCX 포함)까지 **전부 구현돼 있습니다.**

막고 있는 건 백엔드가 아니라 프론트입니다 → [todo/ai-plan-proposal-frontend.md](2026-09-07-ai-plan-proposal-frontend.md)

---

## 교훈

문서는 코드가 바뀐다고 따라 바뀌지 않습니다.
이 점검이 `docs/` 전체를 상태별 폴더로 재분류한 계기입니다 → [README.md](../README.md)
