"use client";

import ChevronLeftIcon from "@/shared/assets/icons/chevron_left.svg?react";
import ChevronRightIcon from "@/shared/assets/icons/chevron_right.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/shared/ui/pagination";

import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface Props {
  contents: TourismContentSummary[];
  /** 시군구 코드 → 시군구명. 카드 부제목("보령시 · 관광지")에 씁니다. */
  getRegionName: (content: TourismContentSummary) => string | null;
  /** 1부터 시작하는 현재 페이지. */
  page: number;
  hasNext: boolean;
  /** 전체 페이지 수. `null`이면 페이지네이션을 그리지 않습니다. */
  totalPages: number | null;
  onPageChange: (page: number) => void;
  onUnauthenticatedWish?: () => void;
  onCardHover?: (contentId: string | null) => void;
  /** 카드를 누르면 지도 위에 상세 모달을 엽니다. */
  onCardClick?: (contentId: string) => void;
}

/**
 * 만족도 → "N% 적합".
 *
 * 목업은 파랑→보라 그라데이션 텍스트인데 그 두 색이 디자인 토큰에 없습니다.
 * 색을 하드코딩하지 않는다는 원칙(CLAUDE.md)에 따라, 토큰을 받을 때까지
 * zinc-900 단색으로 표시합니다 → docs/checklist/planning-design-pending.md B-11
 */
function FitScore({ score }: { score: number }) {
  return (
    <p className="text-body-medium-bold w-fit bg-gradient-to-r from-brand-lv2 to-brand-lv3 bg-clip-text text-right text-transparent">
      {Math.round(score)}% 적합
    </p>
  );
}

/** 한 화면에 보여줄 페이지 번호 개수 (5개 단위 고정 구간, Fixed Range Pagination). */
const PAGE_BLOCK_SIZE = 5;

export function PlanDesignContentList({
  contents,
  getRegionName,
  page,
  hasNext,
  totalPages,
  onPageChange,
  onUnauthenticatedWish,
  onCardHover,
  onCardClick,
}: Props) {
  // 5개 단위 고정 구간: 현재 페이지가 속한 구간의 번호만 그립니다
  // (예: 1~5 페이지에서는 "1 2 3 4 5", 6페이지로 넘어가면 "6 7 8 9 10").
  // "이전"/"다음"은 구간 경계를 넘어갈 때 이전/다음 구간의 첫·마지막 페이지로 이동합니다.
  const blockStart =
    Math.floor((page - 1) / PAGE_BLOCK_SIZE) * PAGE_BLOCK_SIZE + 1;
  const blockEnd = totalPages
    ? Math.min(blockStart + PAGE_BLOCK_SIZE - 1, totalPages)
    : blockStart + PAGE_BLOCK_SIZE - 1;
  const blockPageNumbers = Array.from(
    { length: blockEnd - blockStart + 1 },
    (_, index) => blockStart + index,
  );
  const hasPrevBlock = blockStart > 1;
  const hasNextBlock = totalPages ? blockEnd < totalPages : hasNext;

  return (
    <div className="flex w-full flex-col gap-6 px-10 pt-4 pb-16">
      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-6">
        {contents.map((content) => (
          <div
            key={content.contentId}
            onMouseEnter={() => onCardHover?.(content.contentId)}
            onMouseLeave={() => onCardHover?.(null)}
          >
            <TourismContentCard
              content={content}
              onCardClick={onCardClick}
              className="max-w-none"
              regionName={getRegionName(content)}
              trailingSlot={
                content.satisfactionScore != null ? (
                  <FitScore score={content.satisfactionScore} />
                ) : null
              }
              wishlistSlot={
                <WishlistButton
                  contentId={content.contentId}
                  isWished={content.isWished}
                  onUnauthenticated={onUnauthenticatedWish}
                />
              }
            />
          </div>
        ))}
      </div>

      {(totalPages ?? 0) > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem className="mr-2">
              <Button
                variant="ghost"
                size="icon-md"
                className="rounded-full ring-1 ring-zinc-200"
                disabled={!hasPrevBlock}
                onClick={() => onPageChange(blockStart - 1)}
                aria-label="이전 페이지"
              >
                <ChevronLeftIcon className="size-4! [&_path]:fill-zinc-800" />
              </Button>
            </PaginationItem>

            {blockPageNumbers.map((pageNumber) => (
              <PaginationItem key={pageNumber}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-md"
                  onClick={() => onPageChange(pageNumber)}
                  aria-current={pageNumber === page ? "page" : undefined}
                  className={cn(
                    "text-body-small-bold rounded-full !leading-none text-zinc-400",
                    pageNumber === page && "text-zinc-800",
                  )}
                >
                  {pageNumber}
                </Button>
              </PaginationItem>
            ))}

            <PaginationItem className="ml-2">
              <Button
                variant="ghost"
                size="icon-md"
                className="rounded-full ring-1 ring-zinc-200"
                disabled={!hasNextBlock}
                onClick={() => onPageChange(blockEnd + 1)}
                aria-label="다음 페이지"
              >
                <ChevronRightIcon className="size-4! [&_path]:fill-zinc-800" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
