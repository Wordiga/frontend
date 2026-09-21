"use client";

import Link from "next/link";

import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/button";

import { POLICIES, type PolicySlug } from "../model/policy-data";

interface Props {
  activeSlug: PolicySlug;
}

/** 정책 페이지 좌측 내비게이션. `AccountSidebar`와 동일한 스타일을 사용합니다. */
export function PolicySidebar({ activeSlug }: Props) {
  return (
    <nav
      className="sticky top-16 flex w-70 shrink-0 flex-col self-start p-8"
      aria-label="정책 페이지"
    >
      {POLICIES.map((policy) => {
        const isActive = policy.slug === activeSlug;

        if (isActive) {
          return (
            <span
              key={policy.slug}
              aria-current="page"
              className={cn(
                buttonVariants({ variant: "ghost", size: "md" }),
                "text-body-medium-bold h-12 w-full justify-start text-zinc-900 hover:cursor-pointer hover:bg-zinc-100",
              )}
            >
              {policy.label}
            </span>
          );
        }

        return (
          <Link
            key={policy.slug}
            href={policy.href}
            className={cn(
              buttonVariants({ variant: "ghost", size: "md" }),
              "text-body-medium-bold h-12 w-full justify-start",
            )}
          >
            {policy.label}
          </Link>
        );
      })}
    </nav>
  );
}
