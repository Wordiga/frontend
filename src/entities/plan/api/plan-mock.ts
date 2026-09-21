import { ApiError } from "@/shared/api/api-error";
import { mockDelay } from "@/shared/api/mock/mock-delay";
import type {
  MockEstimatedBudget,
  MockPlanContent,
  MockPlanDay,
} from "@/shared/api/mock/plan-store";
import {
  deleteMockPlan,
  findMockPlan,
  readMockPlans,
  updateMockPlan,
} from "@/shared/api/mock/plan-store";
import {
  defaultMockContentCost,
  findMockContent,
  MOCK_CONTENTS,
  mockCostCategory,
} from "@/shared/api/mock/tourism-catalog";

import type {
  PlanContentsUpdateRequest,
  PlanDetailResponse,
  PlanListParams,
  PlanListResponse,
  PlanPatchRequest,
  PlanSummary,
  Proposal,
  RainAlternativeResponse,
  RainAlternativeSource,
} from "../model/types";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 원래 `shared/api/mock/future-plans-mock.ts`에 "화면을 만들 때 옮기라"는 안내와
 * 함께 미리 준비돼 있던 함수들입니다. 이 화면(일정생성 결과 페이지)을 만들며 이
 * 파일로 옮기고 `entities/plan/model/types.ts`의 실제 응답 타입에 맞췄습니다.
 *
 * `shared/api/mock/plan-store.ts`의 `MockPlanRecord`는 `PlanDetailResponse`와
 * 필드가 구조적으로 같아 캐스팅 없이 그대로 씁니다(shared 레이어는 entities를
 * import할 수 없어 타입이 두 곳에 선언돼 있습니다 — 의도적 중복).
 */

