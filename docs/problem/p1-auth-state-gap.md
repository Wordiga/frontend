# 🟡 P1(httpOnly Cookie) 전환 시 로그인 상태 판단이 깨짐

- **발견**: 2026-08-05 · **최종 확인**: 2026-09-15
- **원문**: [`../../CLAUDE.md`](../../CLAUDE.md) 보안 로드맵 표 아래 "P1 gap not yet in the table above"
- **실제 작업 이슈**: [Wordiga/frontend#7](https://github.com/Wordiga/frontend/issues/7) "security: JWT query·localStorage 제거 및 HttpOnly 쿠키 인증 전환" — BE 연계 계약 구현 완료(2026-09-07 댓글), FE 착수 전
- **터지는 시점**: P1(issue #7) 착수 시. 지금은 정상 동작합니다

---

`entities/auth/model/auth-store.ts`의 `isAuthenticated`/`hydrate()`는
`token-storage.ts`가 토큰을 반환하는지로 로그인 여부를 판단합니다.

P1에서 `token-storage.ts`를 no-op으로 만들면 이 검사가 **항상 `false`** 가 되어,
앱 전체의 인증 상태가 조용히 깨집니다(로그인해도 비로그인 취급 → 하트가 로그인 모달을 띄움).

## 할 일 (P1 착수 시)

`hydrate()`/`isAuthenticated`를 localStorage 존재 여부가 아니라 **인증 호출 성공 여부**(`GET /api/v1/me`, `entities/auth/api/auth-api.ts`)에서 도출하도록 바꿉니다.

**정정(2026-09-15)**: 예전엔 이 문서가 "같은 P1 작업에서 `/login/callback` 페이지도 함께
사라질 예정"이라고 적어뒀는데, issue #7 체크리스트를 보면 틀린 예상이었습니다 — 페이지는
**남고** "callback URL에 token이 없어도 정상 완료"하도록만 바뀝니다(체크리스트 1·7번).
BE 댓글도 기존 `?token=` 쿼리 경로를 "FE 전환 완료 전까지" 호환 유지한다고 했지, 페이지
자체를 없앤다는 이야기는 없습니다.

`/login/callback` 성공 분기를 다시 쓸 때 놓치지 말아야 할 것: 지금 `login(token)` 바로
뒤에 `router.replace(loginReturnPath.consume())`가 있습니다
([shared/lib/login-return-path.ts](../../src/shared/lib/login-return-path.ts) — 로그인
모달이 뜨기 직전 화면으로 돌아가는 기능, 2026-09-15 추가). `token` 쿼리 파싱 코드를
지우면서 이 줄까지 같이 지우지 말고, 새 성공 분기(`GET /api/v1/me` 확인 후 등)로
그대로 옮기면 됩니다 — 이 기능 자체는 JWT 전달 방식과 무관해서 로직을 다시 쓸 필요는
없습니다.

(그 페이지의 빌드 실패 문제는 2026-08-25에 먼저 고쳤습니다 → [done/2026-08-25-production-build-fails.md](../done/2026-08-25-production-build-fails.md).)
