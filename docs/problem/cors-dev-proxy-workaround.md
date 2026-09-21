# 🟡 로컬 프론트 → 배포 API 호출 시 CORS 우회용 임시 프록시

- **발견**: 2026-09-05 · **최종 확인**: 2026-09-21
- **현재**: 프록시는 **미사용 상태**(`.env`의 `BACKEND_PROXY_TARGET`이 주석 처리됨, `NEXT_PUBLIC_API_BASE_URL`은
  개발 PC의 Tailscale 주소를 직접 호출). `next.config.ts`의 `rewrites()`는 env가 없으면 아무 것도 안 하므로
  코드는 남겨 둔 채 배포 API(`api.wordiga.site`)를 로컬에서 쳐야 할 때만 다시 켭니다. 백엔드 CORS 다중
  origin 허용은 여전히 미요청 → 아래 "정식 해결" 유효
- **원인**: 배포 백엔드(`https://api.wordiga.site`)의 CORS 허용 origin이 하나뿐이고, 그 값이 `http://localhost:3000`(로컬 dev 서버)이 아님 → [SecurityConfig.java:67-72](../../../backend/src/main/java/com/wordiga/global/config/SecurityConfig.java)

---

## 지금 해둔 것

`next.config.ts`의 `rewrites()`가 `.env`의 `BACKEND_PROXY_TARGET`이 설정된 동안 `/api-proxy/*` 요청을 배포 백엔드로 서버사이드에서 대신 전달합니다. 브라우저는 계속 같은 origin(`localhost:3000`)에만 요청하므로 CORS 자체가 발생하지 않습니다.

- `next.config.ts` — `rewrites()` 블록
- `.env` — `NEXT_PUBLIC_API_BASE_URL=/api-proxy`, `BACKEND_PROXY_TARGET=https://api.wordiga.site`

## 이 우회로 안 고쳐지는 것

**로그인(OAuth) 플로우는 여전히 깨져 있습니다.** `/oauth2/authorization/{provider}`부터는 브라우저가 배포 백엔드로 직접 이동하는 리다이렉트라 프록시를 거치지 않고, 로그인 성공 후 [OidcLoginSuccessHandler](../../../backend/src/main/java/com/wordiga/global/security/OidcLoginSuccessHandler.java)가 `${app.frontend-url}/login/callback`로 리다이렉트하는데 그 값도 배포 프론트 도메인 하나로 고정돼 있어 토큰이 로컬 앱으로 오지 않습니다. 로그인 없이 되는 화면(관광 콘텐츠 목록·상세 등)만 이 우회로 테스트할 수 있습니다.

## 정식 해결 — 백엔드에 요청할 것

CORS 허용 목록에 `http://localhost:3000`을 추가(다중 origin 지원으로 코드 변경 필요, 현재 `List.of(frontendUrl)` 단일 값). 로그인까지 테스트해야 하면 `app.frontend-url`도 같이 다중화해야 함.

## 되돌리는 법 (백엔드가 CORS를 허용해주면)

1. `next.config.ts`의 `rewrites()` 블록 삭제
2. `.env`에서 `BACKEND_PROXY_TARGET` 삭제, `NEXT_PUBLIC_API_BASE_URL`을 실제 API 주소로 되돌리기
3. 이 문서를 `done/`으로 옮기거나 삭제
