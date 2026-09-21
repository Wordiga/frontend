import { ApiError } from "@/shared/api/api-error";
import { mockDelay } from "@/shared/api/mock/mock-delay";
import {
  getMockContentDetailParts,
  MOCK_CONTENTS,
  MOCK_THEME_CATEGORY_GROUPS,
  mockImageUrl,
  SIGUNGU_LIST,
} from "@/shared/api/mock/tourism-catalog";
import { isMockContentWished } from "@/shared/api/mock/wish-store";
import { tokenStorage } from "@/shared/lib/token-storage";

import type {
  SigunguArea,
  ThemeCategoryGroup,
  TourismContentDetailParams,
  TourismContentDetailResponse,
  TourismContentListParams,
  TourismContentListResponse,
  TourismContentSummary,
  TourismFestivalsParams,
  TourismPlacesParams,
} from "../model/types";

/** 축제·행사. `getMockTourismPlaces`가 제외합니다. */
const FESTIVAL_CONTENT_TYPE_ID = "15";
/** 숙박. `getMockTourismPlaces`가 제외합니다. 숙소 변경 모달은 다시
 * `contentTypeId`+`capacitySatisfied`로 일반 목록(`getMockTourismContentList`)을
 * 조회하므로 여기선 "장소 추가"에서 뺄 때만 씁니다. */
const LODGING_CONTENT_TYPE_ID = "32";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 시드 데이터 자체는 `shared/api/mock/tourism-catalog.ts`에 있습니다 — 위시·일정생성
 * 목도 같은 콘텐츠 카탈로그를 봐야 화면 간 데이터가 어긋나지 않기 때문입니다.
 * 이 파일은 관광 콘텐츠 3개 API 모양으로 감싸기만 합니다.
 *
 * ── 되돌리는 법 ─────────────────────────────────────────────
 *   1. `.env`에서 `NEXT_PUBLIC_USE_MOCK_API` 줄을 지운다 (이걸로 끝)
 *   2. 완전히 걷어내려면: 이 파일 삭제 + `tourism-content-api.ts`의 분기 3곳 제거
 *      + `env.ts`의 `useMockApi` 제거 (단, 다른 도메인 목도 같은 플래그를 쓰므로
 *      전부 걷어낼 때만 지우세요)
 * ────────────────────────────────────────────────────────────
 */

export function getMockSigunguList(): Promise<SigunguArea[]> {
  return mockDelay(SIGUNGU_LIST);
}

/**
 * 실 API는 "로그인 회원은 위시 등록 여부를 `isWished`로 반환하며 비회원은
 * `false`로 반환합니다"(api-spec.md)라고 명시합니다. 목도 매 호출마다 로그인
 * 여부를 확인해 비회원에게는 항상 `false`를 돌려줍니다.
 */
function isMockLoggedIn(): boolean {
  return !!tokenStorage.get();
}

/**
 * 관광 테마·카테고리 목록 조회 (api-spec.md "관광 테마·카테고리 목록 조회")
 *
 * 일정설계 화면 상단 탭(테마)·하단 칩(카테고리) 옵션을 채웁니다.
 */
export function getMockTourismCategories(): Promise<ThemeCategoryGroup[]> {
  return mockDelay(MOCK_THEME_CATEGORY_GROUPS);
}

export function getMockTourismContentList(
  params: TourismContentListParams = {},
): Promise<TourismContentListResponse> {
  const {
    contentTypeId,
    theme,
    category,
    lDongSignguCd,
    keyword,
    page = 0,
    size = 20,
  } = params;

  // 실 백엔드는 `PERSONALIZED`가 로그인 필수(비로그인이면 401) — 미해결 버그
  // 문서(docs/problem/personalized-iswished-backend-bug.md)와 맞추기 위해
  // 목도 여기서 막습니다. `/plan` 추천 탭은 로그인일 때만 이 타입을 호출하니
  // 정상 플로우에선 안 걸리고, 방어적으로만 맞춰둡니다.
  if (params.type === "PERSONALIZED" && !isMockLoggedIn()) {
    throw new ApiError(401, "Unauthorized", {
      code: "UNAUTHORIZED",
      message: "로그인이 필요합니다.",
    });
  }

  let items: TourismContentSummary[] = MOCK_CONTENTS;

  if (contentTypeId) {
    items = items.filter((item) => item.contentTypeId === contentTypeId);
  }

  if (theme) {
    items = items.filter((item) => item.theme?.code === theme);
  }

  if (category && category.length > 0) {
    items = items.filter(
      (item) => item.category && category.includes(item.category.code),
    );
  }

  // 2026-09-07부터 실제 코드가 내려와 코드로 그대로 거릅니다
  // (이전엔 항상 null이라 addr1 문자열로 대신 걸렀음).
  if (lDongSignguCd) {
    items = items.filter((item) => item.lDongSignguCd === lDongSignguCd);
  }

  if (keyword) {
    items = items.filter((item) => item.title.includes(keyword));
  }

  // `type`(POPULAR/SEASONAL)은 정렬 기준만 다르게 흉내 냅니다.
  const sorted =
    params.type === "SEASONAL"
      ? [...items].reverse()
      : [...items].sort(
          (a, b) => b.recommendationScore - a.recommendationScore,
        );

  const start = page * size;
  const isLoggedIn = isMockLoggedIn();
  // RELATED는 페이지네이션 대상이 아니라 실 API처럼 totalCount/totalPages를 null로 둡니다.
  const isPaginated = params.type !== "RELATED";
  // `PERSONALIZED`는 실 백엔드가 위시 조회 자체를 안 해서 항상 `false`로 옵니다
  // (docs/problem/personalized-iswished-backend-bug.md, 아직 미해결) — 목도 그대로 재현합니다.
  const isPersonalized = params.type === "PERSONALIZED";

  return mockDelay({
    items: sorted.slice(start, start + size).map((item) => ({
      ...item,
      isWished:
        !isPersonalized && isLoggedIn && isMockContentWished(item.contentId),
    })),
    page,
    size,
    hasNext: start + size < sorted.length,
    totalCount: isPaginated ? sorted.length : null,
    totalPages: isPaginated ? Math.ceil(sorted.length / size) : null,
  });
}

