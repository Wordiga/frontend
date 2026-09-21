"use client";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { Separator } from "@/shared/ui/separator";

import { useMyProfile } from "@/entities/auth/api/auth-queries";

import { AccountContent } from "./account-content";
import { AccountSidebar } from "./account-sidebar";

function AccountOverviewSkeleton() {
  return (
    <div className="flex w-full flex-1 gap-8 px-10 py-10" aria-hidden>
      <div className="h-40 w-[180px] shrink-0 animate-pulse rounded bg-zinc-100" />
      <div className="flex flex-1 flex-col gap-4">
        <div className="h-7 w-32 animate-pulse rounded bg-zinc-100" />
        <div className="flex items-center gap-4">
          <div className="size-12 animate-pulse rounded-full bg-zinc-100" />
          <div className="flex flex-col gap-2">
            <div className="h-5 w-24 animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-40 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AccountOverviewSection() {
  const { data: profile, isPending, isError, error } = useMyProfile();

  if (isPending) return <AccountOverviewSkeleton />;

  if (isError) {
    return (
      <p className="text-body-medium w-full py-24 text-center text-zinc-500">
        {getApiErrorMessage(
          error,
          "계정 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        )}
      </p>
    );
  }

  if (!profile) return null;

  return (
    <div className="flex w-full flex-1">
      <AccountSidebar />
      <Separator orientation="vertical" className="-mb-20" />
      <AccountContent profile={profile} />
    </div>
  );
}
