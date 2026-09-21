"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";

import { useMyProfile } from "@/entities/auth/api/auth-queries";
import { useAuthStore } from "@/entities/auth/model/auth-store";
import {
  useSigunguList,
  useTourismCategories,
  useTourismContentList,
  useTourismContentSection,
} from "@/entities/tourism-content/api/tourism-content-queries";
import { resolveRegionName } from "@/entities/tourism-content/lib/region-name";
import { resolveVisitMonth } from "@/entities/tourism-content/lib/visit-month";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import {
  toAgeGroupCodes,
  toStayDays,
} from "@/features/generate-plan/lib/search-condition-mapper";
import type { WorkshopSearchCondition } from "@/features/generate-plan/model/types";

import {
  DEFAULT_PLAN_TAB,
  getTabThemeCode,
  type PlanTabId,
} from "../model/plan-tabs";
import { useActiveRecommendSection } from "../model/use-active-recommend-section";

import { PlanCartDrawer } from "./plan-cart-drawer";
import { PlanDesignContentList } from "./plan-design-content-list";
import { PlanDesignDetailModal } from "./plan-design-detail-modal";
import { PlanDesignHeader } from "./plan-design-header";
import { PlanDesignMap } from "./plan-design-map";
import { PlanDesignRecommendSection } from "./plan-design-recommend-section";

/** 목업의 카드 그리드는 2열 × 3행. */
const PAGE_SIZE = 6;

/** 지역 필터가 없을 때 추천 구획 제목에 쓰는 상위 지역명. */
const DEFAULT_REGION_LABEL = "충남";

/** "더 많은 ~ 찾아보기" 버튼 문구 — 세 구획 공통 (docs/checklist/planning-design-pending.md B-12 해결). */
const RECOMMEND_MORE_LABEL = "더 많은 관광지 찾아보기";

/** 숙박. STAY 탭 목록을 `contentTypeId`로 한 번 더 좁히는 데 씁니다(아래 `categoryList` 참고). */
const LODGING_CONTENT_TYPE_ID = "32";

interface Props {
  /** 메인화면 검색바 조건. 장바구니의 "이대로 일정 생성하기"에 씁니다 (app 레이어 조립). */
  searchCondition: WorkshopSearchCondition;
  /** 비로그인 상태에서 하트를 눌렀을 때 (예: 로그인 모달 열기). */
  onUnauthenticatedWish?: () => void;
  /** 비로그인 상태에서 일정 생성을 눌렀을 때 (예: 로그인 모달 열기). */
  onUnauthenticatedGenerate?: () => void;
}

