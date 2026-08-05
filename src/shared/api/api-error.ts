/** 백엔드 공통 오류 응답의 필드 단위 오류. */
export interface ApiFieldError {
  field: string;
  reason: string;
}

/**
 * 백엔드 공통 오류 응답 본문.
 * (api-spec.md "공통 오류 응답" 참고 — `INVALID_REQUEST`, `CONTENT_NOT_FOUND` 등)
 */
export interface ApiErrorPayload {
  code: string;
  message: string;
  fieldErrors?: ApiFieldError[];
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public payload?: ApiErrorPayload,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** 사용자에게 보여줄 메시지. 백엔드가 내려준 message를 우선 사용합니다. */
export function getApiErrorMessage(error: unknown, fallback: string) {
  if (isApiError(error) && error.payload?.message) {
    return error.payload.message;
  }
  return fallback;
}
