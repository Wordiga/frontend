"use client";

import { getApiErrorMessage } from "@/shared/api/api-error";

import { useWishFolders } from "@/entities/wish/api/wish-queries";

import { WishFolderList } from "./wish-folder-list";

const SKELETON_COUNT = 8;

function WishFolderListSkeleton() {
  return (
    <div
      className="grid w-full grid-cols-4 gap-x-6 gap-y-8 px-10 pb-16"
      aria-hidden
    >
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div key={index} className="flex min-w-0 flex-col gap-3">
          <div className="aspect-square w-full animate-pulse rounded-2xl bg-zinc-100" />
          <div className="flex flex-col gap-2">
            <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WishFolderListSection() {
  const { data: folders, isPending, isError, error } = useWishFolders();
  const items = folders ?? [];

  return (
    <section className="flex w-full flex-1 flex-col">
      {isPending && <WishFolderListSkeleton />}

      {isError && (
        <p className="text-body-medium py-24 text-center text-zinc-500">
          {getApiErrorMessage(
            error,
            "위시리스트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          )}
        </p>
      )}

      {!isPending && !isError && items.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          <div className="size-[72px] bg-zinc-100" />
          <p className="text-body-medium text-center text-zinc-600">
            아직 저장된 위시리스트가 없습니다.
          </p>
        </div>
      )}

      {!isPending && !isError && items.length > 0 && (
        <WishFolderList folders={items} />
      )}
    </section>
  );
}
