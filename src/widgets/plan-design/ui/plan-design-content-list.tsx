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
    <p className="text-body-medium-bold text-right whitespace-nowrap text-zinc-900">
      {Math.round(score)}% 적합
    </p>
  );
}

export function PlanDesignContentList({
  contents,
  getRegionName,
  page,
  hasNext,
  onPageChange,
  onUnauthenticatedWish,
  onCardHover,
  onCardClick,
}: Props) {
  // 목록 API가 총 개수를 주지 않아(hasNext만 제공) 전체 페이지 수를 알 수 없습니다.
  // 지금까지 확인된 범위(1 ~ 현재 페이지, 다음이 있으면 +1)만 번호로 그립니다.
  // 백엔드가 `totalPages`를 주면 이 한 줄만 바꾸면 목업대로 전체 번호가 나옵니다
  // → docs/checklist/backend-pending.md A-6
  const knownPageCount = page + (hasNext ? 1 : 0);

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
                content.satisfaction ? (
                  <FitScore score={content.satisfaction.totalScore} />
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

      {knownPageCount > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem className="mr-2">
              <Button
                variant="ghost"
                size="icon-md"
                className="rounded-full ring-1 ring-zinc-200"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label="이전 페이지"
              >
                <ChevronLeftIcon className="size-4! [&_path]:fill-zinc-800" />
              </Button>
            </PaginationItem>

            {Array.from(
              { length: knownPageCount },
              (_, index) => index + 1,
            ).map((pageNumber) => (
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
                disabled={!hasNext}
                onClick={() => onPageChange(page + 1)}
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
