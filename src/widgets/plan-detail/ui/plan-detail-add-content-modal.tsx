"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { motion } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

import {
  useSigunguList,
  useTourismContentList,
  useTourismPlaces,
} from "@/entities/tourism-content/api/tourism-content-queries";
import type {
  TourismContentSummary,
  TourismListType,
} from "@/entities/tourism-content/model/types";

import {
  ACCOMMODATION_CONTENT_TYPE_ID,
  CAMPING_CATEGORY_CODE,
} from "../model/plan-detail-helpers";
import { MAX_CONTENTS_PER_DAY } from "../model/use-plan-edit";

import {
  PlanDetailAddContentRegionSelect,
  PlanDetailAddContentTypeTabs,
} from "./plan-detail-add-content-filters";
import { PlanDetailAddContentPagination } from "./plan-detail-add-content-pagination";
import { PlanDetailAddContentRow } from "./plan-detail-add-content-row";

/** 정렬 탭의 기본값 (Figma "인기 장소" 기본 선택). */
const DEFAULT_LIST_TYPE: TourismListType = "POPULAR";

/** 목록 조회 페이지 크기. 둘다 10 */
const ADD_PAGE_SIZE = 10;
const ACCOMMODATION_PAGE_SIZE = 10;

interface Props {
  mode: "add" | "accommodation";
  /** 숙소 변경 모드에서 바꿀 대상. */
  currentAccommodationId?: string | null;
  /** `YYYY-MM`. 숙소 변경(`contentTypeId=32`+`capacitySatisfied=true`)에만 씁니다. */
  visitMonth: string;
  /** 숙소 변경의 `capacitySatisfied` 계산에 쓰는 참가 인원. */
  participantCount: number;
  /** 이 일정의 체류 일수(`plan.stayDays`). 숙소 변경 목록의 `stayDays` 파라미터로
   * 그대로 전달해 상세 조회 `satisfaction.totalScore`와 값이 어긋나지 않게 합니다
   * (checklist/backend-pending.md C-2). */
  stayDays: number;
  /**
   * 이 일정이 속한 시군구 코드. 시군구 필터의 **초기값**으로만 씁니다(백엔드
   * PR #47 프론트 가이드 — docs/issue/2026-09-12-backend-pr47-review.md 4번).
   * 호출부가 일정 콘텐츠의 `addr1`로 역추출한 값이라 못 찾으면 `null`이고,
   * 그때는 필터 없이 검색합니다. 사용자가 모달 안에서 다른 시군구로 자유롭게
   * 바꿀 수 있습니다(잠금 아님, 2026-09-15 필터 추가 작업 결정).
   */
  lDongSignguCd: string | null;
  isAddContentFull: boolean;
  /** 이미 일정에 담긴 콘텐츠 ID. 숙소 변경 목록에서는 제외하고, 장소 추가
   * 목록에서는 그대로 두되 해당 행 버튼을 "등록됨"으로 비활성화하는 데
   * 씁니다(2026-09-18 Figma 반영, `docs/plan-detail-handoff.md` 참고). */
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
 * node-id=1935-22161/-23421/2008-24092/1935-23406, 2026-09-18 필터 UI
 * 재작업은 node-id=2490-13061/-13425/-14243). 편집 모드에서만 엽니다.
 *
 * 2026-09-15엔 Figma 목업 없이 시군구·테마·카테고리 필터를 임시로 붙였는데,
 * 2026-09-18에 정식 목업을 받아 카테고리 필터를 지우고 인기(POPULAR)/추천
 * (PERSONALIZED)/시즌(SEASONAL) 정렬 탭으로 바꿨습니다(장소 추가·숙소 변경
 * 공통, `plan-detail-add-content-filters.tsx`의 `PlanDetailAddContentTypeTabs`).
 * 백엔드 PR #53으로 장소 추가는 전용 `/tourism/contents/places`를 쓰지만,
 * 숙소 변경은 참가 인원 기준 수용 가능 필터(`capacitySatisfied`)가 필요해
 * 새로 생긴 `/tourism/contents/lodgings` 대신 예전처럼 일반 목록
 * (`GET /tourism/contents?contentTypeId=32&capacitySatisfied=true`)을 씁니다.
 * 시군구 필터는 검색 입력과 같은 줄 왼쪽으로 옮겼고(`PlanDetailAddContentRegionSelect`),
 * 초기값은 호출부가 넘긴 `lDongSignguCd`(일정 지역)이며 사용자가 자유롭게
 * 바꿀 수 있습니다(잠금 아님).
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
  stayDays,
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
  const [activeListType, setActiveListType] =
    useState<TourismListType>(DEFAULT_LIST_TYPE);
  const [page, setPage] = useState(1);

  const { data: sigunguList } = useSigunguList();

  // 백엔드 PR #53으로 "장소 추가"는 전용 `/places` API로 분리됐습니다 —
  // 축제·숙소를 서버가 항상 제외해 내려줍니다. "숙소 변경"은 함께 추가된
  // `/lodgings`(숙소만 반환) 대신, 참가 인원 기준 수용 가능 필터가 필요해
  // 예전처럼 일반 목록(`GET /tourism/contents`)을 `contentTypeId=32`+
  // `capacitySatisfied=true`로 조회합니다 — `/lodgings`엔 이 필터가 없습니다.
  // 두 훅을 모드별 `enabled`로 나눠 부르고(Hooks 규칙상 조건부 호출 불가),
  // 실제 쓰는 쪽 결과만 아래에서 골라 씁니다.
  const placesQuery = useTourismPlaces(
    {
      keyword: keyword.trim() || undefined,
      type: keyword.trim()
        ? undefined
        : (activeListType as "POPULAR" | "SEASONAL" | "PERSONALIZED"),
      lDongSignguCd: sigunguCode ?? undefined,
      // 백엔드 page는 0부터입니다. 화면은 1부터 세므로 여기서만 변환합니다
      // (plan-design-section.tsx와 동일한 패턴).
      page: page - 1,
      size: ADD_PAGE_SIZE,
    },
    { enabled: mode === "add" },
  );
  const accommodationQuery = useTourismContentList(
    {
      keyword: keyword.trim() || undefined,
      type: keyword.trim() ? undefined : activeListType,
      contentTypeId: ACCOMMODATION_CONTENT_TYPE_ID,
      capacitySatisfied: true,
      visitMonth,
      participantCount,
      stayDays,
      lDongSignguCd: sigunguCode ?? undefined,
      page: page - 1,
      size: ACCOMMODATION_PAGE_SIZE,
    },
    { enabled: mode === "accommodation" },
  );
  const { data, isPending, isError, error } =
    mode === "add" ? placesQuery : accommodationQuery;

  // 숙소 변경은 지금 이 자리의 숙소를 다시 후보로 보여줄 이유가 없어 이미
  // 담긴 콘텐츠를 목록에서 제외하고, 팀 논의로 캠핑은 숙소로 지정할 수 없게
  // 돼 캠핑(`AC05`)도 같이 제외합니다 — 일반 목록 API엔 이 둘을 뺄 파라미터가
  // 없어 클라이언트 측에서 한 번 더 거릅니다. 장소 추가는 `/places`가 이미
  // 축제·숙소를 서버에서 빼주므로 추가 필터 없이 그대로 쓰고, 각 행엔 등록
  // 여부만 내려줘 "등록됨" 비활성 버튼으로 표시합니다.
  const items =
    mode === "accommodation"
      ? (data?.items ?? []).filter(
          (item) =>
            !existingContentIds.has(item.contentId) &&
            item.category?.code !== CAMPING_CATEGORY_CODE,
        )
      : (data?.items ?? []);

  const title = mode === "accommodation" ? "숙소 변경" : "장소 추가";

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    setPage(1);
  };

  const handleSigunguChange = (code: string | null) => {
    setSigunguCode(code);
    setPage(1);
  };

  const handleListTypeChange = (type: TourismListType) => {
    setActiveListType(type);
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
        "absolute z-40 flex w-[486px] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-xl bg-white shadow-2xl",
        positionClassName ?? "inset-y-4 left-4",
      )}
    >
      {/* 스크롤과 무관하게 항상 고정 (일정생성 페이지 작업.txt "스크롤 시 헤더 고정"). */}
      <div className="flex shrink-0 flex-col gap-1 border-b border-zinc-200 px-6 py-3">
        <div className="flex h-10 items-center justify-between gap-2">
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

        <div className="flex items-center gap-2">
          <PlanDetailAddContentRegionSelect
            sigunguList={sigunguList ?? []}
            selectedSigunguCode={sigunguCode}
            onSigunguChange={handleSigunguChange}
          />

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={keyword}
              onChange={(event) => handleKeywordChange(event.target.value)}
              placeholder="장소명 검색"
              className="h-10 rounded-lg pl-9"
            />
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-6 pb-4">
        <PlanDetailAddContentTypeTabs
          activeListType={activeListType}
          onListTypeChange={handleListTypeChange}
        />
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
                isRegistered={
                  mode === "add" && existingContentIds.has(content.contentId)
                }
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
            안내 문구와 같은 스타일. 백엔드 PR #51 이후 총합 상한이 없어져
            일자별 8개 상한 문구로 표시합니다. */}
        {mode === "add" && isAddContentFull && (
          <p className="text-body-small pt-3 text-center text-zinc-500">
            일정이 가득 찼습니다. 기존 장소를 삭제해 주세요.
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
