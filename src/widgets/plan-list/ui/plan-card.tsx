import Link from "next/link";

import { cn } from "@/shared/lib/utils";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import { formatPeriodLabel } from "@/entities/plan/lib/format-period-label";
import type { PlanSummary } from "@/entities/plan/model/types";

interface Props {
  plan: PlanSummary;
  className?: string;
}

export function PlanCard({ plan, className }: Props) {
  return (
    <Link
      href={`/plans/${plan.planId}`}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="relative aspect-square w-full shrink-0">
        <ImageWithFallback
          src={plan.thumbnailUrl}
          alt={plan.title}
          className="box-border rounded-2xl border-[1.5px] border-black-6"
        />
      </div>
      <div className="flex min-w-0 flex-col">
        <p className="text-body-medium-bold truncate text-zinc-800">
          {plan.title}
        </p>
        <p className="text-body-small text-zinc-500">
          {formatPeriodLabel(plan.visitMonth, plan.stayDays)} ·{" "}
          {plan.participantCount}명
        </p>
        <p className="text-body-small text-zinc-500">
          {plan.contentCount}개의 장소
        </p>
      </div>
    </Link>
  );
}
