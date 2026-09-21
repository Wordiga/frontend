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
  /**
   * 카테고리별 예상 금액. 항목명은 고정 집합이 아닙니다. **2026-09-12 PR #47부터
   * 카테고리별 "1인" 금액**입니다(그 전엔 참가 인원 전체 합계) — 총액이
   * 필요하면 `participantCount`를 곱해야 합니다.
   */
  breakdown: Record<string, number> | null;
}

/**
 * 콘텐츠 하나의 구조화된 비용 (2026-09-16 백엔드 커밋 `b670886`). `PlanContent`와
 * `entities/tourism-content`의 `TourismContentSummary` 양쪽에 쓰이는데, FSD상
 * entities끼리 서로 import할 수 없어 두 파일에 동일한 모양을 각자 선언합니다(의도적
 * 중복 — `shared/api/mock/*`가 entity 타입을 손으로 복제하는 것과 같은 이유,
 * `docs/todo/minor-cleanups.md` 5번 참고).
 */
export interface ContentCost {
  /** 과금 단위 1개의 금액. */
  unitAmount: number;
  unit: "PERSON" | "ROOM" | "GROUP";
  /** 참가 인원 또는 객실·그룹 수량. */
  quantity: number;
  /** `unitAmount * quantity` — 기존 `estimatedCost`와 같은 값. */
  totalAmount: number;
  /** `totalAmount`를 참가 인원으로 나눈 1인 분담 금액. 카드에 표시할 값. */
  perPersonShare: number;
  currency: string;
  /** 레거시로 보존만 된 값 등은 `null`일 수 있습니다. */
  source: "TOUR_API" | "DEFAULT" | null;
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
  /** 레거시 총액(참가인원 또는 객실 수를 곱한 값). 호환용으로 유지 — 카드 표시엔
   * `cost.perPersonShare`를 씁니다. */
  estimatedCost: number | null;
  /** 구조화된 비용. 카드에 1인 금액을 보여줄 땐 `cost?.perPersonShare`를 읽으세요.
   * `cost` 필드 도입 이전의 레거시 데이터는 `null`일 수 있습니다. */
  cost: ContentCost | null;
  /** 현재 백엔드가 AI 응답의 메모를 저장하지 않아 항상 `null`입니다. */
  memo: string | null;
  thumbnailUrl: string | null;
}

export interface PlanDay {
  /** 1부터 중복 없이 이어집니다. */
  dayNumber: number;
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
  /**
   * `YYYY-MM`. 2026-09-10부터 `startDate`/`endDate`를 대체합니다. 구분자 없는
   * `YYYYMM`으로 잠깐 바뀌었다가(09-10~12) 같은 날 병합된 PR #47에서 다시
   * `YYYY-MM`으로 되돌아왔습니다 — 형식이 두 번 바뀐 이력이 있으니 파싱하는
   * 곳을 고칠 땐 먼저 실제 응답을 확인하세요.
   */
  visitMonth: string;
  stayDays: number;
  /** 유효한 제안서가 없으면 `null`. 일정 하나당 최대 1개 (2026-09-12부터). */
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
  /** `YYYY-MM`. `PlanDetailResponse.visitMonth` 참고(형식 변경 이력 포함). */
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
  totalCount: number;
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

/** 우천 대체 장소 후보 (api-spec.md 9-1). */
export interface RainAlternativeCandidate {
  contentId: string;
  title: string;
  thumbnailUrl: string | null;
  /** 원본 콘텐츠와의 직선거리(m). */
  distanceMeters: number;
}

/**
 * 대체 후보를 제공할 원본 콘텐츠 하나. 관광지·문화시설·축제·레포츠 중 실외
 * 또는 판정 불가(`isOutdoor: null`) 콘텐츠만 해당하며, 숙소·음식점·쇼핑·
 * 여행코스는 `items[]`에 아예 나타나지 않습니다.
 */
export interface RainAlternativeSource {
  sourceContentId: string;
  isOutdoor: boolean | null;
  /** 성격 유사도·거리순 정렬, 최대 3개. 후보가 없으면 빈 배열. */
  alternatives: RainAlternativeCandidate[];
}

/** `GET /api/v1/plans/{planId}/rain-alternatives` 응답 (api-spec.md 9-1). */
export interface RainAlternativeResponse {
  planId: number;
  items: RainAlternativeSource[];
}

/** AI 제안서 (api-spec.md 13). 2026-09-10부터 일정 하나당 최대 1개만 유지됩니다. */
export interface Proposal {
  proposalId: number;
  planId: number;
  /** `.docx` 확장자를 포함한 파일명. */
  fileName: string;
  /** byte. */
  fileSize: number;
  /** DOCX 다운로드용 1일 유효 presigned URL. */
  docxUrl: string;
  /** PDF 미리보기용 1일 유효 presigned URL. PDF 변환 실패 시 `null`. */
  pdfUrl: string | null;
  createdAt: string;
  expiresAt: string;
}
