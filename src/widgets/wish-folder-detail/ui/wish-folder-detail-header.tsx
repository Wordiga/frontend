"use client";

import Link from "next/link";

import ChevronLeftIcon from "@/shared/assets/icons/chevron_left.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import {
  CATEGORY_FILTER_LABEL,
  CATEGORY_FILTERS,
  type WishCategoryFilter,
} from "../model/category-filter";

interface Props {
  folderName: string;
  category: WishCategoryFilter;
  onCategoryChange: (category: WishCategoryFilter) => void;
}

/**
 * 뒤로가기 + 시군구명 + 카테고리 탭. `main-header`의 `MainHeader`(h-16, sticky
 * top-0) 바로 아래에서 스크롤 시 고정됩니다.
 */
export function WishFolderDetailHeader({
  folderName,
  category,
  onCategoryChange,
}: Props) {
  return (
    <div className="sticky top-16 z-30 flex w-full flex-col gap-2 bg-white pt-4">
      <div className="flex items-center gap-1 px-6">
        <Link
          href="/wishlist"
          aria-label="위시리스트 폴더 목록으로 돌아가기"
          className="flex size-10 items-center justify-center rounded-full hover:bg-zinc-100"
        >
          <ChevronLeftIcon className="size-5 [&_path]:fill-zinc-800" />
        </Link>
        <p className="text-heading-small text-zinc-800">{folderName}</p>
      </div>

      <div className="flex items-center gap-2 px-10">
        {CATEGORY_FILTERS.map((filter) => (
          <Button
            key={filter}
            type="button"
            variant="ghost"
            onClick={() => onCategoryChange(filter)}
            className={cn(
              "rounded-none border-b-2 border-transparent whitespace-nowrap",
              filter === category
                ? "text-body-medium-bold border-zinc-900 text-zinc-800"
                : "text-body-medium text-zinc-400",
            )}
          >
            {CATEGORY_FILTER_LABEL[filter]}
          </Button>
        ))}
      </div>
    </div>
  );
}
