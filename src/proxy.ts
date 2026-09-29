import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * 목 모드 배포(디자이너 검수용, docs/problem/backend-full-mock-mode.md) 접근
 * 제한용 Basic Auth. `shared/config/env.ts`가 아니라 여기서 직접 `process.env`를
 * 읽습니다 — 비밀번호라 `NEXT_PUBLIC_` 접두어를 붙이면 안 되고(클라이언트 번들에
 * 그대로 노출됨), env.ts는 클라이언트에서도 안전하게 쓰는 공개 값만 모아두는
 * 곳이라 섞지 않습니다. 두 값을 Vercel에 설정하지 않으면(로컬 개발 포함)
 * 이 프록시(Next 16에서 middleware가 proxy로 이름이 바뀜)는 아무것도 하지 않습니다.
 */
const BASIC_AUTH_USER = process.env.MOCK_SITE_BASIC_AUTH_USER;
const BASIC_AUTH_PASSWORD = process.env.MOCK_SITE_BASIC_AUTH_PASSWORD;

function isAuthorized(authHeader: string | null): boolean {
  if (!authHeader?.startsWith("Basic ")) return false;

  const encoded = authHeader.slice("Basic ".length);
  const decoded = atob(encoded);
  const separatorIndex = decoded.indexOf(":");
  if (separatorIndex === -1) return false;

  const user = decoded.slice(0, separatorIndex);
  const password = decoded.slice(separatorIndex + 1);
  return user === BASIC_AUTH_USER && password === BASIC_AUTH_PASSWORD;
}

export function proxy(request: NextRequest) {
  if (!BASIC_AUTH_USER || !BASIC_AUTH_PASSWORD) {
    return NextResponse.next();
  }

  if (isAuthorized(request.headers.get("authorization"))) {
    return NextResponse.next();
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Wordiga mock preview"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
