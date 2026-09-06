import ChevronLeftIcon from "@/shared/assets/icons/chevron_left.svg?react";
import ChevronRightIcon from "@/shared/assets/icons/chevron_right.svg?react";
import { openTourismContentDetail } from "@/shared/lib/tourism-content-url";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/shared/ui/pagination";

import type { Wish } from "@/entities/wish/model/types";

import { WishFolderDetailCard } from "./wish-folder-detail-card";

interface Props {
  /** 이미 현재 페이지분만 잘라 전달합니다. */
  wishes: Wish[];
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

export function WishFolderDetailList({
  wishes,
  page,
  pageCount,
  onPageChange,
}: Props) {
  return (
    <div className="flex w-full flex-col gap-6 px-10 pt-4 pb-16">
      <div className="grid w-full grid-cols-3 gap-x-6 gap-y-8">
        {wishes.map((wish) => (
          <WishFolderDetailCard
            key={wish.contentId}
            wish={wish}
            onCardClick={openTourismContentDetail}
          />
        ))}
      </div>

      {pageCount > 1 && (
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

            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (pageNumber) => (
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
              ),
            )}

            <PaginationItem className="ml-2">
              <Button
                variant="ghost"
                size="icon-md"
                className="rounded-full ring-1 ring-zinc-200"
                disabled={page >= pageCount}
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
