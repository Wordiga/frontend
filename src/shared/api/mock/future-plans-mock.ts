import { mockDelay } from "./mock-delay";
import { readMockStorage, writeMockStorage } from "./mock-storage";
import {
  deleteMockPlan,
  findMockPlan,
  type MockPlanRecord,
  readMockPlans,
  updateMockPlan,
} from "./plan-store";
import { findMockContent } from "./tourism-catalog";

/**
 * 🔴 준비만 해둔 목 데이터 — 아직 프론트 화면이 없는 백엔드 API용
 * (docs/problem/backend-full-mock-mode.md "아직 구현되지 않은 화면" 참고)
 *
 * "내 일정"(목록·상세·수정·삭제)과 "AI 제안서"(생성·조회·삭제) 화면은
 * 2026-09-06 기준 Figma 목업도, 프론트 코드(엔티티·타입)도 없습니다. 그 화면을
 * 만들 때 이 파일의 함수를 그대로 `entities/plan`(또는 알맞은 위치)으로 옮기고,
 * `api-spec.md`의 실제 응답 타입으로 교체해 쓰세요 — 여기 타입은 백엔드 문서
 * 필드명을 그대로 따랐습니다.
 *
 * `POST /api/v1/plans/generate`(이미 연결된 기능)가 만든 일정은
 * `shared/api/mock/plan-store.ts`에 저장되므로, 아래 목록·상세 함수가 그
 * 데이터를 그대로 읽습니다 — 장바구니로 일정을 생성한 뒤 이 함수들을 연결하면
 * 바로 그 일정이 보입니다.
 *
 * 이 파일은 어디에서도 import되지 않습니다(의도적) — 화면을 실제로 만들 때
 * `env.useMockApi` 분기와 함께 연결하세요.
 */

// ── 1. 관광 테마·카테고리 목록 (api-spec.md "관광 테마·카테고리 목록 조회") ──

export interface MockCodeName {
  code: string;
  name: string;
}

export interface MockThemeCategoryGroup {
  theme: MockCodeName;
  categories: MockCodeName[];
}

const MOCK_THEME_CATEGORIES: MockThemeCategoryGroup[] = [
  {
    theme: { code: "ATTRACTION_EXPERIENCE", name: "관광지/체험" },
    categories: [
      { code: "EV", name: "축제/공연/행사" },
      { code: "EX", name: "체험관광" },
      { code: "HS", name: "역사관광" },
      { code: "LS", name: "레저스포츠" },
      { code: "NA", name: "자연관광" },
      { code: "SH", name: "쇼핑" },
      { code: "VE", name: "문화관광" },
    ],
  },
  {
    theme: { code: "LODGING", name: "숙소" },
    categories: [
      { code: "AC01", name: "호텔" },
      { code: "AC02", name: "콘도미니엄" },
      { code: "AC03", name: "펜션/민박" },
      { code: "AC04", name: "모텔" },
      { code: "AC05", name: "캠핑" },
      { code: "AC06", name: "호스텔" },
    ],
  },
  {
    theme: { code: "FOOD_CAFE", name: "맛집/카페" },
    categories: [
      { code: "FD01", name: "한식" },
      { code: "FD020100", name: "중식" },
      { code: "FD020200", name: "일식" },
      { code: "FD020300", name: "양식" },
      { code: "FD020400", name: "기타외국식" },
      { code: "FD020500", name: "퓨전음식" },
      { code: "FD03", name: "간이음식" },
      { code: "FD04", name: "주점" },
      { code: "FD05", name: "카페" },
    ],
  },
];

export function getMockTourismCategories(): Promise<MockThemeCategoryGroup[]> {
  return mockDelay(MOCK_THEME_CATEGORIES);
}

// ── 2. 내 일정 목록/상세/수정/삭제 (api-spec.md 8~12) ──

export interface MockPlanSummary {
  planId: number;
  scheduleId: number | null;
  title: string;
  startDate: string;
  endDate: string;
  participantCount: number;
  thumbnailUrl: string | null;
  contentCount: number;
  createdAt: string;
  updatedAt: string;
}

