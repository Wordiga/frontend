"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { motion } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { MAX_SELECTED_CONTENT_COUNT } from "@/shared/config/plan-limits";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

import {
  useSigunguList,
  useTourismCategories,
  useTourismContentList,
} from "@/entities/tourism-content/api/tourism-content-queries";
import type {
  TourismContentSummary,
  TourismThemeCode,
} from "@/entities/tourism-content/model/types";

import { ACCOMMODATION_CONTENT_TYPE_ID } from "../model/plan-detail-helpers";

import { PlanDetailAddContentFilters } from "./plan-detail-add-content-filters";
import { PlanDetailAddContentPagination } from "./plan-detail-add-content-pagination";
import { PlanDetailAddContentRow } from "./plan-detail-add-content-row";

/** "장소 추가" 모드의 기본 테마 탭. */
const DEFAULT_ADD_THEME: TourismThemeCode = "ATTRACTION_EXPERIENCE";

/** 목록 조회 페이지 크기. */
const PAGE_SIZE = 20;

interface Props {
  mode: "add" | "accommodation";
  /** 숙소 변경 모드에서 바꿀 대상. */
  currentAccommodationId?: string | null;
  /** `YYYY-MM`. */
  visitMonth: string;
  participantCount: number;
  /**
   * 이 일정이 속한 시군구 코드. 시군구 필터의 **초기값**으로만 씁니다(백엔드
   * PR #47 프론트 가이드 — docs/issue/2026-09-12-backend-pr47-review.md 4번).
   * 호출부가 일정 콘텐츠의 `addr1`로 역추출한 값이라 못 찾으면 `null`이고,
   * 그때는 필터 없이 검색합니다. 사용자가 모달 안에서 다른 시군구로 자유롭게
   * 바꿀 수 있습니다(잠금 아님, 2026-09-15 필터 추가 작업 결정).
   */
  lDongSignguCd: string | null;
  isAddContentFull: boolean;
  /** 이미 일정에 담긴 콘텐츠 ID. 이 목록에서 제외합니다(중복 담기 방지). */
  existingContentIds: Set<string>;
  onClose: () => void;
  onAddContent: (content: TourismContentSummary) => void;
  onReplaceAccommodation: (
    previousContentId: string,
    content: TourismContentSummary,
  ) => void;
  /** 관광지 행을 클릭하면(추가 모드만) 상세 화면을 엽니다 — 이 모달과 같은
   * 자리에 겹쳐 그려야 해서 호출부가 형제로 그립니다 — `resolveRegionName`용
   * 시군구 목록도 호출부가 이미 갖고 있어 여기서 다시 조회하지 않습니다. */
  onOpenDetail: (content: TourismContentSummary) => void;
  /** 위치 기본값(`inset-y-4 left-4`)을 덮어씁니다. 우측 패널(지도/제안서)이
   * 없는 당일치기에서만 호출부가 다른 값을 넘깁니다 — 자세한 이유는
   * `plan-detail-section.tsx` 참고. */
  positionClassName?: string;
}

const REVEAL_TRANSITION = {
  type: "spring",
  bounce: 0,
  visualDuration: 0.22,
} as const;