function PlanDesignSkeleton() {
  return (
    <div
      className="grid w-full grid-cols-2 gap-x-3 gap-y-6 px-10 pt-4"
      aria-hidden
    >
      {Array.from({ length: PAGE_SIZE }, (_, index) => (
        <div key={index} className="flex min-w-0 flex-col gap-3">
          <div className="aspect-3/2 w-full animate-pulse rounded-2xl bg-zinc-100" />
          <div className="flex flex-col gap-2">
            <div className="h-4 w-1/2 animate-pulse rounded bg-zinc-100" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PlanDesignSection({
  searchCondition,
  onUnauthenticatedWish,
  onUnauthenticatedGenerate,
}: Props) {
  const [activeTab, setActiveTab] = useState<PlanTabId>(DEFAULT_PLAN_TAB);
  const [sigunguCode, setSigunguCode] = useState<string | null>(null);
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<
    string | null
  >(null);
  const [page, setPage] = useState(1);
  const [hoveredContentId, setHoveredContentId] = useState<string | null>(null);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(
    null,
  );

  const isRecommended = activeTab === "RECOMMENDED";
  const activeThemeCode = getTabThemeCode(activeTab);
  const { data: sigunguList } = useSigunguList();
  const { data: themeCategoryGroups } = useTourismCategories();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: myProfile, isPending: isProfilePending } = useMyProfile();

  // 활성 테마의 세부 카테고리만 헤더 칩으로 보여줍니다 (추천 탭은 테마가 없어 빈 배열).
  const activeCategories = useMemo(
    () =>
      themeCategoryGroups
        ?.find((group) => group.theme.code === activeThemeCode)
        ?.categories.filter((category) => category.code !== "EV") ?? [],
    // "EV"(축제/공연/행사) 카테고리는 임시로 숨김 처리
    [themeCategoryGroups, activeThemeCode],
  );

  const getRegionName = useCallback(
    (content: TourismContentSummary) =>
      resolveRegionName(content, sigunguList ?? []),
    [sigunguList],
  );

  // 지역 필터가 없으면 "충남", 있으면 선택된 시군구명을 추천 구획 제목에 씁니다.
  const regionLabel =
    sigunguList?.find((area) => area.code === sigunguCode)?.name ??
    DEFAULT_REGION_LABEL;
  // 검색바에서 고른 방문 월 기준. `/plan`에 직접 진입해 아직 없으면 오늘 날짜의 월로 대신합니다.
  const { code: visitMonth, monthNumber: visitMonthNumber } = resolveVisitMonth(
    searchCondition.month,
  );

  // 추천 탭의 구획과 카테고리 탭의 목록을 모두 선언해 두고 `enabled`로 켭니다
  // (훅은 조건부로 호출할 수 없습니다). 꺼진 쿼리는 요청을 보내지 않습니다.
  // "더보기"는 페이지 이동이 아니라 같은 구획에 이어붙이는 동작이라
  // `useTourismContentList`가 아니라 `useTourismContentSection`(useInfiniteQuery)을 씁니다.
  const seasonal = useTourismContentSection(
    {
      type: "SEASONAL",
      lDongSignguCd: sigunguCode ?? undefined,
      visitMonth,
    },
    { enabled: isRecommended },
  );
  const popular = useTourismContentSection(
    { type: "POPULAR", lDongSignguCd: sigunguCode ?? undefined },
    { enabled: isRecommended },
  );
  // 위시 기반 개인화 — 로그인 상태에서만 켭니다(백엔드가 비로그인이면 401).
  // 검색바에 방문 월·연령대가 있으면 함께 보냅니다 — 위시가 없을 때의 기본 후보
  // 산정(계절·연령 적합도)에도 쓰이는 값입니다.
  const personalizedAgeGroups = useMemo(
    () => toAgeGroupCodes(searchCondition.ageGroups),
    [searchCondition.ageGroups],
  );
  const personalized = useTourismContentSection(
    {
      type: "PERSONALIZED",
      visitMonth,
      ageGroups:
        personalizedAgeGroups.length > 0 ? personalizedAgeGroups : undefined,
    },
    { enabled: isRecommended && isAuthenticated },
  );
  // 숙소(STAY) 탭은 테마만으로는 부족합니다 — `theme=LODGING`은 캠핑 등 숙박
  // 카테고리 전체를 보여줄 뿐 실제로 묵을 수 있는 곳인지는 걸러주지 않아서,
  // `contentTypeId=32`+`capacitySatisfied=true`(수용 가능한 곳만)를 같이 보냅니다.
  const isStayTab = activeTab === "STAY";
  const categoryList = useTourismContentList(
    {
      type: "POPULAR",
      theme: activeThemeCode,
      category: selectedCategoryCode ? [selectedCategoryCode] : undefined,
      contentTypeId: isStayTab ? LODGING_CONTENT_TYPE_ID : undefined,
      capacitySatisfied: isStayTab ? true : undefined,
      participantCount: isStayTab
        ? (searchCondition.peopleCount ?? undefined)
        : undefined,
      // 숙소 만족도(stayFitScore)가 체류 일수에 좌우돼 상세 조회와 값이
      // 어긋나지 않도록 STAY 탭에서만 같이 보냅니다 (checklist/backend-pending.md C-2).
      stayDays:
        isStayTab && searchCondition.stayType
          ? toStayDays(searchCondition.stayType)
          : undefined,
      lDongSignguCd: sigunguCode ?? undefined,
      // 백엔드 `page`는 0부터입니다. 화면은 1부터 세므로 여기서 한 번만 변환합니다.
      page: page - 1,
      size: PAGE_SIZE,
    },
    { enabled: !isRecommended },
  );

  // 추천 탭은 로그인이면 구획이 셋(개인화 포함), 아니면 둘입니다.
  // 개인화 쿼리는 비로그인일 때 꺼져 있어 계속 pending 상태이므로 로그인일 때만 집계합니다.
  const isPending = isRecommended
    ? seasonal.isPending ||
      popular.isPending ||
      (isAuthenticated && (personalized.isPending || isProfilePending))
    : categoryList.isPending;
  const isError = isRecommended
    ? seasonal.isError ||
      popular.isError ||
      (isAuthenticated && personalized.isError)
    : categoryList.isError;
  const error = isRecommended
    ? (seasonal.error ??
      popular.error ??
      (isAuthenticated ? personalized.error : null))
    : categoryList.error;

  // 로그인 + 닉네임 로딩까지 끝나야 개인화 구획 제목을 만들 수 있어 그때 넣습니다.
  const recommendSections = [
    ...(isAuthenticated && myProfile
      ? [
          {
            id: "personalized" as const,
            title: `${myProfile.nickname}님이 좋아하실 것 같은 관광지`,
            query: personalized,
          },
        ]
      : []),
    {
      id: "seasonal" as const,
      title: `방문하시는 ${visitMonthNumber}월의 ${regionLabel} 관광지`,
      query: seasonal,
    },
    {
      id: "popular" as const,
      title: `${regionLabel}의 가장 인기있는 관광지`,
      query: popular,
    },
  ];

  // 세 구획을 한 번에 다 마커로 그리면 너무 많아져서, 스크롤로 지금 보고 있는
  // 구획만 지도에 표시합니다 — 카드 클릭(상세 모달)은 구획과 무관하게 항상
  // 전체(visibleContents)에서 찾아야 하므로 이 값은 지도 marker 용도로만 씁니다.
  const { activeSectionId, registerSection } = useActiveRecommendSection(
    recommendSections[0]?.id ?? null,
  );

  // 지도는 지금 화면에 보이는 콘텐츠만 마커로 그립니다.
  const visibleContents: TourismContentSummary[] = useMemo(() => {
    if (!isRecommended) return categoryList.data?.items ?? [];

    const personalizedItems = isAuthenticated
      ? (personalized.data?.pages.flatMap((resultPage) => resultPage.items) ??
        [])
      : [];

    return [
      ...personalizedItems,
      ...(seasonal.data?.pages.flatMap((resultPage) => resultPage.items) ?? []),
      ...(popular.data?.pages.flatMap((resultPage) => resultPage.items) ?? []),
    ].filter(
      (content, index, all) =>
        all.findIndex((other) => other.contentId === content.contentId) ===
        index,
    );
  }, [
    isRecommended,
    categoryList.data,
    isAuthenticated,
    personalized.data,
    seasonal.data,
    popular.data,
  ]);

  // 지도 마커 전용: 추천 탭은 위에서 고른 "지금 보이는 구획"만, 카테고리 탭은 그대로 전체.
  const mapContents: TourismContentSummary[] = useMemo(() => {
    if (!isRecommended) return visibleContents;

    const activeSection =
      recommendSections.find((section) => section.id === activeSectionId) ??
      recommendSections[0];

    return (
      activeSection?.query.data?.pages.flatMap(
        (resultPage) => resultPage.items,
      ) ?? []
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recommendSections는 매 렌더 새 배열이라 안의 쿼리 데이터로 대신 비교합니다.
  }, [
    isRecommended,
    visibleContents,
    activeSectionId,
    personalized.data,
    seasonal.data,
    popular.data,
  ]);

  const selectedContent =
    visibleContents.find(
      (content) => content.contentId === selectedContentId,
    ) ?? null;

  const handleTabChange = (tab: PlanTabId) => {
    setActiveTab(tab);
    setSelectedCategoryCode(null);
    setPage(1);
    setSelectedContentId(null);
  };

  const handleSigunguChange = (code: string | null) => {
    setSigunguCode(code);
    setPage(1);
    setSelectedContentId(null);
  };

  const handleCategorySelect = (code: string) => {
    setSelectedCategoryCode(code);
    setPage(1);
    setSelectedContentId(null);
  };

  const handleClearCategories = () => {
    setSelectedCategoryCode(null);
    setPage(1);
    setSelectedContentId(null);
  };

  return (
    <div className="flex w-full flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <PlanDesignHeader
          sigunguList={sigunguList ?? []}
          selectedSigunguCode={sigunguCode}
          onSigunguChange={handleSigunguChange}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          categories={activeCategories}
          selectedCategoryCode={selectedCategoryCode}
          onCategorySelect={handleCategorySelect}
          onClearCategories={handleClearCategories}
        />

        {isPending && <PlanDesignSkeleton />}

        {isError && (
          <p className="text-body-medium py-24 text-center text-zinc-500">
            {getApiErrorMessage(
              error,
              "콘텐츠를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )}
          </p>
        )}

        {/* 탭·지역 조합에 결과가 없을 때 빈 화면이 아니라 이유를 보여줍니다. */}
        {!isPending && !isError && visibleContents.length === 0 && (
          <p className="text-body-medium py-24 text-center text-zinc-500">
            조건에 맞는 콘텐츠가 없습니다.
          </p>
        )}

        {!isPending &&
          !isError &&
          visibleContents.length > 0 &&
          isRecommended && (
            <div className="flex w-full flex-col gap-6 pt-4 pb-16">
              {recommendSections.map((section) => (
                <PlanDesignRecommendSection
                  key={section.id}
                  title={section.title}
                  moreLabel={RECOMMEND_MORE_LABEL}
                  contents={
                    section.query.data?.pages.flatMap(
                      (resultPage) => resultPage.items,
                    ) ?? []
                  }
                  getRegionName={getRegionName}
                  onMore={() => section.query.fetchNextPage()}
                  hasMore={section.query.hasNextPage}
                  isLoadingMore={section.query.isFetchingNextPage}
                  onUnauthenticatedWish={onUnauthenticatedWish}
                  onCardHover={setHoveredContentId}
                  onCardClick={setSelectedContentId}
                  sectionRef={registerSection(section.id)}
                />
              ))}
            </div>
          )}

        {!isPending &&
          !isError &&
          visibleContents.length > 0 &&
          !isRecommended && (
            <PlanDesignContentList
              contents={visibleContents}
              getRegionName={getRegionName}
              page={page}
              hasNext={categoryList.data?.hasNext ?? false}
              totalPages={categoryList.data?.totalPages ?? null}
              onPageChange={(next) => {
                setPage(next);
                setSelectedContentId(null);
              }}
              onUnauthenticatedWish={onUnauthenticatedWish}
              onCardHover={setHoveredContentId}
              onCardClick={setSelectedContentId}
            />
          )}
      </div>

      {/* 데스크톱 전용 — 좁은 화면 레이아웃은 아직 다루지 않습니다 (checklist B-4). */}
      <div className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[594px] shrink-0 flex-col border-l border-zinc-100 lg:flex">
        <div className="flex shrink-0 items-center justify-end px-4 py-2">
          <PlanCartDrawer
            searchCondition={searchCondition}
            getRegionName={getRegionName}
            onUnauthenticatedGenerate={onUnauthenticatedGenerate}
          />
        </div>

        <div className="min-h-0 flex-1">
          <PlanDesignMap
            contents={mapContents}
            getRegionName={getRegionName}
            hoveredContentId={hoveredContentId}
            onMarkerHover={setHoveredContentId}
            onMarkerClick={setSelectedContentId}
            isDetailOpen={selectedContentId != null}
            detailModalSlot={
              // 닫힘/열림만 애니메이션합니다. 다른 카드로 바뀌는 건 내용 교체라
              // key를 주지 않습니다 — key를 주면 바뀔 때마다 이전 모달이 exit를
              // 기다리며 살아있어 모달이 쌓입니다.
              <AnimatePresence>
                {selectedContent && (
                  <PlanDesignDetailModal
                    content={selectedContent}
                    regionName={getRegionName(selectedContent)}
                    onClose={() => setSelectedContentId(null)}
                    onUnauthenticatedWish={onUnauthenticatedWish}
                    visitMonth={searchCondition.month}
                  />
                )}
              </AnimatePresence>
            }
          />
        </div>
      </div>
    </div>
  );
}
