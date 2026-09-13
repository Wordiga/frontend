"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";

import {
  useSigunguList,
  useTourismCategories,
  useTourismContentList,
} from "@/entities/tourism-content/api/tourism-content-queries";
import { resolveRegionName } from "@/entities/tourism-content/lib/region-name";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import type { WorkshopSearchCondition } from "@/features/generate-plan/model/types";

import {
  DEFAULT_PLAN_TAB,
  getTabThemeCode,
  type PlanTabId,
} from "../model/plan-tabs";

import { PlanCartDrawer } from "./plan-cart-drawer";
import { PlanDesignContentList } from "./plan-design-content-list";
import { PlanDesignDetailModal } from "./plan-design-detail-modal";
import { PlanDesignHeader } from "./plan-design-header";
import { PlanDesignMap } from "./plan-design-map";
import { PlanDesignRecommendSection } from "./plan-design-recommend-section";

/** 목업의 카드 그리드는 2열 × 3행입니다. */
const PAGE_SIZE = 6;

/**
 * 추천 탭의 구획 구성.
 *
 * ⚠️ 제목 문구와 어떤 목록을 붙일지는 기획에서 확정되지 않았습니다.
 * 목업에 적힌 문구와, 지금 백엔드가 실제로 주는 목록 타입(`SEASONAL`/`POPULAR`)을
 * 임시로 짝지어 뒀습니다 → docs/checklist/planning-design-pending.md B-12
 */
const RECOMMEND_SECTIONS = [
  {
    id: "seasonal",
    title: "겨울에 가장 인기 있는 관광지",
    moreLabel: "더 많은 관광지 찾아보기",
    listType: "SEASONAL",
    moreTab: "ATTRACTION",
  },
  {
    id: "popular",
    title: "여럿이서 가기 좋은 맛집/카페",
    moreLabel: "더 많은 맛집/카페 찾아보기",
    listType: "POPULAR",
    moreTab: "FOOD",
  },
] as const;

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
  const [selectedCategoryCodes, setSelectedCategoryCodes] = useState<string[]>(
    [],
  );
  const [page, setPage] = useState(1);
  const [hoveredContentId, setHoveredContentId] = useState<string | null>(null);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(
    null,
  );

  const isRecommended = activeTab === "RECOMMENDED";
  const activeThemeCode = getTabThemeCode(activeTab);
  const { data: sigunguList } = useSigunguList();
  const { data: themeCategoryGroups } = useTourismCategories();

  // 활성 테마의 세부 카테고리만 헤더 칩으로 보여줍니다 (추천 탭은 테마가 없어 빈 배열).
  const activeCategories = useMemo(
    () =>
      themeCategoryGroups?.find((group) => group.theme.code === activeThemeCode)
        ?.categories ?? [],
    [themeCategoryGroups, activeThemeCode],
  );

  const getRegionName = useCallback(
    (content: TourismContentSummary) =>
      resolveRegionName(content, sigunguList ?? []),
    [sigunguList],
  );

  // 추천 탭의 두 구획과 카테고리 탭의 목록을 모두 선언해 두고 `enabled`로 켭니다
  // (훅은 조건부로 호출할 수 없습니다). 꺼진 쿼리는 요청을 보내지 않습니다.
  const seasonal = useTourismContentList(
    {
      type: "SEASONAL",
      lDongSignguCd: sigunguCode ?? undefined,
      size: PAGE_SIZE,
    },
    { enabled: isRecommended },
  );
  const popular = useTourismContentList(
    {
      type: "POPULAR",
      lDongSignguCd: sigunguCode ?? undefined,
      size: PAGE_SIZE,
    },
    { enabled: isRecommended },
  );
  const categoryList = useTourismContentList(
    {
      type: "POPULAR",
      theme: activeThemeCode,
      category:
        selectedCategoryCodes.length > 0 ? selectedCategoryCodes : undefined,
      lDongSignguCd: sigunguCode ?? undefined,
      // 백엔드 `page`는 0부터입니다. 화면은 1부터 세므로 여기서 한 번만 변환합니다.
      page: page - 1,
      size: PAGE_SIZE,
    },
    { enabled: !isRecommended },
  );

  const sectionResults = { seasonal, popular };

  // 추천 탭은 구획이 둘이라 둘 다 끝나야 스켈레톤을 거두고,
  // 하나라도 실패하면 안내 문구를 보여줍니다.
  const isPending = isRecommended
    ? seasonal.isPending || popular.isPending
    : categoryList.isPending;
  const isError = isRecommended
    ? seasonal.isError || popular.isError
    : categoryList.isError;
  const error = isRecommended
    ? (seasonal.error ?? popular.error)
    : categoryList.error;

  // 지도는 지금 화면에 보이는 콘텐츠만 마커로 그립니다.
  const visibleContents: TourismContentSummary[] = useMemo(() => {
    if (!isRecommended) return categoryList.data?.items ?? [];

    return [
      ...(seasonal.data?.items ?? []),
      ...(popular.data?.items ?? []),
    ].filter(
      (content, index, all) =>
        all.findIndex((other) => other.contentId === content.contentId) ===
        index,
    );
  }, [isRecommended, categoryList.data, seasonal.data, popular.data]);

  const selectedContent =
    visibleContents.find(
      (content) => content.contentId === selectedContentId,
    ) ?? null;

  const handleTabChange = (tab: PlanTabId) => {
    setActiveTab(tab);
    setSelectedCategoryCodes([]);
    setPage(1);
    setSelectedContentId(null);
  };

  const handleSigunguChange = (code: string | null) => {
    setSigunguCode(code);
    setPage(1);
    setSelectedContentId(null);
  };

  const handleCategoryToggle = (code: string) => {
    setSelectedCategoryCodes((current) =>
      current.includes(code)
        ? current.filter((selected) => selected !== code)
        : [...current, code],
    );
    setPage(1);
    setSelectedContentId(null);
  };

  const handleClearCategories = () => {
    setSelectedCategoryCodes([]);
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
          selectedCategoryCodes={selectedCategoryCodes}
          onCategoryToggle={handleCategoryToggle}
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
              {RECOMMEND_SECTIONS.map((section) => (
                <PlanDesignRecommendSection
                  key={section.id}
                  title={section.title}
                  moreLabel={section.moreLabel}
                  contents={sectionResults[section.id].data?.items ?? []}
                  getRegionName={getRegionName}
                  onMore={() => handleTabChange(section.moreTab)}
                  onUnauthenticatedWish={onUnauthenticatedWish}
                  onCardHover={setHoveredContentId}
                  onCardClick={setSelectedContentId}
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
            contents={visibleContents}
            getRegionName={getRegionName}
            hoveredContentId={hoveredContentId}
            onMarkerHover={setHoveredContentId}
            onMarkerClick={setSelectedContentId}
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