/**
 * "장소 추가" / "숙소 변경" 모달 (일정생성 페이지 작업.txt "장소 추가 모달",
 * node-id=1935-22161/-23421/2008-24092/1935-23406). 편집 모드에서만 엽니다.
 *
 * 원래 지시서엔 지역·테마 필터가 없어 검색창만 구현했었는데, 2026-09-15에
 * 시군구·카테고리 필터와 페이지네이션을 추가해 달라는 요청을 받았습니다(이
 * 추가분엔 Figma 목업이 없어 `/plan`=plan-design 화면의 같은 필터 UI를 이
 * 모달 폭에 맞게 새로 옮김 — `docs/plan-detail-handoff.md` 참고). "장소 추가"는
 * 관광지/체험·맛집/카페 2개 테마 탭 + 카테고리 칩을 갖고(숙소는 "숙소 변경"
 * 모달의 몫이라 탭에서 제외), "숙소 변경"은 테마 탭 없이 숙소 세부 카테고리
 * 칩만 있습니다. 시군구 필터 초기값은 호출부가 넘긴 `lDongSignguCd`(일정
 * 지역)이고 사용자가 자유롭게 바꿀 수 있습니다.
 *
 * **위치는 `/plan` 장바구니 상세 모달과 같은 원리**입니다 —
 * `plan-design-map.tsx`의 `detailModalSlot`처럼 이 컴포넌트를 호출부(우측
 * 지도/제안서 패널의 자체 `relative` 박스) 안에 겹쳐 그리므로, 기본 위치
 * `inset-y-4 left-4`는 그 패널 기준입니다 — 좌측 목록·좌측 sticky 편집
 * 헤더와는 자리가 겹치지 않습니다(`plan-detail-section.tsx` 참고).
 */
