"use client";

import { useMemo, useState } from "react";

import { getApiErrorMessage } from "@/shared/api/api-error";

import { useWishesByFolder } from "@/entities/wish/api/wish-queries";

import {
  matchesCategoryFilter,
  type WishCategoryFilter,
} from "../model/category-filter";

import { WishFolderDetailHeader } from "./wish-folder-detail-header";
import { WishFolderDetailList } from "./wish-folder-detail-list";
import { WishFolderDetailMap } from "./wish-folder-detail-map";

const PAGE_SIZE = 9;

interface Props {
  folderName: string;
}

function WishFolderDetailSkeleton() {
  return (
    <div
      className="grid w-full grid-cols-3 gap-x-6 gap-y-8 px-10 pt-4 pb-16"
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

export function WishFolderDetailSection({ folderName }: Props) {
  const {
    data: wishes,
    isPending,
    isError,
    error,
  } = useWishesByFolder(folderName);
  const [category, setCategory] = useState<WishCategoryFilter>("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      (wishes ?? []).filter((wish) =>
        matchesCategoryFilter(wish.contentTypeId, category),
      ),
    [wishes, category],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleWishes = useMemo(
    () =>
      filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  const handleCategoryChange = (next: WishCategoryFilter) => {
    setCategory(next);
    setPage(1);
  };

  return (
    <div className="flex w-full flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <WishFolderDetailHeader
          folderName={folderName}
          category={category}
          onCategoryChange={handleCategoryChange}
        />

        {isPending && <WishFolderDetailSkeleton />}

        {isError && (
          <p className="text-body-medium py-24 text-center text-zinc-500">
            {getApiErrorMessage(
              error,
              "위시 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )}
          </p>
        )}

        {!isPending && !isError && filtered.length === 0 && (
          <p className="text-body-medium py-24 text-center text-zinc-500">
            해당 카테고리에 저장된 위시가 없습니다.
          </p>
        )}

        {!isPending && !isError && filtered.length > 0 && (
          <WishFolderDetailList
            wishes={visibleWishes}
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* 데스크톱 전용 — 헤더의 축소형 검색바(header-workshop-search-bar.tsx)와
          동일하게 좁은 화면 레이아웃은 아직 다루지 않습니다 (checklist B-4). */}
      <div className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[512px] shrink-0 lg:block">
        <WishFolderDetailMap wishes={visibleWishes} folderName={folderName} />
      </div>
    </div>
  );
}
