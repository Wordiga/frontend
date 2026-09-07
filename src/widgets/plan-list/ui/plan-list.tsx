import type { PlanSummary } from "@/entities/plan/model/types";

import { PlanCard } from "./plan-card";

interface Props {
  plans: PlanSummary[];
}

export function PlanList({ plans }: Props) {
  return (
    <div className="grid w-full grid-cols-4 gap-x-6 gap-y-8 px-10 pb-16">
      {plans.map((plan) => (
        <PlanCard key={plan.planId} plan={plan} />
      ))}
    </div>
  );
}
