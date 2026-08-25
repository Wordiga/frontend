# 🔴 `/login` 라우트가 없어 404

> `done/` — 닫힌 항목입니다. **다시 열지 않기 위해** 남깁니다.
> **해결 (2026-08-25)**: [shared/config/routes.ts](../../src/shared/config/routes.ts)에 `LOGIN_REQUIRED_PATH`(`/?login=1`) 상수를 추가하고 세 호출부를 모두 통일. 홈 페이지([(main)/page.tsx](<../../src/app/(routes)/(main)/page.tsx>))에 `?login=1` 감지 시 로그인 모달을 자동으로 여는 `LoginQueryWatcher`를 추가했습니다.

- **발견**: 2026-08-05 · **최종 확인**: 2026-08-24 (`src/app/`에 `login/callback`만 존재, `login/page.tsx` 없음)
- **영향**: 인증 만료·인증 실패 시 사용자가 이유도 모른 채 404 페이지로 튕깁니다
- **결정 완료(2026-08-24)**: B안 채택 — `/`로 보내고 로그인 모달 자동 오픈. 아직 미구현

---

## 증상

아래 3곳이 모두 `/login`으로 이동시키는데 해당 라우트가 존재하지 않습니다.

| 위치                                                             | 언제                                           |
| ---------------------------------------------------------------- | ---------------------------------------------- |
| [instance.ts](../../src/shared/api/instance.ts)                  | 모든 API가 `401`을 받았을 때 (공통 처리)       |
| [auth-guard.tsx](../../src/entities/auth/ui/auth-guard.tsx)      | 보호된 화면에 비로그인 접근 시                 |
| [login/callback/page.tsx](../../src/app/login/callback/page.tsx) | 콜백에 토큰이 없을 때 (`?error=missing_token`) |

`401` 공통 처리는 **토큰 만료 시 반드시 지나가는 경로**입니다. 즉 로그인 세션이 만료된 모든 사용자가 404를 봅니다.

## 왜 아직 안 만들었나

현재 로그인은 헤더의 **모달로만** 제공되므로 "로그인 페이지"라는 개념 자체가 미정입니다.

## 결정 (2026-08-24)

B안 채택 — `/`로 보내고 로그인 모달을 자동으로 연다. 로그인 UI가 이미 모달 하나뿐이고, 세 호출부 모두 "로그인하게 만들어라"이지 "로그인 페이지를 보여줘라"가 아니라는 판단.

## 할 일 (구현 남음)

- 세 호출부([instance.ts](../../src/shared/api/instance.ts), [auth-guard.tsx](../../src/entities/auth/ui/auth-guard.tsx), [login/callback/page.tsx](../../src/app/login/callback/page.tsx))의 이동 대상을 `shared`에 상수 하나로 통일
- `/`로 리다이렉트 시 로그인 모달을 자동으로 여는 방법 필요 (예: `?login=1` 쿼리 감지 후 모달 오픈)