function toSummary(plan: PlanDetailResponse): PlanSummary {
  const firstContentId = plan.days[0]?.contents[0]?.contentId;
  const contentCount = plan.days.reduce(
    (sum, day) => sum + day.contents.length,
    0,
  );

  return {
    planId: plan.planId,
    scheduleId: plan.scheduleId,
    title: plan.title,
    visitMonth: plan.visitMonth,
    stayDays: plan.stayDays,
    proposal: plan.proposal,
    participantCount: plan.participantCount,
    thumbnailUrl: firstContentId
      ? (findMockContent(firstContentId)?.firstImage ?? null)
      : null,
    contentCount,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}

export function getMockPlanList({
  page = 0,
  size = 20,
  sort = "LATEST",
}: PlanListParams = {}): Promise<PlanListResponse> {
  const plans = [...readMockPlans()].sort((a, b) =>
    // 실 백엔드는 삭제된 startDate 컬럼이 DB에는 남아있어 START_DATE_ASC로
    // 여전히 정렬할 수 있지만(backend PlanService.getPlans), mock에는 그
    // 내부 컬럼이 없어 visitMonth로 근사합니다.
    sort === "START_DATE_ASC"
      ? a.visitMonth.localeCompare(b.visitMonth)
      : b.createdAt.localeCompare(a.createdAt),
  );

  const start = page * size;
  const items = plans.slice(start, start + size).map(toSummary);

  return mockDelay({
    items,
    page,
    size,
    totalCount: plans.length,
    hasNext: start + size < plans.length,
  });
}

export function getMockPlanDetail(
  planId: number,
): Promise<PlanDetailResponse | null> {
  return mockDelay(findMockPlan(planId) ?? null);
}

export function patchMockPlan(
  planId: number,
  body: PlanPatchRequest,
): Promise<PlanDetailResponse | null> {
  const updated = updateMockPlan(planId, (plan) => ({
    ...plan,
    ...(body.title !== undefined ? { title: body.title } : {}),
    ...(body.participantCount !== undefined
      ? { participantCount: body.participantCount }
      : {}),
    updatedAt: new Date().toISOString().slice(0, 19),
  }));

  return mockDelay(updated ?? null);
}

/**
 * 최종 콘텐츠 목록으로 `estimatedBudget`을 재계산합니다 — 백엔드
 * `PlanService.recalculateBudget()` 미러링. 총액은 `estimatedCost` 합, 1인
 * 예산·카테고리별 breakdown은 `cost.perPersonShare` 합입니다.
 */
function recalculateMockBudget(days: MockPlanDay[]): MockEstimatedBudget {
  let totalAmount = 0;
  let perPersonAmount = 0;
  const breakdown: Record<string, number> = {};

  for (const day of days) {
    for (const content of day.contents) {
      if (content.estimatedCost != null) totalAmount += content.estimatedCost;
      if (content.cost?.perPersonShare != null) {
        perPersonAmount += content.cost.perPersonShare;
        const category = mockCostCategory(content.contentTypeId);
        breakdown[category] =
          (breakdown[category] ?? 0) + content.cost.perPersonShare;
      }
    }
  }

  return { totalAmount, perPersonAmount, currency: "KRW", breakdown };
}

/**
 * 콘텐츠ID별로, 등장할 때마다의 "바로 이전 콘텐츠ID(또는 일자 첫 콘텐츠면 null)"를
 * 순서대로 쌓은 큐. 같은 콘텐츠(숙소 등)가 여러 일자에 반복 배치될 수 있어 등장
 * 순서로 구분합니다 — 아래 `putMockPlanContents`의 `existingByContentId`와 같은
 * 원리의 큐입니다(widgets 레이어를 import할 수 없어 로직을 공유하지 못하고
 * 이 파일에 자체적으로 둡니다).
 */
function buildPredecessorQueues(
  days: { contents: { contentId: string }[] }[],
): Map<string, (string | null)[]> {
  const queues = new Map<string, (string | null)[]>();

  for (const day of days) {
    let previousId: string | null = null;
    for (const content of day.contents) {
      const queue = queues.get(content.contentId) ?? [];
      queue.push(previousId);
      queues.set(content.contentId, queue);
      previousId = content.contentId;
    }
  }

  return queues;
}

/**
 * "편집 완료" 저장. 백엔드 `PlanService.updateContents()`(2026-09-16 커밋
 * `b670886`)를 미러링합니다 — 예전엔 저장할 때마다 모든 콘텐츠의 시간·이동·비용을
 * 무조건 `null`로 초기화했지만, 이제는 **콘텐츠ID가 이전 플랜에도 있었으면 그
 * 값을 그대로 보존**하고 **새로 담긴 콘텐츠만** AI 재계산 없이 즉시 기본 비용을
 * 계산해 채웁니다. 같은 콘텐츠(예: 숙소)가 여러 날에 중복 배치될 수 있어 콘텐츠ID별
 * 큐(배열)로 관리합니다 — 등장할 때마다 하나씩 꺼내 쓰고, 늘 같은 하나를 재사용하지
 * 않습니다.
 *
 * `travelTimeMinutes`/`travelDistanceMeters`("이전 콘텐츠로부터의 이동시간·거리")는
 * 이전 콘텐츠가 바뀌면 값 자체가 무효해지므로 그 경우에만 `null`로 초기화합니다 —
 * 백엔드 PR #51(커밋 `53051ce`)로 `PlanService.updateContents()`가 같은 규칙(직전
 * 콘텐츠 동일 여부 비교 후 `clearTravel()`)으로 고쳐져 이 mock과 동작이 일치합니다.
 * 예전엔 실 백엔드가 콘텐츠ID만 같으면 이 값도 무조건 보존해 내려주는 버그가 있어
 * mock을 의도적으로 다르게 구현했는데(`docs/checklist/backend-pending.md` A-15),
 * 그 버그가 해결되면서 지금은 더 이상 차이가 없습니다.
 */
export function putMockPlanContents(
  planId: number,
  body: PlanContentsUpdateRequest,
): Promise<PlanDetailResponse | null> {
  // 실 백엔드는 `PlanContentsUpdateRequest.Day.contentIds`에 `@NotEmpty`가
  // 걸려 있어(중첩 검증은 `days` 필드의 `@Valid`로 cascade) 일자를 전부
  // 비운 채로 저장을 시도하면 400을 돌려줍니다 — 그 검증을 mock도 그대로
  // 재현합니다. UI(`use-plan-edit.ts`)엔 이걸 막는 가드가 없어서, 카드를
  // 전부 체크 삭제한 뒤 "편집 완료"를 누르면 이 경로를 타게 됩니다.
  const emptyDay = body.days.find((day) => day.contentIds.length === 0);
  if (emptyDay) {
    throw new ApiError(400, "Bad Request", {
      code: "INVALID_REQUEST",
      message: "요청값을 확인해 주세요.",
      fieldErrors: [
        {
          field: `days[${emptyDay.dayNumber}].contentIds`,
          reason: "비어 있을 수 없습니다.",
        },
      ],
    });
  }

  const updated = updateMockPlan(planId, (plan) => {
    const existingByContentId = new Map<string, MockPlanContent[]>();
    for (const day of plan.days) {
      for (const existingContent of day.contents) {
        const queue = existingByContentId.get(existingContent.contentId) ?? [];
        queue.push(existingContent);
        existingByContentId.set(existingContent.contentId, queue);
      }
    }
    const existingPredecessors = buildPredecessorQueues(plan.days);

    const days: MockPlanDay[] = body.days.map(({ dayNumber, contentIds }) => ({
      dayNumber,
      contents: contentIds.map((contentId, index) => {
        const catalogContent = findMockContent(contentId);
        const existing = existingByContentId.get(contentId)?.shift();
        const previousPredecessor = existingPredecessors
          .get(contentId)
          ?.shift();
        const currentPredecessorId = index === 0 ? null : contentIds[index - 1];

        if (existing) {
          const predecessorChanged =
            previousPredecessor !== currentPredecessorId;
          return {
            sequence: index + 1,
            contentId,
            title: catalogContent?.title ?? existing.title,
            contentTypeId:
              catalogContent?.contentTypeId ?? existing.contentTypeId,
            addr1: catalogContent?.addr1 ?? existing.addr1,
            mapx: catalogContent?.mapx ?? existing.mapx,
            mapy: catalogContent?.mapy ?? existing.mapy,
            // 기존 콘텐츠(같은 contentId)는 시간·비용을 그대로 보존합니다.
            startTime: existing.startTime,
            endTime: existing.endTime,
            durationMinutes: existing.durationMinutes,
            // 이동시간·거리만 예외 — 이전 콘텐츠가 바뀌면 무효하므로 null로 초기화.
            travelTimeMinutes: predecessorChanged
              ? null
              : existing.travelTimeMinutes,
            travelDistanceMeters: predecessorChanged
              ? null
              : existing.travelDistanceMeters,
            estimatedCost: existing.estimatedCost,
            cost: existing.cost,
            memo: existing.memo,
            thumbnailUrl: catalogContent?.firstImage ?? existing.thumbnailUrl,
          };
        }

        // 새로 담긴 콘텐츠 — 시간·이동정보는 여전히 AI 의존이라 null, 비용은
        // 관광타입 기본값으로 즉시 계산합니다(AI 재계산을 기다리지 않음).
        const cost = defaultMockContentCost(
          catalogContent?.contentTypeId ?? null,
          plan.participantCount,
        );
        return {
          sequence: index + 1,
          contentId,
          title: catalogContent?.title ?? `콘텐츠 ${contentId}`,
          contentTypeId: catalogContent?.contentTypeId ?? null,
          addr1: catalogContent?.addr1 ?? null,
          mapx: catalogContent?.mapx ?? null,
          mapy: catalogContent?.mapy ?? null,
          startTime: null,
          endTime: null,
          durationMinutes: null,
          travelTimeMinutes: null,
          travelDistanceMeters: null,
          estimatedCost: cost.totalAmount,
          cost,
          memo: null,
          thumbnailUrl: catalogContent?.firstImage ?? null,
        };
      }),
    }));

    return {
      ...plan,
      days,
      estimatedBudget: recalculateMockBudget(days),
      updatedAt: new Date().toISOString().slice(0, 19),
    };
  });

  return mockDelay(updated ?? null);
}

export function deleteMockPlanRecord(planId: number): Promise<void> {
  deleteMockPlan(planId);
  return mockDelay(undefined);
}

// ── 우천 대체 장소 조회 (api-spec.md 9-1) ──

/** 관광지/축제/레포츠만 원본으로 취급합니다 — 문화시설(14)은 실내로 보고 제외. */
const RAIN_ALTERNATIVE_SOURCE_TYPES = new Set(["12", "15", "28"]);
/** 대체 후보는 문화시설(14)만 — 실 백엔드는 세부 카테고리(VE06/VE07/EX02 등)로
 * 더 좁히지만 mock 카탈로그엔 그 코드가 없어 타입 단위로 단순화합니다. */
const RAIN_ALTERNATIVE_CANDIDATE_TYPE = "14";
const RAIN_ALTERNATIVE_SEARCH_RADIUS_METERS = 20_000;

function haversineMeters(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusMeters = 6_371_000;
  const dLat = toRad(y2 - y1);
  const dLon = toRad(x2 - x1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(y1)) * Math.cos(toRad(y2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(
    2 * earthRadiusMeters * Math.asin(Math.min(1, Math.sqrt(a))),
  );
}

/**
 * 우천 대체 장소 조회(api-spec.md 9-1) mock. 실 백엔드
 * (`RainAlternativeService`)의 지오코딩·시군구·성격 유사도 랭킹을 그대로
 * 재현하지 않고 단순화합니다 — `RAIN_ALTERNATIVE_SOURCE_TYPES`(관광지/축제/
 * 레포츠)만 원본으로, 같은 시군구(`lDongSignguCd`)의 문화시설(14) 콘텐츠를
 * 대체 후보로 좌표 기준 직선거리순 최대 3개 제공합니다. 이미 일정에 담긴
 * 콘텐츠는 후보에서 제외합니다 → docs/checklist/backend-pending.md C-1.
 */
export function getMockRainAlternatives(
  planId: number,
): Promise<RainAlternativeResponse | null> {
  const plan = findMockPlan(planId);
  if (!plan) return mockDelay(null);

  const contents = new Map<string, MockPlanContent>();
  for (const day of plan.days) {
    for (const content of day.contents) {
      if (!contents.has(content.contentId)) {
        contents.set(content.contentId, content);
      }
    }
  }
  const scheduledIds = new Set(contents.keys());

  const items: RainAlternativeSource[] = [];
  for (const content of contents.values()) {
    if (
      !content.contentTypeId ||
      !RAIN_ALTERNATIVE_SOURCE_TYPES.has(content.contentTypeId)
    ) {
      continue;
    }
    const catalogSource = findMockContent(content.contentId);
    if (!catalogSource) continue;

    const alternatives = MOCK_CONTENTS.filter(
      (candidate) =>
        candidate.contentTypeId === RAIN_ALTERNATIVE_CANDIDATE_TYPE &&
        candidate.lDongSignguCd === catalogSource.lDongSignguCd &&
        !scheduledIds.has(candidate.contentId),
    )
      .map((candidate) => ({
        candidate,
        distanceMeters: haversineMeters(
          catalogSource.mapx,
          catalogSource.mapy,
          candidate.mapx,
          candidate.mapy,
        ),
      }))
      .filter(
        (entry) =>
          entry.distanceMeters <= RAIN_ALTERNATIVE_SEARCH_RADIUS_METERS,
      )
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 3)
      .map(({ candidate, distanceMeters }) => ({
        contentId: candidate.contentId,
        title: candidate.title,
        thumbnailUrl: candidate.firstImage,
        distanceMeters,
      }));

    items.push({
      sourceContentId: content.contentId,
      isOutdoor: true,
      alternatives,
    });
  }

  return mockDelay({ planId, items });
}

// ── AI 제안서 생성/삭제 (api-spec.md 13~14) ──
//
// 2026-09-10부터 제안서 목록 조회 API가 삭제되고 일정 하나당 제안서 1개만
// 유지됩니다 — 별도 저장소 대신 `MockPlanRecord.proposal`에 직접 보관합니다.

export function createMockProposal(planId: number): Promise<Proposal> {
  const plan = findMockPlan(planId);
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const proposal: Proposal = {
    // 목 모드는 로컬 카운터 대신 timestamp를 씁니다 — 제안서가 plan당 최대
    // 1개라 충돌·중복 걱정 없이 매 생성마다 고유하면 충분합니다.
    proposalId: now.getTime(),
    planId,
    fileName: `${plan?.title ?? "일정"} 제안서.docx`,
    fileSize: 152_340,
    // 목 모드는 실제 파일을 만들지 않습니다 — 미리보기·다운로드는 화면에서
    // "목 모드에서는 지원하지 않습니다" 안내로 대체하세요.
    docxUrl: "about:blank",
    pdfUrl: "about:blank",
    createdAt: now.toISOString().slice(0, 19),
    expiresAt: expires.toISOString().slice(0, 19),
  };

  updateMockPlan(planId, (plan) => ({ ...plan, proposal }));
  return mockDelay(proposal);
}

export function deleteMockProposal(
  planId: number,
  proposalId: number,
): Promise<void> {
  updateMockPlan(planId, (plan) =>
    plan.proposal?.proposalId === proposalId
      ? { ...plan, proposal: null }
      : plan,
  );
  return mockDelay(undefined);
}
