/**
 * 일정(Plan) 도메인 타입 (api-spec.md "7~15. 내 일정 / AI 제안서").
 *
 * 필드명은 백엔드 응답을 그대로 따릅니다 — 임의로 이름을 바꾸지 않습니다.
 *
 * `EstimatedBudget`/`PlanContent`/`PlanDay`/`PlanDetailResponse`는 원래
 * `features/generate-plan/model/types.ts`에 있던 타입입니다. 그 화면 하나만 쓰던
 * 시절엔 미리 엔티티를 만들지 않았지만, 이제 일정 상세·편집·삭제 화면도 같은
 * 모양을 쓰므로 여기로 옮기고 `features/generate-plan`이 이 파일을 import합니다.
 */

export interface EstimatedBudget {
  totalAmount: number | null;
  perPersonAmount: number | null;
  currency: string | null;
  /** AI 서버가 준 항목별 예상 금액. 항목명은 고정 집합이 아닙니다. */
  breakdown: Record<string, number> | null;
}

export interface PlanContent {
  /** 일자 내 순서. 1부터 중복 없이 이어집니다. */
  sequence: number;
  contentId: string;
  title: string;
  contentTypeId: string | null;
  addr1: string | null;
  /** 경도. */
  mapx: number | null;
  /** 위도. */
  mapy: number | null;
  /** `HH:mm`. */
  startTime: string | null;
  /** `HH:mm`. */
  endTime: string | null;
  durationMinutes: number | null;
  /** 이전 콘텐츠부터의 이동시간(분). 그날 첫 콘텐츠는 `null`. */
  travelTimeMinutes: number | null;
  /** 이전 콘텐츠부터의 이동거리(m). 그날 첫 콘텐츠는 `null`. */
  travelDistanceMeters: number | null;
  estimatedCost: number | null;
  /** 현재 백엔드가 AI 응답의 메모를 저장하지 않아 항상 `null`입니다. */
  memo: string | null;
  thumbnailUrl: string | null;
}

export interface PlanDay {
  /** 1부터 중복 없이 이어집니다. */
  dayNumber: number;
  /** `YYYY-MM-DD`. */
  date: string;
  contents: PlanContent[];
}

/**
 * 일정 상세 모양. `POST /plans/generate`·`GET /plans/{id}`·`PATCH /plans/{id}`·
 * `PUT /plans/{id}/contents` 네 응답이 전부 이 모양입니다(api-spec.md 7·9·10·11).
 */
export interface PlanDetailResponse {
  planId: number;
  /** AI 서버 일정 식별자. */
  scheduleId: number | null;
  title: string;
  startDate: string;
  endDate: string;
  visitMonth: string;
  stayDays: number;
  proposal: Proposal | null;
  participantCount: number;
  estimatedBudget: EstimatedBudget | null;
  days: PlanDay[];
  createdAt: string;
  updatedAt: string;
}

/** `GET /api/v1/plans` 목록 항목 (api-spec.md 8). */
export interface PlanSummary {
  planId: number;
  scheduleId: number | null;
  title: string;
  startDate: string;
  endDate: string;
  visitMonth: string;
  stayDays: number;
  proposal: Proposal | null;
  participantCount: number;
  thumbnailUrl: string | null;
  contentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlanListParams {
  /** 0부터 시작. 기본 0. */
  page?: number;
  /** 1~50. 기본 20. */
  size?: number;
  /** 기본 `LATEST`. */
  sort?: "LATEST" | "START_DATE_ASC";
}

export interface PlanListResponse {
  items: PlanSummary[];
  page: number;
  size: number;
  hasNext: boolean;
}

/** `PATCH /api/v1/plans/{planId}` 요청 본문 (api-spec.md 10). 최소 한 필드 필요. */
export interface PlanPatchRequest {
  title?: string;
  participantCount?: number;
}

/** `PUT /api/v1/plans/{planId}/contents` 요청 본문 (api-spec.md 11). */
export interface PlanContentsUpdateRequest {
  days: {
    /** 1부터 중복 없이 이어집니다. */
    dayNumber: number;
    /** 해당 일차의 콘텐츠 ID 목록. 리스트 순서가 표시 순서. */
    contentIds: string[];
  }[];
}

/** AI 제안서 (api-spec.md 13~14). */
export interface Proposal {
  proposalId: number;
  planId: number;
  /** `.docx` 확장자를 포함한 파일명. */
  fileName: string;
  /** byte. */
  fileSize: number;
  /** 프론트 DOCX 뷰어용 1일 유효 presigned URL. */
  previewUrl: string;
  /** 다운로드용 1일 유효 presigned URL. */
  downloadUrl: string;
  docxUrl: string;
  pdfUrl: string;
  createdAt: string;
  expiresAt: string;
}

/** `POST /api/v1/plans/{planId}/proposals` 요청 본문 (api-spec.md 13). */
export interface ProposalCreateRequest {
  /** 비어 있으면 백엔드가 "{일정 제목} 제안서"를 사용. */
  proposalTitle?: string;
  /** 비어 있으면 백엔드가 "Wordiga"를 사용. */
  organizationName?: string;
  purpose?: string;
  additionalRequest?: string;
}