function toSummary(plan: MockPlanRecord): MockPlanSummary {
  const firstContentId = plan.days[0]?.contents[0]?.contentId;
  const contentCount = plan.days.reduce(
    (sum, day) => sum + day.contents.length,
    0,
  );

  return {
    planId: plan.planId,
    scheduleId: plan.scheduleId,
    title: plan.title,
    startDate: plan.startDate,
    endDate: plan.endDate,
    participantCount: plan.participantCount,
    thumbnailUrl: firstContentId
      ? (findMockContent(firstContentId)?.firstImage ?? null)
      : null,
    contentCount,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}

export interface MockPlanListParams {
  page?: number;
  size?: number;
  sort?: "LATEST" | "START_DATE_ASC";
}

export function getMockPlanList({
  page = 0,
  size = 20,
  sort = "LATEST",
}: MockPlanListParams = {}): Promise<{
  items: MockPlanSummary[];
  page: number;
  size: number;
  hasNext: boolean;
}> {
  const plans = [...readMockPlans()].sort((a, b) =>
    sort === "START_DATE_ASC"
      ? a.startDate.localeCompare(b.startDate)
      : b.createdAt.localeCompare(a.createdAt),
  );

  const start = page * size;
  const items = plans.slice(start, start + size).map(toSummary);

  return mockDelay({ items, page, size, hasNext: start + size < plans.length });
}

export function getMockPlanDetail(
  planId: number,
): Promise<MockPlanRecord | null> {
  return mockDelay(findMockPlan(planId) ?? null);
}

export function patchMockPlan(
  planId: number,
  body: { title?: string; participantCount?: number },
): Promise<MockPlanRecord | null> {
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

export interface MockPlanContentsUpdateRequest {
  days: { dayNumber: number; contentIds: string[] }[];
}

export function putMockPlanContents(
  planId: number,
  body: MockPlanContentsUpdateRequest,
): Promise<MockPlanRecord | null> {
  const updated = updateMockPlan(planId, (plan) => ({
    ...plan,
    days: body.days.map(({ dayNumber, contentIds }) => ({
      dayNumber,
      date:
        plan.days.find((d) => d.dayNumber === dayNumber)?.date ??
        plan.startDate,
      contents: contentIds.map((contentId, index) => {
        const content = findMockContent(contentId);
        return {
          sequence: index + 1,
          contentId,
          title: content?.title ?? `콘텐츠 ${contentId}`,
          contentTypeId: content?.contentTypeId ?? null,
          addr1: content?.addr1 ?? null,
          mapx: content?.mapx ?? null,
          mapy: content?.mapy ?? null,
          // 콘텐츠·순서가 바뀐 구간은 AI 재계산 전까지 시간 정보를 null로 둡니다 (api-spec.md 11).
          startTime: null,
          endTime: null,
          durationMinutes: null,
          travelTimeMinutes: null,
          travelDistanceMeters: null,
          estimatedCost: null,
          memo: null,
        };
      }),
    })),
    updatedAt: new Date().toISOString().slice(0, 19),
  }));

  return mockDelay(updated ?? null);
}

export function deleteMockPlanRecord(planId: number): Promise<void> {
  deleteMockPlan(planId);
  return mockDelay(undefined);
}

// ── 3. AI 제안서 생성/조회/삭제 (api-spec.md 13~15) ──

export interface MockProposal {
  proposalId: number;
  planId: number;
  fileName: string;
  fileSize: number;
  previewUrl: string;
  downloadUrl: string;
  createdAt: string;
  expiresAt: string;
}

const PROPOSAL_MOCK_STORAGE_KEY = "wordiga-mock-proposals";

function readMockProposals(): MockProposal[] {
  return readMockStorage<MockProposal[]>(PROPOSAL_MOCK_STORAGE_KEY, []);
}

function writeMockProposals(proposals: MockProposal[]): void {
  writeMockStorage(PROPOSAL_MOCK_STORAGE_KEY, proposals);
}

let nextMockProposalId = 1;

export function createMockProposal(
  planId: number,
  body: { proposalTitle?: string },
): Promise<MockProposal> {
  const plan = findMockPlan(planId);
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const proposal: MockProposal = {
    proposalId: nextMockProposalId++,
    planId,
    fileName: `${body.proposalTitle?.trim() || `${plan?.title ?? "일정"} 제안서`}.docx`,
    fileSize: 152_340,
    // 목 모드는 실제 파일을 만들지 않습니다 — 미리보기·다운로드는 화면에서
    // "목 모드에서는 지원하지 않습니다" 안내로 대체하세요.
    previewUrl: "about:blank",
    downloadUrl: "about:blank",
    createdAt: now.toISOString().slice(0, 19),
    expiresAt: expires.toISOString().slice(0, 19),
  };

  writeMockProposals([proposal, ...readMockProposals()]);
  return mockDelay(proposal);
}

export function listMockProposals(planId: number): Promise<MockProposal[]> {
  return mockDelay(
    readMockProposals().filter((proposal) => proposal.planId === planId),
  );
}

export function deleteMockProposal(
  planId: number,
  proposalId: number,
): Promise<void> {
  writeMockProposals(
    readMockProposals().filter(
      (proposal) =>
        !(proposal.planId === planId && proposal.proposalId === proposalId),
    ),
  );
  return mockDelay(undefined);
}
