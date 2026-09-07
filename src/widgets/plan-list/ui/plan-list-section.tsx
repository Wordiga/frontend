"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { buttonVariants } from "@/shared/ui/button";

import { usePlanList } from "@/entities/plan/api/plan-queries";

import { PlanList } from "./plan-list";

const SKELETON_COUNT = 8;

function PlanListSkeleton() {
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

export function PlanListSection() {
  const { data, isPending, isError, error } = usePlanList();
  const items = data?.items ?? [];

  return (
    <section className="flex w-full flex-1 flex-col">
      {isPending && <PlanListSkeleton />}

      {isError && (
        <p className="text-body-medium py-24 text-center text-zinc-500">
          {getApiErrorMessage(
            error,
            "일정을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          )}
        </p>
      )}

      {!isPending && !isError && items.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div className="size-[72px] bg-zinc-100" />
          <p className="text-body-medium text-center text-zinc-600">
            아직 생성된 일정이 없습니다.
          </p>
          {/* base-ui Button은 render로 Link(<a>)를 받으면 버튼 시맨틱 경고를
              냅니다 — main-header.tsx와 같은 이유로 buttonVariants()를 직접 씁니다. */}
          <Link href="/plan" className={buttonVariants({ size: "md" })}>
            <Plus className="size-4" />
            일정 생성하기
          </Link>
        </div>
      )}

      {!isPending && !isError && items.length > 0 && <PlanList plans={items} />}
    </section>
  );
}