/**
 * 축제·행사 목록 조회 (api-spec.md "축제·행사 목록 조회")
 *
 * 실 API와 달리 키워드·테마·카테고리 필터는 지원하지 않습니다(스펙에 없음).
 */
export function getMockTourismFestivals(
  params: TourismFestivalsParams,
): Promise<TourismContentListResponse> {
  const { lDongSignguCd, page = 0, size = 20 } = params;

  let items = MOCK_CONTENTS.filter((item) => item.contentTypeId === "15");

  if (lDongSignguCd) {
    items = items.filter((item) => item.lDongSignguCd === lDongSignguCd);
  }

  const start = page * size;
  const isLoggedIn = isMockLoggedIn();

  return mockDelay({
    items: items.slice(start, start + size).map((item) => ({
      ...item,
      isWished: isLoggedIn && isMockContentWished(item.contentId),
    })),
    page,
    size,
    hasNext: start + size < items.length,
    totalCount: items.length,
    totalPages: Math.ceil(items.length / size),
  });
}

/**
 * 일정 편집 "장소 추가" 목록 조회 목 (api-spec.md "일정 편집 장소 목록 조회",
 * 백엔드 PR #53). 실 API처럼 일반 목록을 그대로 가져온 뒤 축제·숙소를 한 번 더
 * 걸러냅니다 — 실 백엔드도 같은 방식(페이지를 먼저 채운 뒤 제외)이라, 축제·숙소가
 * 섞인 페이지는 화면에 페이지 크기보다 적게 보일 수 있는 것까지 동일하게 재현됩니다.
 */
export function getMockTourismPlaces(
  params: TourismPlacesParams = {},
): Promise<TourismContentListResponse> {
  return getMockTourismContentList({
    ...params,
    type: params.type ?? "POPULAR",
  }).then((response) => ({
    ...response,
    items: response.items.filter(
      (item) =>
        item.contentTypeId !== FESTIVAL_CONTENT_TYPE_ID &&
        item.contentTypeId !== LODGING_CONTENT_TYPE_ID,
    ),
  }));
}

export function getMockTourismContentDetail(
  contentId: string,
  // 실 API는 visitMonth·ageGroups로 만족도를 다시 계산하지만, 목은 고정값을 돌려줍니다.
  _params: TourismContentDetailParams = {},
): Promise<TourismContentDetailResponse> {
  const { summary, seed, imageCount } = getMockContentDetailParts(contentId);

  return mockDelay({
    common: {
      contentId: summary.contentId,
      contentTypeId: summary.contentTypeId,
      title: summary.title,
      tel: seed.tel ?? null,
      homepage: seed.homepage ?? null,
      firstImage: summary.firstImage,
      addr1: summary.addr1,
      addr2: null,
      mapx: summary.mapx,
      mapy: summary.mapy,
      overview: `${summary.title}은(는) 목 데이터로 만든 설명입니다. 관광공사 API 장애 동안 화면을 확인하기 위한 임시 문구이며, 실제 API가 복구되면 원래 개요로 대체됩니다. 문단이 충분히 길어야 모달 스크롤과 상단 헤더·하단 CTA 고정 동작을 확인할 수 있어 일부러 길게 두었습니다.`,
      lDongSignguCd: summary.lDongSignguCd,
    },
    details: seed.details ?? [],
    images: Array.from({ length: imageCount }, (_, index) => ({
      imageUrl: mockImageUrl(`${summary.contentId}-img-${index}`),
      imageName: `${summary.title} 사진 ${index + 1}`,
    })),
    intro: seed.intro,
    satisfaction: summary.satisfaction,
    // ⚠️ 실 API 상세 조회는 이 필드를 안 내려줍니다(checklist/backend-pending.md
    // A-5) — 화면(`tourism-content-detail-header.tsx`)이 로컬 상태로 대신
    // 하트를 그리게 된 이유입니다. 그 백엔드 제약을 목에서까지 그대로
    // 재현할 필요는 없어서, 목은 실제 위시 여부를 내려줘 QA 중 하트가 정확히
    // 보이게 합니다 — 실 API 응답에는 없는 필드이므로 타입에서도 옵셔널입니다.
    isWished: isMockLoggedIn() && isMockContentWished(contentId),
  });
}
