# 🟡 P1(httpOnly Cookie) 전환 시 로그인 상태 판단이 깨짐

- **발견**: 2026-08-05 · **최종 확인**: 2026-08-20
- **원문**: [`../../CLAUDE.md`](../../CLAUDE.md) 보안 로드맵 표 아래 "P1 gap not yet in the table above"
- **터지는 시점**: P1 착수 시. 지금은 정상 동작합니다

---

`entities/auth/model/auth-store.ts`의 `isAuthenticated`/`hydrate()`는
`token-storage.ts`가 토큰을 반환하는지로 로그인 여부를 판단합니다.

P1에서 `token-storage.ts`를 no-op으로 만들면 이 검사가 **항상 `false`** 가 되어,
앱 전체의 인증 상태가 조용히 깨집니다(로그인해도 비로그인 취급 → 하트가 로그인 모달을 띄움).

## 할 일 (P1 착수 시)

`hydrate()`/`isAuthenticated`를 localStorage 존재 여부가 아니라 **인증 호출 성공 여부**(`GET /api/v1/me`, `entities/auth/api/auth-api.ts`)에서 도출하도록 바꿉니다.

> 같은 P1 작업에서 `/login/callback` 페이지도 함께 사라질 예정입니다 (그 페이지의 빌드 실패 문제는 2026-08-25에 먼저 고쳤습니다 → [done/2026-08-25-production-build-fails.md](../done/2026-08-25-production-build-fails.md)).