export function PlanDetailAddContentModal({
  mode,
  currentAccommodationId,
  visitMonth,
  participantCount,
  lDongSignguCd,
  isAddContentFull,
  existingContentIds,
  onClose,
  onAddContent,
  onReplaceAccommodation,
  onOpenDetail,
  positionClassName,
}: Props) {
  const [keyword, setKeyword] = useState("");
  const [sigunguCode, setSigunguCode] = useState<string | null>(lDongSignguCd);
  const [activeTheme, setActiveTheme] =
    useState<TourismThemeCode>(DEFAULT_ADD_THEME);
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<
    string | null
  >(null);
  const [page, setPage] = useState(1);

  const { data: sigunguList } = useSigunguList();
  const { data: themeCategoryGroups } = useTourismCategories();

  // add 모드는 활성 테마의 카테고리, accommodation 모드는 숙소(LODGING)
  // 카테고리를 보여줍니다 — 숙소는 이미 contentTypeId로 고정돼 있어 테마 탭이
  // 따로 없습니다.
  const categoryThemeCode: TourismThemeCode =
    mode === "accommodation" ? "LODGING" : activeTheme;
  const categories =
    themeCategoryGroups?.find((group) => group.theme.code === categoryThemeCode)
      ?.categories ?? [];

  const { data, isPending, isError, error } = useTourismContentList({
    keyword: keyword.trim() || undefined,
    type: keyword.trim() ? undefined : "POPULAR",
    theme: mode === "add" ? activeTheme : undefined,
    category: selectedCategoryCode ? [selectedCategoryCode] : undefined,
    contentTypeId:
      mode === "accommodation" ? ACCOMMODATION_CONTENT_TYPE_ID : undefined,
    capacitySatisfied: mode === "accommodation" ? true : undefined,
    visitMonth,
    participantCount,
    lDongSignguCd: sigunguCode ?? undefined,
    // 백엔드 page는 0부터입니다. 화면은 1부터 세므로 여기서만 변환합니다
    // (plan-design-section.tsx와 동일한 패턴).
    page: page - 1,
    size: PAGE_SIZE,
  });

  // 담기/선택 클릭 즉시 목록에서 사라지도록, 서버가 돌려준 목록에서 이미
  // 일정에 담긴 콘텐츠를 걸러냅니다(일정생성 페이지 작업.txt 명시는 아니지만,
  // 같은 걸 또 담을 수 있어 보이면 혼란스러워 자연스러운 동작으로 판단).
  const items = (data?.items ?? []).filter(
    (item) => !existingContentIds.has(item.contentId),
  );

  const title = mode === "accommodation" ? "숙소 변경" : "장소 추가";

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    setPage(1);
  };

  const handleSigunguChange = (code: string | null) => {
    setSigunguCode(code);
    setPage(1);
  };

  const handleThemeChange = (theme: TourismThemeCode) => {
    setActiveTheme(theme);
    setSelectedCategoryCode(null);
    setPage(1);
  };

  const handleCategorySelect = (code: string) => {
    setSelectedCategoryCode(code);
    setPage(1);
  };

  const handleClearCategories = () => {
    setSelectedCategoryCode(null);
    setPage(1);
  };

  const handleSelect = (content: TourismContentSummary) => {
    if (mode === "accommodation") {
      if (!currentAccommodationId) return;
      onReplaceAccommodation(currentAccommodationId, content);
      onClose();
      return;
    }
    onAddContent(content);
  };

  return (
    <motion.div
      role="dialog"
      aria-label={title}
      initial={{ opacity: 0, transform: "translateX(-12px)" }}
      animate={{ opacity: 1, transform: "translateX(0px)" }}
      exit={{ opacity: 0, transform: "translateX(-12px)" }}
      transition={REVEAL_TRANSITION}
      className={cn(
        "absolute z-40 flex w-[486px] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl",
        positionClassName ?? "inset-y-4 left-4",
      )}
    >
      {/* 스크롤과 무관하게 항상 고정 (일정생성 페이지 작업.txt "스크롤 시 헤더 고정"). */}
      <div className="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-heading-small text-zinc-900">{title}</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon-md"
            aria-label="닫기"
            onClick={onClose}
            className="rounded-full hover:bg-zinc-50"
          >
            <X className="size-5 text-zinc-800" />
          </Button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={keyword}
            onChange={(event) => handleKeywordChange(event.target.value)}
            placeholder="장소명 검색"
            className="h-10 rounded-full pl-9"
          />
        </div>
      </div>

      <PlanDetailAddContentFilters
        sigunguList={sigunguList ?? []}
        selectedSigunguCode={sigunguCode}
        onSigunguChange={handleSigunguChange}
        mode={mode}
        activeTheme={activeTheme}
        onThemeChange={handleThemeChange}
        categories={categories}
        selectedCategoryCode={selectedCategoryCode}
        onCategorySelect={handleCategorySelect}
        onClearCategories={handleClearCategories}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
        {isPending && (
          <div className="flex flex-col gap-3" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-20 w-full animate-pulse rounded-2xl bg-zinc-100"
              />
            ))}
          </div>
        )}

        {isError && (
          <p className="text-body-medium py-16 text-center text-zinc-500">
            {getApiErrorMessage(
              error,
              "목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )}
          </p>
        )}

        {!isPending && !isError && items.length === 0 && (
          <p className="text-body-medium py-16 text-center text-zinc-500">
            검색어에 해당하는 장소가 없습니다.
          </p>
        )}

        {!isPending && !isError && items.length > 0 && (
          <div className="flex flex-col gap-3">
            {items.map((content) => (
              <PlanDetailAddContentRow
                key={content.contentId}
                content={content}
                mode={mode}
                disabled={mode === "add" && isAddContentFull}
                onSelect={() => handleSelect(content)}
                onOpenDetail={
                  mode === "add" ? () => onOpenDetail(content) : () => {}
                }
              />
            ))}
          </div>
        )}

        {/* 디자이너 UI 전달 전까지의 임시 구현 — plan-design-detail-modal.tsx의
            안내 문구와 같은 스타일 (checklist/team-review-pending.md T-9). */}
        {mode === "add" && isAddContentFull && (
          <p className="text-body-small pt-3 text-center text-zinc-500">
            최대 {MAX_SELECTED_CONTENT_COUNT}개까지 담을 수 있습니다.
          </p>
        )}

        {!isPending && !isError && (data?.totalPages ?? 0) > 1 && (
          <PlanDetailAddContentPagination
            page={page}
            hasNext={data?.hasNext ?? false}
            totalPages={data?.totalPages ?? null}
            onPageChange={setPage}
          />
        )}
      </div>
    </motion.div>
  );
}
