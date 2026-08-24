# API 클라이언트 기반 수정 (2026-08-05)

> `done/` — 해결됐고 앞으로 참고할 일이 없는 기록입니다. 지워도 코드는 멀쩡합니다.

커밋: `12a20a8`(응답 파싱/쿼리스트링/put 지원), `cf9d205`(관광 콘텐츠 API/쿼리 훅), `2913b5c`(next/image 호스트 등록)
대상: [instance.ts](../../src/shared/api/instance.ts), [api-error.ts](../../src/shared/api/api-error.ts), [next.config.ts](../../next.config.ts)

---

## 1. 본문 없는 200 응답에서 파싱 실패

`204 No Content`만 예외 처리하고 있었는데, `DELETE /api/v1/wishes`는 **본문 없는 `200 OK`** 를 반환합니다.
빈 본문에 `response.json()`을 호출하면 `SyntaxError`가 나서 **위시 삭제는 성공해도 항상 실패로 처리**됐습니다.

상태 코드로 분기하는 대신 본문을 먼저 텍스트로 읽고 비어 있으면 `undefined`를 반환하도록 바꿨습니다
(`Content-Length` 헤더는 chunked 응답에서 없을 수 있어 신뢰하지 않음).

```ts
async function parseBody<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}
```

## 2. 쿼리 파라미터 조립 수단 부재

`api.get(path)`만 있고 쿼리스트링을 만드는 기능이 없었습니다. 목록 API는 파라미터가 7개, 상세는 6개입니다.
특히 `ageGroups`는 백엔드가 Spring `@RequestParam List<String>`으로 받아 **콤마 join**이 필요합니다(`ageGroups=20S,30S`).

`params` 옵션을 추가해 `null`·`undefined`·빈 문자열은 자동 제외하고 배열은 콤마로 합칩니다.

## 3. `put` 부재 / `delete` 본문 전달 시그니처 불일치

`PUT /api/v1/plans/{planId}/contents`를 보낼 수단이 없었고, `delete`만 `(path, options)` 형태라 `post`/`patch`와 달랐습니다.

```ts
put: <T>(path, body?, options?) => apiFetch<T>(path, { ...options, method: "PUT", body }),
delete: <T>(path, body?, options?) => apiFetch<T>(path, { ...options, method: "DELETE", body }),
```

## 4. 오류 응답 본문이 타입 없이 `unknown`

백엔드 공통 오류 형태(`code`, `message`, `fieldErrors[]`)가 명세에 있는데 프론트는 `unknown`이라 매번 캐스팅했습니다.

```ts
export interface ApiErrorPayload { code: string; message: string; fieldErrors?: ApiFieldError[]; }
export function getApiErrorMessage(error: unknown, fallback: string) { ... }
```

## 5. 관광 콘텐츠 API 호출 코드 자체가 없음

타입만 있고 호출 코드가 없어 캐러셀이 스토리북 목 데이터로만 동작했습니다.
CLAUDE.md가 지정한 entities 구조(`model/types.ts` → `api/{domain}-api.ts` → `api/{domain}-queries.ts`)대로 신설했습니다.

```ts
export const tourismContentKeys = {
  all: ["tourism-contents"] as const,
  lists: () => [...tourismContentKeys.all, "list"] as const,
  list: (params) => [...tourismContentKeys.lists(), params] as const,
};
```

파라미터 조합마다 캐시가 갈리므로 계층형 키로 부분 무효화가 가능하게 했습니다.

## 6. 관광공사 이미지 호스트가 `next/image`에 미등록

`next/image`는 허용된 원격 호스트만 로드합니다. 대표 이미지(`firstImage`)가 `tong.visitkorea.or.kr`에서 오므로
**메인화면의 모든 이미지가 런타임 에러**로 실패했습니다. 목 데이터로만 확인해 온 탓에 드러나지 않던 문제입니다.

```ts
images: {
  remotePatterns: [
    { protocol: "http", hostname: "tong.visitkorea.or.kr" },
    { protocol: "https", hostname: "tong.visitkorea.or.kr" },
  ],
},
```

원천 데이터가 `http` URL로 내려오는 경우가 있어 두 프로토콜을 모두 허용했습니다.

---

## 검증

`npx tsc --noEmit` 통과 · `npx eslint src` 통과(FSD 레이어·파일명·import 정렬 포함) · Storybook 스토리 테스트 23개 통과
