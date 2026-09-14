"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/shared/ui/pagination";

interface Props {
  /** 1부터 시작하는 현재 페이지. */
  page: number;
  hasNext: boolean;
  /** 전체 페이지 수. `null`이면 페이지네이션을 그리지 않습니다. */
  totalPages: number | null;
  onPageChange: (page: number) => void;
}

/** 한 화면에 보여줄 페이지 번호 개수 (5개 단위 고정 구간, Fixed Range Pagination). */
const PAGE_BLOCK_SIZE = 5;

/**
 * "장소 추가"/"숙소 변경" 모달 전용 페이지네이션(2026-09-15 추가). 계산 로직은
 * `plan-design-content-list.tsx`와 동일한 5개 단위 고정 구간 방식인데,
 * 형제 슬라이스(`widgets/plan-design`)라 그 컴포넌트를 직접 import할 수 없어
 * 이 모달 폭(486px)에 맞는 작은 버전으로 새로 작성했다.
 */
export function PlanDetailAddContentPagination({
  page,
  hasNext,
  totalPages,
  onPageChange,
}: Props) {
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
    <Pagination className="pt-1">
      <PaginationContent>
        <PaginationItem className="mr-1">
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-full ring-1 ring-zinc-200"
            disabled={!hasPrevBlock}
            onClick={() => onPageChange(blockStart - 1)}
            aria-label="이전 페이지"
          >
            <ChevronLeft className="size-4 text-zinc-800" />
          </Button>
        </PaginationItem>

        {blockPageNumbers.map((pageNumber) => (
          <PaginationItem key={pageNumber}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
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

        <PaginationItem className="ml-1">
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-full ring-1 ring-zinc-200"
            disabled={!hasNextBlock}
            onClick={() => onPageChange(blockEnd + 1)}
            aria-label="다음 페이지"
          >
            <ChevronRight className="size-4 text-zinc-800" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
